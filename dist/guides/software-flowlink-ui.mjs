const guide = document.querySelector('[data-flowlink-guide]');
if (guide) mountMotion(guide);

function mountMotion(guide) {
  if (!('IntersectionObserver' in window)) return;

  const hero = guide.querySelector('.flowlink-hero');
  const ticker = guide.querySelector('[data-flowlink-ticker]');
  const tickerSet = ticker.querySelector('.flowlink-topic-set');
  const control = guide.querySelector('[data-flowlink-motion]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 809px)');
  const connection = navigator.connection;
  const running = new Map();
  const visibilityRatio = new Map();
  const clipInView = clip => (visibilityRatio.get(clip) ?? 0) >= (narrow.matches ? .6 : .04);
  const agent = navigator.userAgent;
  const safariVideo = /AppleWebKit/.test(agent) && !/Chrom(?:e|ium)\//.test(agent);
  const clips = [...guide.querySelectorAll('[data-flowlink-video]')]
    .filter(clip => !safariVideo && clip.canPlayType('video/webm; codecs="vp9"'));
  const spring = 'linear(0, .031 2%, .1 4%, .335 10%, .626 20%, .792 30%, .884 40%, .935 50%, .964 60%, .98 70%, .989 80%, .994 90%, 1)';
  const easing = globalThis.CSS?.supports('animation-timing-function', spring) ? spring : 'cubic-bezier(.22, 1, .36, 1)';
  let enabled = !connection?.saveData;
  let started = false;
  let tickerWidth = 0;

  function canAnimate() {
    return enabled && !reduced.matches && !document.hidden;
  }

  function updateTickerDuration() {
    const width = tickerSet.getBoundingClientRect().width;
    if (!width || width === tickerWidth) return;
    tickerWidth = width;
    ticker.style.setProperty('--flowlink-ticker-duration', `${width / 60}s`);
  }

  function updateMotion() {
    const playing = canAnimate();
    if (playing) started = true;

    const wasMounted = guide.hasAttribute('data-flowlink-mode');
    if (started && !reduced.matches) {
      guide.dataset.flowlinkMode = playing ? 'playing' : 'paused';
      if (!wasMounted) updateTickerDuration();
    } else {
      delete guide.dataset.flowlinkMode;
    }
    control.hidden = reduced.matches;
    const label = enabled ? control.dataset.pause : control.dataset.resume;
    control.textContent = window.PortfolioRegional?.t?.(label) ?? label;

    for (const clip of clips) {
      if (!playing || !clipInView(clip)) {
        clip.pause();
        if (reduced.matches) clip.removeAttribute('data-flowlink-ready');
        continue;
      }
      if (clip.error || !clip.paused) continue;
      if (!clip.hasAttribute('src')) clip.src = clip.dataset.flowlinkVideo;
      clip.muted = true;
      clip.play().catch(() => {
        if (clip.paused) clip.removeAttribute('data-flowlink-ready');
      });
    }
    if (!playing) running.forEach(animation => animation.cancel());
  }

  function reveal(target, isHero = false) {
    if (!canAnimate() || (!isHero && narrow.matches) || !target.animate || target.matches(':focus-within')) return;
    const cursor = target.hasAttribute('data-flowlink-hero-mark');
    if (cursor && narrow.matches) return;
    const distance = isHero ? 160 : 95;
    const inline = target.hasAttribute('data-flowlink-reveal-inline');
    const direction = document.documentElement.dir === 'rtl' ? -1 : 1;
    // The presence chips drift via CSS translate, independently of this entrance scale.
    const first = cursor ? {opacity: .001, scale: .8} : {opacity: .001, translate: inline ? `${distance * direction}px 0` : `0 ${distance}px`};
    const last = cursor ? {opacity: 1, scale: 1} : {opacity: 1, translate: 'none'};
    const animation = target.animate(
      [first, last],
      {duration: 1000, delay: Number(isHero ? target.dataset.flowlinkEnter : target.dataset.flowlinkReveal), easing, fill: 'backwards'},
    );
    running.set(target, animation);
    const release = () => running.delete(target);
    animation.finished.then(release, release);
  }

  const visibility = new IntersectionObserver(entries => {
    for (const {target, isIntersecting, intersectionRatio} of entries) {
      if (target === ticker) ticker.toggleAttribute('data-flowlink-visible', isIntersecting);
      else if (target === hero) hero.toggleAttribute('data-flowlink-hero-within', isIntersecting);
      else visibilityRatio.set(target, isIntersecting ? intersectionRatio : 0);
    }
    updateMotion();
  }, {threshold: [0, .04, .6]});

  for (const clip of clips) {
    clip.addEventListener('playing', () => {
      if (canAnimate() && clipInView(clip)) clip.setAttribute('data-flowlink-ready', '');
    });
    clip.addEventListener('error', () => clip.removeAttribute('data-flowlink-ready'));
    visibility.observe(clip);
  }
  visibility.observe(ticker);
  visibility.observe(hero);

  const entrance = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      entrance.unobserve(target);
      if (location.hash !== '#essentials' || !target.closest('#essentials')) reveal(target);
    }
  });
  for (const element of guide.querySelectorAll('[data-flowlink-reveal]')) entrance.observe(element);
  if (!narrow.matches && !location.hash && window.scrollY === 0) {
    guide.querySelectorAll('[data-flowlink-enter]').forEach(element => reveal(element,true));
  }

  if ('ResizeObserver' in window) new ResizeObserver(updateTickerDuration).observe(tickerSet);
  else window.addEventListener('resize', updateTickerDuration, {passive:true});
  control.addEventListener('click', () => {
    enabled = !enabled;
    updateMotion();
  });
  connection?.addEventListener('change', () => {
    if (connection.saveData) enabled = false;
    updateMotion();
  });
  reduced.addEventListener('change', updateMotion);
  narrow.addEventListener('change', updateMotion);
  guide.addEventListener('focusin', ({target}) => {
    for (const [region, animation] of running) {
      if (region.contains(target)) animation.cancel();
    }
  });
  document.addEventListener('visibilitychange', updateMotion);
  updateMotion();
}
