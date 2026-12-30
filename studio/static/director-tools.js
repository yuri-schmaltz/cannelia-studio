window.createDirectorTools = function createDirectorTools(api) {
  const get=api.get;
  const esc=api.escape;
  const $=id=>document.getElementById(id);
  const w=k=>window.t('film.ws.'+k);
  const groups=['characters','creatures','vehicles','locations'].map(k=>[k,k]);
  const assets=()=>groups.flatMap(([k])=>(get()[k]||[]).map(a=>({...a,kind:k.slice(0,-1)})));
  const snapshot=a=>{
    const snap=structuredClone(a);
    const parent=assets().find(x=>x.id===a.identity_id && x.id!==a.id);
    if(parent) snap.identity_reference=parent;
    return snap;
  };
  const history=[];
  let last,filmId,working=false;
  const capture=()=>JSON.stringify({shots:get().shots,chapters:get().chapters});
  function sync(reset=false) {
    if(!get().film_id) return;
    if(reset||filmId!==get().film_id){
      filmId=get().film_id;
      history.length=0;
      last=capture();
    }
    const undoButton=$('film-undo');
    if(undoButton) undoButton.disabled=!history.length;
  }
  function saved(){
    sync();
    const next=capture();
    if(last && last!==next){
      history.push(last);
      if(history.length>30)history.shift();
    }
    last=next;
    sync();
  }
  function check(fid) {
    if(fid!==get().film_id) throw Error('O filme ativo mudou. Abra novamente.');
  }
  function dialog(title,content) {
    const d=document.createElement('dialog');
    d.className='director-tool';
    d.innerHTML=`<div class="tool-head"><strong>${esc(title)}</strong><button class="btn-ghost" data-close>Fechar ×</button></div>${content}`;
    document.body.append(d);
    d.querySelector('[data-close]').onclick=()=>d.close();
    d.onclose=()=>d.remove();
    d.showModal();
    return d;
  }
  function invalidate(s) {
    s.review='draft'; s.approved_signature=''; s.selected_job='';
  }
  async function commit(change,undo=false) {
    if(working) throw Error('Aguarde o salvamento.');
    const fid=get().film_id, before=capture();
    working=true;
    try {
      change();
      if(undo) last=capture();
      await api.save();
      if(undo){history.pop();sync();}
    } catch(e) {
      if(fid===get().film_id){
        Object.assign(get(),JSON.parse(before));
        last=before;api.render();
      }
      throw e;
    } finally {working=false;}
  }
  function refFields(s) {
    const film=get();
    return `<h3>${esc(w('references'))}</h3><label class="film-import">${esc(w('uploadFrame'))}<input type="file" accept="image/png,image/jpeg,image/webp" data-film="frame" hidden></label>${s.first_frame_name ? `<img class="tool-frame" alt="Quadro inicial" src="/api/refs/${encodeURIComponent(s.first_frame_name)}"><small>${esc(s.first_frame_name)}</small><button data-film="clear-frame">${esc(w('removeFrame'))}</button>` : ''}      ${!Array.isArray(s.bindings) ? `<p class="film-warning">${esc(w('legacyBindings'))}</p><button data-film="explicit">${esc(w('pickReferences'))}</button>` : ''}
      ${groups.map(([key,label])=>`<fieldset><legend>${esc(w(label))}</legend>${(film[key]||[]).map(a=>{
        const b=s.bindings?.find(b=>b.asset_id===a.id), snap=b?.snapshot||a, ims=snap.images||[];
        const pref=b?.view_pref||(Array.isArray(b?.files)&&b.files.length?'manual':'auto');
        const prefSelect=(key==='characters'||key==='creatures')?`<label class="film-ref-pref">${esc(w('refSelect'))}<select data-view-pref="${esc(a.id)}">
          <option value="manual" ${pref==='manual'?'selected':''} disabled>Manual</option><option value="auto" ${pref==='auto'?'selected':''}>${esc(w('refAuto'))}</option>
          <option value="face_close" ${pref==='face_close'?'selected':''}>${esc(w('refFace'))}</option>
          <option value="front_full" ${pref==='front_full'?'selected':''}>${esc(w('refFront'))}</option>
          <option value="back_full" ${pref==='back_full'?'selected':''}>${esc(w('refBack'))}</option>
        </select>${b?.resolved_view_role||b?.selection_reason?`<small class="muted">${esc(b.resolved_view_role||'')} · ${esc(b.selection_reason||'')}</small>`:''}</label>`:'';
        const autoPick=b&&pref!=='manual'&&(!b.files||b.files.length<=1);
        return `<div class="film-asset"><label><input type="checkbox" data-asset="${esc(a.id)}" ${b?'checked':''} ${!Array.isArray(s.bindings)?'disabled':''}>${esc(a.name)}${a.appearance&&a.appearance!=='Ana görünüm'?` · ${esc(a.appearance)}`:''}</label>${b?`${prefSelect}<div class="film-ref-images">${snap.identity_reference?.images?.[0]?`<label><img src="${esc(snap.identity_reference.images[0].url||'/api/refs/'+encodeURIComponent(snap.identity_reference.images[0].file))}" alt="${esc(w('mainFace'))}"><small>${esc(w('mainFace'))}</small></label>`:''}${ims.map(im=>`<label><img src="${esc(im.url||'/api/refs/'+encodeURIComponent(im.file))}" alt="${esc(im.name||a.name)}"><input type="checkbox" data-ref="${esc(im.file)}" data-owner="${esc(a.id)}" ${autoPick?((b.files||[])[0]===im.file?'checked':''):(!b.files||b.files.includes(im.file)?'checked':'')}><small>${esc(window.assetReferenceLabel?.(im)||im.name||im.file)}${im.view_role?` · ${esc(im.view_role)}`:''}</small></label>`).join('')}</div>${!ims.length?`<p class="film-warning">${esc(w('missingReference'))}</p>`:''}<small>${esc(w(b.snapshot?'referenceLocked':'referencePending'))}</small><button data-refresh="${esc(a.id)}">${esc(w('refreshReferences'))}</button>`:''}</div>`;
      }).join('') || `<p>${esc(w('noCards'))} <button type="button" data-action="library">${esc(w('library'))}</button> ${esc(w('addToFilm'))}</p>`}</fieldset>`).join('')}`;
  }
  function references(s) {
    const fid=get().film_id, draft=structuredClone(s);
    const d=dialog('Scene references',`<div class="film-inspector"></div><div class="tool-head"><button data-action="library">Library</button><button data-action="preview">Preview</button>évia das referências</button><button data-action="apply">Salvar referências</button></div>`);
    const panel=d.querySelector('.film-inspector');
    const draw=()=>{const y=panel.scrollTop;panel.innerHTML=refFields(draft);panel.scrollTop=y;};
    draw();
    d.onchange=async e=>{
      const el=e.target;
      try{
        if(el.dataset.film==='frame'){
          const file=el.files[0];if(!file)return;
          const data=new FormData();data.append('file',file);
          d.inert=true;
          const r=await fetch('/api/refs/upload',{method:'POST',body:data});
          const body=await r.json();
          if(!r.ok||!body.name)throw Error(body.detail||'Falha no envio.');
          draft.first_frame_name=body.name;
        }
        if(el.dataset.asset){
          const cards=assets();
          const a=cards.find(x=>x.id===el.dataset.asset);
          draft.bindings=(draft.bindings||[]).filter(b=>{
            const other=cards.find(x=>x.id===b.asset_id);
            if(!el.checked)return b.asset_id!==a.id;
            return (other?.identity_id||other?.id)!==(a.identity_id||a.id);
          });
          if(el.checked)draft.bindings.push({asset_id:a.id,view_pref:'auto',...(a.images?.length?{snapshot:snapshot(a)}:{})});
        }
        if(el.dataset.viewPref){
          const b=draft.bindings.find(x=>x.asset_id===el.dataset.viewPref);
          b.view_pref=el.value;
          delete b.files;
          delete b.selection_reason;
          delete b.resolved_view_role;
        }
        if(el.dataset.ref){
          const b=draft.bindings.find(x=>x.asset_id===el.dataset.owner);
          const files=b.files||(b.snapshot?.images||[]).map(im=>im.file);
          b.files=el.checked?[...new Set([...files,el.dataset.ref])]:files.filter(f=>f!==el.dataset.ref);
          b.view_pref='manual';
        }
        draw();
      }catch(err){alert(err.message);}finally{d.inert=false;}
    };
    d.onclick=async e=>{
      const el=e.target.closest('button');if(!el)return;
      const action=el.dataset.film||el.dataset.action;
      try{
        check(fid);
        if(action==='library'){d.close();api.library();return;}
        if(action==='clear-frame')draft.first_frame_name='';
        if(action==='explicit')draft.bindings=[];
        if(el.dataset.refresh){
          const b=draft.bindings.find(x=>x.asset_id===el.dataset.refresh);
          b.snapshot=snapshot(assets().find(a=>a.id===b.asset_id));delete b.files;b.view_pref='auto';
        }
        if(action==='preview'){
          await window.previewAssetReferences({prompt:draft.text,asset_bindings:draft.bindings??null,
            asset_film_id:fid,continuation:draft.mode==='continue',first_frame_name:draft.first_frame_name||null});
          return;
        }
        if(action==='apply'){
          if(JSON.stringify(draft)===JSON.stringify(s)){d.close();return;}
          const target=get().shots.find(x=>x.id===s.id);
          if(!target)throw Error('Cena indisponível.');
          await commit(()=>{
            if(Array.isArray(draft.bindings))target.bindings=draft.bindings;
            target.first_frame_name=draft.first_frame_name||'';
            invalidate(target);
          });
          d.close();return;
        }
        draw();
      }catch(err){alert(err.message);}
    };
  }
  function jobsFor(s,rows) {
    const seen=new Map();
    for(const j of rows){
      if(!j.id || (j.shot_id!==s.id && !j.continuum_scene_ids?.includes(s.id)) || (j.film_id&&j.film_id!==get().film_id) || (j.status&&j.status!=='done'))continue;
      if(!seen.has(j.id))seen.set(j.id,j);
    }
    return [...seen.values()];
  }
  async function review(initial) {
    const fid=get().film_id;
    const items=await api.gallery();
    check(fid);
    const list=get().shots;
    if(!list.length) throw Error('Adicione uma cena antes de revisar as tomadas.');
    const d=dialog('Revisão de tomadas',`<select aria-label="Cena">${list.map((s,i)=>`<option value="${esc(s.id)}">${i+1} · ${esc(api.chapter(s))} · ${esc((s.structured?.title||s.text||'').slice(0,55))}</option>`).join('')}</select><div class="take-content"></div>`);
    const picker=d.querySelector('select'),host=d.querySelector('.take-content');
    if(initial)picker.value=initial;
    function draw(){
      const s=list.find(x=>x.id===picker.value);
      const jobs=jobsFor(s,items);
      if(!jobs.length){host.textContent='Nenhuma tomada concluída para esta cena.';return;}
      const first=jobs.find(j=>j.id===s.selected_job)||jobs[0];
      const sides=[first,jobs.find(j=>j!==first)].filter(Boolean);
      host.innerHTML=`<div class="take-grid">${sides.map((j,i)=>`<div><select aria-label="Versão ${i?'B':'A'}">${jobs.map((job,n)=>`<option value="${esc(job.id)}" ${job===j?'selected':''}>${i?'B':'A'} · Tomada ${n+1} · ${esc(job.id.slice(0,8))}${job.id===s.selected_job?(s.review==='approved'?' ✓ Aprovada':' · Selecionada'):''}</option>`).join('')}</select><video controls playsinline preload="metadata"></video><button data-choice="review">Selecionar</button> <button data-choice="approved">Aprovar</button></div>`).join('')}</div>${sides.length===2?'<button data-play>Reproduzir juntas</button>':''}`;
      const videos=[...host.querySelectorAll('video')];
      host.querySelectorAll('select').forEach((sel,i)=>{
        function load(){videos[i].src='/api/gallery/'+encodeURIComponent(sel.value)+'/video';}
        sel.onchange=load;load();
      });
      if(videos.length===2){
        const [a,b]=videos;b.muted=true;
        host.querySelector('[data-play]').onclick=async()=>{
          a.currentTime=b.currentTime=0;
          try{await Promise.all(videos.map(v=>v.play()));}catch{videos.forEach(v=>v.pause());alert('Vídeo indisponível.');}
        };
        a.onpause=()=>b.pause();a.onseeked=()=>{b.currentTime=a.currentTime;};
      }
      host.querySelectorAll('[data-choice]').forEach(btn=>btn.onclick=async()=>{
        try{
          check(fid);
          const job=jobs.find(j=>j.id===btn.parentElement.querySelector('select').value);
          const target=get().shots.find(x=>x.id===s.id);
          if(!target||target.text!==s.text)throw Error('A cena mudou. Reabra a revisão.');
          if(btn.dataset.choice==='approved'){
            const result=await api.approveTake(s.id,job.id);
            await commit(()=>Object.assign(target,result.shot));
          } else {
            await commit(()=>Object.assign(target,{selected_job:job.id,review:'review',approved_signature:''}));
          }
          d.close();api.toast(btn.dataset.choice==='approved'?'Tomada aprovada':'Tomada selecionada');
        }catch(err){alert(err.message);}
      });
    }
    picker.onchange=draw;draw();
  }

  async function run(btn){
    const action=btn.dataset.tool;
    const id=btn.closest('.cinema-shot')?.dataset.id;
    const film=get(),s=film.shots.find(x=>x.id===id);
    const chapter=btn.closest('.cinema-chapter')?.dataset.chapter;
    if(action==='review')return review(id);
    if(action==='refs'&&s)return references(s);
    if(action==='library')return api.saveLibrary();
    if(action==='undo'&&history.length){
      const previous=JSON.parse(history.at(-1));
      return commit(()=>Object.assign(get(),previous),true);
    }
    if(action==='concat'){
      if(confirm('Build this chapter from the selected takes approved for every active scene?')) await api.concatChapter(chapter);
      return;
    }
    if(action==='takes'&&s){
      const count=Number(btn.parentElement.querySelector('[data-count]').value);
      if(confirm(`Enviar ${count} tomadas desta cena para a fila?`))await api.produceTakes(s,count);
      return;
    }
    if(action==='chapter-up'||action==='chapter-down'){
      const order=[...film.chapters];
      const a=order.indexOf(chapter),b=a+(action==='chapter-up'?-1:1);
      if(a<0||!order[b])return;
      await commit(()=>{
        [order[a],order[b]]=[order[b],order[a]];
        film.chapters=order;
        film.shots.sort((x,y)=>order.indexOf(api.chapter(x))-order.indexOf(api.chapter(y)));
      });
      return;
    }
    if(action==='up'||action==='down'){
      const list=film.shots.filter(x=>api.chapter(x)===chapter);
      const other=list[list.indexOf(s)+(action==='up'?-1:1)];
      if(!s||!other)return;
      const a=film.shots.indexOf(s),b=film.shots.indexOf(other);
      await commit(()=>{film.shots[a]=other;film.shots[b]=s;});
      return;
    }
  }
  document.addEventListener('click',async e=>{
    const btn=e.target.closest('button[data-tool]');
    if(!btn||btn.disabled)return;
    btn.disabled=true;
    try{await run(btn);}catch(err){api.toast(err.message);}
    finally{btn.disabled=false;sync();}
  });
  async function markdown(file){
    const fid=get().film_id;
    const r=await fetch('/api/cinema/markdown-preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:await file.text()})});
    const data=await r.json();
    if(!r.ok)throw Error(data.detail||'Could not read the script.');
    check(fid);
    const d=dialog('Import Markdown script',`<label>Title <input value="${esc(data.title)}"></label><p>${data.shots.length} shots · The script will open in a new film.</p><div class="outline">${data.shots.map((s,i)=>`<p>${i+1} · ${esc(s.chapter)} — ${esc(s.text)}</p>`).join('')}</div>${data.warnings.map(x=>`<p>${esc(x)}</p>`).join('')}<button data-create>Criar filme</button>`);
    d.querySelector('[data-create]').onclick=async()=>{
      try{
        check(fid);d.inert=true;
        data.title=d.querySelector('input').value.trim()||data.title;
        delete data.warnings;
        data.chapters=[...new Set(data.shots.map(s=>s.chapter))];
        await api.importFilm(data);d.close();
      }catch(err){alert(err.message);}finally{d.inert=false;}
    };
  }
  const button=(key,label,disabled=false)=>`<button type="button" class="btn-ghost" aria-label="${esc(key==="up"?"Mover cena para cima":key==="down"?"Mover cena para baixo":label)}" data-tool="${key}" ${disabled?'disabled':''}>${esc(label)}</button>`;
  function chapterControls(chapter){
    const chapters=get().chapters;
    if(chapters.length<2)return '';
    const i=chapters.indexOf(chapter);
    return button('chapter-up','↑ Chapter',i===0)+button('chapter-down','↓ Chapter',i===chapters.length-1);
  }
  function controls(s,i,n){
    return `<div class="director-scene-tools">
      ${button('up','↑',i===0)}${button('down','↓',i===n-1)}
      ${button('refs','Referências'+(s.bindings?.length?' · '+s.bindings.length:''))}
      <select data-count aria-label="Quantidade de tomadas"><option value="2">2 tomadas</option><option value="3">3 tomadas</option></select>
      ${button('takes','Generate',!s.text?.trim()||s.enabled===false)}
      ${button('review',s.review==='approved'?'✓ Aprovada':s.selected_job?'Selecionada':'Revisar')}</div>`;
  }
  return {controls,chapterControls,saved,sync,markdown,invalidate};
};
