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
      page.style.colorScheme = page.dataset.theme;
      document.body.classList.toggle('dark', page.dataset.theme === 'dark');
      try { if (localStorage.getItem('yasin-portfolio-theme') !== page.dataset.theme) localStorage.setItem('yasin-portfolio-theme', page.dataset.theme); } catch {}
      window.dispatchEvent(new CustomEvent('portfolio-theme-change', { detail: page.dataset.theme }));
    },
  };

  const explicitTheme = params.get('theme');
  window.PortfolioTheme.set(['light','dark'].includes(explicitTheme) ? explicitTheme :
    ['light','dark'].includes(page.dataset.theme) ? page.dataset.theme :
    matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  function addStyle(href) {
    if ([...document.querySelectorAll('link[rel=stylesheet]')].some(link=>link.getAttribute('href')===href)) return;
    const link=document.createElement('link');link.rel='stylesheet';link.href=href;document.head.append(link);
  }
  function mountDynamicCheckout() {
    const item=store.product(slug);
    if(!item?.external){const href=regional?regional.href('templates/product',{item:slug}):'/templates/product/?item='+encodeURIComponent(slug);location.replace(href);return;}
    document.body.classList.remove('market-store-page');
    document.body.classList.add('ap-checkout-page','ap-dynamic-checkout');
    root.className='ap-checkout';root.setAttribute('data-aspectly-checkout','');
    addStyle('/concept-02/connect-card.css?v=operations-4');addStyle('/concept-02/entry-navigation.css?v=21');
    window.AspectlyCheckout.mount(item,store.productFrames(item),root);
  }
  function mount() {
    const checkout = document.querySelector('[data-aspectly-checkout]');
    if(inquiry && params.get('checkout')==='1' && window.AspectlyCheckout){
      store.refreshPublished();mountDynamicCheckout();return;
    }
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
    // The Store's category controller handles all initial fragment destinations.
    // Avoid a competing second scroll to the old website shelf.
    store.mount(root, slug, category, inquiry);
  }
  }
  // Load pricing before rendering cards. Reuse the approved product/checkout module on reference slugs.
  // Older stock-product URLs keep their existing synchronous checkout and form handling.
  if(typeof document.createElement==='function' && (inquiry||!slug)){
    const ready=[import('/concept-02/store-prices.mjs?v=initial-market-1')];
    if(inquiry){
      addStyle('/concept-02/avanza-store.css?v=mobile-ready-222');
      addStyle('/concept-02/services-page.css?v=mobile-ready-222');
      addStyle('/kaviyan-concept/faq.css');
      ready.push(import('/concept-02/aspectly-checkout.js?v=restored-purchase-1'),import('/kaviyan-concept/faq.js?revision=store-purchase'));
    }
    Promise.allSettled(ready).then(mount);
  } else mount();
})();
