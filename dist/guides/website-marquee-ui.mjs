const marquee = document.querySelector('[data-website-marquee]');

if (marquee) mountWebsiteMotion(marquee);

function mountWebsiteMotion(marquee) {
  const tools = document.querySelector('.website-tools');
  const relatedCards = [...document.querySelectorAll('.website-service-option')];
  const pauseButton = marquee.querySelector('[data-marquee-pause]');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 809px)');
  const running = new Map();
  const heroSpring = 'linear(0, .047 2%, .141 4%, .37 10%, .664 20%, .822 30%, .906 40%, .95 50%, .973 60%, .986 70%, .993 80%, .996 90%, 1)';
  const sectionSpring = 'linear(0, .04 2%, .132 4%, .356 10%, .647 20%, .808 30%, .895 40%, .943 50%, .969 60%, .983 70%, .991 80%, .995 90%, 1)';

  function reveal(target, {distance = 0, delay = 0, hero = false} = {}) {
    if (!target?.animate || motionPreference.matches || document.hidden || target.matches(':focus-within')) return;
    const spring = hero ? heroSpring : sectionSpring;
    const animation = target.animate(
      [{opacity: .001, translate: `0 ${distance}px`}, {opacity: 1, translate: 'none'}],
      {
        duration: hero ? 850 : 760,
        delay,
        easing: globalThis.CSS?.supports('animation-timing-function', spring) ? spring : 'cubic-bezier(.22, 1, .36, 1)',
        fill: 'backwards',
      },
    );
    running.set(target, animation);
    const release = () => running.delete(target);
    animation.finished.then(release, release);
  }

  function updateVisibility() {
    marquee.toggleAttribute('data-background', document.hidden);
    tools?.toggleAttribute('data-background', document.hidden);
    if (document.hidden || motionPreference.matches) running.forEach(animation => animation.cancel());
  }

  if (tools) tools.setAttribute('data-tools-mounted', '');
  pauseButton.hidden = false;
  pauseButton.addEventListener('click', () => {
    const paused = marquee.toggleAttribute('data-paused');
    const label = paused ? pauseButton.dataset.resumeLabel : pauseButton.dataset.pauseLabel;
    pauseButton.setAttribute('aria-label', globalThis.PortfolioLocaleTranslate?.(label) ?? label);
  });

  document.addEventListener('visibilitychange', updateVisibility);
  motionPreference.addEventListener('change', updateVisibility);
  document.addEventListener('focusin', ({target}) => {
    for (const [region, animation] of running) {
      if (region.contains(target)) animation.cancel();
    }
  });
  updateVisibility();

  if (!compact.matches && !location.hash && window.scrollY === 0) {
    const hero = marquee.closest('.guide-hero');
    reveal(hero?.querySelector('h1'), {distance: 10, delay: 150, hero: true});
    reveal(hero?.querySelector('.guide-lead'), {delay: 100, hero: true});
    reveal(marquee.querySelector('.website-marquee__strip'), {delay: 300, hero: true});
    reveal(marquee.querySelector('.website-marquee__portrait'), {distance: 70, delay: 350, hero: true});
  }

  if ('IntersectionObserver' in window) {
    const tickerVisibility = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) target.toggleAttribute('data-visible', isIntersecting);
    });
    tickerVisibility.observe(marquee);
    if (tools) tickerVisibility.observe(tools);

    const entrance = new IntersectionObserver(entries => {
      for (const {target, isIntersecting, intersectionRatio} of entries) {
        if (!isIntersecting || intersectionRatio < .5) continue;
        entrance.unobserve(target);
        if (target === tools) {
          if (location.hash !== '#tools') reveal(target, {delay: 100});
        } else {
          reveal(target, {distance: 24, delay: 200});
        }
      }
    }, {threshold: .5});
    if (tools) entrance.observe(tools);
    relatedCards.forEach(card => entrance.observe(card));
  } else {
    marquee.setAttribute('data-visible', '');
    tools?.setAttribute('data-visible', '');
  }
}
