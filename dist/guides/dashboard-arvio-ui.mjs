function mountViews(controls, stage, selector, key) {
  const options = [...controls.querySelectorAll('input[type="radio"]')];
  const panels = [...stage.querySelectorAll(selector)];

  function selectView() {
    const selected = options.find(option => option.checked);
    if (!selected) return;
    for (const panel of panels) {
      const active = panel.dataset[key] === selected.value;
      if (!active && panel.contains(document.activeElement)) selected.focus({preventScroll: true});
      panel.setAttribute('aria-hidden', String(!active));
      panel.toggleAttribute('inert', !active);
      if (active) {
        const deferredImage = panel.querySelector('img[data-arvio-image]:not([src])');
        if (deferredImage) deferredImage.src = deferredImage.dataset.arvioImage;
      }
    }
    for (const option of options) option.closest('.arvio-option')?.toggleAttribute('data-arvio-selected', option.checked);
  }

  controls.addEventListener('change', event => {
    if (options.includes(event.target)) selectView();
  });
  selectView();
  stage.setAttribute('data-arvio-ready', '');
}

const guide = document.querySelector('[data-arvio-guide]');
if (guide) {
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const pause = guide.querySelector('[data-arvio-pause]');
  const signals = pause.closest('.arvio-signals');
  const ticker = signals.querySelector('.arvio-signal-viewport');
  const track = ticker.querySelector('.arvio-signal-track');
  const hero = guide.querySelector('.arvio-hero');
  const tabs = guide.querySelector('[data-arvio-tabs]');
  const queues = guide.querySelector('.arvio-queues');
  const confirmation = guide.querySelector('.arvio-confirmation');
  const confirm = confirmation.querySelector('[data-arvio-confirm]');
  const feedback = confirmation.querySelector('[data-arvio-confirm-status]');
  const canObserve = 'IntersectionObserver' in window;
  let visible = !canObserve;
  let heroVisible = !canObserve;
  let feedbackMotion;

  function syncMotion() {
    signals.toggleAttribute('data-arvio-moving', motion.matches);
    signals.toggleAttribute('data-arvio-offscreen', !visible || document.hidden);
    guide.toggleAttribute('data-arvio-hero-paused', !heroVisible || document.hidden);
    pause.hidden = !motion.matches;
    if (!motion.matches || document.hidden) feedbackMotion?.cancel();
  }
  pause.addEventListener('click', () => {
    pause.setAttribute('aria-pressed', String(signals.toggleAttribute('data-paused')));
  });
  function setTickerSpeed(rate) {
    const motionTrack = track.getAnimations?.().find(animation => animation.animationName === 'arvio-signals-slide');
    motionTrack?.updatePlaybackRate?.(rate);
  }
  ticker.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') setTickerSpeed(.7);
  });
  ticker.addEventListener('pointerleave', () => setTickerSpeed(1));

  mountViews(tabs, tabs, '[data-arvio-panel]', 'arvioPanel');
  mountViews(queues.closest('fieldset'), queues, '[data-queue]', 'queue');

  confirmation.hidden = false;
  confirm.addEventListener('click', () => {
    const confirmed = confirm.closest('details').toggleAttribute('data-arvio-confirmed');
    confirm.setAttribute('aria-pressed', String(confirmed));
    const message = confirmed ? feedback.dataset.confirmed : feedback.dataset.cleared;
    feedback.textContent = window.PortfolioRegional?.t?.(message) ?? message;
    feedbackMotion?.cancel();
    feedbackMotion = motion.matches && !document.hidden ? feedback.animate?.(
      [{opacity:.5, translate:'0 3px'}, {opacity:1, translate:'none'}],
      {duration:280, easing:'cubic-bezier(.22,1,.36,1)'}
    ) : undefined;
  });

  motion.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();

  if (canObserve) {
    const reveal = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (target === signals) {
          visible = isIntersecting;
          syncMotion();
          continue;
        }
        if (target === hero) {
          heroVisible = isIntersecting;
          syncMotion();
          continue;
        }
        if (!isIntersecting) continue;
        target.setAttribute('data-arvio-revealed', '');
        reveal.unobserve(target);
      }
    }, {threshold:.12});
    reveal.observe(signals);
    reveal.observe(hero);
    for (const target of guide.querySelectorAll('[data-arvio-reveal]')) reveal.observe(target);
  }
}
