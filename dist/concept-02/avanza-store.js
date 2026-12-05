(() => {
  'use strict';

  const root = document.querySelector('#store');
  const page = document.documentElement;
  const catalog = window.PortfolioStore.catalog;
  const slug = location.pathname.match(/^\/templates\/([a-z0-9-]+)\/?$/)?.[1];
  const product = catalog.find(item => item.id === slug);
  const filters = [
    ['all', 'All', 'همه'],
    ['e-commerce', 'E-Commerce', 'فروشگاه'],
    ['service', 'Services', 'خدمات'],
    ['saas', 'SaaS', 'نرم‌افزار'],
    ['free', 'Free', 'رایگان'],
  ];
  const t = (english, persian) => page.lang === 'fa' ? persian : english;
  const category = item => filters.find(([id]) => id === item.category.toLowerCase());
  const categoryName = item => t(...category(item).slice(1));
  const categoryUrl = key => '/templates/' + (key === 'all' ? '' : '?category=' + key);
  const productUrl = item => '/templates/' + item.id + '/';
  const price = item => item.price ? '$' + item.price : t('Free', 'رایگان');
  const format = item => item.type === 'Single page' ? t('Single page', 'تک‌صفحه‌ای') : t('Multipage', 'چندصفحه‌ای');
  const selectedFilter = () => filters.find(([id]) => id === new URLSearchParams(location.search).get('category'))?.[0] || 'all';
  const iconPaths = {
    bag: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 12h6m-6 4h6"/>',
    tag: '<path d="M3 3h8l10 10-8 8L3 11V3Z"/><circle cx="7.5" cy="7.5" r="1"/>',
    arrow: '<path d="M6 18 18 6M8 6h10v10"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    expand: '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]}</svg>`;
  const badge = (text, symbol) => `<span class="av-badge">${symbol ? icon(symbol) : ''}${text}</span>`;
  const image = (item, eager = false) => `<img src="${item.image}" width="800" height="1200" alt="${item.name}" decoding="async"${eager ? '' : ' loading="lazy"'}>`;
  const descriptions = {
    'E-Commerce': ['A storefront layout for presenting products, collections and the details customers need before choosing.', 'چیدمانی فروشگاهی برای نمایش محصولات، مجموعه‌ها و جزئیاتی که مشتری پیش از انتخاب نیاز دارد.'],
    Service: ['A service-focused layout for introducing your offer, showing your work and guiding visitors to the next step.', 'چیدمانی برای معرفی خدمات، نمایش نمونه‌کار و راهنمایی بازدیدکننده به مرحله بعد.'],
    SaaS: ['A product layout for explaining what your software does, how it works and who it’s for.', 'چیدمانی برای معرفی نرم‌افزار، توضیح نحوه کار و مشخص کردن مخاطبان آن.'],
  };

  function facts(item) {
    return `<ul class="av-facts">
      <li>${icon('layers')}${item.platform}</li>
      <li>${icon('file')}${format(item)}</li>
      <li>${icon('tag')}<bdi>${price(item)}</bdi></li>
    </ul>`;
  }

  function card(item, index) {
    return `<article class="av-card av-enter" style="--delay:${Math.min(index, 5) * 45}ms">
      <a class="av-media" href="${productUrl(item)}" aria-label="${t('Preview', 'پیش‌نمایش')} ${item.name}">
        ${image(item, index < 3)}<span class="av-pill av-overlay">${icon('expand')}${t('Preview template', 'پیش‌نمایش قالب')}</span>
      </a>
      <div class="av-tags">${badge(categoryName(item), 'grid')}${badge(item.platform, 'layers')}</div>
      <h2><a href="${productUrl(item)}"><bdi>${item.name}</bdi></a></h2>
      ${facts(item)}
      <a class="av-pill av-primary" href="${productUrl(item)}">${t('Explore template', 'مشاهده جزئیات')}${icon('arrow')}</a>
    </article>`;
  }

  function updateGrid() {
    const active = selectedFilter();
    const items = catalog.filter(item => active === 'all' || (active === 'free' ? item.price === 0 : category(item)[0] === active));
    root.querySelectorAll('[data-category]').forEach(link => {
      if (link.dataset.category === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    root.querySelector('.av-grid').innerHTML = items.map(card).join('');
    root.querySelector('#av-count').textContent = t(`${items.length} templates`, `${new Intl.NumberFormat('fa').format(items.length)} قالب`);
  }

  function renderCatalog() {
    root.innerHTML = `<section class="av-intro av-enter">
      ${badge(t('Store', 'فروشگاه'), 'bag')}
      <h1>${t('All Templates', 'همه قالب‌ها')}</h1>
      <p>${t('Explore the collection of templates for storefronts, digital products and service businesses.', 'مجموعه قالب‌های فروشگاهی، محصولات دیجیتال و کسب‌وکارهای خدماتی را ببینید.')}</p>
    </section>
    <nav class="av-filters av-enter" aria-label="${t('Template categories', 'دسته‌بندی قالب‌ها')}">
      ${filters.map(([id, english, persian]) => `<a class="av-pill" href="${categoryUrl(id)}" data-category="${id}">${t(english, persian)}</a>`).join('')}
    </nav>
    <p class="av-sr" id="av-count" role="status"></p><div class="av-grid"></div>`;
    updateGrid();
  }

  function renderProduct(item) {
    const title = `<bdi>${item.name}</bdi>`;
    const orderUrl = '/concept-02/?order-preview=1#/store/' + item.id;
    const related = catalog.filter(other => other !== item && other.category === item.category).slice(0, 3);
    root.innerHTML = `<nav class="av-crumbs av-enter" aria-label="${t('Breadcrumb', 'مسیر صفحه')}">
      <a class="av-pill" href="/concept-02/#/home" aria-label="${t('Home', 'خانه')}">${icon('home')}</a><span aria-hidden="true">/</span>
      <a class="av-pill" href="/templates/">${t('Store', 'فروشگاه')}</a><span aria-hidden="true">/</span>
      <a class="av-pill" href="${categoryUrl(category(item)[0])}">${categoryName(item)}</a><span aria-hidden="true">/</span>
      <span class="av-pill" aria-current="page">${title}</span>
    </nav>
    <header class="av-detail-title av-enter">
      <div>${badge(categoryName(item), 'grid')}<h1>${title}</h1></div>
      <a class="av-pill av-primary" href="${orderUrl}">${t('Order preview', 'پیش‌نمایش سفارش')}${icon('arrow')}</a>
    </header>
    <div class="av-detail">
      <aside class="av-panel av-summary av-enter" aria-label="${t('Template overview', 'معرفی قالب')}">
        <h2>${t('Overview', 'معرفی')} <span class="av-mark">${icon('bag')}</span></h2>
        <p>${t(...descriptions[item.category])}</p>
        <hr><h2>${t('Template details', 'جزئیات قالب')}</h2>${facts(item)}
        <hr><h2>${t('Topics', 'موضوع‌ها')}</h2><div class="av-tags">${badge(item.platform)}${badge(categoryName(item))}</div>
      </aside>
      <div class="av-detail-content">
        <button type="button" class="av-media av-feature av-enter" data-open-preview>
          ${image(item, true)}<span class="av-pill av-overlay">${icon('expand')}${t('View full preview', 'مشاهده پیش‌نمایش کامل')}</span>
        </button>
        <section class="av-panel av-enter"><h2>${t('What’s included', 'محتویات قالب')} <span class="av-section-icon">${icon('check')}</span></h2>
          <ul><li>${t('A layout for', 'چیدمان برای')} <bdi>${item.platform}</bdi></li>
          <li>${format(item)}</li><li>${t('A full design preview', 'پیش‌نمایش کامل طراحی')}</li></ul>
        </section>
        <section class="av-panel av-enter"><h2>${t('Before you order', 'پیش از سفارش')} <span class="av-section-icon">${icon('file')}</span></h2>
          <p>${t('Review the template on its listed platform. The order flow is a preview and does not process payments.', 'قالب را با توجه به پلتفرم آن بررسی کنید. فرایند سفارش به‌صورت پیش‌نمایش است و پرداخت انجام نمی‌دهد.')}</p>
        </section>
      </div>
    </div>
    <section class="av-related"><h2>${t('Related templates', 'قالب‌های مرتبط')}</h2><div class="av-grid">${related.map(card).join('')}</div></section>
    <dialog class="av-dialog" aria-labelledby="av-preview-title">
      <div class="av-dialog-bar"><h2 id="av-preview-title">${title}</h2><form method="dialog"><button autofocus class="av-pill" aria-label="${t('Close preview', 'بستن پیش‌نمایش')}">${icon('close')}</button></form></div>
      <div class="av-dialog-image">${image(item)}</div>
    </dialog>`;
  }

  function render() {
    const requested = new URLSearchParams(location.search).get('lang');
    let saved;
    try {
      if (requested === 'en' || requested === 'fa') localStorage.setItem('yasin-portfolio-language', requested);
      saved = localStorage.getItem('yasin-portfolio-language');
    } catch {}
    page.lang = (requested || saved) === 'fa' ? 'fa' : 'en';
    page.dir = page.lang === 'fa' ? 'rtl' : 'ltr';
    document.title = product ? product.name + ' · Yasin Store' : t('Store · Yasin Sarveghad', 'فروشگاه · یاسین سروقد');
    if (product) renderProduct(product);
    else renderCatalog();
  }

  window.PortfolioTheme = {
    get current() { return page.dataset.theme; },
    set(theme) {
      page.dataset.theme = theme === 'dark' ? 'dark' : 'light';
      try { localStorage.setItem('yasin-portfolio-theme', page.dataset.theme); } catch {}
      window.dispatchEvent(new CustomEvent('portfolio-theme-change', {detail: page.dataset.theme}));
    },
  };

  root.addEventListener('click', event => {
    const filter = event.target.closest('[data-category]');
    if (filter && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && !event.button) {
      event.preventDefault();
      if (selectedFilter() === filter.dataset.category) return;
      const url = new URL(filter.href);
      const lang = new URLSearchParams(location.search).get('lang');
      if (lang === 'fa' || lang === 'en') url.searchParams.set('lang', lang);
      history.pushState(null, '', url);
      updateGrid();
    }
    const dialog = root.querySelector('.av-dialog');
    if (event.target.closest('[data-open-preview]')) dialog.showModal();
    else if (event.target === dialog) dialog.close();
  });
  window.addEventListener('popstate', () => { if (!product) updateGrid(); });
  render();
})();
