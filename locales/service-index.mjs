import {readFile} from 'node:fs/promises';
import {Script} from 'node:vm';
import {routeFor} from './markets.mjs';

const modules = ['service-catalog', 'service-guide-routes', 'next-steps', 'services-page'];
const source = (await Promise.all(modules.map(name =>
  readFile(new URL('../concept-02/' + name + '.js', import.meta.url), 'utf8'),
))).join('\n');

const english = [
  'Design and build',
  'for how you work.',
  'Pricing',
  'You get',
  'Preview',
  'Project consultation',
  'Service categories',
  'All',
  'Design & Web',
  'AI & Automation',
  'Product & Systems',
  'YOUR NEXT STEP',
  'Still looking?',
  'Find the right way forward.',
  'Pick a ready-made design to get started, or get in touch if you’d like to work together.',
  'Explore the template store',
  'Find a ready-made design you can adapt to your project.',
  'Work with me directly',
  'Already working on a project? Tell me where your team needs a hand with design, development or troubleshooting.',
];

const translations = {
  es: [
    'Diseño y desarrollo', 'para tu forma de trabajar.', 'Precio', 'Qué recibes', 'Vista previa',
    'Consultar un proyecto', 'Categorías de servicios', 'Todos', 'Diseño y desarrollo web',
    'IA y automatización', 'Producto y sistemas',
    'Tu siguiente paso', '¿Sigues buscando?', 'Encuentra la opción que necesitas.',
    'Elige una plantilla como punto de partida o ponte en contacto si quieres que trabajemos juntos.',
    'Explorar plantillas', 'Encuentra un diseño que puedas adaptar a tu proyecto.',
    'Trabajar directamente conmigo', '¿Ya tienes un proyecto en marcha? Cuéntame si necesitas ayuda con diseño, desarrollo o algún problema técnico.',
  ],
  de: [
    'Design und Entwicklung', 'für Ihre Arbeitsweise.', 'Preis', 'Ihr Ergebnis', 'Vorschau',
    'Zum Projekt beraten lassen', 'Leistungskategorien', 'Alle', 'Design und Web',
    'KI und Automatisierung', 'Produkt und Systeme',
    'Ihr nächster Schritt', 'Noch auf der Suche?', 'Finden Sie Ihren nächsten Schritt.',
    'Beginnen Sie mit einer Vorlage oder melden Sie sich, wenn Sie gemeinsam an Ihrem Projekt arbeiten möchten.',
    'Vorlagen ansehen', 'Finden Sie eine Designvorlage, die Sie an Ihr Projekt anpassen können.',
    'Direkt zusammenarbeiten', 'Läuft Ihr Projekt bereits? Erzählen Sie mir, wo Sie Unterstützung bei Design, Entwicklung oder der Fehlerbehebung brauchen.',
  ],
  ar: [
    'تصميم وتطوير', 'يناسبان طريقة عملك.', 'السعر', 'ما تحصل عليه', 'معاينة',
    'استشارة بشأن مشروعك', 'فئات الخدمات', 'الكل', 'التصميم والويب',
    'الذكاء الاصطناعي والأتمتة', 'المنتج والأنظمة',
    'خطوتك التالية', 'ما زلت تبحث؟', 'اختر ما يناسب الخطوة التالية.',
    'ابدأ بقالب جاهز أو تواصل معي إذا رغبت في العمل معاً على مشروعك.',
    'تصفّح متجر القوالب', 'اعثر على تصميم جاهز يمكنك تكييفه مع مشروعك.',
    'تعاون معي مباشرةً', 'هل تعمل على مشروع بالفعل؟ أخبرني أين يحتاج فريقك إلى مساعدة في التصميم أو التطوير أو حل مشكلة تقنية.',
  ],
  'zh-cn': [
    '设计与开发', '适合你的工作方式。', '价格', '交付成果', '预览',
    '咨询项目', '服务类别', '全部', '设计与网站',
    '人工智能与自动化', '产品与系统',
    '下一步', '还在寻找合适的方案？', '选择接下来的方向。',
    '你可以从现成的设计起步，也可以联系我聊聊如何一起开展项目。',
    '浏览模板商店', '寻找可以按需要调整的现成设计。',
    '直接与我合作', '已经有项目在推进？告诉我你的团队在哪些设计、开发或排查环节需要协助。',
  ],
  'zh-tw': [
    '設計與開發', '符合你的工作方式。', '價格', '交付成果', '預覽',
    '詢問專案', '服務類別', '全部', '設計與網站',
    '人工智慧與自動化', '產品與系統',
    '下一步', '還在找合適的方案？', '選擇接下來的方向。',
    '你可以從現成設計開始，也可以聯絡我聊聊如何一起完成專案。',
    '瀏覽版型商店', '找一款可以依需求調整的現成設計。',
    '直接與我合作', '已經有專案正在進行？告訴我你的團隊在哪些設計、開發或除錯環節需要協助。',
  ],
};

