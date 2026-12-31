(() => {
  let busy = false;
  let loaded = false;
  let loadError = false;
  let config = {refmod_enabled: false, refmod_ready: false};
  const anchors = ['optional-h3-models', 'scene-refmod-slot', 'cinema-refmod-slot'];
  function render() {
    for (const [index, anchorId] of anchors.entries()) {
      const anchor = document.getElementById(anchorId);
      if (!anchor) continue;
      let card = document.getElementById('h3-refmod-' + index);
      if (!card) {
        card = document.createElement('div'); card.id = 'h3-refmod-' + index;
        card.className = 'h3-refmod-control' + (index === 2 ? ' is-compact' : '');
        if (index === 1 || index === 2) anchor.appendChild(card); else anchor.insertAdjacentElement('afterend', card);
      }
      const label = 'Reuse reference cache';
      const caption = index === 2 ? 'RefMod' : `<strong>${label}</strong><span class="muted">Reuse processed visual references · RefMod</span>`;
      const status = !loaded
        ? 'Checking reference tools…'
        : loadError
          ? 'Could not check reference tools.'
          : config.refmod_ready
            ? 'Uses full reference retention and reuses encoded references. Applies to Scene and Director reference videos; does not train a LoRA or guarantee identity. Speed LoRAs load their compatible step and sampler presets automatically.'
            : 'Reference tools are not loaded. Install Film tools, then restart Studio.';
      const statusAction = loadError
        ? '<button type="button" class="btn-secondary h3-refmod-retry">Retry</button>'
        : loaded && !config.refmod_ready
          ? '<button type="button" class="btn-secondary h3-install-film-tools" style="margin-top:8px;display:inline-flex">Install Film tools</button>'
          : '';
      card.innerHTML = `<label class="h3-refmod-label" title="${label}"><span>${caption}</span><input type="checkbox" role="switch" aria-label="RefMod" ${config.refmod_enabled?'checked':''} ${config.refmod_ready && !busy?'':'disabled'}></label>${index===0 ? `<p class="muted" role="status" aria-live="polite">${status}</p>${statusAction}` : ''}`;
      const installBtn = card.querySelector('.h3-install-film-tools');
      if (installBtn) installBtn.onclick = () => {
        const link = document.getElementById('film-tools-link');
        if (link && link.href && !link.hidden) { window.open(link.href, '_blank', 'noopener'); return; }
        document.getElementById('settings-tab-loras')?.click();
      };
      card.querySelector('.h3-refmod-retry')?.addEventListener('click', () => { void loadConfig(); });
      card.querySelector('input').onchange = async event => {
        const enabled = event.target.checked; busy = true; render();
        try {
          const response = await fetch('/api/h3-enhancements', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({refmod_enabled:enabled})});
          const data = await response.json();
          if (!response.ok) throw Error(data.detail || 'RefMod settings failed');
          config = data;
        } catch(error) {
          if (window.h3Toast) window.h3Toast(error.message);
          else console.error("Could not apply the enhancement:", error);
        }
        busy = false; render();
      };
    }
  }
  async function loadConfig() {
    loaded = false;
    loadError = false;
    render();
    try {
      const response = await fetch('/api/h3-enhancements');
      if (!response.ok) throw Error(`HTTP ${response.status}`);
      config = await response.json();
      loadError = false;
    } catch {
      loadError = true;
    } finally {
      loaded = true;
      render();
    }
  }
  void loadConfig();
})();
