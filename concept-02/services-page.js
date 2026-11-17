'use strict';

const serviceCatalog = [
  ['websites','Websites','وب‌سایت‌ها','Responsive sites built around clear content and useful interactions.','وب‌سایت واکنش‌گرا با محتوای روشن و تعامل‌های کاربردی.','Web · CMS','web'],
  ['interface-design','Web UI/UX','طراحی رابط و تجربهٔ کاربری','Marketing sites and product interfaces that are easy to use.','صفحه‌های معرفی و رابط‌هایی که کار با آن‌ها ساده است.','UI · UX','web'],
  ['ai-systems','AI systems','سیستم‌های هوش مصنوعی','Assistants and workflows shaped around the work your team does.','دستیارها و گردش‌کارهایی متناسب با کار تیم شما.','AI · Agents','ai'],
  ['dashboards','SaaS & dashboards','پلتفرم و داشبورد','Clear data views for operations and internal tools.','نمای روشن داده‌ها برای عملیات و ابزارهای داخلی.','Data · SaaS','strategy'],
  ['motion','Motion for UI','موشن رابط کاربری','Motion that explains a change or guides the next action.','حرکتی که تغییر را توضیح می‌دهد یا قدم بعدی را نشان می‌دهد.','Motion','ys'],
  ['automation','Workflow automation','اتوماسیون گردش‌کار','Connect tools, reduce repetitive work and keep reviews visible.','اتصال ابزارها، کاهش کار تکراری و مشخص‌کردن نقاط بازبینی.','APIs · Workflows','automation'],
  ['consulting','Systems consulting','مشاورهٔ طراحی سیستم','Map the process and choose what to improve first.','فرایند را ترسیم کنید و اولویت بهبود را مشخص کنید.','Strategy','integrations']
];

const serviceFavoritesKey = 'yasin-service-favorites';
const serviceFavorites = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(serviceFavoritesKey) || '[]');
  if (Array.isArray(saved)) serviceCatalog.forEach(([id]) => {
    if (saved.includes(id)) serviceFavorites.add(id);
  });
} catch {}

const serviceGroups = [
  ['all', 'All', 'همه'],
  ['design', 'Design & Web', 'طراحی و وب'],
  ['systems', 'AI & Automation', 'هوش مصنوعی و اتوماسیون'],
  ['strategy', 'Product & Strategy', 'محصول و استراتژی'],
];
const serviceGroupByIndex = ['design', 'design', 'systems', 'strategy', 'design', 'systems', 'strategy'];
const serviceDeliverables = [
  [['Responsive page layouts', 'Reusable content sections', 'Launch and handover'], ['چیدمان واکنش‌گرا', 'بخش‌های قابل‌استفادهٔ مجدد', 'راه‌اندازی و تحویل']],
  [['User flows and wireframes', 'Visual design and components', 'An interactive prototype'], ['مسیر کاربر و وایرفریم', 'طراحی بصری و کامپوننت‌ها', 'نمونهٔ تعاملی']],
  [['Assistant scope and tools', 'Workflow and response design', 'Evaluation scenarios'], ['محدوده و ابزارهای دستیار', 'طراحی گردش‌کار و پاسخ‌ها', 'سناریوهای ارزیابی']],
  [['Key views and information hierarchy', 'Interface states and components', 'A dashboard prototype'], ['نماهای کلیدی و ساختار اطلاعات', 'وضعیت‌ها و اجزای رابط', 'نمونهٔ داشبورد']],
  [['Motion principles and timing', 'Interaction prototypes', 'Reduced-motion alternatives'], ['اصول و زمان‌بندی موشن', 'نمونه‌های تعاملی', 'حالت جایگزین کاهش حرکت']],
  [['Workflow and data mapping', 'Tool connections and review steps', 'Error paths and handover notes'], ['ترسیم گردش‌کار و داده', 'اتصال ابزارها و مراحل بازبینی', 'مسیر خطاها و مستند تحویل']],
  [['Current-state process map', 'Prioritized opportunities', 'An implementation roadmap'], ['نقشهٔ فرایند فعلی', 'فرصت‌های اولویت‌بندی‌شده', 'نقشهٔ راه اجرا']],
];

