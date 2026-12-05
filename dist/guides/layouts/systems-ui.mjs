import {mountConnectSwitchLens} from '/concept-02/connect-switch.mjs';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function mountCases(component) {
  const controls = component.querySelector('[data-sys-case-controls]');
  const tabs = Array.from(controls.querySelectorAll('[data-sys-case]'));
  const panels = Array.from(component.querySelectorAll('[data-sys-case-panel]'));
  let current = -1;
  let transition;
  let lens;

  function select(index, focus = false) {
    if (index === current) return;
    const initial = current < 0;
    const before = initial ? undefined : lens.bounds();
    transition?.cancel();
    current = index;
    tabs.forEach((tab, position) => {
      const selected = index === position;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });
    lens.position(before);
    if (focus) tabs[index].focus();
    if (!initial && !reducedMotion.matches) {
      transition = panels[index].animate?.(
        [{opacity:.45, translate:'0 10px'}, {opacity:1, translate:'none'}],
        {duration:420,easing:'cubic-bezier(.22,1,.36,1)'},
      );
    }
  }

  controls.setAttribute('role','tablist');
  tabs.forEach((tab,index) => {
    tab.setAttribute('role','tab');
    panels[index].setAttribute('role','tabpanel');
    panels[index].setAttribute('aria-labelledby',tab.id);
    panels[index].tabIndex = 0;
  });
  lens = mountConnectSwitchLens(controls, () => tabs[current]);
  controls.hidden = false;
  select(0);
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    transition?.cancel();
    lens.position();
  });
  controls.addEventListener('click', event => {
    const target = event.target.closest('[data-sys-case]');
    if (target) select(tabs.indexOf(target));
  });
  controls.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    if (index === -1) return;
    const rtl = getComputedStyle(controls).direction === 'rtl';
    let next;
    switch (event.key) {
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      case 'ArrowLeft': next = index + (rtl ? 1 : -1); break;
      case 'ArrowRight': next = index + (rtl ? -1 : 1); break;
      default: return;
    }
    event.preventDefault();
    select((next + tabs.length) % tabs.length, true);
  });
}

function mountMonitor(monitor) {
  const controls = monitor.querySelector('[data-sys-monitor-controls]');
  const reset = monitor.querySelector('[data-sys-monitor-reset]');
  const approve = monitor.querySelector('[data-sys-monitor-approve]');
  const status = monitor.querySelector('[data-sys-monitor-live]');
  const steps = [...monitor.querySelectorAll('[data-sys-monitor-step]')];
  const panels = [...monitor.querySelectorAll('[data-sys-monitor-panel]')];
  const review = panels.length - 1;
  let index = 0;
  let approved = false;
  let transition;

  function select(next, {animate = true, focus = false} = {}) {
    if (next === review && !approved) return;
    index = next;
    transition?.cancel();
    panels.forEach((panel, position) => {
      panel.hidden = index !== position;
      if (index === position) steps[position].setAttribute('aria-current','step');
      else steps[position].removeAttribute('aria-current');
    });
    status.textContent = index === review ? status.dataset.approvedLabel :
      index === review - 1 && !approved ? status.dataset.pausedLabel : '';
    if (animate && !reducedMotion.matches) {
      transition = panels[index].animate?.(
        [{opacity:.72, translate:'0 6px'}, {opacity:1, translate:'none'}],
        {duration:280,easing:'cubic-bezier(.22,1,.36,1)'},
      );
    }
    if (focus) {
      const title = panels[index].querySelector('h3');
      title.tabIndex = -1;
      title.focus();
    }
  }

  function allowReview(allowed) {
    approved = allowed;
    monitor.toggleAttribute('data-approved',allowed);
    steps[review].disabled = !allowed;
    approve.hidden = allowed;
  }

  allowReview(false);
  select(0,{animate:false});
  controls.hidden = false;
  reset.hidden = false;
  controls.addEventListener('click', event => {
    const target = event.target.closest('[data-sys-monitor-step]');
    if (target && Number(target.dataset.sysMonitorStep) !== index) select(Number(target.dataset.sysMonitorStep));
  });
  approve.addEventListener('click', () => {
    allowReview(true);
    select(review,{focus:true});
  });
  reset.addEventListener('click', () => {
    allowReview(false);
    select(0);
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) transition?.cancel();
  });
}

function mountRun(run) {
  const button = run.querySelector('[data-sys-run-replay]');
  const label = button.querySelector('[data-guide-demo-label]');
  const status = run.querySelector('[data-sys-run-status]');
  const steps = [...run.querySelectorAll('[data-sys-run-step]')];
  const selectors = steps.map(step => step.querySelector('[data-sys-run-select]'));
  const panels = [...run.querySelectorAll('[data-sys-run-panel]')];
  const last = steps.length - 1;
  let index = 0;
  let timer = 0;
  let started = false;
  let complete = false;
  let transition;

  function paint() {
    steps.forEach((step, position) => {
      const current = position === index;
      step.dataset.runState = position < index || (current && complete) ? 'complete' : current ? 'current' : 'queued';
      panels[position].hidden = !current;
      if (current) selectors[position].setAttribute('aria-current','step');
      else selectors[position].removeAttribute('aria-current');
    });
  }

  function syncButton() {
    button.toggleAttribute('data-playing',Boolean(timer));
    label.textContent = timer ? button.dataset.running :
      index === last ? button.dataset.replay :
      reducedMotion.matches ? button.dataset.next :
      started ? button.dataset.resume : button.dataset.play;
  }

  function select(next) {
    if (next === index) return;
    index = next;
    transition?.cancel();
    paint();
    if (!reducedMotion.matches) {
      transition = panels[index].animate?.(
        [{opacity:.68, translate:'0 6px'}, {opacity:1, translate:'none'}],
        {duration:270,easing:'cubic-bezier(.22,1,.36,1)'},
      );
    }
  }

  function tick() {
    if (index === last) {
      timer = 0;
      complete = true;
      status.textContent = status.dataset.complete;
      paint();
      syncButton();
      return;
    }
    select(index + 1);
    timer = setTimeout(tick,2200);
  }

  function pause() {
    clearTimeout(timer);
    timer = 0;
    syncButton();
  }

  selectors.forEach((selector, position) => {
    selector.hidden = false;
    selector.addEventListener('click', () => {
      pause();
      complete = false;
      started = position > 0;
      status.textContent = '';
      select(position);
      paint();
      syncButton();
    });
  });
  button.hidden = false;
  paint();
  syncButton();
  button.addEventListener('click', () => {
    if (timer) { pause(); return; }
    const replay = index === last;
    complete = false;
    started = true;
    status.textContent = '';
    if (replay) select(0);
    if (reducedMotion.matches) {
      if (!replay) select(index + 1);
      if (index === last) {
        complete = true;
        status.textContent = status.dataset.complete;
        paint();
      }
    } else {
      timer = setTimeout(tick,2200);
    }
    syncButton();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      transition?.cancel();
      pause();
    } else syncButton();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer) pause();
  });
}

document.querySelectorAll('[data-sys-cases]').forEach(mountCases);
document.querySelectorAll('[data-sys-monitor]').forEach(mountMonitor);
document.querySelectorAll('[data-sys-run]').forEach(mountRun);
