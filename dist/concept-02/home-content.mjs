import {serviceEntries} from './home-offers-data.mjs?v=1';
import {servicePlanPrice,formatServicePlanPrice} from './service-pricing.mjs?v=service-plans-1';
import {homeFaq} from './home-faq-copy.mjs';
import {mountClearGlass} from './clear-glass.mjs?v=3';
import {whenHomeReady} from './home-ready.mjs?v=1';
import {editorialImage, editorialText, recentJournalEntries} from './cms-editorial.js?v=media-alt-1';
import {journalCover,journalCoverVariants} from '../journal/cover-art.mjs';
import {homeJournalCopy} from './home-journal-data.mjs?v=1';

const artwork = '/concept-02/work-assets/artwork/';
const portfolio = route => '/' + route + '/';
const projects = [{"id":"ys","slug":"ys-ai-syndicate","copy":{"en":{"title":"Titana Intelligence Hub","intro":"A bilingual business workspace where people, AI assistants and operational information come together under deliberate human oversight.","kind":"Internal business platform"},"fa":{"title":"مرکز هوشمندی تیتانا","intro":"یک فضای کاری دوزبانه که افراد، دستیارهای هوش مصنوعی و اطلاعات عملیاتی را در کنار نظارت انسانی به هم متصل می‌کند.","kind":"پلتفرم داخلی کسب‌وکار"},"es":{"title":"Titana Intelligence Hub","intro":"Un espacio de trabajo que integra inteligencia artificial, operaciones y decisiones en una experiencia coherente.","kind":"Producto interno de IA"},"de":{"title":"Titana Intelligence Hub","intro":"Ein gemeinsamer Arbeitsbereich für künstliche Intelligenz, operative Aufgaben und Entscheidungen.","kind":"Internes KI-Produkt"},"ar":{"title":"Titana Intelligence Hub","intro":"مساحة عمل تجمع بين الأشخاص والذكاء الاصطناعي.","kind":"منصة أعمال داخلية"},"zh-cn":{"title":"Titana Intelligence Hub","intro":"让人与人工智能协同工作的空间。","kind":"内部业务平台"},"zh-tw":{"title":"Titana Intelligence Hub","intro":"讓人與人工智慧協作的工作空間。","kind":"內部業務平台"}}},{"id":"automation","slug":"workflow-automation","copy":{"en":{"title":"Titana Data","intro":"A private data management platform and machine-oriented API designed around reliable ingestion, source identity and controlled access.","kind":"Data infrastructure & integration platform"},"fa":{"title":"تیتانا دیتا","intro":"پلتفرم خصوصی مدیریت داده و API ارتباط سیستمی، با تمرکز بر ورود قابل‌اعتماد داده، هویت منبع و کنترل دسترسی.","kind":"زیرساخت داده و یکپارچه‌سازی"},"es":{"title":"Titana Data","intro":"Una base de datos operativa con interfaces para conectar, validar y ofrecer información de forma controlada.","kind":"Infraestructura de datos y automatización"},"de":{"title":"Titana Data","intro":"Eine Dateninfrastruktur zum kontrollierten Verbinden, Validieren und Bereitstellen von Informationen.","kind":"Dateninfrastruktur und Automatisierung"},"ar":{"title":"Titana Data","intro":"مصدر بيانات منظم للأنظمة المتصلة.","kind":"منصة بيانات وتكامل"},"zh-cn":{"title":"Titana Data","intro":"为相互连接的系统提供统一、结构化的数据来源。","kind":"数据平台与集成系统"},"zh-tw":{"title":"Titana Data","intro":"為相互連結的系統提供統一、結構化的資料來源。","kind":"資料平台與整合系統"}}},{"id":"ai","slug":"ai-systems-and-assistants","copy":{"en":{"title":"ASIDAAT","intro":"A multilingual agricultural B2B website that connects product discovery, educational content and purchase inquiries.","kind":"Business website & content platform"},"fa":{"title":"ASIDAAT","intro":"وب‌سایت چندزبانه B2B در حوزه کشاورزی که کشف محصولات، محتوای آموزشی و درخواست خرید را به یکدیگر متصل می‌کند.","kind":"وب‌سایت کسب‌وکار و پلتفرم محتوا"},"es":{"title":"ASIDAAT","intro":"Una presencia digital multilingüe para descubrir productos agrícolas y facilitar consultas comerciales B2B.","kind":"Sitio web comercial y sistema editorial"},"de":{"title":"ASIDAAT","intro":"Ein mehrsprachiger digitaler Auftritt zur Entdeckung landwirtschaftlicher Produkte und für B2B-Anfragen.","kind":"Geschäftswebsite und Redaktionssystem"},"ar":{"title":"ASIDAAT","intro":"تجربة رقمية أوضح للمنتجات الزراعية.","kind":"موقع أعمال ومنصة محتوى"},"zh-cn":{"title":"ASIDAAT","intro":"更清晰的农业产品数字体验。","kind":"商业网站与内容平台"},"zh-tw":{"title":"ASIDAAT","intro":"更清晰的農業產品數位體驗。","kind":"商業網站與內容平台"}}},{"id":"web","slug":"websites-and-interfaces","copy":{"en":{"title":"Moein Abdi","intro":"A bilingual athlete-brand website combining editorial storytelling, photography and a clear coaching inquiry experience.","kind":"Athlete portfolio & personal-brand website"},"fa":{"title":"معین عبدی","intro":"وب‌سایت دوزبانه برند شخصی یک ورزشکار، با ترکیب روایت تصویری، عکاسی و مسیری روشن برای درخواست مربیگری.","kind":"پورتفولیو و وب‌سایت برند شخصی ورزشکار"},"es":{"title":"Moein Abdi","intro":"Una identidad digital centrada en la fotografía, la narrativa y el contacto para una marca personal deportiva.","kind":"Identidad y sitio web personal"},"de":{"title":"Moein Abdi","intro":"Eine digitale Identität für eine sportliche Personal Brand, geprägt von Fotografie, Erzählung und Kontakt.","kind":"Identität und persönliche Website"},"ar":{"title":"Moein Abdi","intro":"هوية رياضي تتحول إلى تجربة رقمية.","kind":"موقع علامة شخصية ومحفظة رياضية"},"zh-cn":{"title":"Moein Abdi","intro":"将运动员的身份转化为数字体验。","kind":"个人品牌网站与运动员作品集"},"zh-tw":{"title":"Moein Abdi","intro":"將運動員的身分轉化為數位體驗。","kind":"個人品牌網站與運動員作品集"}}},{"id":"strategy","slug":"business-systems-strategy","copy":{"en":{"title":"YS Publishing Studio","intro":"An editorial system designed to turn structured writing, visuals and interactive demonstrations into coherent public articles.","kind":"Independent publishing product"},"fa":{"title":"استودیوی انتشار YS","intro":"یک سیستم ادیتوریال برای تبدیل نوشته‌های ساختاریافته، عناصر بصری و نمایش‌های تعاملی به مقالات هماهنگ و قابل انتشار.","kind":"محصول مستقل انتشار محتوا"},"es":{"title":"YS Publishing Studio","intro":"Una infraestructura editorial que conecta la creación de contenidos con su publicación y lectura en HelloYasin.","kind":"Producto editorial independiente"},"de":{"title":"YS Publishing Studio","intro":"Eine redaktionelle Infrastruktur, die Inhaltserstellung, Veröffentlichung und Lesen auf HelloYasin verbindet.","kind":"Eigenständiges Redaktionsprodukt"},"ar":{"title":"YS Publishing Studio","intro":"من الفكرة التحريرية إلى مقال منظم وتفاعلي.","kind":"منتج مستقل وبنية نشر HelloYasin"},"zh-cn":{"title":"YS Publishing Studio","intro":"从编辑创意到结构化、可交互的文章。","kind":"独立产品与 HelloYasin 发布基础设施"},"zh-tw":{"title":"YS Publishing Studio","intro":"從編輯構想到結構化、可互動的文章。","kind":"獨立產品與 HelloYasin 發布基礎設施"}}},{"id":"integrations","slug":"apis-and-integrations","copy":{"en":{"title":"YS Sales Intelligence","intro":"A controlled internal research workspace for organizing prospect evidence, evaluating business fit and preparing a reviewable CRM handoff.","kind":"Independent internal research system"},"fa":{"title":"سیستم هوشمندی فروش YS","intro":"فضای کاری خصوصی برای سازمان‌دهی شواهد تحقیقاتی، ارزیابی تناسب کسب‌وکارها و آماده‌سازی انتقال قابل بازبینی به CRM.","kind":"سیستم مستقل تحقیقاتی داخلی"},"es":{"title":"YS Sales Intelligence","intro":"Un entorno de investigación comercial que organiza evidencias, cualificación y decisiones de contacto.","kind":"Producto interno de investigación comercial"},"de":{"title":"YS Sales Intelligence","intro":"Ein Recherchebereich für die strukturierte Aufbereitung von Nachweisen, Qualifizierung und Kontaktentscheidungen.","kind":"Internes Vertriebsrechercheprodukt"},"ar":{"title":"YS Sales Intelligence","intro":"نظام بحث يحول استكشاف العملاء المحتملين إلى قرارات واضحة.","kind":"نظام مبيعات داخلي مستقل"},"zh-cn":{"title":"YS Sales Intelligence","intro":"将潜在客户研究转化为清晰决策的系统。","kind":"独立内部销售系统"},"zh-tw":{"title":"YS Sales Intelligence","intro":"把潛在客戶研究轉為清晰決策的系統。","kind":"獨立內部銷售系統"}}}];
const workSectionCopy = {"en":["Selected work","Selected case studies","Explore six projects across AI systems, data infrastructure, web experiences and digital products."],"fa":["نمونه‌کارهای منتخب","مطالعات موردی منتخب","شش پروژه در حوزهٔ سیستم‌های هوش مصنوعی، زیرساخت داده، تجربه‌های وب و محصولات دیجیتال را بررسی کنید."],"es":["Trabajos seleccionados","Casos de estudio seleccionados","Explora seis proyectos de sistemas de IA, infraestructura de datos, experiencias web y productos digitales."],"de":["Ausgewählte Arbeiten","Ausgewählte Fallstudien","Entdecken Sie sechs Projekte zu KI-Systemen, Dateninfrastruktur, Web-Erlebnissen und digitalen Produkten."],"ar":["أعمال مختارة","دراسات حالة مختارة","استكشف ستة مشاريع في أنظمة الذكاء الاصطناعي والبنية التحتية للبيانات وتجارب الويب والمنتجات الرقمية."],"zh-cn":["精选作品","精选案例研究","探索六个涵盖人工智能系统、数据基础设施、网页体验和数字产品的项目。"],"zh-tw":["精選作品","精選案例研究","探索六個涵蓋人工智慧系統、資料基礎設施、網頁體驗和數位產品的專案。"]};
const projectKeys = ['fit-for-any-forecast', 'glow-serum-launch', 'running-kit', 'sodas-back-but-better', 'watermelon-rind', 'pastel-drop'];
const serviceKeys = ['motion-systems', 'campaign-production', 'template-design', 'brand-kit-setup', 'localization-at-scale', 'team-onboarding'];
const serviceSlugs = ['motion', 'websites', 'interface-design', 'dashboards', 'automation', 'ai-systems'];
const featuredServiceSlugs = ['websites', 'interface-design', 'automation', 'ai-systems'];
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
const expectedHomeImage = new WeakMap();
function keepHomeImage(image, source, srcset = null) {
  expectedHomeImage.set(image, {source, srcset});
}
function isStaleHomeImage(record) {
  const expected = expectedHomeImage.get(record.target);
  return Boolean(expected && (record.target.getAttribute('src') !== expected.source ||
    record.target.getAttribute('srcset') !== expected.srcset));
}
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
    keepHomeImage(image, source);
    if (image.hasAttribute('srcset')) image.removeAttribute('srcset');
    if (image.hasAttribute('sizes')) image.removeAttribute('sizes');
    image.loading = 'lazy';
    if (image.getAttribute('src') !== source) image.src = source;
  });
}

