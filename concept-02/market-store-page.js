(() => {
  'use strict';

  const page = document.documentElement;
  const root = document.getElementById('store');
  const params = new URLSearchParams(location.search);
  const requested = params.get('lang');
  const slug = location.pathname.match(/^\/templates\/([a-z0-9-]+)\/?$/)?.[1];
  const category = { service: 'Service', saas: 'SaaS', 'e-commerce': 'E-Commerce', free: 'Free' }[params.get('category')];
  let language = requested;
  try {
    if (requested === 'en' || requested === 'fa') localStorage.setItem('yasin-portfolio-language', requested);
    language = localStorage.getItem('yasin-portfolio-language') ?? requested;
  } catch {}
  page.lang = language === 'fa' ? 'fa' : 'en';
  page.dir = page.lang === 'fa' ? 'rtl' : 'ltr';
  const product = window.PortfolioStore.catalog.find(item => item.id === slug);
  document.title = product ? product.name + ' · Yasin Store' : page.lang === 'fa' ? 'فروشگاه · یاسین سروقد' : 'Store · Yasin Sarveghad';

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
    const item = window.PortfolioStore.catalog.find(item => item.id === 'aspectly-pro');
    window.AspectlyCheckout.mount(item, window.PortfolioStore.productFrames(item), checkout);
  } else {
    window.PortfolioStore.mount(root, slug, category);
  }
})();
