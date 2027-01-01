/* Review is read-only; repairs are previews until explicitly applied. */
window.createPlanReview = function (api) {
  let report = null, preview = null, busy = false, baseline = '';
  const selected = new Set();
  const host = document.getElementById('cinema-plan-review');
  const actionsHost = document.getElementById('cinema-plan-review-actions');
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const t = k => window.t(`review.${k}`);
  const snapshot = () => JSON.stringify({...api.get(), updated_at: undefined});
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const error = data => { const key = String(isRecord(data) && data.detail || 'review.failed'); return window.t(key) || key; };
  async function post(path, body) {
    const r = await fetch(`/api/cinema/review${path}`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    let data;
    try { data = await r.json(); } catch { throw Error(t('failed')); }
    if (!r.ok) throw Error(error(data)); return data;
  }
  function validReport(data, shots) {
    return isRecord(data) && Array.isArray(shots) && typeof data.checkpoint === 'string' && data.checkpoint.length > 0
      && typeof data.semantic === 'boolean' && Array.isArray(data.issues)
      && data.issues.every(row => isRecord(row) && typeof row.shot_id === 'string'
        && shots.some(shot => shot.id === row.shot_id) && typeof row.message === 'string'
        && typeof row.evidence === 'string' && typeof row.repairable === 'boolean');
  }
  function validDraft(data, ids) {
    return isRecord(data) && typeof data.checkpoint === 'string' && data.checkpoint === report?.checkpoint
      && isRecord(data.patches) && Object.keys(data.patches).length === ids.length
      && ids.every(id => Object.prototype.hasOwnProperty.call(data.patches, id))
      && Object.entries(data.patches).every(([id, text]) => ids.includes(id) && typeof text === 'string' && text.trim());
  }
  function validApplied(data, film, ids) {
    return isRecord(data) && isRecord(data.cinema) && data.cinema.film_id === film.film_id
      && Array.isArray(data.cinema.shots) && Array.isArray(data.repaired)
      && data.repaired.length === ids.length && ids.every(id => data.repaired.includes(id))
      && data.cinema.shots.every(shot => isRecord(shot) && typeof shot.id === 'string');
  }
  function render() {
    if (!host && !actionsHost) return;
    const summary=host.parentElement?.querySelector('summary');
    if(summary)summary.textContent=t('title');
    if (report && snapshot() !== baseline) { report = null; preview = null; selected.clear(); }
    const rows = report?.issues || [];
    const shots = api.get().shots || [];
    if (actionsHost) {
      actionsHost.innerHTML = `<select class="btn-secondary review-action-select" data-review-choice aria-label="${esc(t('title'))}" ${busy?'disabled':''}><option value="" selected disabled>${esc(t('choose'))}</option><option value="basic">${esc(t('check'))}</option><option value="ai">${esc(t('ai'))}</option></select>${report?`<button type="button" class="btn-secondary" data-review="draft" ${busy||!selected.size?'disabled':''}>${esc(t('draft'))}</button>`:''}`;
    }
    if (!host) return;
    host.innerHTML = `${busy || report ? `<p role="status">${esc(busy?t('working'):rows.length?t('flagged').replace('{n}',String(rows.length)):t(report.semantic?'clear':'basicClear'))}</p>` : ''}
      ${rows.map(row=>{const s=shots.find(s=>s.id===row.shot_id);const i=shots.indexOf(s)+1;const msg=row.message.startsWith('review.')?window.t(row.message):row.message;return `<div class="plan-review-issue"><label><input type="checkbox" data-review-shot="${esc(row.shot_id)}" ${selected.has(row.shot_id)?'checked':''} ${busy||!row.repairable?'disabled':''}>${esc(t('shot').replace('{n}',String(i)))}: ${esc(msg)}</label>${row.evidence?`<blockquote>${esc(row.evidence)}</blockquote>`:''}</div>`;}).join('')}
      ${preview?`<h4>${esc(t('preview'))}</h4>${Object.entries(preview.patches).map(([id,text])=>`<details><summary>${esc(t('shot').replace('{n}',String(shots.findIndex(s=>s.id===id)+1)))}</summary><div class="plan-review-compare"><div><b>${esc(t('before'))}</b><pre>${esc(shots.find(s=>s.id===id)?.text)}</pre></div><div><b>${esc(t('after'))}</b><pre>${esc(text)}</pre></div></div></details>`).join('')}<div class="row-btns"><button type="button" data-review="apply" ${busy||!selected.size?'disabled':''}>${esc(t('apply'))}</button><button type="button" data-review="discard" ${busy?'disabled':''}>${esc(t('discard'))}</button></div>`:''}`;
    host.querySelectorAll?.('button').forEach(button=>button.classList.add('btn-secondary'));
  }
  host?.addEventListener('change', e => {
    const id = e.target.dataset.reviewShot;
    if (!id || busy) return;
    if (e.target.checked) selected.add(id); else selected.delete(id);
    preview = null; render();
  });
  async function onReviewAction(action) {
    if (!action || busy) return;
    if (action === 'basic' || action === 'ai' || action === 'draft') api.openReview?.();
    if (action === 'discard') { preview = null; render(); return; }
    busy = true; render();
    try {
      if (action === 'basic' || action === 'ai') {
        report=null; preview=null; selected.clear();
        await api.save();
        const start = snapshot();
        const result = await post('',{film_id:api.get().film_id,semantic:action==='ai',lang:'en',lora_names:api.get().active_lora_names||[]});
        if (snapshot() !== start) throw Error(t('stale'));
        if (!validReport(result, api.get().shots || [])) throw Error(t('invalidReview'));
        report=result; baseline=start;
        result.issues.filter(r=>r.repairable).slice(0,20).forEach(r=>selected.add(r.shot_id));
      } else {
        if (!report || snapshot() !== baseline) throw Error(t('stale'));
        const ids = [...selected];
        if (action === 'draft') {
          const result = await post('/draft',{checkpoint:report.checkpoint,shot_ids:ids});
          if (snapshot() !== baseline) throw Error(t('stale'));
          if (!validDraft(result, ids)) throw Error(t('invalidDraft'));
          preview=result;
        }
        if (action === 'apply' && preview) {
          api.lock?.(true);
          const result = await post('/apply',{checkpoint:report.checkpoint,shot_ids:ids});
          if (!validApplied(result, api.get(), ids)) throw Error(t('invalidApply'));
          api.replace(result.cinema); report=null; preview=null; selected.clear();
          api.toast(t('applied'));
        }
      }
    } catch (err) { api.toast(err.message); }
    finally {api.lock?.(false);busy=false;render();}
  }
  host?.addEventListener('click', e => onReviewAction(e.target.closest('button')?.dataset.review));
  actionsHost?.addEventListener('click', e => onReviewAction(e.target.closest('button')?.dataset.review));
  actionsHost?.addEventListener('change', e => {
    if (!e.target.matches('select[data-review-choice]')) return;
    void onReviewAction(e.target.value);
  });
  document.addEventListener('h3-lang',render);
  render();
  return {render};
};