const serviceBriefs = [
  [['Pages and content you need', 'Brand assets and an existing site, if available', 'A clear way for visitors to take the next step'], ['صفحه‌ها و محتوای موردنیاز', 'هویت بصری و سایت فعلی، اگر موجود است', 'یک قدم بعدی روشن برای بازدیدکننده']],
  [['A priority user journey', 'Existing screens and known pain points', 'A prototype you can test before development'], ['یک مسیر مهم برای کاربر', 'صفحه‌های فعلی و مشکلات شناخته‌شده', 'نمونه‌ای که پیش از توسعه بتوان آزمود']],
  [['Representative questions and sample sources', 'The tools the assistant can use', 'Rules for escalation and human review'], ['سؤال‌های واقعی و منابع نمونه', 'ابزارهایی که دستیار مجاز به استفاده از آن‌هاست', 'قواعد ارجاع و بازبینی انسانی']],
  [['Decisions your team needs to make', 'Representative data and role definitions', 'A view of exceptions and next actions'], ['تصمیم‌هایی که تیم باید بگیرد', 'دادهٔ نمونه و تعریف نقش‌ها', 'نمای موارد استثنا و اقدام‌های بعدی']],
  [['The screens and states that need a transition', 'Supported devices and interaction constraints', 'Motion that explains what changed'], ['صفحه‌ها و وضعیت‌هایی که به گذار نیاز دارند', 'دستگاه‌ها و محدودیت‌های تعامل', 'حرکتی که تغییر را توضیح بدهد']],
  [['A sample of the current process', 'Tools, access and approval owners', 'A path for exceptions and retries'], ['نمونه‌ای از فرایند فعلی', 'ابزارها، دسترسی‌ها و مسئولان تأیید', 'مسیر رسیدگی به خطا و تلاش دوباره']],
  [['A walkthrough with the people doing the work', 'Current constraints and recurring problems', 'A prioritized plan your team can act on'], ['مرور فرایند با افراد مسئول اجرا', 'محدودیت‌ها و مشکلات تکرارشونده', 'برنامه‌ای اولویت‌بندی‌شده برای اقدام']],
];

let serviceFilter = 'all';
let serviceGalleryObserver;
let serviceFilterObserver;
let clearServiceLenses = [];

function serviceArtwork(item, variant = 'hero') {
  return '/concept-02/work-assets/artwork/' + item[6] + '-' + variant + '.webp';
}

