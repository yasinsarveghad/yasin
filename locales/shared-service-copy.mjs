import {readFile} from 'node:fs/promises';
import {Script} from 'node:vm';
import {renderRegionalServiceIndex} from './service-index.mjs';
import {missingServiceCopy} from './content/service-copy-missing.mjs';

const names = ['service-catalog', 'service-guide-routes', 'next-steps', 'services-page'];
const source = (await Promise.all(names.map(name =>
  readFile(new URL('../concept-02/' + name + '.js', import.meta.url), 'utf8'),
))).join('\n');
const captureMarker = 'const t = (en, per) => fa ? per : en;';
if (!source.includes(captureMarker)) throw new Error('Services copy adapter could not find the approved renderer.');
const catalogue = new Script(source.replace(captureMarker, 'const t = capture;') + `
  ({
    catalog: serviceCatalog, details: serviceDetails, highlights: serviceHighlights,
    plans: servicePlanExtras, questions: serviceQuestions,
    render: renderServicePage, renderPlans: renderServicePlans,
  })
`).runInNewContext({
  URLSearchParams, window: {}, document: {documentElement: {lang: 'en'}}, location: {search: ''},
  capture(english, persian) {
    collect(english, persian);
    return english;
  },
});

const approvedPairs = new Map();
let capturedService;
const captureByService = new Map();
function collect(english, persian) {
  if (Array.isArray(english) && Array.isArray(persian)) {
    english.forEach((value, index) => collect(value, persian[index]));
  } else if (typeof english === 'object' && english && typeof persian === 'object' && persian) {
    for (const [key, value] of Object.entries(english)) if (key !== 'id') collect(value, persian[key]);
  } else if (typeof english === 'string' && english.trim() && typeof persian === 'string') {
    approvedPairs.set(english, persian);
    capturedService?.add(english);
  }
}

for (const [slug] of catalogue.catalog) {
  capturedService = new Set();
  catalogue.render(slug);
  catalogue.renderPlans(catalogue.catalog.find(([id]) => id === slug), (en, fa) => {
    collect(en, fa);
    return en;
  });
  captureByService.set(slug, capturedService);
}
capturedService = new Set();
catalogue.render('');
captureByService.set('', capturedService);
capturedService = undefined;

const controlLabels = [
  'Breadcrumb', '2027 website guide', 'Ask Kai', 'Service overview', 'How this helps',
  'At a glance', 'Topics', 'Project lead', 'View full preview', 'What you get',
  'What we need to get started', 'What changes for you', 'Questions, answered.', 'FAQ',
  'Have a project in mind?', 'Related services', 'Slideshow controls', 'Previous service', 'Next service',
  'Close preview', 'Preview images', 'Overview', 'Detail', 'Choose a project scope', 'Pick your Plan',
  'Essential', 'Professional', 'Custom', 'Quote', '/ project', 'What’s included', 'Request this plan',
  'Start with one clear need.', 'Cover the main things you need to use day to day.',
  'Shape the work around your team, tools and constraints.',
  'Final review and handover for the agreed scope',
  'Share what you want to build or improve. We can use one example to define where to start.',
  'Find the right starting point', 'Tell me where the work gets stuck. We can use that to choose a service or define a way to work together.',
  'All services', 'Service unavailable',
  'Web · CMS', 'UI · UX', 'AI · Agents', 'Data · Dashboards', 'Software', 'Mobile Apps', 'Motion',
  'n8n · Workflows', 'Debugging · Performance',
];
const controls = {
  es: [
    'Ruta de navegación', 'Guía de sitios web 2027', 'Preguntar a Kai', 'Descripción del servicio', 'Cómo te ayuda',
    'De un vistazo', 'Temas', 'Responsable del proyecto', 'Abrir vista previa completa', 'Qué recibes',
    'Qué necesitamos para empezar', 'Qué cambia para ti', 'Respuestas a tus preguntas', 'Preguntas frecuentes',
    '¿Tienes un proyecto en mente?', 'Servicios relacionados', 'Controles de la galería', 'Servicio anterior', 'Servicio siguiente',
    'Cerrar vista previa', 'Imágenes de la vista previa', 'Vista general', 'Detalle', 'Elige el alcance del proyecto', 'Elige tu plan',
    'Esencial', 'Profesional', 'Personalizado', 'Presupuesto', 'por proyecto', 'Qué está incluido', 'Solicitar este plan',
    'Empieza con una necesidad concreta.', 'Cubre lo principal para el trabajo diario.',
    'Ajusta el alcance a tu equipo, tus herramientas y tus requisitos.',
    'Revisión final y entrega del alcance acordado',
    'Cuéntame qué quieres construir o mejorar. Podemos revisar un ejemplo para decidir por dónde empezar.',
    'Encuentra el punto de partida adecuado', 'Cuéntame dónde se atasca el trabajo. Podemos definir el servicio que necesitas o una forma de colaborar.',
    'Todos los servicios', 'Servicio no disponible',
    'Web · CMS', 'UI · UX', 'IA · Agentes', 'Datos · Paneles', 'Software', 'Aplicaciones móviles', 'Animación',
    'n8n · Flujos de trabajo', 'Diagnóstico · Rendimiento',
  ],
  de: [
    'Brotkrumennavigation', 'Website-Leitfaden 2027', 'Kai fragen', 'Leistungsübersicht', 'Wie die Leistung hilft',
    'Auf einen Blick', 'Themen', 'Projektleitung', 'Vollständige Vorschau öffnen', 'Was Sie erhalten',
    'Was wir zum Start brauchen', 'Was sich für Sie ändert', 'Antworten auf Ihre Fragen', 'Häufige Fragen',
    'Haben Sie ein Projekt im Sinn?', 'Passende Leistungen', 'Galerie steuern', 'Vorherige Leistung', 'Nächste Leistung',
    'Vorschau schliessen', 'Vorschaubilder', 'Übersicht', 'Detail', 'Projektumfang wählen', 'Paket wählen',
    'Basis', 'Professionell', 'Individuell', 'Angebot', 'pro Projekt', 'Im Paket enthalten', 'Paket anfragen',
    'Beginnen Sie mit einem klaren Bedarf.', 'Decken Sie die wichtigsten Aufgaben im Alltag ab.',
    'Stimmen Sie den Umfang auf Ihr Team, Ihre Werkzeuge und Rahmenbedingungen ab.',
    'Abschlussprüfung und Übergabe des vereinbarten Umfangs',
    'Schildern Sie, was Sie erstellen oder verbessern möchten. An einem Beispiel legen wir den Einstieg fest.',
    'Finden Sie einen passenden Einstieg', 'Wo kommt Ihr Vorhaben ins Stocken? Gemeinsam bestimmen wir eine passende Leistung oder Form der Zusammenarbeit.',
    'Alle Leistungen', 'Leistung nicht verfügbar',
    'Web · CMS', 'UI · UX', 'KI · Agenten', 'Daten · Dashboards', 'Software', 'Mobil-Apps', 'Animation',
    'n8n · Arbeitsabläufe', 'Fehlerdiagnose · Leistung',
  ],
  ar: [
    'مسار التنقل', 'دليل المواقع لعام 2027', 'اسأل كاي', 'نظرة عامة على الخدمة', 'كيف تساعدك هذه الخدمة',
    'لمحة سريعة', 'الموضوعات', 'المسؤول عن المشروع', 'فتح المعاينة الكاملة', 'ما تحصل عليه',
    'ما نحتاجه للبدء', 'ما الذي سيتغيّر بالنسبة إليك', 'إجابات عن أسئلتك', 'الأسئلة الشائعة',
    'هل لديك مشروع في ذهنك؟', 'خدمات ذات صلة', 'عناصر التحكم في المعرض', 'الخدمة السابقة', 'الخدمة التالية',
    'إغلاق المعاينة', 'صور المعاينة', 'نظرة عامة', 'عرض التفاصيل', 'اختر نطاق المشروع', 'اختر الباقة',
    'أساسية', 'احترافية', 'حسب الطلب', 'عرض سعر', 'للمشروع', 'ما تشمله الباقة', 'اطلب هذه الباقة',
    'ابدأ بحاجة واضحة واحدة.', 'غطِّ ما يحتاجه فريقك في عمله اليومي.',
    'حدّد النطاق بما يلائم فريقك وأدواتك وظروفك.',
    'مراجعة نهائية وتسليم الأعمال المتفق عليها',
    'أخبرني بما تريد إنشاءه أو تحسينه. يكفي مثال واحد لنحدّد نقطة البداية.',
    'اعثر على نقطة البداية الملائمة', 'أخبرني أين يتعثر سير العمل. نستطيع تحديد الخدمة المناسبة أو طريقة للتعاون.',
    'جميع الخدمات', 'الخدمة غير متاحة',
    'الويب · إدارة المحتوى', 'الواجهة · تجربة المستخدم', 'الذكاء الاصطناعي · الوكلاء', 'البيانات · لوحات المتابعة', 'البرمجيات', 'تطبيقات الهاتف', 'حركة الواجهة',
    'n8n · سير العمل', 'تشخيص الأعطال · الأداء',
  ],
  'zh-cn': [
    '面包屑导航', '2027 网站指南', '问问 Kai', '服务概览', '这项服务能解决什么',
    '快速了解', '主题', '项目负责人', '打开完整预览', '交付成果',
    '开始前需要准备什么', '你会看到哪些变化', '常见疑问解答', '常见问题',
    '已经有项目构想？', '相关服务', '轮播控制', '上一项服务', '下一项服务',
    '关闭预览', '预览图片', '概览', '详情', '选择项目范围', '选择方案',
    '基础版', '专业版', '定制版', '报价', '按项目', '包含内容', '咨询此方案',
    '从一项明确的需求开始。', '覆盖日常工作中的核心需求。',
    '按团队、工具和实际限制确定工作范围。',
    '最终检查并交付约定范围',
    '告诉我你想做什么或改善什么。可以从一个实际例子开始。',
    '找到合适的起点', '说说工作卡在哪里。我们可以据此选择服务或确定合作方式。',
    '全部服务', '此服务暂不可用',
    '网站 · 内容管理', '界面 · 用户体验', 'AI · 智能体', '数据 · 仪表盘', '软件', '移动应用', '交互动效',
    'n8n · 工作流', '故障诊断 · 性能',
  ],
  'zh-tw': [
    '麵包屑導覽', '2027 網站指南', '問問 Kai', '服務概覽', '這項服務能解決什麼',
    '快速了解', '主題', '專案負責人', '開啟完整預覽', '交付成果',
    '開始前需要準備什麼', '你會看到哪些變化', '常見疑問解答', '常見問題',
    '已經有專案構想？', '相關服務', '輪播控制', '上一項服務', '下一項服務',
    '關閉預覽', '預覽圖片', '概覽', '詳細內容', '選擇專案範圍', '選擇方案',
    '基礎版', '專業版', '客製版', '報價', '按專案', '包含內容', '詢問此方案',
    '從一個明確的需求開始。', '涵蓋日常工作中的核心需求。',
    '依照團隊、工具與現有條件確定工作範圍。',
    '最終檢查並交付約定範圍',
    '告訴我你想做什麼或改善什麼。可以從一個實際例子開始。',
    '找到適合的起點', '說說工作卡在哪裡。我們可以據此選擇服務或確定合作方式。',
    '全部服務', '目前無法提供此服務',
    '網站 · 內容管理', '介面 · 使用者體驗', 'AI · 代理', '資料 · 儀表板', '軟體', '行動應用程式', '互動動畫',
    'n8n · 工作流程', '故障診斷 · 效能',
  ],
};

