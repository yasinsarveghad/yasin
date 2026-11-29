import {mountClearGlass} from './clear-glass.mjs?v=3';

const artwork = '/concept-02/work-assets/artwork/';
const portfolio = route => '/concept-02/#/' + route;
const projects = [
  ['ys-ai-syndicate', 'ys', 'YS AI Syndicate', 'طرح عملیاتی برای هماهنگی ابزارهای هوش مصنوعی و تیم‌ها.', 'An operating concept for AI, connected tools and the people running the business.'],
  ['workflow-automation', 'automation', 'Workflow automation', 'اتصال کارهای تکراری به ابزارها و افراد مسئول.', 'Connect repetitive tasks to the tools and people that keep work moving.', 'اتوماسیون گردش‌کار'],
  ['ai-systems-and-assistants', 'ai', 'AI systems & assistants', 'طراحی دستیار متناسب با کاری که باید انجام بدهد.', 'Design the assistant around the work it needs to do.', 'سیستم‌ها و دستیارهای هوش مصنوعی'],
  ['websites-and-interfaces', 'web', 'Websites & interfaces', 'مسیر روشن از اولین برخورد تا اقدام بعدی.', 'Give visitors a clear path from first impression to the next useful step.', 'وب‌سایت و رابط کاربری'],
  ['business-systems-strategy', 'strategy', 'Business systems strategy', 'تعریف مسئلهٔ کسب‌وکار پیش از انتخاب راه‌حل.', 'Define the business problem before deciding what to build.', 'استراتژی سیستم‌های کسب‌وکار'],
  ['apis-and-integrations', 'integrations', 'APIs & integrations', 'اتصال سیستم‌ها با مسیر داده و تحویل روشن.', 'Connect systems with clear data flows and predictable handoffs.', 'رابط‌های API و یکپارچه‌سازی'],
];
const projectKeys = ['fit-for-any-forecast', 'glow-serum-launch', 'running-kit', 'sodas-back-but-better', 'watermelon-rind', 'pastel-drop'];
const serviceKeys = ['motion-systems', 'campaign-production', 'template-design', 'brand-kit-setup', 'localization-at-scale', 'team-onboarding'];
const serviceSlugs = ['motion', 'websites', 'interface-design', 'dashboards', 'automation', 'ai-systems'];
const knownDestinations = {
  './': portfolio('home'),
  './contact': portfolio('contact'),
  './services': portfolio('services'),
  './projects': portfolio('work'),
  './gallery': portfolio('work'),
  './pricing': '/templates/',
  './blog': '/journal/',
  './blog/northfold-4x-social-cuts': '/journal/topics/interface-design/',
  './blog/maison-vire-120-localized-edits': '/journal/topics/automation/',
  './blog/reusable-video-editing-workflows': '/journal/topics/automation/',
  './blog/ai-video-editing-guide': '/journal/topics/ai-systems/',
  './about': portfolio('about'),
  './#product': '#product',
  './#faq': '#faq',
};
const main = document.getElementById('main');
let observedBadge;
let releaseGlass;
let queued = false;
const t = (en, fa) => (window.PortfolioLanguage?.current ?? document.documentElement.lang) === 'fa' ? fa : en;

function text(element, value) {
  if (!element) return;
  if (element.textContent !== value) element.textContent = value;
  if (element.hasAttribute('data-fa-overlay')) {
    element.removeAttribute('data-fa-overlay');
    element.removeAttribute('aria-label');
  }
}

function destination(anchor, href, variant = 'route') {
  if (anchor.getAttribute('href') !== href) anchor.setAttribute('href', href);
  anchor.dataset.homeAction = variant;
  anchor.dataset.homeDestination = href;
}

function content(anchor, label, value) {
  text(anchor.querySelector(`[data-framer-name="${label}"] .framer-text`), value);
}

function artworkFor(anchor, covers) {
  anchor.querySelectorAll('img').forEach((image, index) => {
    const source = covers[index] ?? covers[0];
    if (image.getAttribute('src') === source) return;
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
    image.loading = 'lazy';
    image.src = source;
    image.alt = '';
  });
}

function updateProject(anchor, data) {
  const [slug, prefix, title, faSummary, summary, faTitle] = data;
  destination(anchor, `/work/${slug}/`, 'project');
  content(anchor, 'Title', t(title, faTitle ?? title));
  content(anchor, 'Summary', t(summary, faSummary));
  anchor.querySelectorAll('[data-framer-name="Client"],[data-framer-name="Year"]').forEach(el => el.setAttribute('data-home-hidden', ''));
  anchor.querySelectorAll('[data-framer-name="Label"]').forEach(el => {
    if (!el.closest('[data-framer-name="Stat"]')) text(el.querySelector('.framer-text'), t('Case study', 'مطالعهٔ موردی'));
  });
  artworkFor(anchor, ['platform', 'tool', 'hero'].map(type => artwork + prefix + '-' + type + '.webp'));
}

