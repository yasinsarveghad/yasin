import {mountClearGlass} from './clear-glass.mjs?v=3';
import {whenHomeReady} from './home-ready.mjs?v=1';
import {editorialImage, editorialText} from './cms-editorial.js?v=media-alt-1';

const artwork = '/concept-02/work-assets/artwork/';
const portfolio = route => '/' + route + '/';
const projects = [
  ['ys-ai-syndicate', 'ys', 'AI operations workspace', 'فضایی برای هماهنگی ابزارهای هوش مصنوعی، اعضای تیم و تأییدها.', 'A workspace for coordinating AI tools, people and approvals.', 'محیط مدیریت عملیات هوش مصنوعی'],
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
  './about': portfolio('about'),
  './#product': location.pathname + location.search + '#product',
  './#faq': location.pathname + location.search + '#faq',
};
const main = document.getElementById('main');
const regional = window.PortfolioRegional;
let observedBadge;
let releaseGlass;
let queued = false;
const t = (en, fa) => regional?.t?.(en, fa) ??
  ((window.PortfolioLanguage?.current ?? document.documentElement.lang) === 'fa' ? fa : en);

function text(element, value) {
  if (!element) return;
  if (element.textContent !== value) element.textContent = value;
  if (element.hasAttribute('data-fa-overlay')) {
    element.removeAttribute('data-fa-overlay');
    element.removeAttribute('aria-label');
  }
}

function destination(anchor, href, variant = 'route') {
  if (regional) {
    const target = new URL(href, location.href);
    if (target.pathname !== location.pathname) {
      href = regional.href(target.pathname === '/home/' ? '' : target.pathname, target.search, target.hash);
    }
  }
  if (anchor.getAttribute('href') !== href) anchor.setAttribute('href', href);
  anchor.dataset.homeAction = variant;
  anchor.dataset.homeDestination = href;
}

function content(anchor, label, value, cmsCopy) {
  const field = anchor.querySelector(`[data-framer-name="${label}"] .framer-text`);
  if (cmsCopy !== undefined && field) {
    if (cmsCopy) field.setAttribute('translate', 'no');
    else if (field.hasAttribute('data-home-cms-copy')) field.removeAttribute('translate');
    field.toggleAttribute('data-home-cms-copy', cmsCopy);
  }
  text(field, value);
}

function artworkFor(anchor, covers, alt = []) {
  anchor.querySelectorAll('img').forEach((image, index) => {
    const source = covers[index] ?? covers[0];
    const description = alt[index] ?? '';
    if (image.alt !== description) image.alt = description;
    if (image.getAttribute('src') === source) return;
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
    image.loading = 'lazy';
    image.src = source;
  });
}