const featuredOutcomes = {
  es: ['Un sitio listo para publicar', 'Prototipo y kit de interfaz', 'Un asistente de IA operativo', 'Un panel conectado',
    'Una aplicación funcional', 'Una app instalable', 'Una sección interactiva', 'Un flujo probado', 'Una corrección verificada'],
  de: ['Eine startbereite Website', 'Prototyp und UI-Kit', 'Ein einsatzbereiter KI-Assistent', 'Ein vernetztes Dashboard',
    'Eine funktionsfähige Anwendung', 'Eine installierbare App', 'Ein interaktiver Abschnitt', 'Ein getesteter Ablauf', 'Eine geprüfte Korrektur'],
  ar: ['موقع جاهز للإطلاق', 'نموذج تفاعلي ومكوّنات واجهة', 'مساعد ذكاء اصطناعي قابل للاستخدام', 'لوحة بيانات متصلة',
    'تطبيق برمجي قابل للاستخدام', 'تطبيق قابل للتثبيت', 'قسم تفاعلي', 'سير عمل مختبَر', 'إصلاح تم التحقق منه'],
  'zh-cn': ['可上线的网站', '原型与界面组件库', '可用的 AI 助手', '接入数据的仪表盘',
    '可运行的软件', '可安装的应用', '交互式区块', '经过测试的工作流', '经过验证的修复'],
  'zh-tw': ['可上線的網站', '原型與介面元件庫', '可用的 AI 助理', '串接資料的儀表板',
    '可運作的軟體', '可安裝的應用程式', '互動區塊', '通過測試的工作流程', '經驗證的修復'],
};
const countFormats = {
  en: '{count} services', fa: '{count} خدمت', es: '{count} servicios', de: '{count} Leistungen',
  ar: '{count} خدمات', 'zh-cn': '{count} 项服务', 'zh-tw': '{count} 項服務',
};

const localEscape = value => String(value).replace(/[&<>"']/g, character =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[character]);
const swiss = text => text.replaceAll('ß', 'ss').replaceAll('ẞ', 'SS');
const localHeroLead = 'Need to launch something, bring your tools together or fix what’s already live? Start with the problem you want solved and see what you’ll get from each service.';
const renderPrelude = `function renderServicePage(slug) {
  const fa = document.documentElement.lang === 'fa';
  const t = (en, per) => fa ? per : en;`;

if (!source.includes(renderPrelude)) throw new Error('The approved Services renderer changed before regional localization.');
const regionalSource = source
  .replace(renderPrelude, `function renderServicePage(slug) {
  const fa = document.documentElement.dir === 'rtl';
  const t = regionalText;`)
  .replace("const heroLines = [t('Design and build', 'طراحی و ساخت'), t('for how you work.', 'برای شیوهٔ کار شما')];",
    "const heroLines = [heroText('Design and build', 'طراحی و ساخت'), heroText('for how you work.', 'برای شیوهٔ کار شما')];")
  .replace('${unit}</span>', '${heroEscape(unit)}</span>')
  .replace('${heroLines.join(\' \')}', '${heroEscape(heroLines.join(\' \'))}');

const renderCatalogue = new Script(regionalSource + `
  if (useLocaleCopy) serviceCatalog.forEach(entry => {
    const local = serviceCopy[entry[0]];
    entry[1] = entry[2] = local.name;
    entry[3] = entry[4] = local.summary;
  });
  renderServicePage('');
`, {filename: 'regional-approved-services.js'});

function catalogueLinks(article, region) {
  return article.replace(/href="([^"]+)"/g, (attribute, href) => {
    if (href.startsWith('#/services/')) return `href="${routeFor(region, href.slice(2))}"`;
    if (href === '#/contact') return `href="${routeFor(region, 'contact')}"`;
    if (href === '/templates/#market-catalog') return `href="${routeFor(region, 'templates#catalog')}"`;
    if (href.endsWith('#/contact') && href.startsWith('/concept-02/?intent=collaboration')) {
      return `href="${routeFor(region, 'contact?intent=collaboration')}"`;
    }
    return attribute;
  });
}

