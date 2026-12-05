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

const currentPath = window.PortfolioRegional ? '/' + window.PortfolioRegional.path + '/' : location.pathname;
const activeTopic = [...document.querySelectorAll('.journal-topics a')].find(link =>
  link.pathname === location.pathname || link.pathname === currentPath);
activeTopic?.setAttribute('aria-current', 'page');

const actions = main.querySelectorAll('.journal-action');
if (actions.length) {
  import('/concept-02/glass-action.mjs?v=1').then(({mountGlassAction}) =>
    Promise.all([...actions].map(mountGlassAction))
  ).catch(() => {});
}