function decode(text) {
  return text.replace(/&(?:amp|lt|gt|quot|#39);/g, entity =>
    ({'&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'"})[entity]);
}

function indexContent(region, copy) {
  const html = renderRegionalServiceIndex(region, copy);
  const heading = html.match(/<h1\b[^>]*aria-label="([^"]+)"/)?.[1];
  const headingMarkup = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
  const lines = headingMarkup.split('<span class="av-hero-line" aria-hidden="true">').slice(1)
    .map(fragment => decode(fragment.replace(/<[^>]*>/g, '').trim()));
  const count = html.match(/data-count-format="([^"]+)"/)?.[1];
  const rest = html.replace(/<h1\b[\s\S]*?<\/h1>/, '');
  const content = [...rest.matchAll(/>([^<]+)</g)].flatMap(([, text]) => text.trim() ? [decode(text.trim())] : []);
  const labels = [...rest.matchAll(/(?:aria-label|data-filter-label)="([^"]*)"/g)].map(([, text]) => decode(text));
  return [decode(heading || ''), ...lines, decode(count || ''), ...content, ...labels];
}

const englishMarket = {language: 'en', code: 'en-US', dir: 'ltr', description: ''};
const englishIndex = indexContent(englishMarket, {services: {}});
const clean = text => typeof text === 'string' ? text.trim() : '';

export function sharedServiceCopy({region, copy, path = ''}) {
  const {language} = region;
  const route = path.replace(/^\/+|\/+$/g, '');
  const servicePath = /^services\/([a-z0-9-]+)$/.exec(route)?.[1];
  const result = new Map();
  const set = (from, to) => { if (clean(from) && clean(to) && from !== to) result.set(from, to); };
  if (language === 'fa') {
    for (const phrase of [...captureByService.get(''), ...(captureByService.get(servicePath) ?? []), ...controlLabels]) {
      set(phrase, approvedPairs.get(phrase));
    }
  }
  const localizedControls = controls[language];
  if (localizedControls) controlLabels.forEach((label, index) => set(label, localizedControls[index]));
  if (language === 'fa') {
    ['وب · مدیریت محتوا', 'رابط · تجربهٔ کاربری', 'هوش مصنوعی · عامل‌ها', 'داده · داشبورد', 'نرم‌افزار',
      'اپلیکیشن موبایل', 'حرکت رابط', 'n8n · گردش‌کار', 'عیب‌یابی · عملکرد']
      .forEach((translated, index) => set(controlLabels[index + 41], translated));
  }

  const localizedIndex = indexContent(region, copy);
  if (englishIndex.length !== localizedIndex.length) throw new Error('Approved Services index copy alignment changed.');
  englishIndex.forEach((phrase, index) => set(phrase, localizedIndex[index]));
  for (const [id, name, , summary] of catalogue.catalog) {
    const service = copy.services[id];
    if (!service) continue;
    set(name, service.name);
    set(summary, service.summary);
    if (servicePath !== id) continue;
    const details = catalogue.details[id];
    const sections = service.guide.sections;
    set(details.intro[0], service.intro ?? sections[0]?.[1]?.[0] ?? service.summary);
    details.outputs.forEach(([en], index) => set(en, service.outcomes[index]));
    details.brief.forEach(([en], index) => set(en, service.brief?.[index] ?? sections[index]?.[1]?.[0] ?? service.summary));
    if (localizedControls) translationsForService({id, language, set, service});
  }
  set('Read the guide', copy.ui.readGuide);
  set('Discuss your project', copy.home.cta);
  for (const [phrase, translation] of missingServiceCopy(language, route)) set(phrase, translation);
  if (language === 'fa') return result;
  if (localizedControls && servicePath === 'mobile-apps') addMobileCopy({language, copy, set});
  if (region.code === 'de-CH') for (const [phrase, translation] of result) result.set(phrase, translation.replaceAll('ß', 'ss').replaceAll('ẞ', 'SS'));
  return result;
}

const planCopy = {
  es: [
    ['Una página con una acción clara', 'Diseños para móvil y escritorio', 'Web de varias páginas con navegación clara', 'Secciones editables para el contenido habitual', 'Web con los temas, idiomas o integraciones acordados', 'Planificación de migración y lanzamiento si hace falta'],
    ['Un recorrido prioritario y sus pantallas clave', 'Concepto navegable para revisar', 'Un recorrido completo con estados de interacción', 'Prototipo y kit de interfaz para las pantallas acordadas', 'Interfaz con varios recorridos y roles', 'Patrones reutilizables y entrega al equipo de desarrollo'],
    ['Asistente para una tarea concreta', 'Pruebas con ejemplos representativos', 'Asistente conectado a fuentes de conocimiento aprobadas', 'Derivación para solicitudes que necesitan revisión', 'Agente con herramientas y permisos acordados', 'Reglas de aprobación, evaluación y puesta en marcha'],
    ['Vista operativa de una fuente de datos acordada', 'Definiciones y filtros de los indicadores clave', 'Varias vistas con acceso al detalle', 'Conexiones con las fuentes acordadas', 'Panel operativo con vistas por función', 'Reglas de acceso y proceso de actualización'],
    ['Primera versión funcional para una tarea principal', 'Prueba de la tarea de principio a fin', 'Herramienta para el flujo y pantallas acordados', 'Roles de usuario y conexiones acordadas', 'Desarrollo para varios flujos o grupos de usuarios', 'Entrega por fases y documentación de puesta en marcha'],
    ['Versión instalable para un recorrido clave', 'Pruebas en la plataforma móvil acordada', 'App con pantallas principales y navegación', 'Conexiones con las APIs acordadas o el sistema actual', 'Versión con varias funciones para las plataformas acordadas', 'Pruebas en dispositivos y preparación para el lanzamiento'],
    ['Un componente para una interacción concreta', 'Ritmo y estados adaptables', 'Sección interactiva o página de campaña centrada en una acción', 'Estados táctiles, con teclado y con movimiento reducido cuando correspondan', 'Conjunto coordinado de componentes o secciones', 'Reglas reutilizables de animación e integración web'],
    ['Un disparador conectado a un resultado útil', 'Flujo probado y vía de recuperación', 'Flujo con entregas entre herramientas', 'Validación de entradas y gestión de excepciones', 'Varios flujos con revisión o IA cuando haga falta', 'Guía de seguimiento y recuperación'],
    ['Reproducir y resolver un problema acordado', 'Verificar la corrección en la ruta o dispositivo afectado', 'Rastrear un problema entre pantallas o herramientas', 'Comprobar los flujos afectados tras la corrección', 'Revisar varios problemas relacionados o un cuello de botella', 'Priorizar correcciones y verificar las mejoras acordadas'],
  ],
  de: [
    ['Eine Website-Seite mit klarer nächster Aktion', 'Layouts für Smartphone und Desktop', 'Eine mehrseitige Website mit klarer Navigation', 'Bearbeitbare Bereiche für wiederkehrende Inhalte', 'Website mit vereinbarten Designs, Sprachen oder Integrationen', 'Planung von Migration und Veröffentlichung bei Bedarf'],
    ['Ein wichtiger Ablauf mit seinen zentralen Ansichten', 'Klickbarer Entwurf für die Überprüfung', 'Ein vollständiger Ablauf mit Interaktionszuständen', 'Prototyp und UI-Kit für die vereinbarten Ansichten', 'Oberfläche für mehrere Abläufe und Rollen', 'Wiederverwendbare Muster und Übergabe an die Entwicklung'],
    ['Assistent für eine klar definierte Aufgabe', 'Tests mit repräsentativen Beispielen', 'Assistent mit Anschluss an freigegebene Wissensquellen', 'Übergabeweg für Fälle, die eine Prüfung brauchen', 'Agent mit vereinbarten Werkzeugen und klaren Rechten', 'Freigaberegeln, Bewertung und Einführung'],
    ['Aktuelle Ansicht für eine vereinbarte Datenquelle', 'Definitionen und Filter für wichtige Kennzahlen', 'Mehrere Ansichten mit Zugriff auf die Details', 'Verbindungen zu vereinbarten Datenquellen', 'Operatives Dashboard mit rollenbezogenen Ansichten', 'Zugriffsregeln und Ablauf zur Datenaktualisierung'],
    ['Funktionsfähige Erstversion für eine Kernaufgabe', 'Test der Aufgabe von Anfang bis Ende', 'Werkzeug mit vereinbartem Ablauf und passenden Ansichten', 'Benutzerrollen und die vereinbarten Verbindungen', 'Entwicklung für mehrere Abläufe oder Benutzergruppen', 'Schrittweise Übergabe und Dokumentation der Einführung'],
    ['Installierbare Version für einen wichtigen Ablauf', 'Tests auf der vereinbarten mobilen Plattform', 'App mit zentralen Ansichten und Navigation', 'Anbindung an vereinbarte APIs oder das bestehende System', 'Version mit mehreren Funktionen für vereinbarte Plattformen', 'Gerätetests und Vorbereitung der Veröffentlichung'],
    ['Eine Komponente für eine konkrete Interaktion', 'Zeitverhalten und responsive Zustände', 'Interaktiver Abschnitt oder fokussierte Landingpage', 'Zustände für Touch, Tastatur und reduzierte Bewegung nach Bedarf', 'Abgestimmte Komponenten oder Abschnitte', 'Wiederverwendbare Bewegungsregeln und Integration in die Website'],
    ['Ein Auslöser mit einem sinnvollen Ergebnis', 'Getesteter Ablauf mit einem Fehlerpfad', 'Arbeitsablauf für Übergaben zwischen Werkzeugen', 'Überprüfung von Eingaben und Umgang mit Ausnahmen', 'Mehrere Abläufe mit Freigabe oder KI nach Bedarf', 'Anleitung für Überwachung und Wiederherstellung'],
    ['Einen vereinbarten Fehler nachstellen und beheben', 'Korrektur auf dem betroffenen Weg oder Gerät prüfen', 'Fehler über verwandte Ansichten oder Werkzeuge verfolgen', 'Betroffene Abläufe nach der Korrektur testen', 'Mehrere verwandte Fehler oder einen Leistungsengpass prüfen', 'Korrekturen priorisieren und vereinbarte Verbesserungen überprüfen'],
  ],
  ar: [
    ['صفحة واحدة تقود إلى إجراء واضح', 'تصميم مناسب للهاتف وسطح المكتب', 'موقع متعدد الصفحات بتنقّل واضح', 'أقسام قابلة للتعديل للمحتوى المتكرر', 'موقع بالسمات أو اللغات أو عمليات الربط المتفق عليها', 'التخطيط لنقل الموقع وإطلاقه عند الحاجة'],
    ['مسار ذو أولوية وشاشاته الأساسية', 'نموذج قابل للنقر والمراجعة', 'مسار متكامل بحالات التفاعل', 'نموذج أولي ومكوّنات واجهة للشاشات المتفق عليها', 'واجهة تدعم عدة مسارات وأدوار', 'أنماط قابلة لإعادة الاستخدام وتسليم لفريق التطوير'],
    ['مساعد لمهمة واحدة محددة', 'اختبارات بأمثلة ممثلة للواقع', 'مساعد مرتبط بمصادر المعرفة المصرح بها', 'مسار إحالة للطلبات التي تحتاج مراجعة', 'وكيل يستخدم الأدوات المتفق عليها ضمن صلاحيات محددة', 'قواعد الموافقة والتقييم والإطلاق'],
    ['عرض تشغيلي لمصدر بيانات واحد متفق عليه', 'تعريفات ومرشحات للمؤشرات الرئيسية', 'عدة واجهات عرض مع إمكانية فتح التفاصيل', 'اتصال بمصادر البيانات المتفق عليها', 'لوحة عمل بعروض تناسب الأدوار المختلفة', 'قواعد وصول وخطوات لتحديث البيانات'],
    ['نسخة أولى قابلة للاستخدام لمهمة أساسية', 'اختبار المهمة من البداية إلى النهاية', 'أداة تغطي سير العمل والشاشات المتفق عليها', 'أدوار المستخدمين والاتصالات المتفق عليها', 'نسخة تدعم عدة إجراءات أو فئات من المستخدمين', 'تسليم مرحلي وتوثيق لطرح الأداة'],
    ['نسخة قابلة للتثبيت لتنفيذ مسار رئيسي واحد', 'اختبار على منصة الهاتف المتفق عليها', 'تطبيق بالشاشات الرئيسية والتنقل', 'اتصال بالواجهات المتفق عليها أو بنظامك الحالي', 'نسخة متعددة الخصائص للمنصات المتفق عليها', 'اختبار على الأجهزة والاستعداد للنشر'],
    ['مكوّن لتفاعل واحد واضح', 'توقيت وحالات تتجاوب مع حجم الشاشة', 'قسم تفاعلي أو صفحة هبوط تركز على إجراء', 'دعم اللمس ولوحة المفاتيح وتقليل الحركة عند الحاجة', 'مجموعة منسّقة من المكوّنات أو الأقسام', 'قواعد حركة قابلة لإعادة الاستخدام ودمجها في الموقع'],
    ['محفّز واحد يقود إلى نتيجة مفيدة', 'مسار عمل مختبَر مع معالجة الأخطاء', 'مسار ينسّق تسليم العمل بين الأدوات', 'التحقق من المدخلات ومعالجة الاستثناءات', 'مسارات متعددة بموافقات أو ذكاء اصطناعي عند الحاجة', 'إرشادات للمراقبة والاستعادة'],
    ['إعادة إنتاج مشكلة متفق عليها وإصلاحها', 'التحقق من الإصلاح على المسار أو الجهاز المتأثر', 'تتبّع مشكلة عبر الشاشات أو الأدوات المرتبطة', 'اختبار مسارات العمل المتأثرة بعد الإصلاح', 'مراجعة عدة أعطال مترابطة أو اختناق في الأداء', 'ترتيب الإصلاحات حسب الأولوية والتحقق من التحسينات'],
  ],
  'zh-cn': [
    ['一页网站，引导访客完成一项明确操作', '手机与桌面布局', '导航清晰的多页网站', '便于更新的常用内容区块', '支持约定的主题、地区版本或集成', '按需规划迁移和上线'],
    ['一条关键操作路径及核心页面', '可点击、便于评审的界面原型', '包含交互状态的完整流程', '约定页面的原型与界面组件库', '面向多个流程和角色的界面', '可复用模式及开发交接说明'],
    ['处理一项明确任务的助手', '用实际样例进行测试', '连接已批准知识来源的助手', '需要人工审核时的移交流程', '在权限范围内使用约定工具的智能体', '审批规则、评估和发布'],
    ['约定数据来源的实时视图', '关键指标定义和筛选方式', '多个视图，可查看底层明细', '接入约定的数据来源', '面向不同角色的运营仪表盘', '访问规则及数据刷新流程'],
    ['支持一项核心任务的可用初版', '测试任务从启动到完成', '覆盖约定流程和所需页面的工具', '用户角色及约定的系统集成', '面向多个流程或用户群开发', '按阶段交付及上线文档'],
    ['围绕一条关键路径的可安装版本', '在约定手机平台上测试', '具备主要页面和导航的应用', '接入约定的 API 或现有系统', '面向约定平台的多功能版本', '设备测试与发布准备'],
    ['服务于一项交互的组件', '动效节奏与响应式状态', '交互区块或专注一项任务的落地页', '按需支持触屏、键盘和减少动态效果', '一组协调的组件或区块', '可复用的动效规则及网站集成'],
    ['从一个触发条件到一个有效结果', '通过测试的流程及异常路径', '处理多个工具间工作交接的流程', '输入校验与异常处理', '按需加入审批或 AI 的多条工作流', '监控与恢复说明'],
    ['复现并修复一项约定的故障', '在受影响的页面或设备上验证修复', '在相关页面或工具间追踪问题', '修复后测试受影响的流程', '审查多个相关故障或一个性能瓶颈', '为修复排序并验证约定的改进'],
  ],
  'zh-tw': [
    ['一個頁面，引導訪客完成一項明確操作', '手機與桌面版排版', '導覽清楚的多頁網站', '方便更新的常用內容區塊', '支援約定的主題、地區版本或整合', '視需要規劃移轉和上線'],
    ['一條關鍵操作路徑及核心頁面', '可點選、方便檢視的介面原型', '包含互動狀態的完整流程', '約定頁面的原型和介面元件庫', '適用於多個流程及角色的介面', '可重複使用的模式和開發交接'],
    ['處理一項明確任務的助理', '使用實際案例測試', '串接核准知識來源的助理', '需要人工審閱時的轉交方式', '在權限範圍使用約定工具的代理', '審核規則、評估與上線'],
    ['約定資料來源的即時檢視', '關鍵指標定義和篩選規則', '多個檢視，可開啟底層詳細資料', '串接約定的資料來源', '適合不同角色的營運儀表板', '存取規則及資料更新程序'],
    ['支援一項核心任務的可用初版', '從啟動到完成測試任務', '涵蓋約定流程與畫面的工具', '使用者角色和約定的系統整合', '針對多個流程或使用者群組開發', '分階段交付及上線文件'],
    ['圍繞一條關鍵路徑的可安裝版本', '在約定行動平台上測試', '含主要頁面和導覽的應用程式', '串接約定 API 或既有系統', '約定平台上的多功能版本', '裝置測試及上架準備'],
    ['為一項互動製作一個元件', '動畫節奏與響應式狀態', '互動區塊或專注一項任務的登陸頁', '視需要支援觸控、鍵盤與減少動態效果', '一組相互協調的元件或區塊', '可重複使用的動畫規則及網站整合'],
    ['從一個觸發條件到一個有效結果', '通過測試的流程及例外處理路徑', '處理工具之間工作交接的流程', '輸入驗證與例外處理', '視需要加入審核或 AI 的多條工作流程', '監控與復原說明'],
    ['重現並修正一項約定的問題', '在受影響的頁面或裝置驗證修正', '在相關畫面或工具之間追蹤問題', '修正後測試受到影響的操作流程', '檢查多個相關故障或一個效能瓶頸', '安排修正優先順序並驗證約定的改善'],
  ],
};
const extraQuestions = {
  es: ['¿Qué ocurre con los enlaces de la web actual?', '¿Qué recibe el equipo de desarrollo?', '¿Cómo lo probamos antes del lanzamiento?', '¿Puede cada equipo ver información distinta?', '¿Cómo se registran los roles y los cambios?', '¿Qué información ayuda a estimar el esfuerzo?', '¿Se puede revisar el ritmo antes de publicar?', '¿Dónde puede ayudar la IA en un flujo?', '¿Cómo comprobamos que se ha corregido el problema?'],
  de: ['Was passiert mit bestehenden Links?', 'Was erhält das Entwicklungsteam?', 'Wie testen wir den Assistenten vor der Einführung?', 'Können verschiedene Teams unterschiedliche Daten sehen?', 'Wie werden Rollen und Änderungen erfasst?', 'Welche Informationen helfen, den Aufwand zu schätzen?', 'Können wir das Timing vor der Veröffentlichung prüfen?', 'Wo kann KI in einem automatisierten Ablauf helfen?', 'Wie prüfen wir, ob die Korrektur funktioniert?'],
  ar: ['ماذا يحدث لروابط الموقع الحالي؟', 'ما الذي يستلمه فريق التطوير؟', 'كيف نختبر المساعد قبل الإطلاق؟', 'هل يمكن أن ترى الفرق بيانات مختلفة؟', 'كيف نسجل الأدوار والتغييرات؟', 'ما المعلومات التي تساعد على تقدير حجم العمل؟', 'هل يمكن مراجعة توقيت الحركة قبل النشر؟', 'أين يفيد الذكاء الاصطناعي داخل سير العمل؟', 'كيف نتحقق من نجاح الإصلاح؟'],
  'zh-cn': ['现有网站的链接怎么处理？', '开发团队会收到什么？', '上线前怎么测试助手？', '不同团队能看到不同的数据吗？', '如何记录角色和变更？', '哪些信息有助于评估工作量？', '发布前能检查动效节奏吗？', 'AI 在自动化流程中能帮什么？', '怎么确认故障已经修复？'],
  'zh-tw': ['既有網站的連結怎麼處理？', '開發團隊會收到哪些內容？', '上線前怎麼測試助理？', '不同團隊能看到不同的資料嗎？', '如何記錄角色和變更？', '哪些資訊有助於評估工作量？', '發布前能檢查動畫節奏嗎？', 'AI 在自動化流程中能幫上什麼忙？', '怎麼確認故障已修正？'],
};
const extraAnswers = {
  es: [
    'Reúne las URLs importantes y decide cuáles se mantienen. Prepara redirecciones para las que cambien y comprueba que cada ruta principal llegue al contenido previsto.',
    'Recibe los diseños, estados de interacción y componentes acordados, junto con notas sobre tamaños de pantalla y casos límite.',
    'Prueba solicitudes habituales y casos difíciles. Revisa las respuestas, los permisos de las herramientas y las derivaciones antes de ampliar el uso.',
    'Sí. Define qué puede ver o cambiar cada rol y ajusta las vistas y acciones a esas responsabilidades.',
    'Acuerda quién puede ver, aprobar o editar un registro. El historial puede mostrar qué cambió, quién lo hizo y en qué momento.',
    'Describe la tarea principal, los dispositivos objetivo, los datos o cuentas que se pueden reutilizar y quién se ocupará de las actualizaciones.',
    'Sí. Recorre un ejemplo funcional de entrada, interacción y salida para ajustar la duración y la respuesta visual.',
    'La IA puede clasificar entradas desordenadas o preparar borradores. Los resultados que requieran criterio deben tener controles y revisión humana.',
    'Vuelve a ejecutar los pasos que causaban el fallo. Prueba también un caso habitual y las acciones cercanas a la corrección.',
  ],
  de: [
    'Sammeln Sie wichtige URLs und entscheiden Sie, welche erhalten bleiben. Planen Sie für geänderte Adressen Weiterleitungen und prüfen Sie die zentralen Wege.',
    'Das Team erhält vereinbarte Entwürfe, Interaktionszustände und Komponenten mit Hinweisen zu Bildschirmgrössen und Sonderfällen.',
    'Testen Sie übliche und schwierige Anfragen. Prüfen Sie Antworten, Rechte und Übergaben, bevor Sie mehr Personen Zugang geben.',
    'Ja. Legen Sie fest, was jede Rolle sehen oder ändern darf, und stimmen Sie Ansichten und Aktionen darauf ab.',
    'Klären Sie, wer einen Datensatz sehen, freigeben oder ändern darf. Ein Verlauf kann zeigen, wer wann welche Änderung vorgenommen hat.',
    'Beschreiben Sie die Aufgabe, die Zielgeräte, vorhandene Konten oder Daten und wer Aktualisierungen übernimmt.',
    'Ja. Prüfen Sie an einem funktionsfähigen Beispiel Einstieg, Interaktion und Ausstieg. Dort lassen sich Dauer und Rückmeldung anpassen.',
    'KI kann unstrukturierte Eingaben einordnen oder Entwürfe erstellen. Entscheidungen mit Folgen brauchen klar definierte Kontrollen und menschliche Freigabe.',
    'Wiederholen Sie die fehlerhaften Schritte und testen Sie anschliessend einen üblichen Fall sowie die betroffenen Nachbarfunktionen.',
  ],
  ar: [
    'حدّد الروابط المهمة والتي يجب الإبقاء عليها. اضبط تحويلات للروابط المتغيرة وتحقق من وصول المسارات الرئيسية إلى المحتوى المقصود.',
    'يستلم الفريق التصاميم وحالات التفاعل والمكوّنات المتفق عليها، مع ملاحظات عن أحجام الشاشات والحالات الخاصة.',
    'جرّب طلبات شائعة وأخرى صعبة. راجع الإجابات والصلاحيات ومسار الإحالة قبل إتاحته لمستخدمين أكثر.',
    'نعم. حدّد ما يجوز لكل دور رؤيته أو تغييره واضبط الشاشات والإجراءات وفق هذه المسؤوليات.',
    'اتفق على من يستطيع فتح السجل أو اعتماده أو تعديله. يمكن لتاريخ النشاط بيان ما تغيّر ومن غيّره ومتى.',
    'صف المهمة الأساسية والأجهزة المستهدفة والحسابات أو البيانات التي يمكن إعادة استخدامها ومن سيتولى التحديثات.',
    'نعم. اختبر مثالاً عملياً من بداية التفاعل إلى نهايته لتعديل المدة وطريقة عرض الاستجابة.',
    'يمكن للذكاء الاصطناعي تصنيف المدخلات غير المهيكلة أو تجهيز مسودات. القرارات المهمة تحتاج ضوابط واضحة ومراجعة بشرية.',
    'كرّر الخطوات التي كانت تُظهر المشكلة. ثم اختبر حالة معتادة والإجراءات القريبة التي قد يتأثر بها المستخدم.',
  ],
  'zh-cn': [
    '先列出重要网址，确定哪些要保留。为发生变化的网址配置跳转，并检查主要路径能否到达预期内容。',
    '开发团队会收到约定页面、交互状态、可复用组件，以及屏幕尺寸和边界情况说明。',
    '拿常见请求和几个难处理的例子来测试。在扩大使用范围前，检查答案、工具权限和转人工流程。',
    '可以。明确每个角色能查看或修改什么，再按职责设置对应视图和操作。',
    '先约定谁能查看、审批或修改记录。操作日志可以记录变更内容、操作人和操作时间。',
    '说明主要任务、目标设备、可复用的账户或数据，以及谁负责更新。',
    '可以。在可运行的示例里完整走过进入、交互和退出，再调整节奏与反馈。',
    'AI 可为非结构化输入分类或起草内容。需要判断的结果应保留明确检查和人工审批。',
    '重新执行最初出错的步骤，再测试一个正常案例和修复可能影响的邻近操作。',
  ],
  'zh-tw': [
    '先列出重要網址，確定哪些要保留。為變更的網址設定重新導向，並檢查主要路徑是否能到達預期內容。',
    '開發團隊會收到約定畫面、互動狀態、可重複使用的元件，以及螢幕尺寸和特殊情況的說明。',
    '使用常見要求與幾個棘手案例測試。擴大使用前，檢查答案、工具權限與轉人工流程。',
    '可以。先定義每個角色能查看或變更什麼，再依責任設定對應檢視與操作。',
    '先約定誰能查看、核准或變更紀錄。操作紀錄可以保存變更內容、操作人與時間。',
    '說明主要任務、目標裝置、能重複使用的帳號或資料，以及由誰負責更新。',
    '可以。從可操作範例的開始、互動到結束走一遍，再調整節奏與回饋。',
    'AI 可分類非結構化輸入或準備草稿。需要判斷的結果應保留明確檢查與人工核准。',
    '重做最初出錯的步驟，再測試一個正常案例和修正可能影響的鄰近操作。',
  ],
};

function translationsForService({id, language, set, service}) {
  const index = catalogue.catalog.findIndex(([key]) => key === id);
  const plans = planCopy[language][index];
  catalogue.plans[id].forEach(([first, , second], tier) => {
    set(first, plans[tier * 2]);
    set(second, plans[tier * 2 + 1]);
  });
  catalogue.questions[id]?.forEach(([[question], [answer]], position) => {
    const entry = position < 2 ? service.guide.faq[position] : [extraQuestions[language][index], extraAnswers[language][index]];
    if (entry) {
      set(question, entry[0]);
      set(answer, entry[1]);
    }
  });
}

const mobileLabels = [
  'Start with one job', 'Choose a way to build', 'Plan for real devices', 'Mobile web app', 'Cross-platform app', 'Native app',
  'Design', 'Map the first useful journey.', 'User flow', 'Clickable prototype', 'Screen states',
  'Development', 'Connect it to the systems you use.', 'Accounts', 'API integration', 'Offline handling',
  'Release', 'Test the app people will install.', 'Device tests', 'Store preparation', 'Handover',
  'Retail', 'Orders', 'Membership', 'Business tools', 'Media', 'Appointments', 'Travel',
  'Test the whole task', 'Confirm the data flow', 'Install a test build', 'Prepare for release and updates',
  'Supported development platforms', 'Try the booking demo', 'Compare platforms', 'Prepare for launch',
  'Read the roadmap', 'Read about weak connections', 'Read the launch checklist', 'Read the app guide',
  'Open app preview', 'Glow app preview', 'What makes an app worth opening?', 'Find a space', 'Pick a time', 'Confirm',
  'Three ways to build a mobile app', 'How we build the app', 'Glow app screen', 'Where do people need your app?',
  'How to tell if a mobile app is ready to launch', 'Build ready for testing', 'Test', 'Prepare',
  'Check first', 'One complete task', 'Test the edge case', 'Slow or lost connection', 'Set up before launch', 'An owner for updates',
  'Development roadmap', 'Define the first useful version', 'Sketch the journey', 'Try the risky step', 'Choose one release to learn from',
  'iOS, Android or web', 'Choose a platform from the task', 'Mobile web', 'Cross-platform', 'Native',
  'Offline and recovery', 'Design the moments when things go wrong', 'Before the action', 'While it is pending', 'After confirmation',
  'Testing and launch', 'Run a launch checklist on real phones', 'Pick your first test devices', 'Check the handoff', 'Plan the next release',
  'Common questions', 'A practical roadmap for mobile app development', 'On this page', 'Common questions about mobile app development',
  'Start with one real task', 'Try the booking walkthrough', 'Discuss an app project', 'Glow banking app overview', 'Glow banking app cashback screen',
];

const mobileCopy = {
  es: [
    'Empieza con una sola tarea', 'Elige cómo desarrollar la app', 'Diseña para dispositivos reales', 'Aplicación web móvil', 'Aplicación multiplataforma', 'Aplicación nativa',
    'Diseño', 'Traza el primer recorrido útil.', 'Recorrido del usuario', 'Prototipo navegable', 'Estados de pantalla',
    'Desarrollo', 'Conéctala a los sistemas que ya usas.', 'Cuentas', 'Integración mediante API', 'Uso sin conexión',
    'Publicación', 'Prueba la app que el público instalará.', 'Pruebas en dispositivos', 'Preparación de la tienda', 'Entrega',
    'Comercio', 'Pedidos', 'Membresías', 'Herramientas de negocio', 'Contenido multimedia', 'Citas', 'Viajes',
    'Prueba toda la tarea', 'Verifica el flujo de datos', 'Instala una versión de prueba', 'Prepara la publicación y las actualizaciones',
    'Plataformas de desarrollo compatibles', 'Probar la reserva de ejemplo', 'Comparar plataformas', 'Preparar la publicación',
    'Leer la hoja de ruta', 'Leer sobre conexiones inestables', 'Leer la lista de publicación', 'Leer la guía de aplicaciones',
    'Abrir vista previa de la app', 'Vista previa de Glow', '¿Qué hace que merezca la pena abrir una app?', 'Buscar un espacio', 'Elegir una hora', 'Confirmar',
    'Tres formas de desarrollar una aplicación móvil', 'Cómo desarrollamos la app', 'Pantalla de la app Glow', '¿Cuándo necesitan tus clientes la app?',
    'Cómo saber si una aplicación móvil está lista para publicarse', 'Versión lista para probar', 'Probar', 'Preparar',
    'Qué revisar primero', 'Una tarea completa', 'Probar una situación límite', 'Conexión lenta o interrumpida', 'Preparar antes de publicar', 'Una persona responsable de las actualizaciones',
    'Hoja de ruta de desarrollo', 'Define la primera versión útil', 'Esboza el recorrido', 'Prueba el paso con más riesgo', 'Elige una versión inicial para aprender',
    'iOS, Android o web', 'Elige plataforma según la tarea', 'Web móvil', 'Multiplataforma', 'Nativa',
    'Uso sin conexión y recuperación', 'Diseña para cuando algo falle', 'Antes de la acción', 'Mientras está pendiente', 'Después de la confirmación',
    'Pruebas y publicación', 'Revisa la lista de publicación en teléfonos reales', 'Elige los primeros dispositivos de prueba', 'Comprueba la entrega', 'Planea la siguiente versión',
    'Preguntas comunes', 'Una hoja de ruta para desarrollar una aplicación móvil', 'En esta página', 'Preguntas frecuentes sobre aplicaciones móviles',
    'Empieza por una tarea real', 'Probar el recorrido de reserva', 'Hablar de un proyecto de app', 'Vista general de la app bancaria Glow', 'Pantalla de recompensas de Glow',
  ],
  de: [
    'Mit einer Aufgabe beginnen', 'Entwicklungsweg wählen', 'Für echte Geräte planen', 'Mobile Webanwendung', 'Plattformübergreifende App', 'Native App',
    'Design', 'Den ersten wichtigen Ablauf abbilden.', 'Benutzerablauf', 'Klickbarer Prototyp', 'Bildschirmzustände',
    'Entwicklung', 'An die vorhandenen Systeme anbinden.', 'Konten', 'API-Anbindung', 'Offline-Nutzung',
    'Veröffentlichung', 'Die Version testen, die später installiert wird.', 'Gerätetests', 'App-Store vorbereiten', 'Übergabe',
    'Einzelhandel', 'Bestellungen', 'Mitgliedschaft', 'Geschäftswerkzeuge', 'Medien', 'Termine', 'Reisen',
    'Die ganze Aufgabe testen', 'Den Datenfluss prüfen', 'Eine Testversion installieren', 'Veröffentlichung und Updates vorbereiten',
    'Unterstützte Plattformen', 'Buchungsdemo ausprobieren', 'Plattformen vergleichen', 'Veröffentlichung vorbereiten',
    'Entwicklungsplan lesen', 'Schwache Verbindungen berücksichtigen', 'Checkliste zur Veröffentlichung lesen', 'App-Leitfaden lesen',
    'App-Vorschau öffnen', 'Glow-Vorschau', 'Wann lohnt es sich, eine App zu öffnen?', 'Platz finden', 'Zeit wählen', 'Bestätigen',
    'Drei Wege zur mobilen App', 'So entwickeln wir die App', 'Ansicht der Glow-App', 'Wann brauchen Ihre Kunden die App?',
    'Wann ist eine App bereit für die Veröffentlichung?', 'Version bereit zum Test', 'Testen', 'Vorbereiten',
    'Zuerst prüfen', 'Eine vollständige Aufgabe', 'Einen Sonderfall testen', 'Schwache oder fehlende Verbindung', 'Vor dem Start einrichten', 'Verantwortung für Updates',
    'Entwicklungsplan', 'Die erste nützliche Version bestimmen', 'Den Ablauf skizzieren', 'Den kritischen Schritt testen', 'Eine erste Version zum Lernen wählen',
    'iOS, Android oder Web', 'Plattform anhand der Aufgabe wählen', 'Mobiles Web', 'Plattformübergreifend', 'Nativ',
    'Offline-Nutzung und Wiederherstellung', 'Für Fehlerfälle gestalten', 'Vor der Aktion', 'Während der Bearbeitung', 'Nach der Bestätigung',
    'Tests und Veröffentlichung', 'Die Checkliste auf echten Geräten durchgehen', 'Erste Testgeräte wählen', 'Die Übergabe prüfen', 'Die nächste Version planen',
    'Häufige Fragen', 'Ein praktischer Entwicklungsplan für mobile Apps', 'Auf dieser Seite', 'Häufige Fragen zur App-Entwicklung',
    'Mit einer Aufgabe aus dem Alltag beginnen', 'Buchungsablauf testen', 'Ein App-Projekt besprechen', 'Übersicht der Glow-Banking-App', 'Cashback-Ansicht der Glow-App',
  ],
  ar: [
    'ابدأ بمهمة واحدة', 'اختر طريقة البناء', 'خطّط للأجهزة الفعلية', 'تطبيق ويب للهاتف', 'تطبيق متعدد المنصات', 'تطبيق أصلي',
    'التصميم', 'حدّد أول مسار مفيد.', 'مسار المستخدم', 'نموذج قابل للنقر', 'حالات الشاشة',
    'التطوير', 'اربطه بالأنظمة التي تستخدمها.', 'الحسابات', 'ربط واجهات API', 'العمل دون اتصال',
    'الإطلاق', 'اختبر النسخة التي سيثبّتها المستخدم.', 'اختبار الأجهزة', 'تجهيز صفحة المتجر', 'التسليم',
    'البيع بالتجزئة', 'الطلبات', 'العضويات', 'أدوات الأعمال', 'الوسائط', 'المواعيد', 'السفر',
    'اختبر المهمة كاملة', 'تحقّق من انتقال البيانات', 'ثبّت نسخة تجريبية', 'استعد للنشر والتحديثات',
    'منصات التطوير المدعومة', 'جرّب نموذج الحجز', 'قارن المنصات', 'استعد للإطلاق',
    'اقرأ خارطة الطريق', 'اقرأ عن الاتصال الضعيف', 'اقرأ قائمة التحقق قبل النشر', 'اقرأ دليل التطبيقات',
    'افتح معاينة التطبيق', 'معاينة Glow', 'ما الذي يستحق أن يفتح المستخدم التطبيق لأجله؟', 'اعثر على مساحة', 'اختر وقتاً', 'أكّد',
    'ثلاث طرق لبناء تطبيق للهاتف', 'كيف نبني التطبيق', 'شاشة تطبيق Glow', 'متى يحتاج الناس إلى تطبيقك؟',
    'كيف تعرف أن التطبيق جاهز للإطلاق؟', 'النسخة جاهزة للاختبار', 'اختبر', 'جهّز',
    'تحقّق أولاً', 'مهمة كاملة واحدة', 'اختبر حالة استثنائية', 'اتصال بطيء أو منقطع', 'حدّد قبل الإطلاق', 'مسؤول عن التحديثات',
    'خارطة التطوير', 'حدّد أول نسخة عملية', 'ارسم مسار الاستخدام', 'جرّب الخطوة الأكثر عرضة للمشكلات', 'اختر نسخة أولى للتعلّم',
    'iOS أو Android أو الويب', 'اختر المنصة وفق المهمة', 'ويب للهاتف', 'متعدد المنصات', 'أصلي',
    'العمل دون اتصال والاستعادة', 'صمّم للحالات التي لا تسير كما هو متوقع', 'قبل الإجراء', 'أثناء الانتظار', 'بعد التأكيد',
    'الاختبار والإطلاق', 'راجع قائمة الإطلاق على هواتف فعلية', 'اختر أجهزة الاختبار الأولى', 'تحقّق من التسليم', 'خطّط للنسخة التالية',
    'أسئلة شائعة', 'خارطة طريق عملية لتطوير تطبيقات الهاتف', 'في هذه الصفحة', 'أسئلة شائعة حول تطوير تطبيقات الهاتف',
    'ابدأ بمهمة واقعية واحدة', 'جرّب مسار الحجز', 'ناقش مشروع تطبيق', 'نظرة عامة على تطبيق Glow المصرفي', 'شاشة المكافآت في تطبيق Glow',
  ],
  'zh-cn': [
    '先选一项任务', '选择开发方式', '针对真实设备规划', '移动网页应用', '跨平台应用', '原生应用',
    '设计', '梳理第一条完整路径。', '用户流程', '可点击原型', '页面状态',
    '开发', '接入你现有的系统。', '账户', 'API 集成', '离线处理',
    '发布', '测试用户真正会安装的版本。', '设备测试', '应用商店准备', '项目交接',
    '零售', '订单', '会员', '业务工具', '媒体', '预约', '出行',
    '测试整项任务', '检查数据流向', '安装测试版本', '准备发布与更新',
    '支持的开发平台', '试用预约演示', '比较平台', '准备上线',
    '阅读开发路线图', '了解弱网设计', '阅读发布检查表', '阅读应用开发指南',
    '打开应用预览', 'Glow 应用预览', '用户为什么会打开这个应用？', '查找空间', '选择时间', '确认',
    '三种移动应用开发方式', '我们如何开发应用', 'Glow 应用界面', '用户什么时候需要你的应用？',
    '如何判断应用是否可以发布', '版本已准备好测试', '测试', '准备',
    '先检查', '一项完整任务', '测试边界情况', '网速慢或断网', '上线前落实', '明确更新负责人',
    '开发路线图', '确定首个可用版本', '画出操作路径', '先试风险最高的一步', '选择一个用于试验的发布版本',
    'iOS、Android 或网页', '根据任务选择平台', '移动网页', '跨平台', '原生',
    '离线与恢复', '为出错时的场景做设计', '操作前', '等待结果时', '确认后',
    '测试和发布', '在真实手机上执行发布检查', '选择首批测试设备', '确认交接内容', '规划下一版本',
    '常见问题', '移动应用开发实用路线图', '本页内容', '移动应用开发常见问题',
    '从一项真实任务开始', '试用预约操作流程', '交流应用开发项目', 'Glow 银行应用总览', 'Glow 银行应用返现页面',
  ],
  'zh-tw': [
    '先選一項任務', '選擇開發方式', '針對實際裝置規劃', '行動網頁應用程式', '跨平台應用程式', '原生應用程式',
    '設計', '整理第一條完整路徑。', '使用者流程', '可點選的原型', '畫面狀態',
    '開發', '串接既有系統。', '帳號', 'API 整合', '離線處理',
    '發布', '測試使用者真正會安裝的版本。', '裝置測試', '商店上架準備', '專案移交',
    '零售', '訂單', '會員', '商務工具', '影音', '預約', '旅遊',
    '測試整項任務', '檢查資料流向', '安裝測試版本', '準備發布與更新',
    '支援的開發平台', '試用預約示範', '比較平台', '準備上線',
    '閱讀開發路線圖', '了解連線不穩時的設計', '閱讀發布檢查清單', '閱讀應用程式開發指南',
    '開啟應用程式預覽', 'Glow 應用程式預覽', '使用者為什麼會開啟這個應用程式？', '尋找空間', '選擇時間', '確認',
    '三種行動應用程式開發方式', '我們如何開發應用程式', 'Glow 應用程式畫面', '使用者什麼時候需要你的應用程式？',
    '如何判斷應用程式是否可以發布', '版本已準備好測試', '測試', '準備',
    '優先檢查', '一項完整任務', '測試例外情況', '連線緩慢或中斷', '上線前就緒', '明確指定更新負責人',
    '開發路線圖', '確定首個可用版本', '畫出操作路徑', '先試風險最高的一步', '選擇一個可以驗證想法的版本',
    'iOS、Android 或網頁', '依照任務選擇平台', '行動網頁', '跨平台', '原生',
    '離線與復原', '為出錯時的情況做設計', '操作前', '等待結果時', '確認後',
    '測試與發布', '在實際手機執行發布檢查', '選擇首批測試裝置', '確認移交內容', '規劃下一個版本',
    '常見問題', '行動應用程式開發實用路線圖', '本頁內容', '行動應用程式開發常見問題',
    '從一項實際任務開始', '試用預約操作流程', '討論應用程式開發專案', 'Glow 銀行應用程式總覽', 'Glow 銀行應用程式現金回饋畫面',
  ],
};

const mobileExpansion = {
  es: [
    'Decide cuándo se accede a la información, quién puede ajustarla y qué queda disponible si se pierde la conexión.',
    'Empieza por la tarea que más se repite y prueba el recorrido con los dispositivos que usan tus primeros clientes.',
    'Un prototipo de reserva permite seguir todo el recorrido, desde elegir un horario hasta recibir la confirmación.',
    'Prueba las condiciones que pueden interrumpir el recorrido, como una red inestable o un permiso rechazado.',
    'Documenta quién puede publicar y actualizar la app y quién recibe los avisos de error.',
    'Usa los comentarios sobre la primera tarea para elegir qué mejorar antes de añadir nuevos recorridos.',
    'Piensa en quien necesita reservar, pedir algo, consultar su avance o entrar a su cuenta desde el teléfono.',
    'Esta hoja de ruta te ayuda a elegir el recorrido, la plataforma y quién se hará cargo de la app después del lanzamiento.',
  ],
  de: [
    'Klären Sie, wann Informationen verfügbar sind, wer sie ändern darf und was bei einem Verbindungsabbruch nutzbar bleibt.',
    'Beginnen Sie mit einer häufigen Aufgabe und testen Sie den Ablauf auf den Geräten Ihrer ersten Kunden.',
    'Ein Buchungsprototyp zeigt den ganzen Ablauf von der Wahl eines Termins bis zur Bestätigung.',
    'Testen Sie Unterbrechungen, etwa durch eine schwache Verbindung oder fehlende Berechtigung.',
    'Halten Sie fest, wer veröffentlichen und aktualisieren darf und wer Meldungen zu Fehlern erhält.',
    'Nutzen Sie Rückmeldungen zur ersten Aufgabe, um Verbesserungen vor neuen Abläufen zu priorisieren.',
    'Denken Sie an jemanden, der unterwegs buchen, bestellen, einen Zwischenstand prüfen oder sich wieder anmelden möchte.',
    'Mit diesem Plan wählen Sie den ersten Ablauf und die Plattform und bestimmen, wer die App nach dem Start betreut.',
  ],
  ar: [
    'حدّد متى تتاح البيانات ومن يمكنه تغييرها وما الذي يظل قابلاً للاستخدام إذا انقطع الاتصال.',
    'ابدأ بمهمة متكررة واختبر تنفيذها على الأجهزة التي يستخدمها أوائل عملائك.',
    'يتيح نموذج الحجز مراجعة المسار كاملاً من اختيار الموعد حتى تأكيده.',
    'جرّب ظروفاً قد توقف المهمة، مثل اتصال ضعيف أو رفض إذن من أذونات الهاتف.',
    'وثّق من يملك حق النشر والتحديث ومن يتلقّى تقارير الأعطال.',
    'استفد من الملاحظات حول المهمة الأولى لاختيار التحسينات قبل إضافة مسارات جديدة.',
    'فكّر في شخص يريد الحجز أو طلب منتج أو متابعة حالة أو فتح حسابه أثناء التنقل.',
    'تساعدك هذه الخطة على اختيار المسار الأول والمنصة وتحديد المسؤول عن التطبيق بعد نشره.',
  ],
  'zh-cn': [
    '确定谁能读取或修改数据，以及断网时用户仍能完成哪些操作。',
    '从用户经常做的一项任务开始，并用早期客户实际使用的设备测试完整过程。',
    '用预约原型演练整个流程，从选中时段到收到服务器确认。',
    '测试可能中断操作的情形，例如网络不稳定或用户拒绝手机权限。',
    '明确谁有权发布与更新应用，以及由谁接收故障报告。',
    '先收集用户对首项任务的反馈，再决定需要先修正什么，然后考虑添加新流程。',
    '想想用户何时会用手机预约、下单、查看进度或重新登录账户。',
    '根据这份路线图确定第一个流程、适用平台和发布后的应用维护负责人。',
  ],
  'zh-tw': [
    '確定誰能讀取或變更資料，以及斷線時使用者仍能完成哪些操作。',
    '從使用者經常做的一項任務開始，並用早期客戶實際使用的裝置測試完整過程。',
    '用預約原型演練整個流程，從選擇時段到收到伺服器確認。',
    '測試可能中斷操作的狀況，例如連線不穩或使用者拒絕手機權限。',
    '明確指定誰能發布或更新應用程式，以及由誰接收故障報告。',
    '先收集使用者對首項任務的回饋，再決定要優先修正什麼，之後才考慮新增流程。',
    '想想使用者何時會用手機預約、下單、查看進度或重新登入帳號。',
    '用這份路線圖確定第一個流程、適用平台與上架後的維護負責人。',
  ],
};

function addMobileCopy({language, copy, set}) {
  const labels = mobileCopy[language];
  if (labels.length !== mobileLabels.length) throw new Error('Mobile control copy alignment changed: ' + language);
  mobileLabels.forEach((key, index) => set(key, labels[index]));
  const service = copy.services['mobile-apps'];
  const {title, description, sections, faq} = service.guide;
  const [start, platforms, interruptions, launch] = sections.map(([, paragraphs]) => paragraphs);
  const [data, devices, booking, edge, handoff, next, moment, roadmap] = mobileExpansion[language];
  const mobilePairs = [
    ['How to build a mobile app for iOS and Android', title],
    ['Turn one useful task into an app people can install and return to.', description],
    ['Describe the moment a person reaches', start[0]], ['Compare a native app', platforms[0]],
    ['Test smaller screens', interruptions[0]], ['Start with a link if', start[0]],
    ['Use a shared codebase', platforms[0]], ['Use platform-specific development', platforms[1]],
    ['Start with a real scenario', booking], ['Decide what the phone can do offline', data],
    ['Run the full flow on', launch[0]], ['Give a tester the goal', devices],
    ['Identify which system owns each record', data], ['Use representative phones', launch[0]],
    ['Decide who owns the store account', handoff], ['Start with a job people already want', devices],
    ['The right approach depends', platforms[0]], ['Think about the moment someone', moment],
    ['Use a build you can install', launch[0]], ['Write down the moment someone', start[0]],
    ['Start with the full path', start[1]], ['Show where someone enters', booking],
    ['Make a prototype of the step', edge], ['Decide who will try it', devices],
    ['A link can be the shortest route', start[0]], ['When a website already holds accounts', platforms[1]],
    ['Run the task in the browsers', start[1]], ['Use a shared build where it fits', platforms[0]],
    ['Prototype the key device capability', platforms[1]], ['Consider a person uploading', interruptions[0]],
    ['Keep only the device data', interruptions[1]], ['Show which information was saved', interruptions[0]],
    ['Keep the next step visible', edge], ['Show the outcome, record any reference', data],
    ['Install a test build before', launch[0]], ['For store distribution', handoff], ['Use evidence about your first users', devices],
    ['Record how to build the app', handoff], ['Use feedback from the first task', next],
    ['Can you turn an existing website into an app?', faq[0][0]], ['You can often reuse accounts', faq[0][1]],
    ['Should the first app launch on both iOS and Android?', faq[1][0]], ['Start from the devices your early users own', faq[1][1]],
    ['What information helps estimate the effort?', extraQuestions[language][5]], ['Describe the task, the devices', extraAnswers[language][5]],
    ['Use this roadmap to make the first decisions', roadmap], ['Follow a booking from time selection', booking],
  ];
  const phrases = [...captureByService.get('mobile-apps')];
  for (const [prefix, value] of mobilePairs) {
    const phrase = phrases.find(key => key.startsWith(prefix));
    if (!phrase) throw new Error('Approved mobile service phrase changed: ' + prefix);
    set(phrase, value);
  }
}