function updateProject(anchor, data) {
  const [slug, prefix, title, faSummary, summary, faTitle] = data;
  const record = window.YasinCMS?.document('work', slug);
  const label = editorialText(record, 'title');
  const lead = editorialText(record, 'summary');
  const card = anchor.closest('[data-framer-name="Project List"] > *') ?? anchor;
  card.toggleAttribute('data-home-hidden', record?.enabled === false);
  destination(anchor, `/work/${slug}/`, 'project');
  content(anchor, 'Title', label || t(title, faTitle ?? title), Boolean(label));
  content(anchor, 'Summary', lead || t(summary, faSummary), Boolean(lead));
  anchor.querySelectorAll('[data-framer-name="Client"],[data-framer-name="Year"]').forEach(el => el.setAttribute('data-home-hidden', ''));
  anchor.querySelectorAll('[data-framer-name="Label"]').forEach(el => {
    if (!el.closest('[data-framer-name="Stat"]')) text(el.querySelector('.framer-text'), t('Case study', 'مطالعهٔ موردی'));
  });
  const cover = editorialImage(record?.cover);
  const overrides = [editorialImage(record?.gallery?.[0]), editorialImage(record?.gallery?.[1]), cover];
  const covers = ['platform', 'tool', 'hero'].map((type, index) => overrides[index] || artwork + prefix + '-' + type + '.webp');
  artworkFor(anchor, covers, ['', '', cover && editorialText(record, 'coverAlt', true)]);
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

const homeFaq = [
  [['Where should I start?', 'از کجا شروع کنم؟'],
    ['Pick one thing you’d like to improve and bring an example. That’s enough to decide whether the next step is a website, a workflow or a tool for your team.', 'یک مورد را که می‌خواهید بهتر شود انتخاب کنید و یک مثال بیاورید. همین برای بررسی قدم بعدی کافی است، چه وب‌سایت باشد، چه گردش‌کار یا ابزاری برای تیم.']],
  [['Can you work with what we already use?', 'می‌شود از سایت و ابزارهای فعلی استفاده کرد؟'],
    ['Yes. An existing site, app or set of tools can be the starting point. What can be reused depends on how it’s built and what access is available.', 'بله. سایت، اپ یا ابزارهای فعلی می‌توانند نقطهٔ شروع باشند. اینکه چه بخش‌هایی قابل‌استفاده‌اند به ساختار سیستم و دسترسی‌های موجود بستگی دارد.']],
  [['When is AI a good fit?', 'چه زمانی هوش مصنوعی انتخاب مناسبی است؟'],
    ['Start with a task that repeats and has useful examples. An assistant can answer common questions or sort requests, while your team reviews anything that needs judgment.', 'از کاری تکراری شروع کنید که نمونه‌های مشخصی دارد. دستیار می‌تواند به سؤال‌های رایج پاسخ دهد یا درخواست‌ها را دسته‌بندی کند و موارد نیازمند تصمیم‌گیری را به تیم بسپارد.']],
  [['How are price and timeline decided?', 'قیمت و زمان چطور مشخص می‌شوند؟'],
    ['They’re based on the work you need, the tools involved and what’s included in the handover. You can review the proposed scope before deciding.', 'بر اساس کار موردنیاز، ابزارهای درگیر و موارد تحویلی مشخص می‌شوند. پیش از تصمیم‌گیری می‌توانید محدودهٔ پیشنهادی را بررسی کنید.']],
  [['How can we work together?', 'چطور می‌توانیم همکاری کنیم؟'],
    ['Use the store if you want a starting design, explore services for a custom project, or send a collaboration request if your team needs help with work already in progress.', 'برای طرح آماده به فروشگاه بروید، برای پروژهٔ اختصاصی خدمات را ببینید و اگر پروژه‌ای در حال اجرا دارید، درخواست همکاری بفرستید.']],
];

const notes = {
  'start-with-the-process': [
    'Start with the process.',
    '/journal/start-with-the-process/', 'ys-hero', ['AI systems','هوش مصنوعی'],
    ['Start with the process.', 'از فرایند شروع کنید.'],
    ['A useful AI system starts with a task you can explain and examples you can test.', 'یک سیستم هوش مصنوعی مفید از کاری شروع می‌شود که بتوانید توضیحش بدهید و نمونه‌هایش را تست کنید.'],
  ],
  'connect-with-intention': [
    'Connect with intention.',
    '/journal/connect-with-intention/', 'automation-hero', ['Automation','اتوماسیون'],
    ['Connect with intention.', 'ابزارها را هدفمند به هم وصل کنید.'],
    ['Clarify what moves between tools and who handles it when the usual process breaks.', 'مشخص کنید چه اطلاعاتی بین ابزارها جابه‌جا می‌شود و چه کسی موارد استثنا را پیگیری می‌کند.'],
  ],
  'make-the-next-step-clear': [
    'Make the next step clear.',
    '/journal/make-the-next-step-clear/', 'web-hero', ['Interface design','طراحی رابط'],
    ['Make the next step clear.', 'قدم بعدی را روشن کنید.'],
    ['Help people understand what you offer and know what will happen when they act.', 'به مخاطب کمک کنید پیشنهادتان را بفهمد و بداند بعد از هر اقدام چه اتفاقی می‌افتد.'],
  ],
  'field-notes': [
    'Explore the journal.',
    '/journal/', 'strategy-hero', ['Journal','مجله'],
    ['Explore the journal.', 'یادداشت‌های مجله را بخوانید.'],
    ['Practical notes on AI systems, automation and digital design.', 'یادداشت‌های کاربردی دربارهٔ هوش مصنوعی، اتوماسیون و طراحی دیجیتال.'],
  ],
};

const sectionCopy = [
  ['#hero-track [data-framer-name="Line 1"] .framer-text', 'Better experiences', 'تجربهٔ بهتر'],
  ['#hero-track [data-framer-name="with"] .framer-text', 'built', 'برای'],
  ['#hero-track [data-framer-name="ai agents."] .framer-text', 'for customers.', 'مشتری شما'],
  ['#hero-track [data-framer-name="Intro"] [data-framer-name="Body"] p',
    'Give your customers a clearer path to the next step and give your team more room for important work. Product design, software and AI work together to make both possible.',
    'به مشتری‌تان کمک کنید راحت‌تر قدم بعدی را بردارد و به تیم‌تان فرصت بدهید روی کارهای مهم‌تر تمرکز کند. طراحی محصول، توسعهٔ نرم‌افزار و هوش مصنوعی در خدمت همین تجربه‌اند.'],
  ['#timeline [data-framer-name="Status Text"] p', 'An interactive look at five ways AI can help.', 'نمونه‌ای تعاملی از پنج کاربرد هوش مصنوعی.'],
  ['#timeline [data-framer-name="Time"] p', 'Meet the five example assistants.', 'با پنج دستیار نمونه آشنا شوید.'],
  ['#product .framer-styles-preset-z1nl8f', 'Three ways to get started.', 'سه راه برای شروع'],
  ['#connected [data-framer-name="Eyebrow"] p', 'CONNECTED WORKFLOWS', 'گردش‌کارهای متصل'],
  ['#connected [data-framer-name="Heading"] .framer-text', 'Your tools, connected.', 'ابزارهای شما، متصل به هم'],
  ['#connected [data-framer-name="Copy"] [data-framer-name="Body"] p',
    'A request can move from your site to the tools your team already uses. The system can organise the details and show who needs to act next.',
    'درخواست می‌تواند از سایت به ابزارهایی برسد که تیم همین حالا با آن‌ها کار می‌کند. سیستم جزئیات را مرتب می‌کند و نشان می‌دهد قدم بعدی با چه کسی است.'],
  ['#connected [data-framer-name="Value 1"] p', 'Collect the details once and send them where they belong.', 'اطلاعات را یک بار بگیرید و به مقصد درست بفرستید.'],
  ['#connected [data-framer-name="Value 2"] p', 'Use AI to sort requests or prepare draft replies.', 'برای دسته‌بندی درخواست‌ها یا آماده‌کردن پیش‌نویس پاسخ از هوش مصنوعی کمک بگیرید.'],
  ['#connected [data-framer-name="Value 3"] p', 'Keep reviews and approvals with the people responsible.', 'بازبینی و تأیید را به افراد مسئول بسپارید.'],
  ['#services [data-framer-name="Custom Scope"] [data-framer-name="Body"] p',
    'Share what you want to improve so we can work out the right scope together.', 'بگویید چه چیزی باید بهتر شود تا با هم محدودهٔ مناسب را مشخص کنیم.'],
  ['#process [data-framer-name="Aside"] [data-framer-name="Body"] p',
    'See what’s being decided, built and reviewed along the way. The timeline below is an example.',
    'ببینید در هر مرحله چه چیزی مشخص، ساخته و بازبینی می‌شود. تایم‌لاین پایین یک نمونه است.'],
  ['#process [data-framer-name="Track Discover"] [data-framer-name="Description"] p', 'Review your current setup and agree on what should improve.', 'وضعیت فعلی را بررسی می‌کنیم و مشخص می‌کنیم چه چیزی باید بهتر شود.'],
  ['#process [data-framer-name="Track Design"] [data-framer-name="Description"] p', 'Review the key screens, workflow or prototype before building.', 'صفحه‌های اصلی، مسیر کار یا نمونهٔ اولیه را پیش از اجرا مرور می‌کنیم.'],
  ['#process [data-framer-name="Track Build"] [data-framer-name="Description"] p', 'Build the agreed scope and test it with realistic examples.', 'محدودهٔ توافق‌شده را اجرا می‌کنیم و با نمونه‌های واقعی می‌آزماییم.'],
  ['#process [data-framer-name="Track Handover"] [data-framer-name="Description"] p', 'Review the result together and walk through how to use it.', 'نتیجه را با هم مرور می‌کنیم و شیوهٔ استفاده را توضیح می‌دهیم.'],
  ['#process-back .framer-srcl3s p', 'Handover complete', 'تحویل انجام شد'],
  ['#process-back .framer-nh89q6 p', 'Your team knows how to use what was delivered and where to start if it needs to change.', 'تیم‌تان می‌داند چطور از خروجی استفاده کند و اگر به تغییر نیاز داشت از کجا شروع کند.'],
  ['#process [data-framer-name="Note"] p', 'Timing depends on the agreed scope and review points.', 'زمان اجرا بر اساس محدودهٔ توافق‌شده و نوبت‌های بازبینی مشخص می‌شود.'],
  ['section[data-framer-name="Stories"] [data-framer-name="Eyebrow"] p', 'JOURNAL', 'مجله'],
  ['section[data-framer-name="Stories"] .framer-styles-preset-z1nl8f', 'Ideas you can put to work.', 'ایده‌هایی که می‌توانید به کار بگیرید'],
  ['#faq [data-framer-name="Intro"] [data-framer-name="Body"] p',
    'Need help choosing a starting point? Send a short note about your project.', 'برای انتخاب نقطهٔ شروع به کمک نیاز دارید؟ یک پیام کوتاه دربارهٔ پروژه‌تان بفرستید.'],
  ['#contact [data-framer-name="Lead"] [data-framer-name="Heading"] .framer-text', 'What would you like to improve?', 'چه چیزی را می‌خواهید بهتر کنید؟'],
  ['#contact [data-framer-name="Lead"] [data-framer-name="Copy"] [data-framer-name="Body"] p',
    'A short note is enough. Share what you want to build or where the work gets stuck.', 'یک پیام کوتاه کافی است. بگویید چه چیزی می‌خواهید بسازید یا کار کجا گیر می‌کند.'],
  ['#contact [data-framer-name="Status"] p', 'Example project conversation', 'نمونهٔ گفت‌وگو دربارهٔ پروژه'],
  ['#contact [data-framer-name="Team"] .framer-c1ckzj p', 'Direct collaboration', 'همکاری مستقیم'],
  ['#contact [data-framer-name="Team"] .framer-hl4fjg p', 'Bring a design or development task to an existing project.', 'برای بخشی از طراحی یا توسعهٔ پروژهٔ در حال اجرا کمک بگیرید.'],
  ['#contact [data-framer-name="Routes"] [data-framer-name="Body"] p', 'Open the contact page to send a note or share a project brief.', 'برای پیام کوتاه یا شرح پروژه به صفحهٔ تماس بروید.'],
  ['section[data-framer-name="CTA"] [data-framer-name="Heading"] h2', 'Have something in mind?', 'ایده‌ای در ذهن دارید؟'],
  ['section[data-framer-name="CTA"] [data-framer-name="Bottom"] [data-framer-name="Body"] p',
    'Explore ready-made templates or talk through a custom project.', 'قالب‌های آماده را ببینید یا دربارهٔ یک پروژهٔ اختصاصی گفت‌وگو کنید.'],
];

const agentLabels = [
  ['Editing agent', 'Request intake', 'دریافت درخواست'], ['Cut', 'Intake', 'دریافت'],
  ['Color agent', 'Knowledge search', 'جست‌وجوی دانش'], ['Hue', 'Knowledge', 'دانش'],
  ['Generation agent', 'Drafting assistant', 'دستیار پیش‌نویس'], ['Nova', 'Draft', 'پیش‌نویس'],
  ['Sound agent', 'Classification assistant', 'دستیار دسته‌بندی'], ['Echo', 'Sort', 'دسته‌بندی'],
  ['Motion agent', 'Team handoff', 'ارجاع به تیم'], ['Flow', 'Handoff', 'ارجاع'],
  ['5 Agents', '5 examples', '۵ نمونه'],
];

function syncHomeFaq() {
  const accordion = main.querySelector('#faq [data-framer-name="Accordion"]');
  if (!accordion || !window.ConceptFAQ) return;
  const entries = homeFaq.map(([question,answer]) => [t(...question),t(...answer)]);
  const current = accordion.querySelector('.concept-faq');
  if (current) {
    current.querySelectorAll('.concept-faq-item').forEach((item,index) => {
      text(item.querySelector('.concept-faq-question'),entries[index][0]);
      text(item.querySelector('.concept-faq-body p'),entries[index][1]);
    });
    return;
  }
  accordion.append(window.ConceptFAQ.create(entries,{id:'faq',firstOpen:true}));
  accordion.classList.add('has-concept-faq');
}

function syncCustomerCopy() {
  for (const [selector,en,fa] of sectionCopy) {
    main.querySelectorAll(selector).forEach(el => text(el,t(en,fa)));
  }
  const sentence = t(
    'Give customers a clear next step, connect your team’s tools, and let AI handle the repetitive work.',
    'به مشتری مسیر روشنی بدهید، ابزارهای تیم را وصل کنید و کارهای تکراری را به هوش مصنوعی بسپارید.',
  );
  const chinese = regional?.language.startsWith('zh-');
  const separator = chinese ? '' : ' ';
  const words = chinese && typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter(regional.code, {granularity:'word'}).segment(sentence), part => part.segment.trim()).filter(Boolean)
    : sentence.split(/\s+/u);
  main.querySelectorAll('[id="hero-words"]').forEach(group => {
    const slots = group.querySelectorAll('p');
    slots.forEach((el, i) => {
      el.dataset.localizedWords = '';
      text(el, i === slots.length - 1 ? words.slice(i).join(separator) : words[i] ?? '');
    });
  });
  main.querySelectorAll('#timeline p').forEach(el => {
    const copy = agentLabels.find(([old,en,fa]) => [old,en,fa,t(en,fa)].includes(el.textContent.trim()));
    if (copy) text(el,t(copy[1],copy[2]));
  });
  const contactOptions = [['01','۰۱','Quick message','پیام کوتاه'], ['02','۰۲','Project brief','شرح پروژه']];
  main.querySelectorAll('#contact [data-framer-name="Stat"]').forEach((slot,index) => {
    const copy = contactOptions[index];
    if (!copy) return;
    content(slot,'Value',t(copy[0],copy[1]));
    content(slot,'Label',t(copy[2],copy[3]));
  });
  main.querySelectorAll('section[data-framer-name="Stories"] [data-framer-name="Story Row"]').forEach(row => {
    const label = row.querySelector('[data-framer-name="Title"] .framer-text');
    if (!label) return;
    const note = Object.values(notes).find(([old, , , , title]) => [old,...title,t(...title)].includes(label.textContent.trim()));
    if (!note) return;
    const [,,cover,category,title] = note;
    text(label,t(...title));
    content(row,'Category',t(...category));
    artworkFor(row,[artwork + cover + '.webp']);
  });
  syncHomeFaq();
}

