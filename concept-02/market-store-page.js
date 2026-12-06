(() => {
  'use strict';

  const page = document.documentElement;
  const regional = window.PortfolioRegional;
  const root = document.getElementById('store');
  const store = window.PortfolioStore;
  const params = new URLSearchParams(location.search);
  const requested = params.get('lang');
  const pathname = regional ? '/' + regional.path.replace(/^\/+/, '') : location.pathname;
  const inquiry = /^\/templates\/product\/?$/.test(pathname);
  const slug = inquiry ? params.get('item') : pathname.match(/^\/templates\/([a-z0-9-]+)(?:\/checkout)?\/?$/)?.[1];
  const categories = {service: 'Service', saas: 'SaaS', 'e-commerce': 'E-Commerce', free: 'Free'};
  const filter = params.get('category');
  const category = Object.hasOwn(categories, filter) ? categories[filter] :
    regional && /^[0-2]$/.test(filter) ? ['E-Commerce', 'Service', 'SaaS'][filter] :
    filter && /^[a-z0-9][a-z0-9-]{0,62}$/.test(filter) ? filter : undefined;
  if (!regional) {
    let language = requested;
    try {
      if (requested === 'en' || requested === 'fa') localStorage.setItem('yasin-portfolio-language', requested);
      language = localStorage.getItem('yasin-portfolio-language') ?? requested;
    } catch {}
    page.lang = language === 'fa' ? 'fa' : 'en';
    page.dir = page.lang === 'fa' ? 'rtl' : 'ltr';
  }
  const stock = store.catalog.find(item => item.id === slug);
  if (!regional && !inquiry) document.title = stock ? stock.name + ' · Yasin Store' : page.lang === 'fa' ? 'قالب‌های وب‌سایت | یاسین سروقد' : 'Website Templates · Yasin Sarveghad';

  window.PortfolioTheme = {
    get current() { return page.dataset.theme; },
    set(theme) {
      page.dataset.theme = theme === 'dark' ? 'dark' : 'light';
      try { localStorage.setItem('yasin-portfolio-theme', page.dataset.theme); } catch {}
      window.dispatchEvent(new CustomEvent('portfolio-theme-change', { detail: page.dataset.theme }));
    },
  };

  const checkout = document.querySelector('[data-aspectly-checkout]');
  if (checkout) {
    const storeHref = regional ? regional.href('templates') : '/templates/';
    if (!stock) { location.replace(storeHref); return; }
    store.refreshPublished();
    let active = store.product(slug);
    if (!active) { location.replace(storeHref); return; }
    window.AspectlyCheckout.mount(active, store.productFrames(active), checkout);
    window.addEventListener('yasin-cms-ready', () => {
      const current = store.product(slug);
      if (!current) { location.replace(storeHref); return; }
      if (current === active) return;
      window.AspectlyCheckout.updateProduct(current, store.productFrames(current));
      active = current;
    });
  } else {
    store.mount(root, slug, category, inquiry);
    if (regional && !slug && !inquiry && ['#catalog', '#market-catalog'].includes(location.hash)) {
      requestAnimationFrame(() => root.querySelector('#market-catalog')?.scrollIntoView({behavior:'instant'}));
    }
  }
})();
