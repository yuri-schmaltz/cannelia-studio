(() => {
  const host=document.getElementById('model-storage');
  if (!host) return;
  let files=[]; let loadSequence=0;
  const size=bytes=>bytes>=1024**3 ? (bytes/1024**3).toFixed(1)+' GB' : (bytes/1024**2).toFixed(1)+' MB';
  const messages={
    'storage.busy':'Generation or downloading is active; try again when it finishes.',
    'storage.queueUnknown':'Cannot check the generation queue; nothing was deleted.',
    'storage.protected':'Active or required base files cannot be deleted.',
    'storage.notFound':'File has already been removed.',
    'storage.fileBusy':'File is in use; try again later.',
    'storage.invalidFile':'Invalid model file.'
  };
  function render() {
    const expanded=new Set([...host.querySelectorAll("details[open][data-folder]")].map(el=>el.dataset.folder));
    host.replaceChildren();
    const title=document.createElement('h3');title.textContent='Model storage';host.append(title);
    const hint=document.createElement('p');hint.className='muted';hint.textContent='Delete downloaded weights to free disk space. Selected models and files used by queued jobs are protected.';host.append(hint);
    const refresh=document.createElement('button');refresh.type='button';refresh.className='btn-secondary';refresh.textContent='Refresh';refresh.onclick=load;host.append(refresh);
    const list=document.createElement('div');list.style.cssText='max-height:340px;overflow:auto;margin-top:12px';host.append(list);
    let folder=''; let groupItems;
    files.sort((a,b)=>a.folder.localeCompare(b.folder) || a.file.localeCompare(b.file));
    files.forEach(file=>{
      if(folder!==file.folder){folder=file.folder;const group=document.createElement('details');group.className='lora-category model-storage-group';group.dataset.folder=folder;group.open=expanded.has(folder);const heading=document.createElement('summary');heading.textContent=folder==='loras'?'LoRA':folder;groupItems=document.createElement('div');groupItems.className='lora-category-items';group.append(heading,groupItems);list.append(group);}
      const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border, #555)';
      const label=document.createElement('span');label.style.cssText='flex:1;min-width:0;overflow-wrap:anywhere';label.textContent=file.file+' · '+size(file.bytes);row.append(label);
      const badge=document.createElement('span');
      const partial=file.file.endsWith('.part');
      badge.className='model-state ' + (file.selected?'selected':partial?'':'installed');
      badge.textContent=file.selected?'Active':partial?'Partial':'Installed';
      label.append(badge);
      const del=document.createElement('button');del.type='button';del.className='btn-ghost';del.disabled=file.protected;del.textContent=file.protected?'Protected':'Delete';
      del.onclick=async()=>{
        const accepted=await window.h3ConfirmDialog({
          title:'Delete model file',
          message:`Delete ${file.file} (${size(file.bytes)}) from disk?`,
          okLabel:'Delete',
        });
        if(!accepted)return;
        del.disabled=true;
        try {
          const r=await fetch('/api/models/storage/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({folder:file.folder,file:file.file})});
          const data=await r.json();if(!r.ok)throw Error(messages[data.detail?.code] || String(data.detail || 'Error'));
          window.dispatchEvent(new Event('h3-model-files-changed'));await load();
        } catch(error){window.h3Toast?.(error.message);del.disabled=false;}
      };
      row.append(del);groupItems.append(row);
    });
  }
  async function load(){
    const sequence=++loadSequence;
    try{
      const r=await fetch('/api/models/storage',{cache:'no-store'});if(!r.ok)throw Error(String(r.status));
      const data=await r.json();
      if(!data || !Array.isArray(data.files) || data.files.some(file=>
        !file || typeof file.folder!=='string' || typeof file.file!=='string' ||
        !Number.isFinite(file.bytes) || typeof file.protected!=='boolean' || typeof file.selected!=='boolean'
      ))throw Error('Invalid model storage response');
      if(sequence!==loadSequence)return;
      files=data.files;render();
    }
    catch(error){if(sequence===loadSequence)host.textContent='Storage unavailable: '+error.message;}
  }
  window.addEventListener('h3-model-files-changed',load);
  window.addEventListener('h3-model-selection-changed',load);
  load();
})();