function homeWorkLanguage() {
  const language = (regional?.language || document.documentElement.lang || 'en').toLowerCase();
  return workSectionCopy[language] ? language : (workSectionCopy[language.split('-')[0]] ? language.split('-')[0] : 'en');
}

function updateProject(anchor, data) {
  const {slug, id} = data;
  const copy = data.copy[homeWorkLanguage()] || data.copy.en;
  const record = window.YasinCMS?.document('work', slug);
  const card = anchor.closest('[data-framer-name="Project List"] > *') ?? anchor;
  card.toggleAttribute('data-home-hidden', record?.enabled === false);
  destination(anchor, `/work/${slug}/`, 'project');
  content(anchor, 'Title', copy.title, true);
  content(anchor, 'Summary', copy.intro, true);
  anchor.querySelectorAll('[data-framer-name="Client"],[data-framer-name="Year"]').forEach(el => el.setAttribute('data-home-hidden', ''));
  const category = anchor.querySelector('[data-framer-name="Category"] [data-framer-name="Label"] .framer-text');
  category?.setAttribute('translate', 'no');
  text(category, copy.kind);
  const root = '/concept-02/work-assets/cases/';
  const slots = [['Detail Back', `typography/${id}-left.webp`], ['Detail Mid', `typography/${id}-right.webp`], ['Cover', `${id}-hero.webp`]];
  for (const [slot, asset] of slots) {
    const image = anchor.querySelector(`[data-framer-name="${slot}"] img`);
    if (!image) continue;
    const source = root + asset;
    if (image.getAttribute('src') !== source) image.setAttribute('src', source);
    if (image.getAttribute('width') !== '960') image.setAttribute('width', '960');
    if (image.getAttribute('height') !== '1200') image.setAttribute('height', '1200');
    if (slot === 'Cover') {
      const srcset = `${root}${id}-hero-480.webp 480w, ${source} 960w`;
      keepHomeImage(image, source, srcset);
      if (image.getAttribute('srcset') !== srcset) image.setAttribute('srcset', srcset);
    } else {
      keepHomeImage(image, source);
      image.removeAttribute('srcset');
      image.removeAttribute('sizes');
    }
  }
}

