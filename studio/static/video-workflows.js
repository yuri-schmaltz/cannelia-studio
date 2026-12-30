(() => {
  const $ = id => document.getElementById(id);
  let caps = {}, method = 'standard', chunks = 1, layout = 'single', segments = [''], context = '', reviewIntent = '', reviewResult = null, reviewBusy = false, reviewSeq = 0, continuity = 'balanced', referenceSize = 'Match Output';
  let sourceId = null, sourceMeta = null, extendable = true, continuationCheckKey = '', continuationCheckResult = null;
  try { method = localStorage.getItem('h3.videoWorkflowMethod') === 'continuum' ? 'continuum' : 'standard'; } catch {}
  try { extendable = localStorage.getItem('h3.continuumExtendable') !== '0'; } catch {}
  try { referenceSize = localStorage.getItem('h3.continuumReferenceSize') === 'Max Identity' ? 'Max Identity' : 'Match Output'; } catch {}
  const text = (tr, en) => window.h3Lang?.() !== 'tr' ? en : tr;
  function clearSemanticReview() {
    reviewSeq++;
    reviewResult = null;
    reviewBusy = false;
    const button = $('continuum-semantic-review');
    if (button) { button.disabled = false; button.textContent = text('Metin tutarlılığını denetle','Review prompt continuity'); }
    const output = $('continuum-semantic-result');
    if (output) { output.hidden = true; output.textContent = ''; }
  }
  function showSemanticReview(value, failed = false) {
    const output = $('continuum-semantic-result');
    if (!output) return;
    output.hidden = false;
    output.replaceChildren();
    if (value?.message) { output.textContent = value.message; return; }
    if (failed) {
      output.textContent = text('LLM incelemesi şu anda kullanılamıyor. Teknik devam kontrolünden bağımsızdır.','LLM review is currently unavailable. It is separate from the technical continuation check.');
      return;
    }
    const heading = document.createElement('strong');
    heading.textContent = value.status === 'review' ? text('Kontrol gerekli: ','Review suggested: ') : value.status === 'uncertain' ? text('Belirsiz: ','Uncertain: ') : text('Belirgin çelişki bulunmadı: ','No clear contradiction found: ');
    output.append(heading, document.createTextNode(value.summary));
    if (value.findings?.length) {
      const list = document.createElement('ul');
      for (const finding of value.findings) {
        const item = document.createElement('li');
        item.textContent = `${text('Bölüm','Section')} ${finding.section}: ${finding.issue}${finding.evidence ? ` — “${finding.evidence}”` : ''}`;
        list.append(item);
      }
      output.append(list);
    }
    const note = document.createElement('small');
    note.textContent = text('Yalnızca metin karşılaştırması; görüntü/ses denetlenmedi. Bu öneri promptu değiştirmez veya üretimi engellemez.','Text-only comparison; video/audio were not inspected. This advice does not change prompts or block generation.');
    output.append(note);
  }
  async function runSemanticReview() {
    const button = $('continuum-semantic-review');
    if (!button || reviewBusy) return;
    clearSemanticReview();
    reviewBusy = true;
    button.disabled = true;
    button.textContent = text('LLM inceliyor…','LLM reviewing…');
    const sequence = ++reviewSeq;
    const continuing = document.querySelector('#panel-mode-continue')?.classList.contains('hidden') === false;
    const planned = layout === 'segments' ? segments.map(value => value.trim()) : [String($('prompt')?.value || '').trim()];
    if (!planned.length || planned.some(value => !value)) {
      reviewBusy = false;
      button.disabled = false;
      button.textContent = text('Metin tutarlılığını denetle','Review prompt continuity');
      showSemanticReview({message:text('Preencha todos os prompts antes da revisão.','Fill every prompt before reviewing.')});
      return;
    }
    try {
      const response = await fetch('/api/continuation/review', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({source_job_id: continuing ? sourceId : null, prompts: planned, context,
          intent: String($('continuum-review-intent')?.value || reviewIntent).trim(),
          language: window.h3Lang?.() === 'tr' ? 'tr' : 'en'})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Review failed');
      if (sequence === reviewSeq) { reviewResult = data; showSemanticReview(data); }
    } catch {
      if (sequence === reviewSeq) { reviewResult = null; showSemanticReview(null, true); }
    } finally {
      if (sequence === reviewSeq) {
        reviewBusy = false;
        button.disabled = false;
        button.textContent = text('Metin tutarlılığını denetle','Review prompt continuity');
      }
    }
  }
  window.getVideoWorkflowPayload = () => ({continuation_method:method,
    continuum_context:context, continuum_continuity:continuity, continuum_extendable:extendable, continuum_chunks:layout==='segments'?segments.length:chunks,
    ...(method==='continuum'?{continuum_reference_size:referenceSize}:{}),
    ...(method==='continuum' && layout==='segments'?{continuum_segment_prompts:segments.map(p=>p.trim())}:{})});
  window.getContinuumMainPrompt = () => method==='continuum' && layout==='segments' ? segments[0]?.trim() : null;
  window.openContinuumSections = (prompts = null, sharedContext = null) => {
    if (prompts && (!prompts.length || prompts.length > 16)) return false;
    clearSemanticReview();
    if (prompts) {
      segments = prompts.slice();
    } else if (segments.length === 1 && !segments[0].trim()) {
      segments = Array.from({ length: 6 }, (_, index) => index === 0 ? ($('prompt')?.value || '') : '');
    }
    if (typeof sharedContext === 'string') context = sharedContext;
    method = 'continuum';
    layout = 'segments';
    render();
    return true;
  };
  /** Open one Continuum-sized part (≤16). Returns {ok, partIndex, partCount} or false. */
  window.openContinuumPart = (transfer) => {
    if (!transfer || typeof transfer !== 'object') return false;
    const parts = Array.isArray(transfer.parts) && transfer.parts.length
      ? transfer.parts
      : [{
          part_index: 1,
          part_count: 1,
          continuum_segment_prompts: transfer.continuum_segment_prompts || [],
        }];
    const wanted = Math.max(1, Math.min(parts.length, Number(transfer.active_part_index) || 1));
    const part = parts[wanted - 1];
    const prompts = part?.continuum_segment_prompts || [];
    if (!prompts.length || prompts.length > 16) return false;
    const ok = window.openContinuumSections(prompts, transfer.continuum_context || '');
    if (!ok) return false;
    return { ok: true, partIndex: wanted, partCount: parts.length, dropped: !!transfer.dropped_stages };
  };
  window.setContinuumSharedContext = (value) => {
    context = String(value || '');
    clearSemanticReview();
    if ($('continuum-context')) $('continuum-context').value = context;
  };
  window.getDirectorContinuumBackend = () => "continuum";
  window.isDirectorContinuumReady = () => caps.continuum_ready === true;
  window.canSetContinueReferences = () => !(method==='continuum' && sourceMeta?.continuum_run);
  function updateTotal() {
    if($('continue-reference-inputs')) $('continue-reference-inputs').hidden=!window.canSetContinueReferences();
    const target=$('continuum-total');if(!target)return;
    const check=$('continuation-check');
    const continuing=document.querySelector('#panel-mode-continue')?.classList.contains('hidden')===false;
    if(check){
      check.hidden=!continuing;
      if(!continuing){continuationCheckKey='';continuationCheckResult=null;}
      if(continuing){
        if(!sourceId){continuationCheckKey='';continuationCheckResult=null;check.className='muted';check.textContent=text('Kaynak işi seçerek teknik devam kontrolü yap.','Select a source job for the technical continuation check.');}
        else {
          const key=`${sourceId}|${method}`;
          if(key!==continuationCheckKey){
            continuationCheckKey=key;
            continuationCheckResult=null;
            check.className='muted';check.textContent=text('Devam kaydı denetleniyor…','Checking continuation source…');
            fetch(`/api/jobs/${encodeURIComponent(sourceId)}/continuation-check?method=${encodeURIComponent(method)}`)
              .then(async response=>{const data=await response.json();if(!response.ok)throw Error(data.detail||'Check failed');return data;})
              .then(data=>{if(continuationCheckKey!==key)return;continuationCheckResult=data;updateTotal();})
              .catch(()=>{if(continuationCheckKey!==key)return;continuationCheckResult={ready:false, unavailable:true};updateTotal();});
          }
          if(continuationCheckResult){
            const data=continuationCheckResult;
            check.className=data.ready?'continuation-check-ok':'continuation-check-warn';
            check.textContent=data.unavailable
              ? text('Teknik kontrol şu anda kullanılamıyor. Üretimden önce yeniden denenecek.','Technical check is unavailable. It will be retried before generation.')
              : (data.ready?'✓ ':'⚠ ')+data.reason;
          }
        }
      }
    }
    const selected=document.querySelector('#dur-chips .chip.on');
    let seconds=Number(selected?.dataset.dur)||5;
    if(continuing && sourceMeta?.continuum_chunk_seconds)seconds=sourceMeta.continuum_chunk_seconds;
    for(const id of ['continuum-context','continuum-continuity','continuum-extendable']){
      const control=$(id);if(control)control.disabled=continuing && !!sourceMeta?.continuum_run;
    }
    if(continuing && sourceMeta?.continuum_run){
      context=sourceMeta.continuum_context || ''; continuity=sourceMeta.continuum_continuity || 'balanced';
      if($('continuum-context'))$('continuum-context').value=context;
      if($('continuum-continuity'))$('continuum-continuity').value=continuity;
    }
    const count=layout==='segments'?segments.length:chunks;
    if(continuing && sourceMeta?.continuum_prompts){
      const old=sourceMeta.continuum_prompts.length*seconds;
      target.textContent=`${old} ${text('sn mevcut','s existing')} + ${count*seconds} ${text('sn yeni','s new')} = ${old+count*seconds} ${text('sn toplam','s total')}`;
      return;
    }
    target.textContent=`${count} ${text('bölüm','sections')} × ${seconds} ${text('sn','s')} = ${count*seconds} ${text('sn','s')}${continuing?text(' yeni içerik; önceki diziye eklenir.',' of new content; appended to the previous sequence.'):''}`;
  }
  function render() {
    const legacyAudio=$('continue-audio-continuity')?.closest('label');
    if(legacyAudio)legacyAudio.hidden=method==='continuum';
    const host = $('video-workflow-controls');
    if (!host) return;
    const sectionMode = method==='continuum' && layout==='segments';
    if ($('prompt')) $('prompt').hidden=sectionMode;
    if ($('btn-prompt-rewrite')) $('btn-prompt-rewrite').hidden=sectionMode;
    host.closest('.zone-prompt')?.classList.toggle('has-continuum-sections',sectionMode);
    host.innerHTML = `<div class="continuum-heading"><strong>Continuum <small>${text('Deneysel','Experimental')}</small></strong>
      <label class="continuum-toggle"><input id="h3-continuum-toggle" type="checkbox" ${method==='continuum'?'checked':''} ${caps.continuum_ready?'':'disabled'}><span>${method==='continuum'?'ON':'OFF'}</span></label></div>
      <div ${method==='continuum'?'':'hidden'}>
        <div class="continuum-layout"><button type="button" data-layout="single" class="chip ${layout==='single'?'on':''}">${text('Tek prompt','Single prompt')}</button><button type="button" data-layout="segments" class="chip ${layout==='segments'?'on':''}">${text('Bölüm bölüm','Per section')}</button></div>
        ${layout==='single'?`<label>${text('Bölüm sayısı','Sections')} <input id="h3-continuum-chunks" type="number" min="1" max="16" value="${chunks}"></label>`:`<div id="continuum-segments"></div><button type="button" id="continuum-add" class="btn-secondary" ${segments.length>=16?'disabled':''}>+ ${text('Bölüm ekle','Add section')}</button>`}
        <details class="continuum-advanced"><summary>${text('Tutarlılık ayarları','Continuity settings')}</summary>
          <label>${text('Ortak karakter ve ortam','Shared characters and setting')}<textarea id="continuum-context" rows="3"></textarea></label>
          <label>${text('Bu devamda korunacak/değişecek niyet (yalnızca inceleme)','Intent to preserve/change in this continuation (review only)')}<textarea id="continuum-review-intent" rows="2" maxlength="8000"></textarea></label>
          <label>${text('Geçiş bağlamı','Transition context')}<select id="continuum-continuity"><option value="balanced">${text('Dengeli · 22 kare','Balanced · 22 frames')}</option><option value="strong">${text('Güçlü · 39 kare (deneysel)','Strong · 39 frames (experimental)')}</option></select></label>
          <label>${text('Referans boyutu','Reference size')}<select id="continuum-reference-size"><option value="Match Output">Match Output</option><option value="Max Identity">Max Identity</option></select><small class="muted">${text('Max Identity referans ayrıntısını artırabilir; bellek ve süre maliyeti ölçüme bağlıdır.','Max Identity may preserve more reference detail; memory and render-time costs depend on the shot.')}</small></label>
          <label class="continuum-extendable"><input id="continuum-extendable" type="checkbox" ${extendable?'checked':''}> ${text('Sonradan uzatılabilir kaydet','Save so it can be extended later')}
            <small class="muted">${text('Açıkken bu iş Spectrum olmadan üretilir. Kapalıyken Spectrum ayarı kullanılır ve daha hızlı olabilir, ama video Continuum ile uzatılamaz.','When on, this run skips Spectrum. When off, your Spectrum setting is used and may be faster, but the video cannot be extended with Continuum.')}</small></label>
        </details>
        <button type="button" id="continuum-semantic-review" class="btn-secondary" ${reviewBusy?'disabled':''}>${reviewBusy?text('LLM inceliyor…','LLM reviewing…'):text('Metin tutarlılığını denetle','Review prompt continuity')}</button>
        <div id="continuum-semantic-result" class="muted" role="status" aria-live="polite" ${reviewResult?'':'hidden'}></div>
        <p id="continuum-total" class="muted"></p>
        <p id="continuation-check" class="muted" hidden></p>
      </div>
      `;
    $('h3-continuum-toggle').onchange=e=>{clearSemanticReview();method=e.target.checked?'continuum':'standard';try { localStorage.setItem('h3.videoWorkflowMethod', method); } catch {} render();};
    host.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{
      clearSemanticReview();
      if(b.dataset.layout==='segments' && layout==='single' && segments.length===1 && !segments[0].trim()) segments[0]=$('prompt')?.value || '';
      layout=b.dataset.layout;render();
    });
    const count=$('h3-continuum-chunks');
    if(count)count.onchange=e=>{chunks=Math.max(1,Math.min(16,Number(e.target.value)||1));e.target.value=chunks;updateTotal();};
    const cards=$('continuum-segments');
    if(cards)segments.forEach((prompt,i)=>{
      const card=document.createElement('div');card.className='continuum-segment';
      const title=document.createElement('label');title.textContent=`${text('Bölüm','Section')} ${i+1}`;
      const area=document.createElement('textarea');area.value=prompt;area.rows=3;area.placeholder=text('Bu bölümde ne olacak?','What happens in this section?');area.setAttribute('aria-label',title.textContent);
      const remove=document.createElement('button');remove.type='button';remove.className='btn-secondary';remove.textContent=text('Kaldır','Remove');remove.disabled=segments.length===1;remove.onclick=()=>{clearSemanticReview();segments.splice(i,1);render();};
      card.append(title,area,remove);cards.append(card);
      area.oninput=e=>{segments[i]=e.target.value;clearSemanticReview();};
    });
    if($('continuum-add'))$('continuum-add').onclick=()=>{if(segments.length<16){clearSemanticReview();segments.push('');render();}};
    $('continuum-context').value=context;
    $('continuum-context').oninput=e=>{context=e.target.value;clearSemanticReview();};
    $('continuum-review-intent').value=reviewIntent;
    $('continuum-review-intent').oninput=e=>{reviewIntent=e.target.value;clearSemanticReview();};
    $('continuum-semantic-review').onclick=runSemanticReview;
    if(reviewResult)showSemanticReview(reviewResult);
    $('continuum-continuity').value=continuity;
    $('continuum-continuity').onchange=e=>{continuity=e.target.value;};
    $('continuum-reference-size').value=referenceSize;
    $('continuum-reference-size').onchange=e=>{referenceSize=e.target.value;try{localStorage.setItem('h3.continuumReferenceSize',referenceSize);}catch{}};
    $('continuum-extendable').onchange=e=>{extendable=e.target.checked;try{localStorage.setItem('h3.continuumExtendable',extendable?'1':'0');}catch{}};
    updateTotal();
  }
  document.addEventListener('change',e=>{if(e.target.id==='cinema-seamless-toggle')render();});
  async function syncSource() {
    const id=$('continue-source')?.value || null;
    if(id===sourceId)return;
    clearSemanticReview();
    sourceId=id;sourceMeta=null;updateTotal();
    if(!id)return;
    try { const response=await fetch(`/api/jobs/${encodeURIComponent(id)}`);const data=response.ok?await response.json():null;
      if(sourceId===id){sourceMeta=data;updateTotal();}
    } catch {}
  }
  document.addEventListener('change',e=>{if(e.target.id==='continue-source')syncSource();});
  document.addEventListener('input',e=>{if(e.target.id==='prompt')clearSemanticReview();});
  document.addEventListener('click',()=>requestAnimationFrame(()=>{syncSource();updateTotal();}));
  document.addEventListener('h3-lang',render);
  document.addEventListener('h3-workspace',render);
  let capabilityTimer;
  async function refreshCapabilities() {
    try {
      const response = await fetch('/api/video-workflows');
      if (!response.ok) throw Error('Capability check failed');
      const data = await response.json();
      // A busy backend can temporarily time out. Do not revoke known support.
      caps = {...data, continuum_ready: Boolean(caps.continuum_ready || data.continuum_ready)};
      render(); document.dispatchEvent(new Event('h3-video-workflows'));
    } catch {}
    if (!caps.continuum_ready) capabilityTimer = setTimeout(refreshCapabilities, 5000);
  }
  window.addEventListener('pagehide', () => clearTimeout(capabilityTimer));
  render(); void refreshCapabilities();
})();