function renderServicePage(slug) {
  const fa = document.documentElement.lang === 'fa';
  const t = (en, per) => fa ? per : en;
  const item = serviceCatalog.find(entry => entry[0] === slug);
  const name = entry => entry[fa ? 2 : 1];
  const description = entry => entry[fa ? 4 : 3];
  const group = entry => serviceGroups.find(([id]) => id === serviceGroupByIndex[serviceCatalog.indexOf(entry)]);
  const groupName = entry => t(...group(entry).slice(1));
  const svg = (path) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  const heart = svg('<path d="M20.8 8.6c0 4.5-8.8 10-8.8 10s-8.8-5.5-8.8-10A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.8 1.9Z"/>');
  const bag = svg('<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18m-11 0v2h4v-2"/>');
  const arrow = svg('<path d="M6 18 18 6M8 6h10v10"/>');
  const home = svg('<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>');
  const layers = svg('<path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>');
  const file = svg('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 12h6m-6 4h6"/>');
  const check = svg('<path d="m5 12 4 4L19 6"/>');
  const tag = svg('<path d="M3 5a2 2 0 0 1 2-2h6l10 10-8 8L3 11Z"/><circle cx="7.5" cy="7.5" r="1"/>');
  const scope = svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>');
  const deliverable = svg('<path d="m4 7 8-4 8 4v10l-8 4-8-4Z"/><path d="m4 7 8 4 8-4m-8 4v10m-4-6 2 1"/>');
  const image = (entry, variant, eager) => `<img src="${serviceArtwork(entry, variant)}" width="640" height="800" alt="" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
  const badge = (text, icon = '') => `<span class="av-badge">${icon}${text}</span>`;
  const topics = entry => `<div class="av-tags av-service-topics">${badge(groupName(entry), bag)}${badge(`<bdi>${entry[5]}</bdi>`, tag)}</div>`;
  const outputs = entry => serviceDeliverables[serviceCatalog.indexOf(entry)][fa ? 1 : 0];
  const gradientIcon = icon => {
    const mask = encodeURIComponent(icon.replace('stroke="currentColor"', 'stroke="white"')
      .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    return `<span class="av-fact-icon" aria-hidden="true" style="--av-fact-mask: url(&quot;data:image/svg+xml,${mask}&quot;)"></span>`;
  };
  const facts = (entry, onCard = false) => {
    const paint = onCard ? gradientIcon : icon => icon;
    return `<ul class="av-facts">
      <li>${paint(layers)}<bdi>${entry[5]}</bdi></li>
      ${outputs(entry).slice(0, 2).map((line, index) => `<li>${paint(index === 0 ? scope : deliverable)}${line}</li>`).join('')}
    </ul>`;
  };
  const card = (entry, index, compact = false) => {
    const href = '#/services/' + entry[0];
    return `<article class="av-card${compact ? ' av-card-compact' : ' av-enter'}" ${compact ? `dir="${fa ? 'rtl' : 'ltr'}"` : `data-service-group="${group(entry)[0]}" style="--delay:${Math.min(index, 5) * 45}ms"`}>
      <div class="av-card-cover" aria-hidden="true">${image(entry, entry[0] === 'interface-design' ? 'platform' : 'hero', index < 3)}</div>
      <span class="av-card-category av-card-glass market-card-category market-card-glass">${groupName(entry)}</span>
      <button type="button" class="av-card-favorite av-card-glass market-card-favorite market-card-glass"
        data-service-favorite="${entry[0]}" aria-pressed="${serviceFavorites.has(entry[0])}"
        aria-label="${t('Favorite', 'علاقه‌مندی:')} ${name(entry)}">${heart}</button>
      <a class="av-media" href="${href}" aria-label="${t('Preview', 'پیش‌نمایش')} ${name(entry)}">
        <span class="av-pill av-overlay market-glass-surface">${t('Preview service', 'پیش‌نمایش خدمت')}</span>
      </a>
      <h2><a href="${href}">${name(entry)}</a></h2>
      <p class="av-card-description">${description(entry)}</p>
      ${compact ? '' : facts(entry, true)}
      <a class="av-pill av-primary" href="${href}">${t('Explore service', 'مشاهدهٔ جزئیات')}</a>
    </article>`;
  };
  const contact = label => `<a class="av-pill av-primary" href="#/contact">${label}${arrow}</a>`;

  const gallery = (items, variant) => `<div class="av-gallery-track">${[...items, ...items].map(entry => image(entry, variant, false)).join('')}</div>`;
  const closing = `<section class="av-catalog-end" aria-labelledby="av-catalog-end-title">
    <div class="av-gallery" aria-hidden="true">
      <div class="av-gallery-reels">
        ${gallery(serviceCatalog.slice(0, 4), 'platform')}
        ${gallery(serviceCatalog.slice(3), 'hero')}
      </div>
    </div>
    <div class="av-catalog-end-copy">
      <h2 id="av-catalog-end-title">${t('Have a project in mind?', 'پروژه‌ای در ذهن دارید؟')}</h2>
      <p>${t('Tell me what you want to build or improve. We can start with the goal, the scope and the right next step.', 'بگویید چه می‌خواهید بسازید یا بهبود بدهید. از هدف، محدودهٔ کار و قدم بعدی شروع می‌کنیم.')}</p>
      ${contact(t('Discuss a project', 'گفت‌وگو دربارهٔ پروژه'))}
    </div>
  </section>`;

  if (!slug) return `<article class="av-store av-services av-services-catalog" dir="${fa ? 'rtl' : 'ltr'}">
    <section class="av-intro av-enter">
      <h1>${t('All Services', 'همهٔ خدمات')}</h1>
      <p>${t('Explore services for websites, digital products, AI systems and connected workflows.', 'خدمات طراحی وب‌سایت و محصول دیجیتال، سیستم‌های هوش مصنوعی و گردش‌کارهای متصل را بررسی کنید.')}</p>
    </section>
    <div class="av-filters av-enter">
      <div class="av-filter-bar" role="group" aria-label="${t('Service categories', 'دسته‌بندی خدمات')}">
        <span class="liquid-lens" aria-hidden="true"></span>
        ${serviceGroups.map(([id, en, per]) => `<button class="liquid-nav-item" type="button" data-service-filter="${id}" data-selected="${serviceFilter === id}" aria-pressed="${serviceFilter === id}" data-filter-label="${t(en, per)}"><span>${t(en, per)}</span></button>`).join('')}
      </div>
    </div>
    <p class="av-sr" data-service-count role="status"></p>
    <div class="av-grid">${serviceCatalog.map((entry, index) => card(entry, index)).join('')}</div>
    ${closing}
  </article>`;

  if (!item) return `<article class="av-store av-services" dir="${fa ? 'rtl' : 'ltr'}">
    <section class="av-intro"><h1>${t('Service unavailable', 'خدمت پیدا نشد')}</h1>
      <a class="av-pill av-primary" href="#/services">${t('All services', 'همهٔ خدمات')}</a>
    </section></article>`;

  const deliverables = outputs(item);
  const brief = serviceBriefs[serviceCatalog.indexOf(item)][fa ? 1 : 0];
  const related = [
    ...serviceCatalog.filter(entry => entry !== item && group(entry) === group(item)),
    ...serviceCatalog.filter(entry => group(entry) !== group(item)),
  ];
  const visual = item[0] === 'interface-design' ? 'platform' : 'hero';
  const secondaryVisual = visual === 'hero' ? 'platform' : 'tool';
  const cast = window.CloudCompanions;
  const kai = cast?.cast.find(character => character.id === 'kai');
  const kaiAvatar = kai
    ? cast.character(kai, '/design-system/cloud-companions/assets/').replace('0 0 320 310', '0 22 320 220')
    : '<img src="/design-system/cloud-companions/assets/kai.webp" alt="" width="30" height="30">';

  return `<article class="av-store av-services" dir="${fa ? 'rtl' : 'ltr'}">
    <nav class="av-crumbs av-enter" aria-label="${t('Breadcrumb', 'مسیر صفحه')}">
      <a href="#/home" aria-label="${t('Home', 'خانه')}">${home}</a><span aria-hidden="true">/</span>
      <a href="#/services" data-service-filter="all">${t('Services', 'خدمات')}</a><span aria-hidden="true">/</span>
      <a href="#/services" data-service-filter="${group(item)[0]}">${groupName(item)}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${name(item)}</span>
    </nav>
    <header class="av-detail-title av-enter">
      <h1>${name(item)}</h1>
      <button class="av-pill av-ask-service" type="button" aria-haspopup="dialog" data-ask-service="${item[0]}">
        <span class="av-ask-avatar" aria-hidden="true">${kaiAvatar}</span>
        <span dir="auto">${t('About', 'دربارهٔ')} ${name(item)}</span>
      </button>
    </header>
    <div class="av-detail">
      <aside class="av-panel av-summary av-enter" aria-label="${t('Service overview', 'معرفی خدمت')}">
        <h2>${t('Overview', 'معرفی')}</h2>
        <p>${description(item)}</p>
        <hr><h2>${t('Service details', 'جزئیات خدمت')}</h2>${facts(item)}
        <hr><h2>${t('Topics', 'موضوع‌ها')}</h2>${topics(item)}
        <hr><h2>${t('Project lead', 'مسئول پروژه')}</h2>
        <p class="av-service-lead"><span class="av-lead-ring"><img src="/sidefolio/dist/assets/yasin-sarveghad.webp" width="32" height="32" alt=""></span>${t('Yasin Sarveghad', 'یاسین سروقد')}</p>
      </aside>
      <div class="av-detail-content">
        <button type="button" class="av-media av-feature av-enter" data-service-preview aria-label="${t('View full preview', 'مشاهدهٔ پیش‌نمایش کامل')}">
          ${image(item, visual, true)}
        </button>
        <section class="av-panel av-enter"><h2>${t('What you get', 'آنچه تحویل می‌گیرید')} <span class="av-section-icon">${check}</span></h2>
          <ul>${deliverables.map(line => `<li>${line}</li>`).join('')}</ul>
        </section>
        <section class="av-panel av-enter"><h2>${t('What we need to get started', 'برای شروع چه نیاز داریم')} <span class="av-section-icon">${file}</span></h2>
          <ul>${brief.slice(0, 2).map(line => `<li>${line}</li>`).join('')}</ul>
        </section>
        <section class="av-panel av-enter"><h2>${t('What to expect', 'نتیجه‌ای که دنبال می‌کنیم')} <span class="av-section-icon">${layers}</span></h2>
          <p>${description(item)}</p><ul><li>${brief[2]}</li><li>${t('Review points before delivery', 'نقاط بازبینی پیش از تحویل')}</li></ul>
        </section>
        <section class="av-panel av-enter"><h2>${t('Project stages', 'مراحل پروژه')}</h2>
          <div class="av-stages"></div>
        </section>
        <section class="av-panel av-service-next av-enter">
          <div><h2>${t('Let’s plan your project', 'پروژه‌تان را برنامه‌ریزی کنیم')}</h2><p>${t('Share your goal so we can define the next step.', 'هدفتان را بگویید تا قدم بعدی را مشخص کنیم.')}</p></div>
          ${contact(t('Get in touch', 'تماس'))}
        </section>
      </div>
    </div>
    <section class="av-related" aria-labelledby="av-related-title">
      <header class="av-related-header">
        <h2 id="av-related-title">${t('Related services', 'خدمات مرتبط')}</h2>
        <div class="av-related-controls" dir="ltr" role="group" aria-label="${t('Slideshow controls', 'کنترل‌های اسلایدشو')}">
          <button type="button" data-related-step="-1" aria-label="${t('Previous service', 'سرویس قبلی')}">${svg('<path d="m14 6-6 6 6 6"/>')}</button>
          <button type="button" data-related-step="1" aria-label="${t('Next service', 'سرویس بعدی')}">${svg('<path d="m10 6 6 6-6 6"/>')}</button>
        </div>
      </header>
      <div class="av-related-window">
        <div class="av-related-track" dir="ltr" style="--related-total:${related.length}">${related.map((entry, index) => card(entry, index, true)).join('')}</div>
      </div>
    </section>
    <dialog class="av-dialog" aria-labelledby="av-service-preview-title">
      <div class="av-dialog-bar"><h2 id="av-service-preview-title">${name(item)}</h2>
        <form method="dialog"><button autofocus class="av-pill" aria-label="${t('Close preview', 'بستن پیش‌نمایش')}">${svg('<path d="m6 6 12 12M18 6 6 18"/>')}</button></form>
      </div>
      <div class="av-preview-tabs" role="group" aria-label="${t('Preview images', 'تصاویر پیش‌نمایش')}">
        <button type="button" class="av-pill" data-av-slide="0" aria-pressed="true">${t('Overview', 'نمای اصلی')}</button>
        <button type="button" class="av-pill" data-av-slide="1" aria-pressed="false">${t('Detail', 'نمای جزئیات')}</button>
      </div>
      <div class="av-dialog-image"><div data-av-image>${image(item, visual, false)}</div><div data-av-image hidden>${image(item, secondaryVisual, false)}</div></div>
    </dialog>
  </article>`;
}

function mountRelatedServices(page, reduceMotion) {
  const carousel = page.querySelector('.av-related');
  if (!carousel) return;

  const viewport = carousel.querySelector('.av-related-window');
  const track = carousel.querySelector('.av-related-track');
  let animation, inView = false, lastMove = performance.now();

  function syncVisibleCards() {
    const visible = Number(getComputedStyle(track).getPropertyValue('--related-visible'));
    Array.from(track.children).forEach((card, index) => { card.inert = index >= visible; });
  }

  function slide(step) {
    if (animation) return;
    const first = track.firstElementChild;
    const last = track.lastElementChild;
    const distance = track.children[1].offsetLeft - first.offsetLeft;
    lastMove = performance.now();
    if (step < 0) track.prepend(last);

    function finish() {
      if (step > 0) track.append(first);
      animation = undefined;
      syncVisibleCards();
    }

    if (reduceMotion.matches) {
      finish();
      return;
    }
    const offset = `translateX(-${distance}px)`;
    animation = track.animate(
      step > 0 ? [{transform: 'none'}, {transform: offset}] : [{transform: offset}, {transform: 'none'}],
      {duration: 1050, easing: 'cubic-bezier(.45, 0, .25, 1)'}
    );
    animation.onfinish = finish;
  }

  carousel.querySelectorAll('[data-related-step]').forEach(button => {
    button.addEventListener('click', () => slide(Number(button.dataset.relatedStep)));
  });

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    lastMove = performance.now();
  }, {threshold: .25});
  observer.observe(viewport);

  const resize = new ResizeObserver(syncVisibleCards);
  resize.observe(viewport);
  syncVisibleCards();

  const timer = setInterval(() => {
    if (!page.isConnected) {
      clearInterval(timer);
      observer.disconnect();
      resize.disconnect();
      return;
    }
    if (!inView || document.hidden || reduceMotion.matches || carousel.matches(':hover, :focus-within')) return;
    if (performance.now() - lastMove >= 5600) slide(1);
  }, 600);
}

function mountServicePage(root) {
  serviceGalleryObserver?.disconnect();
  serviceFilterObserver?.disconnect();
  clearServiceLenses.forEach(cleanup => cleanup?.());
  clearServiceLenses = [];
  const page = root.querySelector('.av-services');
  if (!page) return;
  const stages = page.querySelector('.av-stages');
  if (stages) {
    const t = (en, fa) => page.dir === 'rtl' ? fa : en;
    const steps = [
      [t('Discovery', 'شناخت'), t('Identify the people, constraints and outcome.', 'افراد، محدودیت‌ها و نتیجهٔ موردنظر را مشخص می‌کنیم.')],
      [t('Design', 'طراحی'), t('Map the flow and prototype the important decisions.', 'مسیر را ترسیم و تصمیم‌های مهم را در نمونهٔ اولیه بررسی می‌کنیم.')],
      [t('Build', 'ساخت'), t('Implement and test realistic scenarios.', 'طرح را اجرا می‌کنیم و سناریوهای واقعی را می‌آزماییم.')],
      [t('Handover', 'تحویل'), t('Review the result and document how to use it.', 'نتیجه را بررسی می‌کنیم و روش کار با آن را مستند می‌کنیم.')],
    ];
    stages.append(window.ConceptFAQ.create(steps, {
      id: 'service-stage',
      exclusive: true,
    }));
  }
  const cards = [...page.querySelectorAll('[data-service-group]')];
  const count = page.querySelector('[data-service-count]');
  const filters = [...page.querySelectorAll('button[data-service-filter]')];
  const filterBar = page.querySelector('.av-filter-bar');
  const lens = filterBar?.querySelector('.liquid-lens');
  const glass = [...page.querySelectorAll('.av-card :is(.av-overlay, .av-card-glass)')];
  if (glass.length) import('/concept-02/clear-glass.mjs?v=3').then(({mountClearGlass}) => {
    clearServiceLenses.push(...glass.filter(surface => surface.isConnected).map(mountClearGlass));
  }).catch(() => {});

  function placeFilterLens() {
    const selected = filters.find(button => button.dataset.serviceFilter === serviceFilter);
    if (!lens || !selected) return;
    lens.style.width = selected.offsetWidth + 'px';
    lens.style.height = selected.offsetHeight + 'px';
    lens.style.transform = `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`;
  }

  if (filterBar) {
    serviceFilterObserver = new ResizeObserver((_, observer) => {
      if (!page.isConnected) observer.disconnect();
      else placeFilterLens();
    });
    serviceFilterObserver.observe(filterBar);
    filters.forEach(button => serviceFilterObserver.observe(button));
  }

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  mountRelatedServices(page, reduceMotion);
  const gallery = page.querySelector('.av-gallery');
  if (gallery) {
    serviceGalleryObserver = new IntersectionObserver(([entry], observer) => {
      if (!page.isConnected) observer.disconnect();
      else gallery.toggleAttribute('data-moving', entry.isIntersecting);
    });
    serviceGalleryObserver.observe(gallery);
  }

  function updateFilter() {
    let visible = 0;
    cards.forEach(card => {
      card.hidden = serviceFilter !== 'all' && card.dataset.serviceGroup !== serviceFilter;
      if (!card.hidden) card.style.setProperty('--delay', Math.min(visible++, 5) * 45 + 'ms');
    });
    filters.forEach(button => {
      const selected = String(button.dataset.serviceFilter === serviceFilter);
      button.setAttribute('aria-pressed', selected);
      button.dataset.selected = selected;
    });
    placeFilterLens();
    count.textContent = page.dir === 'rtl' ? new Intl.NumberFormat('fa').format(visible) + ' خدمت' : visible + ' services';
  }

  if (count) updateFilter();
  const ask = page.querySelector('[data-ask-service]');
  ask?.addEventListener('click', () => {
    const index = serviceCatalog.findIndex(([slug]) => slug === ask.dataset.askService);
    const entry = serviceCatalog[index];
    const language = page.dir === 'rtl' ? 1 : 0;
    window.YasinCompanion?.openService({
      name: entry[1 + language],
      group: serviceGroups.find(([id]) => id === serviceGroupByIndex[index])[1 + language],
      description: entry[3 + language],
      deliverables: serviceDeliverables[index][language],
      brief: serviceBriefs[index][language],
    }, ask);
  });
  const dialog = page.querySelector('.av-dialog');
  page.addEventListener('click', event => {
    const favorite = event.target.closest('[data-service-favorite]');
    if (favorite) {
      const id = favorite.dataset.serviceFavorite;
      const selected = !serviceFavorites.has(id);
      if (selected) serviceFavorites.add(id);
      else serviceFavorites.delete(id);
      page.querySelectorAll(`[data-service-favorite="${id}"]`).forEach(button => {
        button.setAttribute('aria-pressed', String(selected));
      });
      try { localStorage.setItem(serviceFavoritesKey, JSON.stringify([...serviceFavorites])); } catch {}
      const heart = favorite.querySelector('svg');
      heart.getAnimations().forEach(animation => animation.cancel());
      if (selected && !reduceMotion.matches) {
        heart.animate([
          {transform: 'scale(.83) rotate(-8deg)'},
          {transform: 'scale(1.23) rotate(8deg)', offset: .47},
          {transform: 'scale(.96) rotate(-3deg)', offset: .76},
          {transform: 'none'},
        ], {duration: 390, easing: 'cubic-bezier(.2,.7,.3,1)'});
      }
      return;
    }
    const filter = event.target.closest('[data-service-filter]');
    if (filter && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      serviceFilter = filter.dataset.serviceFilter;
      if (count) {
        updateFilter();
        if (!reduceMotion.matches) cards.filter(card => !card.hidden).forEach((card, i) => {
          card.getAnimations().forEach(animation => animation.cancel());
          card.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}],
            {duration: 280, delay: i * 30, fill: 'backwards', easing: 'ease-out'});
        });
      }
    }
    const slide = event.target.closest('[data-av-slide]');
    if (slide) {
      dialog.querySelectorAll('[data-av-slide]').forEach(button => button.setAttribute('aria-pressed', String(button === slide)));
      dialog.querySelectorAll('[data-av-image]').forEach((image, index) => { image.hidden = index !== Number(slide.dataset.avSlide); });
    }
    if (event.target.closest('[data-service-preview]') && !dialog.open) dialog.showModal();
    else if (event.target === dialog) dialog.close();
  });
}