function serviceLocale() {
  const code=(regional?.code || document.documentElement.lang || 'en-US').toLowerCase();
  return code.startsWith('zh') ? (/^zh-(tw|hk|hant)/.test(code) ? 'zh-tw' : 'zh-cn') : code.split('-')[0];
}
const serviceLabels = {
  en:['Timeline','Starting price','After scoping','By quote'],
  fa:['زمان اجرا','قیمت شروع','بعد از تعیین محدوده','با برآورد'],
  es:['Plazo','Precio inicial','Tras definir el alcance','Según presupuesto'],
  de:['Zeitrahmen','Ab-Preis','Nach Klärung des Umfangs','Auf Anfrage'],
  ar:['المدة','السعر المبدئي','بعد تحديد النطاق','حسب عرض السعر'],
  'zh-cn':['周期','起价','确定范围后','按报价'],
  'zh-tw':['時程','起價','確認範圍後','依報價'],
};
function updateService(anchor, slug) {
  const service = serviceCatalog.find(item => item[0] === slug);
  if(!service) return;
  destination(anchor, portfolio('services/' + slug), 'service');
  const locale=serviceLocale(), localized=serviceEntries[slug][locale] ?? serviceEntries[slug].en;
  const normalize=regional?.code==='de-CH' ? value=>value.replaceAll('ß','ss').replaceAll('ẞ','SS') : value=>value;
  content(anchor, 'Title', normalize(localized[0]), true);
  content(anchor, 'Tagline', normalize(localized[1]), true);
  const number=anchor.querySelector('[data-framer-name="Number"] .framer-text');
  const featuredIndex = featuredServiceSlugs.indexOf(slug);
  if (featuredIndex >= 0) {
    text(number, String(featuredIndex + 1).padStart(2, '0'));
    anchor.dataset.homeFeaturedNumberReady = '';
  }
  const labels = anchor.querySelectorAll('[data-framer-name="Label"] .framer-text');
  const values = anchor.querySelectorAll('[data-framer-name="Value"] .framer-text');
  const words=serviceLabels[locale] ?? serviceLabels.en;
  [labels[0], labels[1], values[0], values[1]].forEach(el=>el?.setAttribute('translate','no'));
  text(labels[0], words[0]);
  text(labels[1], words[1]);
  text(values[0], words[2]);
  const region=regional?.code || document.documentElement.lang || 'en-US';
  const cms=window.YasinCMS?.document?.('services',slug);
  const price=formatServicePlanPrice(servicePlanPrice(slug,'essential',region,cms),region);
  text(values[1], price?.amount ?? words[3]);
  artworkFor(anchor, ['/concept-02/service-artwork/'+slug+'.webp']);
}

