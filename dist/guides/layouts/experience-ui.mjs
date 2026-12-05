const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const timing = {duration:420,easing:'cubic-bezier(.22,1,.36,1)'};
const phoneTiming = {duration:340,easing:'cubic-bezier(.25,.8,.35,1)'};

function mountBooking(story) {
  const buttons = [...story.querySelectorAll('[data-exp-device-button]')];
  const scenes = [...story.querySelectorAll('[data-exp-device-scene]')];
  const steps = [...story.querySelectorAll('[data-exp-app-step]')];
  const controls = story.querySelector('[data-exp-booking-controls]');
  const play = controls.querySelector('[data-exp-device-play]');
  const previous = controls.querySelector('[data-exp-device-prev]');
  const next = controls.querySelector('[data-exp-device-next]');
  const count = controls.querySelector('[data-exp-booking-count]');
  const progress = [...controls.querySelectorAll('[data-exp-progress-step]')];
  const phone = story.querySelector('#booking-preview');
  const tap = story.querySelector('[data-exp-device-tap]');
  const announcement = story.querySelector('[data-exp-device-announcement]');
  if (!buttons.length || scenes.length !== buttons.length || steps.length !== buttons.length) return;

  const format = new Intl.NumberFormat(document.documentElement.lang);
  const last = scenes.length - 1;
  let active = 0;
  let timer;
  let tapTimer;
  let playing = false;
  let started = false;
  let motions = [];
  let swipe;

  function stopMotion() {
    motions.forEach(motion => motion.cancel());
    motions = [];
  }

  function paintControls() {
    previous.setAttribute('aria-disabled',String(active === 0));
    next.setAttribute('aria-disabled',String(active === last));
    const label = playing ? play.dataset.labelPause : active === last ? play.dataset.labelReplay :
      started ? play.dataset.labelResume : play.dataset.labelPlay;
    play.textContent = window.PortfolioRegional?.t?.(label) ?? label;
    progress.forEach((dot,index) => {
      if (index === active) dot.setAttribute('aria-current','step');
      else dot.removeAttribute('aria-current');
    });
    count.textContent = format.format(active+1) + ' / ' + format.format(scenes.length);
  }

  function show(index, {animate = true, announce = true, mark = true} = {}) {
    if (index < 0 || index > last || active === index) return;
    stopMotion();
    const outgoing = scenes[active];
    const incoming = scenes[index];
    const forward = index > active;
    const transition = animate && !reducedMotion.matches && typeof incoming.animate === 'function';
    const direction = (document.documentElement.dir === 'rtl' ? -1 : 1) * (forward ? 1 : -1);
    active = index;

    buttons.forEach((choice,step) => {
      const selected = index === step;
      choice.setAttribute('aria-pressed',String(selected));
      steps[step].toggleAttribute('data-exp-current',selected);
      scenes[step].toggleAttribute('data-exp-screen-current',selected);
      scenes[step].setAttribute('aria-hidden',String(!selected));
      scenes[step].hidden = !selected && (!transition || scenes[step] !== outgoing);
    });

    if (transition) {
      motions.push(incoming.animate([{translate:`${direction * 100}% 0`},{translate:'none'}],phoneTiming));
      const exit = outgoing.animate([{translate:'none'},{translate:`${-direction * 24}% 0`}],phoneTiming);
      exit.onfinish = () => { if (scenes[active] !== outgoing) outgoing.hidden = true; };
      motions.push(exit);
      if (mark) showTap();
    }

    if (announce && announcement) {
      const title = incoming.querySelector('.exp-phone-title').textContent;
      const detail = incoming.querySelector('.exp-phone-copy').textContent;
      announcement.textContent = title + ' ' + detail;
    }
    paintControls();
  }

  function pause() {
    clearTimeout(timer);
    clearTimeout(tapTimer);
    timer = undefined;
    playing = false;
    paintControls();
  }

  function showTap() {
    if (reducedMotion.matches || typeof tap.animate !== 'function') return;
    motions.push(tap.animate([{opacity:.95,scale:.55},{opacity:0,scale:1.65}],phoneTiming));
  }

  function schedule() {
    if (!reducedMotion.matches && typeof tap.animate === 'function') {
      tapTimer = setTimeout(showTap, 2150);
    }
    timer = setTimeout(() => {
      if (!playing) return;
      show(active+1,{announce:active+1 === last,mark:false});
      if (active === last) pause();
      else schedule();
    },2500);
  }

  function select(index) {
    if (index < 0 || index > last) return;
    pause();
    show(index);
  }

  buttons.forEach((button,index) => {
    button.hidden = false;
    button.addEventListener('click', () => select(index));
  });
  controls.hidden = false;
  progress.forEach((dot,index) => dot.addEventListener('click', () => select(index)));
  phone?.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = document.documentElement.dir === 'rtl';
    const destination = {
      ArrowLeft: active + (rtl ? 1 : -1), ArrowRight: active + (rtl ? -1 : 1), Home: 0, End: last,
    }[event.key];
    if (event.key === ' ') {
      event.preventDefault();
      play.click();
    } else if (destination !== undefined) {
      event.preventDefault();
      select(destination);
    }
  });
  phone?.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.isPrimary) {
      swipe = {id:event.pointerId, x:event.clientX, y:event.clientY};
    }
  });
  phone?.addEventListener('pointerup', event => {
    if (swipe?.id !== event.pointerId) return;
    const horizontal = event.clientX - swipe.x;
    const vertical = event.clientY - swipe.y;
    swipe = undefined;
    if (Math.abs(horizontal) < 40 || Math.abs(horizontal) < Math.abs(vertical) * 1.4) return;
    const rtl = document.documentElement.dir === 'rtl';
    select(active + ((horizontal < 0) !== rtl ? 1 : -1));
  });
  phone?.addEventListener('pointercancel', event => {
    if (swipe?.id === event.pointerId) swipe = undefined;
  });
  steps[active].toggleAttribute('data-exp-current',true);
  scenes[active].toggleAttribute('data-exp-screen-current',true);
  previous.addEventListener('click', () => select(active-1));
  next.addEventListener('click', () => select(active+1));
  play.addEventListener('click', () => {
    if (playing) return pause();
    if (active === last) show(0,{animate:false});
    started = playing = true;
    paintControls();
    schedule();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });
  window.addEventListener('pagehide', pause);
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && playing) pause();
    });
    visibility.observe(controls);
  }
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    stopMotion();
    scenes.forEach((scene,index) => { scene.hidden = index !== active; });
  });
  paintControls();
}