function updateNote(anchor, [, href, cover, category, title, excerpt]) {
  destination(anchor,href,'note');
  const card = anchor.closest('.framer-EvHxh');
  if (!card) return;
  content(card,'Title',t(...title));
  content(card,'Excerpt',t(...excerpt));
  content(card,'Category',t(...category));
  artworkFor(card,[artwork + cover + '.webp']);
}

function setCopy() {
  const avatar = main.querySelector('#contact .framer-o1hgic img');
  if (avatar?.alt) avatar.alt = '';
  if (avatar && avatar.getAttribute('src') !== '/sidefolio/dist/assets/yasin-sarveghad.webp') {
    avatar.src = '/sidefolio/dist/assets/yasin-sarveghad.webp';
    avatar.removeAttribute('srcset');
  }
  text(main.querySelector('#projects .framer-styles-preset-z1nl8f'), t('Selected work in AI, automation and digital design.', 'نمونه‌کارهای منتخب در هوش مصنوعی، اتوماسیون و طراحی دیجیتال.'));
  text(main.querySelector('#projects [data-framer-name="Body"] .framer-text'), t('Explore how each project frames the problem and develops a solution.', 'ببینید هر پروژه چطور مسئله را تعریف می‌کند و به راه‌حل می‌رسد.'));
  text(main.querySelector('#services .framer-styles-preset-z1nl8f'), t('Design and build for how you work.', 'طراحی و ساخت برای شیوهٔ کار شما.'));
  text(main.querySelector('#services [data-framer-name="Body"] .framer-text'), t('Explore website design, AI systems, automation and digital product services.', 'خدمات طراحی وب، هوش مصنوعی، اتوماسیون و محصول دیجیتال را بررسی کنید.'));
  text(main.querySelector('#contact .framer-177w5ta [data-framer-name="Body"] p'), t('We’d like to simplify how our team handles incoming requests.', 'می‌خواهیم رسیدگی تیم به درخواست‌های ورودی ساده‌تر شود.'));
  text(main.querySelector('#contact .framer-5itsz0 [data-framer-name="Body"] p'), t('Let’s look at how requests come in and decide what we can simplify first.', 'بیایید مسیر دریافت درخواست‌ها را بررسی کنیم و ببینیم اول چه چیزی را می‌شود ساده‌تر کرد.'));
  text(main.querySelector('#contact .framer-3kovjo p'), t('Yasin Sarveghad · Example reply', 'یاسین سروقد · پاسخ نمونه'));
  syncCustomerCopy();
}