const notes = Object.fromEntries(['start-with-the-process','connect-with-intention','make-the-next-step-clear','field-notes']
  .map((slug,index)=>[slug,{slug,index}]));
const oldJournalArtwork=['6f32cc67dfddaf4a.jpg','6da3646081d4c317.jpg','61003d43209c7522.jpg','846e1dce3cd456d8.jpg'];
const journalTopics=['ai-systems','automation','interface-design'];
const journalTopicAliases={
  'ai-systems':'ai-systems','ai-assistants-&-systems':'ai-systems','ai-assistants-and-systems':'ai-systems','ai-assistants':'ai-systems',
  'automation':'automation','workflow-automation':'automation','ai-&-automation':'automation','ai-and-automation':'automation','ai-automation':'automation','workflow-design':'automation',
  'interface-design':'interface-design','ui/ux-design':'interface-design','ui-ux-design':'interface-design'
};
function journalLanguage() {
  const code=(regional?.language ?? document.documentElement.lang ?? 'en').toLowerCase();
  return code.startsWith('zh-tw')?'zh-tw':code.startsWith('zh')?'zh-cn':code.split('-')[0];
}
function journalDetails(note) {
  const code=journalLanguage(), data=homeJournalCopy[code]??homeJournalCopy.en;
  const published=window.YasinCMS?.list('articles')??[];
  // The existing three slots and browse CTA stay intact. Unknown, coverless
  // articles still appear in Journal; never borrow another article's artwork.
  const recent=recentJournalEntries(Object.values(notes).slice(0,3),published)
    .filter(item=>editorialImage(item.cover)||journalCover(item.slug,code));
  const selected=note.index<3?recent[note.index]:null;
  const record=selected?window.YasinCMS?.document('articles',selected.slug):null;
  const browse=!selected;
  const fallbackIndex=selected?notes[selected.slug]?.index:undefined;
  const base=browse?data.browse:data.entries[fallbackIndex]??{title:'',summary:'',category:data.categories[3]};
  const art=journalCover(browse?'ai-workflow-automation-pilot':selected.slug,code);
  const ownCover=browse?'':editorialImage(record?.cover);
  const title=browse?base.title:editorialText(record,'title',fallbackIndex===undefined)||base.title;
  const summary=browse?base.summary:editorialText(record,'summary',fallbackIndex===undefined)||base.summary;
  const topicKey=value=>String(value??'').trim().toLowerCase().replace(/[\s_]+/g,'-');
  const rawCategory=String(record?.category??'').trim();
  const topic=journalTopicAliases[topicKey(rawCategory)] ||
    (record?.tags??[]).map(tag=>journalTopicAliases[topicKey(tag)]).find(Boolean) || journalTopics[fallbackIndex];
  const topicIndex=journalTopics.indexOf(topic);
  const category=browse?base.category:rawCategory&&!journalTopicAliases[topicKey(rawCategory)]?rawCategory:
    topicIndex>=0?data.categories[topicIndex]:base.category;
  return {title,summary,category,browse,href:browse?'/journal/':'/journal/'+selected.slug+'/',
    cover:ownCover||art?.src,alt:record?.coverDecorative?'':ownCover?editorialText(record,'coverAlt',true):art?.alt??'',
    action:data.actions[browse?0:1],author:editorialText(record,'byline',true)};
}
function journalArtwork(root,details,decorative=false) {
  const variants=journalCoverVariants(details.cover);
  for(const image of root.querySelectorAll('img')){
    keepHomeImage(image, details.cover, variants?.srcset ?? null);
    const alt=decorative?'':details.alt;
    if(image.alt!==alt)image.alt=alt;
    if(image.getAttribute('src')!==details.cover)image.src=details.cover;
    if(variants){
      if(image.getAttribute('srcset')!==variants.srcset)image.srcset=variants.srcset;
      image.width=variants.width;image.height=variants.height;
    }else{
      image.removeAttribute('srcset');image.removeAttribute('sizes');
    }
  }
}
function journalRowNote(row) {
  const key=row.dataset.homeJournalSlug;
  if(notes[key])return notes[key];
  const src=row.querySelector('img')?.getAttribute('src')??'';
  const index=oldJournalArtwork.findIndex(name=>src.endsWith(name));
  if(index>=0)return Object.values(notes)[index];
  const title=row.querySelector('[data-framer-name="Title"] .framer-text')?.textContent.trim();
  return Object.values(notes).find(note=> {
    if(journalDetails(note).title===title)return true;
    return Object.values(homeJournalCopy).some(data=>(note.index===3?[data.browse.title,data.browse.title+'.','Explore the journal.']:[data.entries[note.index].title]).includes(title));
  });
}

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
    const note=journalRowNote(row);
    if(!note)return;
    row.dataset.homeJournalSlug=note.slug;
    const details=journalDetails(note);
    content(row,'Title',details.title,true);
    content(row,'Category',details.category,true);
    journalArtwork(row,details,true);
  });
  syncHomeFaq();
}

