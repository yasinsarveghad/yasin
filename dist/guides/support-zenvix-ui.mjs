const guide = document.querySelector('[data-zenvix]');

if (guide) {
  const hero = guide.querySelector('[data-zenvix-hero]');
  const trace = guide.querySelector('.zenvix-trace');
  const strip = guide.querySelector('[data-zenvix-strip]');
  const pause = strip.querySelector('[data-zenvix-pause]');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const wide = window.matchMedia('(min-width: 768px)');
  const canObserve = 'IntersectionObserver' in window;
  let heroVisible = true;
  let traceVisible = !canObserve;
  let stripVisible = !canObserve;
  let pausedByUser = false;

  function syncMotion() {
    const moving = motion.matches && wide.matches;
    hero.toggleAttribute('data-zenvix-paused', document.hidden || !heroVisible);
    hero.toggleAttribute('data-zenvix-trace-paused', !traceVisible);
    strip.toggleAttribute('data-zenvix-moving', moving);
    strip.toggleAttribute('data-zenvix-paused', document.hidden || !stripVisible || pausedByUser);
    if (!moving && document.activeElement === pause) strip.querySelector('h2').focus({preventScroll: true});
    pause.hidden = !moving;
  }

  pause.addEventListener('click', () => {
    pausedByUser = !pausedByUser;
    pause.setAttribute('aria-pressed', String(pausedByUser));
    pause.setAttribute('aria-label', pausedByUser ? pause.dataset.zenvixResumeLabel : pause.dataset.zenvixPauseLabel);
    syncMotion();
  });

  if (canObserve) {
    const observer = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (target === hero) heroVisible = isIntersecting;
        else if (target === trace) traceVisible = isIntersecting;
        else if (target === strip) stripVisible = isIntersecting;
        else if (isIntersecting) {
          target.dataset.zenvixEntered = target.dataset.zenvixReveal;
          observer.unobserve(target);
        }
      }
      syncMotion();
    });
    observer.observe(hero);
    observer.observe(trace);
    observer.observe(strip);
    for (const item of guide.querySelectorAll('[data-zenvix-reveal]')) observer.observe(item);
  }

  motion.addEventListener('change', syncMotion);
  wide.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();
  hero.setAttribute('data-zenvix-loaded', '');
}
