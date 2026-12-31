/* Workflow guide. */
(() => {
  const $ = id => document.getElementById(id);
  function openWorkflowGuide() {
    const old = $('workflow-guide'); if (old) old.remove();
    const dialog = document.createElement('dialog'); dialog.id = 'workflow-guide';
    dialog.setAttribute('aria-label', 'Scene and Director guide');
    dialog.innerHTML = window.h3StudioGuideHTML();
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('close', () => dialog.remove()); document.body.append(dialog); dialog.showModal();
  }
  window.h3OpenWorkflowGuide = openWorkflowGuide;
})();