function sync() {
  queued = false;
  for (const anchor of main.querySelectorAll('a[href], a[data-original-home-href]')) {
    const href = anchor.dataset.originalHomeHref ?? anchor.getAttribute('href').replace(/^(?:\.\.?\/)+/, './');
    if (/^\.\/(legal\/|about#careers)/.test(href)) {
      anchor.dataset.originalHomeHref = href;
      anchor.setAttribute('data-home-hidden', '');
      anchor.removeAttribute('href');
      continue;
    }
    const slug = href.replace(/\/$/, '').split('/').at(-1);
    const projectIndex = href.startsWith('./projects/') ? projectKeys.indexOf(slug) : -1;
    const serviceIndex = href.startsWith('./services/') ? serviceKeys.indexOf(slug) : -1;
    const note = anchor.closest('section[data-framer-name="Stories"]') &&
      (notes[slug] || (href === '/journal/' && anchor.closest('.framer-EvHxh') ? notes['field-notes'] : undefined));
    if (note) {
      anchor.dataset.originalHomeHref = href;
      updateNote(anchor,note);
    } else if (projectIndex >= 0) {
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
  window.addEventListener('yasin-cms-ready', schedule);
  main.addEventListener('click', event => {
    const anchor = event.target.closest('a[data-home-destination]');
    if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self') ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // The Home template's client router still holds its original destinations.
    event.preventDefault();
    event.stopPropagation();
    location.assign(anchor.href);
  }, true);
  if (['#product', '#faq'].includes(location.hash)) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: 'instant'});
  }
  new MutationObserver(records => {
    // Framer can restore its template hrefs after a breakpoint or hover update.
    // Reconcile those before the next pointer or keyboard event is delivered.
    if (records.some(record => record.type === 'attributes')) sync();
    else schedule();
  }).observe(main, {childList:true, subtree:true, attributes:true, attributeFilter:['href']});
  new MutationObserver(schedule).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
}

if (main) whenHomeReady(start);
