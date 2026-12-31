/* Scene and Director share the server's ordered reference preview. */
(() => {
  let previewSequence = 0;
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ROLE_LABELS = {front_full:'Front full body', back_full:'Back full body', face_close:'Close face', auto:'Auto', manual:'Manual'};
  window.assetReferenceLabel = im => {
    const roles = ROLE_LABELS;
    const view = im.view_role || im.sheet_role;
    if (view && roles[view]) return (im.name || im.file) + ' · ' + roles[view];
    const angle = /_(front|rear|right|left)\.png$/i.exec(im.file || '');
    const labels = {front:'Front',rear:'Rear',right:'Right side',left:'Left side'};
    return (im.name || im.file) + (angle ? ' · ' + labels[angle[1].toLowerCase()] : '');
  };
  window.previewAssetReferences = async payload => {
    const response = await fetch('/api/asset-references/preview', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data = await response.json();
    if (!response.ok) throw Error(typeof data.detail === 'string' ? data.detail : 'Invalid references');
    const dialog = document.createElement('dialog'); dialog.className = 'media-trim-dialog';
    const titleId = `asset-reference-preview-title-${++previewSequence}`;
    const budget = data.budget || {};
    const budgetLine = budget.message
      ? `<p class="film-warning">${esc(budget.message)}</p>`
      : `<p class="muted">Budget: ${budget.count ?? data.references?.length ?? 0}/${budget.limit ?? 9}</p>`;
    dialog.innerHTML = `<h3 id="${titleId}">References sent to generation</h3>
      ${budgetLine}
      ${data.first_frame_reserved ? `<p>&lt;Picture 1&gt; · Opening / previous final frame</p>` : ''}
      ${data.references.map(r=>`<figure><img style="max-width:140px;max-height:100px" src="/api/refs/${encodeURIComponent(r.file)}" alt="${esc(r.asset)}"><figcaption>&lt;Picture ${r.picture}&gt; · ${esc(r.asset)} · ${esc(r.kind)}${r.view_role?` · ${esc(ROLE_LABELS[r.view_role]||r.view_role)}`:''}<br>${esc(r.file)}</figcaption></figure>`).join('')}
      ${!data.references.length ? `<p>No asset references</p>` : ''}
      ${(data.selection_reasons||[]).length ? `<details open><summary>Selection reasons</summary><ul>${data.selection_reasons.map(r=>`<li>${esc(r.asset||r.asset_id)} · ${esc(r.resolved_view_role||'')} · ${esc(r.reason||'')}</li>`).join('')}</ul></details>` : ''}
      <details><summary>Prompt</summary><pre style="white-space:pre-wrap">${esc(data.prompt)}</pre></details>
      <button type="button" class="btn-secondary">Close</button>`;
    dialog.setAttribute('aria-labelledby', titleId);
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();
    return data;
  };
})();
