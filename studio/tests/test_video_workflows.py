import hashlib
import json
import ast
import asyncio
import math
import tempfile
import unittest
import uuid
import time
from types import SimpleNamespace
from pathlib import Path
from unittest.mock import AsyncMock, patch
from fastapi import HTTPException
from lib import cinema, continuum, asset_references, local_quality
from lib.comfy import DEFAULT_MODELS, build_t2v_prompt


def broken_links(graph):
    return [(key,value[0]) for key,node in graph.items() for value in node['inputs'].values()
            if isinstance(value,list) and len(value)==2 and isinstance(value[1],int)
            and value[0] not in graph]


class WorkflowContracts(unittest.TestCase):
    def test_extendable_continuum_build_omits_unobservable_sparse_attention_patch(self):
        job = dict(id='new', prompt='Test', duration=4, width=608, height=352, steps=10,
                   seed=7, h3_models=DEFAULT_MODELS, continuum_run='new',
                   continuum_extendable=True, sage_attention='disabled')
        settings = {'sparse_enabled': True, 'spectrum_enabled': False}
        with patch('lib.h3_acceleration.load_settings', return_value=settings):
            graph = continuum.build(job)
        self.assertFalse(any(node.get('class_type') == 'BlockSparseAttention' for node in graph.values()))
        self.assertFalse(continuum.has_unobservable_resume_patch(job.get('continuum_base_graph') or {}))

    def test_continuum_reroll_selects_chunk_and_nonce(self):
        job = dict(id='reroll', prompt='Test', duration=4, width=608, height=352, steps=10,
                   seed=7, h3_models=DEFAULT_MODELS, continuum_run='run-reroll',
                   continuum_extendable=True, continuum_prompts=['one', 'two', 'three'],
                   continuum_reroll_from_chunk=2, continuum_reroll_nonce=123,
                   sage_attention='disabled')
        with patch('lib.h3_acceleration.load_settings', return_value={'sparse_enabled': False, 'spectrum_enabled': False}):
            graph = continuum.build(job)
        self.assertEqual(graph['c_sample']['inputs']['reroll_from_chunk'], 'Chunk 2')
        self.assertEqual(graph['c_sample']['inputs']['reroll_nonce'], 123)

    def test_continuum_reference_size_request_is_preserved(self):
        import server
        request = server.GenerateBody(prompt='Same test prompt', continuation_method='continuum',
                                      continuum_reference_size='Max Identity')
        self.assertEqual(request.continuum_reference_size, 'Max Identity')

    def test_extendable_continuum_retry_keeps_its_saved_run_identity(self):
        import server
        job = {'id': 'retry-run', 'mode': 'continuum', 'status': 'error',
               'continuum_run': 'saved-run', 'continuum_extendable': True,
               'continuum_prompts': ['one', 'two']}
        with patch('server.decode_recovery.available', return_value=False):
            server._reset_job_for_retry(job)
        self.assertEqual(job['continuum_run'], 'saved-run')

    def test_saved_prefix_status_requires_compatible_complete_chunk_records(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            run = root / 'h3_continuum' / 'runs' / 'run-a'
            chunk = run / 'revisions' / 'rev-a' / 'chunks' / 'chunk-0001.safetensors'
            chunk.parent.mkdir(parents=True)
            chunk.write_bytes(b'confirmed')
            project = {'canonical_chain': ['rev-a'], 'group_revisions': [{
                'revision_id': 'rev-a', 'generation_reusable': True,
                'storage_revision_id': 'storage-a',
                'records': [{'sequence_index': 0, 'filename': chunk.name,
                             'storage_revision_id': 'rev-a', 'file_size': chunk.stat().st_size,
                             'file_sha256': hashlib.sha256(b'confirmed').hexdigest()}],
            }]}
            (run / 'project.json').write_text(json.dumps(project), encoding='utf-8')
            self.assertEqual(continuum.saved_prefix_status(root, 'run-a', 1)['ready'], True)
            chunk.write_bytes(b'corrupted')
            status = continuum.saved_prefix_status(root, 'run-a', 1)
            self.assertFalse(status['ready'])
            self.assertIn('integrity', status['reason'])
            project['group_revisions'][0]['generation_reusable'] = False
            project['group_revisions'][0]['resume_disabled_reasons'] = ['opaque runtime wrapper']
            (run / 'project.json').write_text(json.dumps(project), encoding='utf-8')
            status = continuum.saved_prefix_status(root, 'run-a', 1)
            self.assertFalse(status['ready'])
            self.assertIn('opaque runtime wrapper', status['reason'])

    def test_saved_prefix_can_recover_a_short_confirmed_prefix_and_rejects_sibling_revision(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            run = root / 'h3_continuum' / 'runs' / 'run-a'
            chunk = run / 'revisions' / 'rev-a' / 'chunks' / 'chunk-0001.safetensors'
            chunk.parent.mkdir(parents=True)
            chunk.write_bytes(b'confirmed')
            project = {'canonical_chain': ['rev-a'], 'group_revisions': [{
                'revision_id': 'rev-a', 'generation_reusable': True,
                'storage_revision_id': 'storage-a',
                'records': [{'sequence_index': 0, 'filename': chunk.name,
                             'storage_revision_id': 'rev-a', 'file_size': chunk.stat().st_size,
                             'file_sha256': hashlib.sha256(b'confirmed').hexdigest()}],
            }]}
            (run / 'project.json').write_text(json.dumps(project), encoding='utf-8')
            result = continuum.saved_prefix_status(root, 'run-a', 2, allow_short_prefix=True)
            self.assertEqual((result['ready'], result['saved_chunks']), (True, 1))
            self.assertTrue(continuum.revision_is_canonical_ancestor(root, 'run-a', 'rev-a'))
            self.assertTrue(continuum.revision_is_canonical_ancestor(root, 'run-a', 'storage-a'))
            import server
            recovery_job = {'mode': 'continuum', 'continuum_extendable': True,
                            'continuum_resume': True, 'continuum_run': 'run-a',
                            'continuum_prompts': ['one', 'two'],
                            'continuum_source_revision_id': 'rev-a', 'continuum_prefix_chunks': 1}
            with patch('server.COMFY_OUTPUT', root):
                self.assertTrue(server._continuum_recovery_status(recovery_job)['ready'])
            project['group_revisions'].append({
                'revision_id': 'rev-sibling', 'parent_revision_id': None,
                'storage_revision_id': 'storage-sibling', 'generation_reusable': True, 'records': [],
            })
            project['canonical_chain'] = ['rev-sibling']
            (run / 'project.json').write_text(json.dumps(project), encoding='utf-8')
            self.assertFalse(continuum.revision_is_canonical_ancestor(root, 'run-a', 'rev-a'))
            self.assertFalse(continuum.revision_is_canonical_ancestor(root, 'run-a', 'storage-a'))
            with patch('server.COMFY_OUTPUT', root):
                self.assertFalse(server._continuum_recovery_status(recovery_job)['ready'])

    def test_saved_run_summary_exposes_verified_reuse_counts(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            run = root / 'h3_continuum' / 'runs' / 'run-a'
            revision = run / 'revisions' / 'rev-a'
            revision.mkdir(parents=True)
            project = {'canonical_chain': ['rev-a'], 'group_revisions': [{
                'revision_id': 'rev-a', 'storage_revision_id': 'rev-a',
                'generation_reusable': True, 'records': [{'sequence_index': 0}],
            }]}
            (run / 'project.json').write_text(json.dumps(project), encoding='utf-8')
            manifest = {'report_summary': 'Run Storage: run-a / revision rev-a; 1 reused, 1 generated, 2 total; resume=2'}
            (revision / 'manifest.json').write_text(json.dumps(manifest), encoding='utf-8')
            self.assertEqual(continuum.saved_run_summary(root, 'run-a'), {
                'state': 'verified', 'saved_chunks': 1, 'revision_id': 'rev-a', 'reused_chunks': 1,
                'generated_chunks': 1, 'total_chunks': 2, 'reason': '',
            })
            project['canonical_chain'] = ['rev-a', 'rev-b']
            project['group_revisions'][0]['generation_reusable'] = False
            project['group_revisions'][0]['resume_disabled_reasons'] = ['opaque wrapper']
            project['group_revisions'].append({
                'revision_id': 'rev-b', 'storage_revision_id': 'rev-a',
                'generation_reusable': True, 'records': [{'sequence_index': 1}],
            })
            (run / 'project.json').write_text(json.dumps(project), encoding='utf-8')
            status = continuum.saved_run_summary(root, 'run-a')
            self.assertEqual((status['state'], status['saved_chunks']), ('unverified', 2))
            self.assertIn('opaque wrapper', status['reason'])

    def test_director_references_are_scoped_to_their_own_sections(self):
        refs,assignments=continuum.reference_plan([{'ref_images':['actor.png','place.png']},{'ref_images':['place.png','other.png']}])
        self.assertEqual(refs,['actor.png','place.png','other.png'])
        self.assertEqual(continuum.align_reference_labels('<Picture 1> is B; <Picture 2> is the set.', ['other.png','place.png'], refs), '@R3 is B; @R2 is the set.')
        self.assertEqual(assignments,{'actor.png':[1],'place.png':[1,2],'other.png':[2]})
        job=dict(id='refs',prompt='Test',continuum_prompts=['One','Two'],duration=5,width=864,height=480,steps=12,seed=7,h3_models=DEFAULT_MODELS,continuum_run='refs',ref_images=refs,continuum_ref_assignments=assignments)
        with patch('lib.comfy.apply_spectrum',side_effect=lambda g, **kwargs:g):
            graph=continuum.build(job)
        self.assertEqual(graph['c_refs']['inputs']['reference_use'],'Per chunk')
        self.assertEqual(graph['c_refs']['inputs']['reference_r1_chunks'],'1')
        self.assertEqual(graph['c_refs']['inputs']['reference_r2_chunks'],'1,2')
        self.assertEqual(graph['c_refs']['inputs']['reference_r3_chunks'],'2')
        self.assertEqual(graph['c_sample']['inputs']['reference_images'],['c_refs',0])
        self.assertEqual(graph['c_sample']['inputs']['reference_size'],'Match Output')
        job['continuum_reference_size']='Max Identity'
        self.assertEqual(continuum.build(job)['c_sample']['inputs']['reference_size'],'Max Identity')
        with self.assertRaises(ValueError): continuum.reference_plan([{'ref_images':[f'{i}.png' for i in range(10)]}])

    def test_continuum_preserves_spectrum_but_disables_unsafe_saved_prefix_reuse(self):
        job=dict(id='draft',prompt='Test',duration=5,width=864,height=480,
                 steps=12,seed=7,h3_models=DEFAULT_MODELS,continuum_run='draft')
        with patch.object(Path,'read_text',return_value='{"spectrum_enabled": true}'):
            graph=continuum.build(job)
        self.assertTrue(continuum.has_spectrum(graph))
        self.assertEqual(graph['c_sample']['inputs']['run_storage'],'Off')
        model_node=graph[graph['c_sample']['inputs']['model'][0]]
        self.assertEqual(model_node['class_type'],'SpectrumApplyMiniMaxH3')
        self.assertEqual(graph['9']['inputs']['model'],graph['c_sample']['inputs']['model'])
        job['continuum_base_graph']['legacy']={'class_type':'SpectrumApplyMiniMaxH3','inputs':{'model':['6',0]}}
        with self.assertRaises(ValueError): continuum.build(job)

    def test_progress_counts_continuum_sections_from_sampler_restarts(self):
        import server
        job=dict(continuum_run='r',continuum_prompts=['a']*12,steps=16)
        for step in (1,8,16): server._track_continuum_chunk(job,step,16)
        self.assertEqual((job['continuum_chunk'],job['continuum_chunk_total']),(1,12))
        server._track_continuum_chunk(job,3,40)
        server._track_continuum_chunk(job,1,16)
        server._track_continuum_chunk(job,6,16)
        self.assertEqual(job['continuum_chunk'],2)
        extended=dict(continuum_run='r',continuum_prompts=['a']*12,steps=16,continuum_prefix_chunks=6)
        server._track_continuum_chunk(extended,1,16)
        self.assertEqual(extended['continuum_chunk'],7)
        doubled=dict(continuum_run='r',continuum_prompts=['a']*12,steps=8)
        for step in (1,16,1,5): server._track_continuum_chunk(doubled,step,16)
        server._track_continuum_chunk(doubled,1,3)
        self.assertEqual(doubled['continuum_chunk'],2)
        single=dict(continuum_run='r',continuum_prompts=['a'],steps=16)
        server._track_continuum_chunk(single,1,16)
        self.assertNotIn('continuum_chunk',single)

    def test_extendable_continuum_skips_spectrum_and_saves_sections(self):
        job=dict(id='keep',prompt='Test',duration=5,width=864,height=480,steps=12,seed=7,
                 h3_models=DEFAULT_MODELS,continuum_run='keep',continuum_extendable=True)
        with patch.object(Path,'read_text',return_value='{"spectrum_enabled": true}'):
            graph=continuum.build(job)
        self.assertFalse(continuum.has_spectrum(graph))
        self.assertFalse(continuum.has_spectrum(job['continuum_base_graph']))
        self.assertEqual(graph['c_sample']['inputs']['run_storage'],'Save + Auto Resume')
        self.assertEqual(broken_links(graph),[])
        self.assertEqual(graph['9']['inputs']['model'],graph['c_sample']['inputs']['model'])

    def test_section_context_does_not_rewrite_saved_prefix(self):
        previous=['Original saved prompt']
        result=continuum.extend_prompts(previous,['Blue enters','Both fight'],'Red remains on the left')
        self.assertEqual(result[0],previous[0])
        self.assertEqual(previous,['Original saved prompt'])
        self.assertEqual(result[1:],["Red remains on the left\n\nBlue enters","Red remains on the left\n\nBoth fight"])
        for additions in ([],['  '],['good',''],['one\n---\ntwo']):
            with self.assertRaises(ValueError): continuum.extend_prompts([],additions)
        with self.assertRaises(ValueError): continuum.extend_prompts(['old']*15,['one','two'])

    def test_continuum_keeps_model_patch_dependencies_and_audio_vae(self):
        job=dict(id='12345678',prompt='A cloud',width=864,height=480,duration=5,
                 steps=10,seed=7,h3_models=DEFAULT_MODELS,continuum_run='test',
                 first_frame_name='portrait.png',
                 continuum_prompts=['Look at the mountain\n---\nKeep the same valley','Step onto the path'])
        with patch('lib.comfy.apply_spectrum',side_effect=lambda g, **kwargs:g):
            graph=continuum.build(job)
        self.assertEqual(broken_links(graph),[])
        self.assertEqual(graph['c_audio']['inputs']['vae'],['24',0])
        self.assertEqual(graph['c_first']['inputs']['image'],'portrait.png')
        self.assertEqual(graph['c_sample']['inputs']['run_storage'],'Save + Auto Resume')
        self.assertEqual(json.loads(graph['c_sample']['inputs']['sequence_prompt']),job['continuum_prompts'])
        self.assertEqual(graph['c_sample']['inputs']['chunks'],2)
        job['continuum_continuity']='strong'
        with patch('lib.comfy.apply_spectrum',side_effect=lambda g, **kwargs:g): strong=continuum.build(job)
        self.assertEqual(strong['c_sample']['inputs']['continuity'],'Strong — 39 frames (Experimental)')
        job['continuum_prompts']=['Scene']*17
        with self.assertRaises(ValueError): continuum.build(job)


class DirectorContinuumQueue(unittest.IsolatedAsyncioTestCase):
    def env(self):
        from typing import Optional
        async def capabilities(): return {'continuum_ready':True}
        tree=ast.parse((Path(__file__).parents[1]/'server.py').read_text(encoding='utf-8'))
        fn=next(n for n in tree.body if isinstance(n,ast.AsyncFunctionDef) and n.name=='_queue_cinema_seamless')
        queued=[]
        body=SimpleNamespace(seamless_backend='continuum',continuum_max_chunks=16,duration=5,quality='480',aspect='16:9',steps=12,seed=7,sampler='res_multistep',scheduler='simple')
        ns={'asset_references':asset_references,'local_quality':local_quality,'CinemaProduceBody':SimpleNamespace,'Optional':Optional,'HTTPException':HTTPException,'workflow_capabilities':capabilities,
            'continuum':continuum,'cinema':SimpleNamespace(clip_seconds=cinema.clip_seconds,group_seamless_takes=lambda parsed,prompts,pack:[(parsed,prompts)]),
            'resolve_size':lambda *a:(864,480),'normalize_quality':lambda q:q,'time':time,'uuid':uuid,
            '_lora_src_for_shot':lambda *a:({},None),'_with_lora_preset':lambda src,steps,sampler,scheduler,graph:(steps,sampler,scheduler),
            '_lora_fields':lambda src:{},'apply_selected_triggers':lambda text,**kw:text,
            'h3_models':SimpleNamespace(resolve=lambda mode:{'unet':mode}),'_sage_mode':lambda body:'disabled',
            '_normalize_post_pass':lambda x:'','_voice_refs_from_hits':lambda hits:[],
            '_lock':asyncio.Lock(),'_jobs':queued,'_save_jobs':lambda:None,'slog':SimpleNamespace(info=lambda *a,**kw:None)}
        exec(compile(ast.Module(body=[fn],type_ignores=[]),'director-queue','exec'),ns)
        return ns, body, queued

    async def test_continuum_reroll_reuses_saved_face_lock_reference(self):
        import server
        source = {
            'id': 'face-run', 'status': 'done', 'mode': 'continuum',
            'continuum_run': 'saved-run', 'continuum_prompts': ['one', 'two', 'three'],
            'continuum_face_lock_refs': ['portrait.png'], 'prompt': 'Keep the same person',
            'continuum_chunk_seconds': 4, 'aspect': '16:9', 'quality': '608',
            'seed': 7, 'steps': 12, 'sampler': 'res_multistep', 'scheduler': 'simple',
        }
        queued = SimpleNamespace(jobs=[{'id': 'reroll-job'}])
        with patch('server._clip_record', return_value=source), \
             patch('server.generate', new=AsyncMock(return_value=queued)) as generate:
            result = await server.continuum_reroll_job('face-run', server.ContinuumRerollBody(chunk=3))

        request = generate.await_args.args[0]
        self.assertIs(result, queued)
        self.assertEqual(request.continue_from_job_id, 'face-run')
        self.assertEqual(request.continuum_reroll_from_chunk, 3)
        self.assertEqual(request.ref_images, ['portrait.png'])
        self.assertEqual(request.ref_role, 'face')

    async def test_resolved_scene_bindings_reach_director_job_and_reference_model(self):
        ns, body, queued = self.env()
        plans=[{'prompt':'Actor enters','ref_images':['actor.png'],'hits':[]},
               {'prompt':'Actor sits','ref_images':['actor.png','place.png'],'hits':[]}]
        result=await ns['_queue_cinema_seamless'](body=body,parsed=[{},{}],prompts=['one','two'],lib={'film_id':'test'},audio={},cinema_batch='test',silent=True,purpose='test',reference_plans=plans)
        job=result['jobs'][0]
        self.assertEqual(job['mode'],'continuum')
        self.assertEqual(job['lane'],'director')
        self.assertEqual(job['h3_models']['unet'],'ref2va')
        self.assertEqual(job['ref_images'],['actor.png','place.png'])
        self.assertEqual(job['continuum_ref_assignments'],{'actor.png':[1,2],'place.png':[2]})
        self.assertEqual(job['continuum_reference_size'],'Match Output')
        self.assertEqual(job['native_context_chunks'],2)
        self.assertEqual(len(queued),1)

    async def test_json_story_order_and_cross_take_handoff(self):
        ns, body, queued = self.env()
        shots = [dict(id='look',take_index=2,mode='t2v'),
                 dict(id='step',take_index=2,mode='continue'),
                 dict(id='climb',take_index=1,mode='continue'),
                 dict(id='cutaway',take_index=3,mode='t2v')]
        prompts = ['Look at the mountain','Step onto the path','Climb the same path','New view of the summit']
        plans = [dict(prompt=p, ref_images=['actor.png'], hits=[]) for p in prompts]
        result = await ns['_queue_cinema_seamless'](body=body,parsed=shots,prompts=prompts,
            lib={},audio={},cinema_batch='story',silent=True,purpose='test',reference_plans=plans)
        first, second, cut = result['jobs']
        self.assertEqual([p for j in result['jobs'] for p in j['continuum_prompts']], prompts)
        self.assertEqual(second['continue_from'],first['id'])
        self.assertEqual(second['continuity_method'],'last_frame_handoff')
        self.assertIsNone(cut['continue_from'])
        self.assertEqual(second['continuum_scene_ids'],['climb'])

    async def test_per_scene_references_reach_fixed_slots_with_a_starting_frame(self):
        ns, body, _ = self.env()
        body.continuum_reference_size = 'Max Identity'
        plans = [dict(prompt='<Picture 1> enters.', ref_images=['a.png'], hits=[{'id':'a'}]),
                 dict(prompt='@R1 stops beside <Picture 2>.', ref_images=['c.png','a.png'], hits=[{'id':'c'}])]
        result = await ns['_queue_cinema_seamless'](body=body,
            parsed=[dict(mode='t2v',first_frame_name='opening.png'),dict(mode='continue')],
            prompts=['one','two'],lib={},audio={},cinema_batch='refs',silent=True,purpose='test',reference_plans=plans)
        job = result['jobs'][0]
        self.assertEqual(job['ref_images'], ['a.png','c.png'])
        self.assertEqual(job['continuum_prompts'], ['@R1 enters.', '@R2 stops beside @R1.'])
        self.assertEqual(job['first_frame_name'], 'opening.png')
        self.assertEqual(job['continuum_reference_size'], 'Max Identity')

    async def test_single_continuation_uses_its_explicit_previous_scene(self):
        ns, body, _ = self.env()
        args = dict(body=body,parsed=[dict(id='climb',mode='continue')],prompts=['Climb'],
                    lib={},audio={},cinema_batch='story',silent=True,purpose='test',
                    reference_plans=[dict(prompt='Climb',ref_images=[],hits=[])])
        result = await ns['_queue_cinema_seamless'](**args,parent_job_ids=['previous-clip'])
        self.assertEqual(result['jobs'][0]['continue_from'],'previous-clip')
        with self.assertRaises(HTTPException):
            await ns['_queue_cinema_seamless'](**args)

    async def test_memory_limited_pack_preserves_starting_guide_and_parent(self):
        ns, body, _ = self.env()
        body.continuum_max_chunks = 1
        result = await ns['_queue_cinema_seamless'](body=body,
            parsed=[dict(id='start',mode='t2v',first_frame_name='armor.png'),dict(id='next',mode='continue')],
            prompts=['Start on terrace','Walk toward arch'],lib={},audio={},cinema_batch='hd',
            silent=False,purpose='test',reference_plans=[dict(prompt=p,ref_images=[],hits=[])
                for p in ['Start on terrace','Walk toward arch']])
        first, second = result['jobs']
        self.assertEqual(first['first_frame_name'],'armor.png')
        self.assertEqual(second['continue_from'],first['id'])
        self.assertEqual([j['continuum_scene_ids'] for j in result['jobs']],[['start'],['next']])

    async def test_handoff_resolves_last_frame_and_does_not_restart_without_it(self):
        from unittest.mock import AsyncMock
        resolve = AsyncMock(return_value='previous-last-frame.png')
        job = dict(mode='continuum',continue_from='previous')
        await continuum.prepare_director_handoff(job,resolve)
        self.assertEqual(job['first_frame_name'],'previous-last-frame.png')
        resolve.assert_awaited_once_with(job)
        await continuum.prepare_director_handoff(dict(mode='continuum'),resolve)
        self.assertEqual(resolve.await_count,1)
        resumed = dict(mode='continuum',continue_from='previous',continuum_resume=True,first_frame_name='original-guide.png')
        await continuum.prepare_director_handoff(resumed,resolve)
        self.assertEqual(resolve.await_count,1)
        self.assertEqual(resumed['first_frame_name'],'original-guide.png')
        prompt_only = dict(mode='continuum',continue_from='previous',continuum_resume=True)
        await continuum.prepare_director_handoff(prompt_only,resolve)
        self.assertEqual(resolve.await_count,1)
        self.assertNotIn('first_frame_name',prompt_only)
        with self.assertRaises(RuntimeError):
            await continuum.prepare_director_handoff(job,AsyncMock(return_value=None))

    def test_chunk_limit_does_not_repeat_or_reorder_story_beats(self):
        shots = [dict(id=str(i),mode='continue' if i else 't2v') for i in range(18)]
        prompts = [f'Action {i}' for i in range(18)]
        groups = continuum.director_takes(shots,prompts)
        self.assertEqual([len(s) for s,p in groups],[16,2])
        self.assertEqual([p for s,ps in groups for p in ps],prompts)
        with self.assertRaises(ValueError): continuum.director_takes(shots,prompts[:-1])

    async def test_chapter_sequence_keeps_six_distinct_prompts_and_only_first_starting_image(self):
        ns, body, _ = self.env()
        body.continuum_grouping = 'chapter'
        shots = [dict(id=str(i), chapter='Heaven', take_index=i+1, mode='t2v', first_frame_name=f'guide{i}.png') for i in range(6)]
        prompts = [f'Unique action {i}.' for i in range(6)]
        result = await ns['_queue_cinema_seamless'](body=body, parsed=shots, prompts=prompts,
            lib={}, audio={}, cinema_batch='chapter', silent=False, purpose='test',
            reference_plans=[dict(prompt=p,ref_images=[],hits=[]) for p in prompts])
        self.assertEqual(len(result['jobs']), 1)
        job = result['jobs'][0]
        self.assertEqual(job['planned_duration'], 30)
        self.assertEqual(job['native_context_chunks'], 6)
        self.assertEqual(job['first_frame_name'], 'guide0.png')
        self.assertEqual(job['continuum_ignored_guides'], ['1','2','3','4','5'])
        self.assertEqual(job['continuum_scene_ids'], [str(i) for i in range(6)])
        for i, prompt in enumerate(job['continuum_prompts']):
            self.assertIn(prompts[i], prompt)
        self.assertEqual(shots[5]['first_frame_name'], 'guide5.png')  # no saved-scene mutation

    def test_chapter_grouping_never_merges_chapters_and_keeps_sixteen_chunk_limit(self):
        shots = [dict(chapter='A',mode='t2v',take_index=i) for i in range(17)] + [dict(chapter='B',mode='t2v')]
        prompts = [f'Action {i}' for i in range(18)]
        groups = continuum.director_takes(shots, prompts, grouping='chapter')
        self.assertEqual([len(s) for s,p in groups], [16,1,1])
        self.assertEqual([p for s,ps in groups for p in ps], prompts)

    async def test_long_chapter_split_continues_previous_sequence_instead_of_restarting_from_another_guide(self):
        ns, body, _ = self.env()
        body.continuum_grouping = 'chapter'
        body.continuum_max_chunks = 2
        shots = [dict(id=str(i),chapter='A',mode='t2v',first_frame_name=f'guide{i}.png') for i in range(3)]
        prompts = ['first','second','third']
        result = await ns['_queue_cinema_seamless'](body=body,parsed=shots,prompts=prompts,
            lib={},audio={},cinema_batch='chapter-limit',silent=True,purpose='test',
            reference_plans=[dict(prompt=p,ref_images=[],hits=[]) for p in prompts])
        first,second = result['jobs']
        self.assertEqual(second['continue_from'],first['id'])
        self.assertIsNone(second['first_frame_name'])
        self.assertIn('2',second['continuum_ignored_guides'])
