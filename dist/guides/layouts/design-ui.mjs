const compare = document.querySelector('[data-gd-compare]');

if (compare && CSS.supports('clip-path', 'inset(0 10% 0 0)')) {
  const stage = compare.querySelector('[data-gd-compare-stage]');
  const range = compare.querySelector('[data-gd-compare-value]');
  const controls = compare.querySelector('[data-gd-compare-controls]');
  const presets = [...controls.querySelectorAll('[data-gd-compare-preset]')];
  const rtl = document.documentElement.dir === 'rtl';
  const displayNumber = new Intl.NumberFormat(document.documentElement.lang);
  let pointer;

  function reveal() {
    stage.style.setProperty('--gd-split', range.value + '%');
    const label = globalThis.PortfolioLocaleTranslate?.(range.dataset.splitLabel) ?? range.dataset.splitLabel;
    range.setAttribute('aria-valuetext', label.replace('{value}', displayNumber.format(range.valueAsNumber)));
    for (const preset of presets) {
      preset.setAttribute('aria-pressed', String(range.value === preset.dataset.gdComparePreset));
    }
  }

  function moveTo(event) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    const distance = (event.clientX - rect.left) / rect.width;
    const next = rtl ? 1 - distance : distance;
    range.value = String(Math.round(Math.min(1, Math.max(0, next)) * 100));
    const offset = (event.clientY - rect.top - rect.height / 2) / 5;
    stage.style.setProperty('--gd-handle-offset', Math.min(12, Math.max(-12, offset)) + 'px');
    reveal();
  }

  function beginDrag(event) {
    stage.dataset.dragging = '';
    if (!stage.hasPointerCapture(event.pointerId)) stage.setPointerCapture(event.pointerId);
    moveTo(event);
  }

  function finishDrag(event) {
    if (pointer?.id !== event.pointerId) return;
    if (event.type === 'pointerup') moveTo(event);
    pointer = undefined;
    delete stage.dataset.dragging;
    stage.style.removeProperty('--gd-handle-offset');
  }

  range.addEventListener('input', reveal);
  for (const preset of presets) {
    preset.addEventListener('click', () => {
      range.value = preset.dataset.gdComparePreset;
      reveal();
    });
  }
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer) return;
    pointer = {id:event.pointerId, x:event.clientX, y:event.clientY};
    if (event.pointerType !== 'touch') beginDrag(event);
  });
  stage.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    if (stage.hasAttribute('data-dragging')) {
      moveTo(event);
      return;
    }
    const dx = Math.abs(event.clientX - pointer.x);
    const dy = Math.abs(event.clientY - pointer.y);
    if (dx > 6 && dx > dy) beginDrag(event);
  });
  stage.addEventListener('pointerup', finishDrag);
  stage.addEventListener('pointercancel', finishDrag);
  stage.addEventListener('lostpointercapture', finishDrag);

  reveal();
  stage.setAttribute('aria-hidden', 'true');
  controls.hidden = false;
  compare.dataset.enhanced = '';
}

const dispatch = document.querySelector('#dashboard-lab');
if (dispatch) {
  const status = dispatch.querySelector('[data-gd-dash-status]');
  dispatch.addEventListener('change', event => {
    const input = event.target;
    if (!input.matches('input[name="dispatch-view"]')) return;
    const queue = document.getElementById(input.getAttribute('aria-controls'));
    const title = document.getElementById(queue.getAttribute('aria-labelledby'));
    const summary = queue.querySelector('.gd-dash-metrics');
    const readouts = [...summary.children].map(card => {
      const term = card.querySelector('dt').textContent.trim();
      const value = card.querySelector('dd').childNodes[0].textContent.trim();
      return term + ' ' + value;
    });
    status.textContent = [title.textContent.trim(), ...readouts].join(' · ');
  });
}