export function renderRegionalServiceIndex(region, copy) {
  const texts = translations[region.language];
  const useLocaleCopy = Boolean(texts);
  const normalize = region.code === 'de-CH' ? swiss : text => text;
  const countFormat = countFormats[region.language];
  const labels = new Map(english.map((value, index) => [value, texts?.[index]]));
  const highlights = featuredOutcomes[region.language];
  const serviceCopy = Object.fromEntries(Object.entries(copy.services).map(([id, item]) => [id, {
    name: localEscape(normalize(item.name)),
    summary: localEscape(normalize(item.summary)),
  }]));
  const highlightLabels = new Map([
    'A launch-ready website', 'Prototype and UI kit', 'A working AI assistant', 'A connected dashboard',
    'A working application', 'An installable app', 'An interactive section', 'A tested workflow', 'A verified fix',
  ].map((value, index) => [value, highlights?.[index]]));
  const fallback = (text, fa) => region.language === 'fa' ? fa : text;
  function translate(text, fa) {
    if (!text) return localEscape(fallback(text, fa));
    if (/^\d+ services$/.test(text)) {
      const value = new Intl.NumberFormat(region.code).format(Number.parseInt(text, 10));
      return countFormat.replace('{count}', value);
    }
    if (!useLocaleCopy) return localEscape(fallback(text, fa));
    const translated = ({
      Services: copy.ui.services, 'View service': copy.ui.view, 'By quote': copy.ui.byQuote,
      [localHeroLead]: region.description,
    })[text] || labels.get(text) || highlightLabels.get(text);
    if (!translated) throw new Error('Missing Services catalogue translation: ' + text);
    return localEscape(normalize(translated));
  }
  const article = renderCatalogue.runInNewContext({
    URLSearchParams, document: {documentElement: {dir: region.dir}}, location: {search: ''}, window: {},
    useLocaleCopy, serviceCopy, regionalText: translate,
    heroText: (en, fa) => normalize(labels.get(en) || fallback(en, fa)), heroEscape: localEscape,
  });
  return catalogueLinks(article, region).replace('class="av-store av-services av-services-catalog"',
    `class="av-store av-services av-services-catalog" data-regional-service-index data-count-format="${localEscape(countFormat)}"`);
}

export const regionalServiceIndexHead = `<link rel="stylesheet" href="/concept-02/entry-navigation.css?v=21">
<link rel="stylesheet" href="/concept-02/avanza-store.css?v=mobile-ready-222">
<link rel="stylesheet" href="/concept-02/services-page.css?v=mobile-ready-222">
<link rel="stylesheet" href="/concept-02/offer-card.css?v=service-card-minimal">
<link rel="stylesheet" href="/concept-02/next-steps.css?v=arrow-motion">
<link rel="stylesheet" href="/locales/service-index.css?v=1">
<script defer src="/concept-02/service-catalog.js?v=media-alt-1"></script>
<script defer src="/concept-02/cms-public.js?v=media-alt-1"></script>
  <script defer src="/concept-02/services-page.js?v=media-alt-1"></script>
<script type="module" src="/locales/service-index-ui.mjs?v=1"></script>`;