function updateService(anchor, slug) {
  const service = serviceCatalog.find(item => item[0] === slug);
  destination(anchor, portfolio('services/' + slug), 'service');
  content(anchor, 'Title', t(service[1], service[2]));
  content(anchor, 'Tagline', t(service[3], service[4]));
  const labels = anchor.querySelectorAll('[data-framer-name="Label"] .framer-text');
  const values = anchor.querySelectorAll('[data-framer-name="Value"] .framer-text');
  text(labels[0], t('Timeline', 'زمان اجرا'));
  text(labels[1], t('Starting price', 'قیمت شروع'));
  text(values[0], t('After scoping', 'بعد از تعیین محدوده'));
  text(values[1], t('By quote', 'با برآورد'));
  artworkFor(anchor, [artwork + service[6] + '-hero.webp']);
}

function setCopy() {
  const avatar = main.querySelector('#contact .framer-o1hgic img');
  if (avatar && avatar.getAttribute('src') !== '/sidefolio/dist/assets/yasin-sarveghad.webp') {
    avatar.src = '/sidefolio/dist/assets/yasin-sarveghad.webp';
    avatar.alt = 'Yasin Sarveghad';
    avatar.removeAttribute('srcset');
  }
  text(main.querySelector('#projects .framer-styles-preset-z1nl8f'), t('Selected work in AI, automation and digital design.', 'نمونه‌کارهای منتخب در هوش مصنوعی، اتوماسیون و طراحی دیجیتال.'));
  text(main.querySelector('#projects [data-framer-name="Body"] .framer-text'), t('Explore how each project frames the problem and develops a solution.', 'ببینید هر پروژه چطور مسئله را تعریف می‌کند و به راه‌حل می‌رسد.'));
  text(main.querySelector('#services .framer-styles-preset-z1nl8f'), t('Design and build for how you work.', 'طراحی و ساخت برای شیوهٔ کار شما.'));
  text(main.querySelector('#services [data-framer-name="Body"] .framer-text'), t('Explore website design, AI systems, automation and digital product services.', 'خدمات طراحی وب، هوش مصنوعی، اتوماسیون و محصول دیجیتال را بررسی کنید.'));
  text(main.querySelector('#contact .framer-177w5ta [data-framer-name="Body"] p'), t('We’d like to simplify how our team handles incoming requests.', 'می‌خواهیم رسیدگی تیم به درخواست‌های ورودی ساده‌تر شود.'));
  text(main.querySelector('#contact .framer-5itsz0 [data-framer-name="Body"] p'), t('Let’s look at how requests come in and decide what we can simplify first.', 'بیایید مسیر دریافت درخواست‌ها را بررسی کنیم و ببینیم اول چه چیزی را می‌شود ساده‌تر کرد.'));
  text(main.querySelector('#contact .framer-3kovjo p'), t('Yasin Sarveghad · Example reply', 'یاسین سروقد · پاسخ نمونه'));
}

function sync() {
  queued = false;
  for (const anchor of main.querySelectorAll('a[href]')) {
    const href = anchor.dataset.originalHomeHref ?? anchor.getAttribute('href').replace(/^(?:\.\.?\/)+/, './');
    const slug = href.split('/').at(-1);
    const projectIndex = href.startsWith('./projects/') ? projectKeys.indexOf(slug) : -1;
    const serviceIndex = href.startsWith('./services/') ? serviceKeys.indexOf(slug) : -1;
    if (projectIndex >= 0) {
      anchor.dataset.originalHomeHref = href;
      updateProject(anchor, projects[projectIndex]);
    } else if (serviceIndex >= 0) {
      anchor.dataset.originalHomeHref = href;
      updateService(anchor, serviceSlugs[serviceIndex]);
    } else if (!anchor.matches('.home-action, .framer-COTOK') && !anchor.closest('.connect-card')) {
      if (knownDestinations[href]) {
        anchor.dataset.originalHomeHref = href;
        destination(anchor, knownDestinations[href]);
      }
      else if (/^\.\/(legal\/|about#careers)/.test(href)) anchor.setAttribute('data-home-hidden', '');
      else if (/^(https?:\/\/|mailto:)/.test(href)) anchor.dataset.homeAction = 'external';
    }
  }
  setCopy();
  const badge = main.querySelector('#process-badge');
  if (badge !== observedBadge) {
    releaseGlass?.();
    observedBadge = badge;
    releaseGlass = badge && mountClearGlass(badge);
  }
}

function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(sync);
}

function start() {
  sync();
  new MutationObserver(records => {
    // Framer can restore its template hrefs after a breakpoint or hover update.
    // Reconcile those before the next pointer or keyboard event is delivered.
    if (records.some(record => record.type === 'attributes')) sync();
    else schedule();
  }).observe(main, {childList:true, subtree:true, attributes:true, attributeFilter:['href']});
  new MutationObserver(schedule).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
}

if (performance.getEntriesByName('framer-hydration-effects-end').length) start();
else {
  const hydration = new PerformanceObserver(entries => {
    if (!entries.getEntriesByName('framer-hydration-effects-end').length) return;
    hydration.disconnect();
    start();
  });
  hydration.observe({type:'mark', buffered:true});
}
