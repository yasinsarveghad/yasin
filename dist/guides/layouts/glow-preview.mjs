const preview = document.querySelector('#glow-app-preview');
const trigger = document.querySelector('[data-glow-preview-open]');

if (trigger && typeof preview?.showModal === 'function') {
  const tabs = preview.querySelectorAll('[data-glow-preview-tab]');
  const panels = preview.querySelectorAll('[data-glow-preview-panel]');

  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    if (!preview.open) preview.showModal();
  });
  preview.addEventListener('click', event => {
    if (event.target !== preview) return;
    const {left, top, right, bottom} = preview.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) preview.close();
  });
  preview.addEventListener('close', () => trigger.focus({preventScroll: true}));

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const choice of tabs) choice.setAttribute('aria-pressed', String(choice === tab));
      for (const panel of panels) panel.hidden = panel.dataset.glowPreviewPanel !== tab.dataset.glowPreviewTab;
    });
  }
}
