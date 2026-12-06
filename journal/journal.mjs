const main = document.querySelector('.journal-main');
const preference = matchMedia('(prefers-reduced-motion: reduce)');

if (main && 'IntersectionObserver' in window && !preference.matches) {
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

const actions = document.querySelectorAll('.journal-action.entry-store');
if (actions.length) {
  import('/concept-02/glass-action.mjs?v=1').then(({glassActionContent, mountGlassAction}) => {
    const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';
    for (const action of actions) {
      if (!action.hasAttribute('data-journal-glass-action') || action.querySelector('.entry-starfield')) continue;
      const label = action.textContent.trim();
      action.innerHTML = glassActionContent('', arrow);
      action.lastElementChild.textContent = label;
    }
    return Promise.all([...actions].map(mountGlassAction));
  }).catch(() => {});
}
