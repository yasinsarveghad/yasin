(() => {
  'use strict';

  const page = document.documentElement;
  const regional = window.PortfolioRegional;
  const root = document.getElementById('store');
  const params = new URLSearchParams(location.search);
  const requested = params.get('lang');
  const pathname = regional ? '/' + regional.path.replace(/^\/+/, '') : location.pathname;
  const slug = pathname.match(/^\/templates\/([a-z0-9-]+)(?:\/checkout)?\/?$/)?.[1];
  const categories = {service: 'Service', saas: 'SaaS', 'e-commerce': 'E-Commerce', free: 'Free'};
  const filter = params.get('category');
  const category = Object.hasOwn(categories, filter) ? categories[filter] :
    regional && /^[0-2]$/.test(filter) ? ['E-Commerce', 'Service', 'SaaS'][filter] : undefined;
  if (!regional) {
    let language = requested;
    try {
      if (requested === 'en' || requested === 'fa') localStorage.setItem('yasin-portfolio-language', requested);
      language = localStorage.getItem('yasin-portfolio-language') ?? requested;
    } catch {}
    page.lang = language === 'fa' ? 'fa' : 'en';
    page.dir = page.lang === 'fa' ? 'rtl' : 'ltr';
  }
  const product = window.PortfolioStore.catalog.find(item => item.id === slug);
  if (!regional) document.title = product ? product.name + ' · Yasin Store' : page.lang === 'fa' ? 'قالب‌های وب‌سایت | یاسین سروقد' : 'Website Templates · Yasin Sarveghad';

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
    if (!product) { location.replace(regional ? regional.href('templates') : '/templates/'); return; }
    window.AspectlyCheckout.mount(product, window.PortfolioStore.productFrames(product), checkout);
  } else {
    window.PortfolioStore.mount(root, slug, category);
    if (regional && !slug && ['#catalog', '#market-catalog'].includes(location.hash)) {
      requestAnimationFrame(() => root.querySelector('#market-catalog')?.scrollIntoView({behavior:'instant'}));
    }
  }
})();