function updateNote(anchor,note) {
  const details=journalDetails(note);
  destination(anchor,details.href,'note');
  const card=anchor.closest('.framer-EvHxh');
  if(!card)return;
  content(card,'Title',details.title,true);
  content(card,'Excerpt',details.summary,true);
  content(card,'Category',details.category,true);
  if(details.author)content(card,'Author',details.author,true);
  content(anchor,'Label',details.action,true);
  content(anchor,'Label Hover',details.action,true);
  anchor.setAttribute('aria-label',details.action);
  journalArtwork(card,details);
}

function setCopy() {
  const avatar = main.querySelector('#contact .framer-o1hgic img');
  if (avatar?.alt) avatar.alt = '';
  if (avatar && avatar.getAttribute('src') !== '/sidefolio/dist/assets/yasin-sarveghad.webp') {
    avatar.src = '/sidefolio/dist/assets/yasin-sarveghad.webp';
    avatar.removeAttribute('srcset');
  }
  const workCopy = workSectionCopy[homeWorkLanguage()];
  for (const [selector, value] of [['#projects [data-framer-name="Header"] [data-framer-name="Eyebrow"] [data-framer-name="Label"] .framer-text', workCopy[0]], ['#projects .framer-styles-preset-z1nl8f', workCopy[1]], ['#projects [data-framer-name="Header"] [data-framer-name="Body"] .framer-text', workCopy[2]]]) {
    const field = main.querySelector(selector);
    field?.setAttribute('translate', 'no');
    text(field, value);
  }
  text(main.querySelector('#services .framer-styles-preset-z1nl8f'), t('Design and build for how you work.', 'طراحی و ساخت برای شیوهٔ کار شما.'));
  text(main.querySelector('#services [data-framer-name="Body"] .framer-text'), t('Explore website design, AI systems, automation and digital product services.', 'خدمات طراحی وب، هوش مصنوعی، اتوماسیون و محصول دیجیتال را بررسی کنید.'));
  text(main.querySelector('#contact .framer-177w5ta [data-framer-name="Body"] p'), t('We’d like to simplify how our team handles incoming requests.', 'می‌خواهیم رسیدگی تیم به درخواست‌های ورودی ساده‌تر شود.'));
  text(main.querySelector('#contact .framer-5itsz0 [data-framer-name="Body"] p'), t('Let’s look at how requests come in and decide what we can simplify first.', 'بیایید مسیر دریافت درخواست‌ها را بررسی کنیم و ببینیم اول چه چیزی را می‌شود ساده‌تر کرد.'));
  text(main.querySelector('#contact .framer-3kovjo p'), t('Yasin Sarveghad · Example reply', 'یاسین سروقد · پاسخ نمونه'));
  syncCustomerCopy();
}

