/* Persistent theme settings and workflow guide. */
(() => {
  const $ = id => document.getElementById(id);
  function render() {
    const theme = document.documentElement.dataset.theme || 'orange';
    const style = document.documentElement.dataset.uiStyle || 'modern';
    const themes = [
      ['orange', window.t('appearance.theme.orange')],
      ['graphite', window.t('appearance.theme.graphite')],
    ];
    const styles = [
      ['modern', window.t('appearance.style.modern')],
      ['old-school', window.t('appearance.style.oldSchool')],
      ['studio', window.t('appearance.style.studio')],
      ['soft', window.t('appearance.style.soft')],
      ['editorial', window.t('appearance.style.editorial')],
    ];
    $('studio-theme-settings').innerHTML = `<h3>${window.t('appearance.title')}</h3>
      <div class="appearance-columns">
        <div class="appearance-group"><h4>${window.t('appearance.colors')}</h4><div class="ios-segment theme-choices" role="group" aria-label="${window.t('appearance.colors')}">${themes.map(([id,name]) => `<button type="button" data-theme-choice="${id}" aria-pressed="${theme===id}" class="${theme===id?'on':''}"><span class="appearance-swatch swatch-${id}" aria-hidden="true"></span><span>${name}</span></button>`).join('')}</div></div>
        <div class="appearance-group"><h4>${window.t('appearance.style')}</h4><div class="ios-segment style-choices" role="group" aria-label="${window.t('appearance.style')}">${styles.map(([id,name]) => `<button type="button" data-style-choice="${id}" aria-pressed="${style===id}" class="${style===id?'on':''}"><span class="style-sample sample-${id}" aria-hidden="true">Aa</span><span>${name}</span></button>`).join('')}</div></div>
      </div><p class="muted appearance-hint">${window.t('appearance.hint')}</p>`;
  }
  $('studio-theme-settings').addEventListener('click', event => {
    const button = event.target.closest('[data-theme-choice], [data-style-choice]'); if (!button) return;
    if (button.dataset.themeChoice) {
      document.documentElement.dataset.theme = button.dataset.themeChoice;
      try { localStorage.setItem('h3-theme', button.dataset.themeChoice); } catch {}
    } else {
      document.documentElement.dataset.uiStyle = button.dataset.styleChoice;
      try { localStorage.setItem('h3-ui-style', button.dataset.styleChoice); } catch {}
    }
    render();
  });
  function openWorkflowGuide() {
    const old = $('workflow-guide'); if (old) old.remove();
    const dialog = document.createElement('dialog'); dialog.id = 'workflow-guide';
    dialog.setAttribute('aria-label', 'Scene and Director guide');
    dialog.innerHTML = window.h3StudioGuideHTML();
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('close', () => dialog.remove()); document.body.append(dialog); dialog.showModal();
  }
  window.h3OpenWorkflowGuide = openWorkflowGuide;
  render();
})();
