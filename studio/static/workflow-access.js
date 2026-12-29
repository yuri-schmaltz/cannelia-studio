/* Persistent themes and a bilingual workflow guide. */
(() => {
  const $ = id => document.getElementById(id);
  const tr = () => window.h3Lang?.() === 'tr';
  const label = (en, turkish) => tr() ? turkish : en;
  function render() {
    const guideButton = $('btn-workflow-guide');
    if (guideButton) guideButton.textContent = label('Guide', 'Rehber');
    const theme = document.documentElement.dataset.theme || 'orange';
    const style = document.documentElement.dataset.uiStyle || 'modern';
    const themes = [
      ['orange', 'Orange'],
      ['blue', 'Blue'],
      ['graphite', 'Graphite'],
      ['teal', 'Teal'],
      ['forest', 'Forest'],
    ];
    const styles = [
      ['modern', 'Modern'],
      ['old-school', 'Old School'],
      ['studio', 'Studio'],
      ['soft', 'Soft'],
      ['editorial', 'Editorial'],
    ];
    $('studio-theme-settings').innerHTML = `<h3>${label('Appearance', 'Görünüm')}</h3>
      <div class="appearance-columns">
        <div class="appearance-group"><h4>${label('Colors', 'Renkler')}</h4><div class="ios-segment theme-choices" role="group" aria-label="${label('Colors', 'Renkler')}">${themes.map(([id,name]) => `<button type="button" data-theme-choice="${id}" aria-pressed="${theme===id}" class="${theme===id?'on':''}"><span class="appearance-swatch swatch-${id}" aria-hidden="true"></span><span>${name}</span></button>`).join('')}</div></div>
        <div class="appearance-group"><h4>${label('Style', 'Stil')}</h4><div class="ios-segment style-choices" role="group" aria-label="${label('Style', 'Stil')}">${styles.map(([id,name]) => `<button type="button" data-style-choice="${id}" aria-pressed="${style===id}" class="${style===id?'on':''}"><span class="style-sample sample-${id}" aria-hidden="true">Aa</span><span>${name}</span></button>`).join('')}</div></div>
      </div><p class="muted appearance-hint">${label('Choose colors and style independently. Style changes fonts, corners and controls.', 'Renk ve stili ayrı seç. Stil; yazı tipini, köşeleri ve kontrolleri değiştirir.')}</p>`;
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
  const workflowGuideButton = $('btn-workflow-guide');
  if (workflowGuideButton) workflowGuideButton.onclick = () => {
    const old = $('workflow-guide'); if (old) old.remove();
    const dialog = document.createElement('dialog'); dialog.id = 'workflow-guide';
    dialog.setAttribute('aria-label', label('Scene and Director guide', 'Sahne ve Direktör rehberi'));
    dialog.innerHTML = window.h3StudioGuideHTML(tr());
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('close', () => dialog.remove()); document.body.append(dialog); dialog.showModal();
  };
  document.addEventListener('h3-lang', render);
  render();
})();