/* The five example assistants are information controls, never navigation links. */
const assistantSelector = '#main #timeline [id^="chip-tile-"]';
let assistantOpen;
let assistantPress;
let assistantHandledTap;
let assistantFrame = 0;

function assistantControl(target) {
  if (!(target instanceof Element)) return null;
  const tile = target.closest(assistantSelector);
  return tile && /^chip-tile-[1-5]$/.test(tile.id) ? tile : null;
}
function assistantTip(tile) {
  return main.querySelector('#timeline #chip-tip-' + tile.id.split('-').at(-1));
}
function removeAssistantDestination(el) {
  for (const attribute of ['href','data-nested-link','data-original-home-href','data-home-destination','data-home-action']) {
    if (el.hasAttribute(attribute)) el.removeAttribute(attribute);
  }
}
function syncAssistantTiles() {
  const timeline = main.querySelector('#timeline');
  if (timeline) timeline.setAttribute('data-home-assistant-ready','');
  for (const tile of main.querySelectorAll(assistantSelector)) {
    if (!assistantControl(tile)) continue;
    const tip = assistantTip(tile);
    if (!tip) continue;
    const label = tip.querySelector('[data-framer-name="Name"] p')?.textContent.trim();
    if (!label) continue;
    tile.setAttribute('data-home-assistant','');
    tile.setAttribute('role','button');
    tile.setAttribute('tabindex','0');
    tile.setAttribute('aria-label',label);
    tile.setAttribute('aria-describedby',tip.id);
    tip.setAttribute('role','tooltip');
    for (const el of [tile,...tile.querySelectorAll('a[href], [data-nested-link], [data-home-destination]')]) {
      removeAssistantDestination(el);
      if (el !== tile && el.matches('a')) el.setAttribute('tabindex','-1');
    }
  }
  if (assistantOpen && (!assistantOpen.tile.isConnected || !assistantOpen.tip.isConnected)) closeAssistantTip();
}
function closeAssistantTip() {
  if (!assistantOpen) return;
  assistantOpen.portal.remove();
  main.querySelector('#timeline')?.removeAttribute('data-home-assistant-active');
  assistantOpen = undefined;
}
function positionAssistantTip() {
  assistantFrame = 0;
  if (!assistantOpen) return;
  const {tile,tip,portal,pointer} = assistantOpen;
  if (!tile.isConnected || !tip.isConnected || !portal.isConnected || getComputedStyle(tile).visibility === 'hidden') {
    closeAssistantTip();
    return;
  }
  const anchor = tile.getBoundingClientRect();
  if (!anchor.width || anchor.bottom < 10 || anchor.top > innerHeight - 10) {
    closeAssistantTip();
    return;
  }
  const w = portal.offsetWidth, h = portal.offsetHeight;
  const vw = Math.min(innerWidth, document.documentElement.clientWidth, window.visualViewport?.width || innerWidth);
  const vh = Math.min(innerHeight, window.visualViewport?.height || innerHeight);
  const targetX = pointer ? pointer.x + 16 : anchor.left + (anchor.width - w)/2;
  const targetY = pointer
    ? (pointer.y + 20 + h > vh - 12 ? pointer.y - h - 14 : pointer.y + 20)
    : (anchor.top >= h + 22 ? anchor.top - h - 10 : anchor.bottom + 10);
  const x = Math.max(12, Math.min(vw - w - 12, targetX));
  const y = Math.max(12, Math.min(vh - h - 12, targetY));
  portal.style.left = x+'px';
  portal.style.top = y+'px';
}
function openAssistantTip(tile, mode, pointer) {
  const tip = assistantTip(tile);
  const content = tip?.firstElementChild;
  if (!content) return;
  closeAssistantTip();
  // The Framer runtime owns the old wrapper's inline opacity and translate.
  // Present the exact localized copy/icon in an independent viewport overlay.
  const portal = document.createElement('div');
  portal.className = 'home-assistant-tooltip';
  portal.setAttribute('role','tooltip');
  portal.setAttribute('aria-hidden','true'); // The original tip supplies aria-describedby.
  portal.setAttribute('data-home-assistant-open',mode);
  portal.setAttribute('data-home-assistant-for',tip.id);
  portal.append(content.cloneNode(true));
  document.body.append(portal);
  main.querySelector('#timeline')?.setAttribute('data-home-assistant-active','');
  assistantOpen = {tile,tip,portal,mode,pointer};
  positionAssistantTip();
  requestAnimationFrame(() => { if (portal.isConnected) portal.setAttribute('data-positioned',''); });
}
function toggleAssistantTip(tile, mode) {
  if (assistantOpen?.tile === tile && assistantOpen.mode === mode) closeAssistantTip();
  else openAssistantTip(tile, mode);
}
function scheduleAssistantTip() {
  if (assistantOpen && !assistantFrame) assistantFrame = requestAnimationFrame(positionAssistantTip);
}
function mountAssistantControls() {
  // Match the original mouse-follow offsets and keep Framer's flying-cloud
  // animation intact; keyboard and touch anchor the same tooltip to the tile.
  window.addEventListener('pointerdown', event => {
    const tile = assistantControl(event.target);
    assistantHandledTap = undefined;
    if (!tile) { assistantPress = undefined; closeAssistantTip(); return; }
    assistantPress = {tile,id:event.pointerId,x:event.clientX,y:event.clientY};
    event.stopImmediatePropagation();
  }, true);
  window.addEventListener('pointerup', event => {
    const pressed = assistantPress;
    assistantPress = undefined;
    const tile = assistantControl(event.target);
    if (!tile) return;
    event.stopImmediatePropagation();
    if (pressed?.id === event.pointerId && pressed.tile === tile &&
        event.pointerType !== 'mouse' && Math.hypot(event.clientX-pressed.x,event.clientY-pressed.y) <= 12) {
      assistantHandledTap = tile;
      toggleAssistantTip(tile,'touch');
    }
  }, true);
  window.addEventListener('pointercancel', () => { assistantPress = undefined; }, true);
  window.addEventListener('click', event => {
    const tile = assistantControl(event.target);
    if (!tile) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    // Native touch click fallback when a browser retargets pointerup.
    if ((event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents) && assistantHandledTap !== tile) {
      toggleAssistantTip(tile,'touch');
    }
    assistantHandledTap = undefined;
  }, true);
  window.addEventListener('auxclick', event => {
    if (!assistantControl(event.target)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  document.addEventListener('pointerover', event => {
    const tile = assistantControl(event.target);
    if (!tile || event.pointerType !== 'mouse' || tile.contains(event.relatedTarget)) return;
    openAssistantTip(tile,'mouse',{x:event.clientX,y:event.clientY});
  }, {passive:true});
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const tile = assistantControl(event.target);
    if (!tile) {
      if (assistantOpen?.mode === 'mouse') closeAssistantTip();
      return;
    }
    const pointer = {x:event.clientX,y:event.clientY};
    if (assistantOpen?.mode === 'mouse' && assistantOpen.tile === tile) {
      assistantOpen.pointer = pointer;
      scheduleAssistantTip();
    } else openAssistantTip(tile,'mouse',pointer);
  }, {passive:true});
  document.addEventListener('pointerout', event => {
    const tile = assistantControl(event.target);
    if (tile && assistantOpen?.mode === 'mouse' && assistantOpen.tile === tile && !tile.contains(event.relatedTarget)) closeAssistantTip();
  }, {passive:true});
  document.addEventListener('focusin', event => {
    const tile = assistantControl(event.target);
    if (tile?.matches(':focus-visible')) openAssistantTip(tile,'keyboard');
  });
  document.addEventListener('focusout', event => {
    const tile = assistantControl(event.target);
    if (tile && assistantOpen?.mode === 'keyboard' && assistantOpen.tile === tile && !tile.contains(event.relatedTarget)) closeAssistantTip();
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && assistantOpen) { closeAssistantTip(); return; }
    const tile = assistantControl(event.target);
    if (!tile || !['Enter',' '].includes(event.key)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openAssistantTip(tile,'keyboard');
  }, true);
  window.addEventListener('scroll', scheduleAssistantTip, {passive:true});
  window.addEventListener('resize', scheduleAssistantTip, {passive:true});
}

function sync() {
  queued = false;
  for (const anchor of main.querySelectorAll('a[href], a[data-original-home-href]')) {
    // home-actions owns the generated glass CTA and mirrors its original
    // Framer link. Never interpret its current destination as a template slot.
    if (anchor.matches('.home-action')) continue;
    if (assistantControl(anchor)) { removeAssistantDestination(anchor); continue; }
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
      (notes[slug] || (/\/journal\/$/.test(href) && anchor.closest('.framer-EvHxh') ? notes['field-notes'] : undefined));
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
  syncAssistantTiles();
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
  mountAssistantControls();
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
    if (records.some(record => record.type === 'attributes' && record.attributeName === 'href')) sync();
    else if (records.some(record => record.type === 'childList' || isStaleHomeImage(record))) schedule();
  }).observe(main, {childList:true, subtree:true, attributes:true, attributeFilter:['href','src','srcset']});
  new MutationObserver(schedule).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
}

if (main) whenHomeReady(start);
