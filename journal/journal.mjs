const main = document.querySelector('.journal-main');
const preference = matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !preference.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.dataset.reveal = 'visible';
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.08});

  for (const element of main.querySelectorAll('[data-reveal]')) {
    if (element.getBoundingClientRect().top >= innerHeight) element.dataset.reveal = 'pending';
    observer.observe(element);
  }
}

const activeTopic = document.querySelector(`.journal-topics a[href="${location.pathname}"]`);
activeTopic?.setAttribute('aria-current', 'page');

const actions = main.querySelectorAll('.journal-action');
if (actions.length) {
  import('/concept-02/glass-action.mjs?v=1').then(({mountGlassAction}) =>
    Promise.all([...actions].map(mountGlassAction))
  ).catch(() => {});
}
