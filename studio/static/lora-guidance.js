window.createLoraGuidanceEditor = function (catalog, toast) {
  const t=k=>window.t(`loraGuide.${k}`);
  let dialogSequence = 0;
  document.addEventListener('click',async e=>{
    const button=e.target.closest('[data-lora-notes]');if(!button)return;
    const ids=[...(document.getElementById(button.dataset.loraNotes)?.selectedOptions||[])].map(o=>o.value);
    const specs=catalog().filter(s=>ids.includes(s.id)&&s.file);
    if(!specs.length){toast(t('select'));return;}
    button.disabled=true;
    try{
      const dialog=document.createElement('dialog');dialog.className='media-trim-dialog';
      const title=document.createElement('h3');title.id=`lora-guidance-title-${++dialogSequence}`;title.textContent=t('title');dialog.setAttribute('aria-labelledby',title.id);dialog.append(title);
      const hint=document.createElement('p');hint.textContent=t('hint');dialog.append(hint);
      const editors=[];
      for(const spec of specs){
        const r=await fetch(`/api/loras/guidance?file=${encodeURIComponent(spec.file)}`);if(!r.ok)throw Error(t('failed'));
        const data=await r.json();const h=document.createElement('h4');h.textContent=spec.label||spec.file;
        const triggerLabel=document.createElement('label');triggerLabel.textContent=t('triggers');
        const triggers=document.createElement('input');triggers.value=data.triggers||'';triggers.maxLength=500;triggers.readOnly=true;triggerLabel.hidden=true;triggerLabel.append(triggers);
        const guideLabel=document.createElement('label');guideLabel.textContent=t('guide');
        const guide=document.createElement('textarea');guide.rows=6;guide.value=data.guide||'';guide.maxLength=4000;guideLabel.append(guide);
        dialog.append(h,triggerLabel,guideLabel);editors.push({file:spec.file,triggers,guide});
      }
      const save=document.createElement('button');save.type='button';save.textContent=t('save');
      const cancel=document.createElement('button');cancel.type='button';cancel.textContent=window.t('trim.cancel');
      save.className='btn-secondary';cancel.className='btn-secondary';
      const status=document.createElement('p');status.setAttribute('role','status');dialog.append(save,cancel,status);
      let saving=false;
      cancel.onclick=()=>{if(!saving)dialog.close();};
      dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault();});
      dialog.addEventListener('close',()=>dialog.remove());
      save.onclick=async()=>{
        saving=true;save.disabled=true;cancel.disabled=true;
        try{for(const row of editors){const r=await fetch('/api/loras/guidance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({file:row.file,triggers:row.triggers.value,guide:row.guide.value})});if(!r.ok)throw Error(t('failed'));}toast(t('saved'));dialog.close();}
        catch(err){status.textContent=err.message;}
        finally{saving=false;save.disabled=false;cancel.disabled=false;}
      };
      document.body.append(dialog);dialog.showModal();editors[0].guide.focus();
    }catch(err){toast(err.message);}finally{button.disabled=false;}
  });
};

(() => {
  const sections = [
    ['Generation acceleration', 'Helps compatible workflows generate video in fewer steps. The selected LoRA applies its step and sampler presets; speed and quality depend on the model.'],
    ['Visual style and detail', 'Influence aesthetics, textures and detail. These affect visual style rather than accelerating generation.'],
    ['Motion and action', 'Support particular movements and actions. Describe the desired action in the prompt as well.'],
    ['Expression and speech', 'Support facial expressions and speech-like motion. This does not imply exact lip synchronization to uploaded audio.'],
    ['Camera movement', 'Help guide camera motion such as pans or push-ins. Results depend on the selected LoRA and prompt.']
  ];
  const label = 'LoRA guide';
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-lora-guide]'); if (!button) return;
    const dialog = document.createElement('dialog'); dialog.className = 'lora-help-modal';
    const header = document.createElement('header');
    const title = document.createElement('h2'); title.textContent = label;
    const close = document.createElement('button'); close.type = 'button'; close.className = 'btn-ghost'; close.textContent = '×'; close.setAttribute('aria-label', 'Close'); close.onclick = () => dialog.close();
    header.append(title, close); dialog.append(header);
    const content = document.createElement('div'); content.className = 'lora-help-content';
    const workflow = document.createElement('section');
    const workflowTitle = document.createElement('h3'); workflowTitle.textContent = 'Your first video, step by step'; workflow.append(workflowTitle);
    const steps = [
      ['1. Choose a production mode', 'Start a text-to-video render with New video in the Scene tab. Use Continue video to extend an existing clip.'],
      ['2. Set the look and video settings', 'Choose Project type and Visual style. For a first test, use a short duration and low resolution, such as 5 seconds at 480p. Choose 16:9 for landscape or 9:16 for portrait video.'],
      ['3. Write the prompt', 'Describe the subject, setting, action and camera in Prompt / Scene. Start with one main action per clip. Example: A woman walks along a rainy street. The camera tracks her from the side. Neon reflections on wet pavement, realistic cinematic look.'],
      ['4. Select a LoRA if needed', 'You can generate without a LoRA. Open a relevant category: acceleration for faster tests, character or style for appearance, camera for shot motion. Enable the switch, check the weight and click Apply. Start with the default weight and avoid adding many LoRAs at once.'],
      ['5. Triggers are applied automatically', 'Catalog trigger words are applied automatically with the selected LoRA. You do not need to type them. Not every LoRA requires a trigger; only recorded information is used.'],
      ['6. Optional audio and post-pass', 'Select a recording under Audio and click Prepare audio. An audio reference guides generated sound; Add my recording to the video places the recording in the result. Neither provides exact lip sync. Keep Post-pass off for the first test; use upscale once you have a suitable result.'],
      ['7. Generate or add to queue', 'Click Generate for a single test. To prepare several prompts, add each to the queue. Follow progress in the Production list. If a job fails, inspect the error instead of repeatedly retrying the same settings.'],
      ['8. Review and refine', 'Open a finished clip with Play. Check action, character and camera first. Change the prompt or one setting at a time and retry. Increase resolution after you have a good result. Download to save, use Continue from this video for an extension, and merge clips in Gallery.']
    ];
    for (const [headingText, bodyText] of steps) {
      const heading = document.createElement('h4'); heading.textContent = headingText;
      const body = document.createElement('p'); body.textContent = bodyText; workflow.append(heading, body);
    }
    content.append(workflow);
    const categoriesTitle = document.createElement('h3'); categoriesTitle.textContent = 'What do the LoRA categories do?'; categoriesTitle.className = 'lora-guide-category-heading'; content.append(categoriesTitle);
    for (const [headingText, bodyText] of sections) {
      const section = document.createElement('section'); const heading = document.createElement('h3'); const body = document.createElement('p');
      heading.textContent = headingText; body.textContent = bodyText; section.append(heading, body); content.append(section);
    }
    const note = document.createElement('p'); note.className = 'muted'; note.textContent = 'Enable a LoRA, set its weight and click Apply. Do not combine multiple acceleration LoRAs. Catalog trigger words are applied automatically.'; content.append(note); dialog.append(content);
    dialog.setAttribute('aria-label', title.textContent); dialog.addEventListener('close', () => dialog.remove());
    dialog.addEventListener('click', e => {if (e.target === dialog) {const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();}});
    document.body.append(dialog); dialog.showModal();
  });
})();