function mountMotionLab(lab) {
  const settings = lab.querySelector('[data-exp-motion-settings]');
  const shell = settings.closest('.exp-lab-shell');
  const choices = [...settings.querySelectorAll('[name="exp-billing-period"]')];
  const reduced = settings.querySelector('[data-exp-reduce-motion]');
  const lens = settings.querySelector('[data-exp-billing-lens]');
  const display = lab.querySelector('[data-exp-price-display]');
  const staticPrices = lab.querySelector('[data-exp-price-static]');
  const label = display.querySelector('[data-exp-price-label]');
  const price = display.querySelector('[data-exp-price-value]');
  const detail = display.querySelector('[data-exp-price-detail]');
  const announcement = lab.querySelector('[data-exp-price-announcement]');
  const cases = new Map([...staticPrices.querySelectorAll('[data-exp-price-case]')].map(entry => [
    entry.dataset.expPriceCase,
    {
      label:entry.querySelector('dt').textContent,
      price:entry.querySelector('[data-exp-case-value]').textContent,
      detail:entry.querySelector('[data-exp-case-detail]').textContent,
    },
  ]));
  const options = choices.map(choice => choice.closest('label'));
  let priceMotion;
  let lensMotion;

  function moveLens(target, animate) {
    if (!target) return;
    const before = animate ? lens.getBoundingClientRect() : null;
    lensMotion?.cancel();
    Object.assign(lens.style,{
      left:target.offsetLeft + 'px',
      top:target.offsetTop + 'px',
      width:target.offsetWidth + 'px',
      height:target.offsetHeight + 'px',
    });
    if (!before?.width || !target.offsetWidth || !target.offsetHeight) return;
    const after = lens.getBoundingClientRect();
    if (!after.width || !after.height) return;
    lensMotion = lens.animate?.([
      {transform:`translate(${before.left-after.left}px,${before.top-after.top}px) scale(${before.width/after.width},${before.height/after.height})`},
      {transform:'none'},
    ],timing);
  }

  function update(announce = false) {
    const index = choices.findIndex(choice => choice.checked);
    const choice = choices[index];
    const current = cases.get(choice?.value);
    if (!current) return;
    const reduce = reducedMotion.matches || reduced.checked;
    const animate = announce && !reduce;
    priceMotion?.cancel();
    shell.toggleAttribute('data-exp-reduced',reduce);
    shell.dataset.expBilling = choice.value;
    moveLens(options[index],animate);
    label.textContent = current.label;
    price.textContent = current.price;
    detail.textContent = current.detail;
    if (announce && announcement) {
      announcement.textContent = [current.label,current.price,current.detail].join(' · ');
    }
    if (animate) {
      priceMotion = price.animate?.([{opacity:.68,translate:'0 5px'},{opacity:1,translate:'none'}],timing);
    }
  }

  settings.hidden = false;
  display.hidden = false;
  staticPrices.hidden = true;
  lens.hidden = false;
  shell.setAttribute('data-exp-enhanced','');
  choices.forEach(choice => choice.addEventListener('change', () => update(true)));
  reduced.addEventListener('change', () => update());
  reducedMotion.addEventListener('change', () => update());
  window.addEventListener('pageshow', () => update());
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(() => moveLens(options[choices.findIndex(choice=>choice.checked)],false));
    options.forEach(option => resize.observe(option));
  } else window.addEventListener('resize', () => update());
  update();
}

document.querySelectorAll('[data-exp-app-story]').forEach(mountBooking);
document.querySelectorAll('[data-exp-motion-lab]').forEach(mountMotionLab);
