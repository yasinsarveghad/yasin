const serviceCatalog = [
  ['websites', 'Custom websites', 'طراحی و ساخت وب‌سایت اختصاصی',
    'Give visitors a clear path from the first impression to an enquiry or a sale, with a site you can build on as your business grows.',
    'از اولین بازدید تا تماس یا خرید، مسیر روشنی برای مشتری بسازید. وب‌سایت هم می‌تواند همراه با کسب‌وکارتان رشد کند.',
    'Web · CMS', 'web'],
  ['interface-design', 'UI/UX design', 'طراحی رابط و تجربهٔ کاربری',
    'Try your website, digital product or campaign page before development. See where people hesitate and refine the design while changes are easy.',
    'وب‌سایت، محصول دیجیتال یا صفحهٔ کمپین‌تان را پیش از توسعه امتحان کنید. زودتر می‌بینید کاربر کجا مکث می‌کند و اصلاح طرح ساده‌تر است.',
    'UI · UX', 'web'],
  ['ai-systems', 'AI assistants & systems', 'ساخت دستیار و سیستم هوش مصنوعی',
    'Give your team a dedicated assistant for tasks like answering common questions, sorting requests or drafting a response.',
    'یک دستیار اختصاصی برای کارهایی مثل پاسخ به سؤال‌های پرتکرار، دسته‌بندی درخواست‌ها یا آماده‌کردن پیش‌نویس پاسخ داشته باشید.',
    'AI · Agents', 'ai'],
  ['dashboards', 'Dashboards & admin panels', 'ساخت داشبورد و پنل مدیریت',
    'Bring reports from different tools into one view so your team can see what’s happening and what needs attention.',
    'گزارش‌های چند ابزار را یک‌جا ببینید تا تیم بداند چه خبر است و کدام مورد به پیگیری نیاز دارد.',
    'Data · Dashboards', 'strategy'],
  ['software', 'Custom software', 'توسعهٔ نرم‌افزار اختصاصی',
    'Give a process that relies on spreadsheets and scattered messages a dedicated tool with clear steps and responsibilities.',
    'برای فرایندی که بین فایل‌ها و پیام‌ها پخش شده، ابزاری اختصاصی بسازید که مراحل و مسئول هر کار را مشخص کند.',
    'Software', 'ys'],
  ['mobile-apps', 'Mobile app development', 'طراحی و ساخت اپلیکیشن',
    'Give people a simple way to use your product or service on their phones, with screens built around what they need on the move.',
    'محصول یا خدمت‌تان را با تجربه‌ای در دسترس کاربران گوشی قرار دهید که بر اساس کارهای اصلی آن‌ها طراحی شده باشد.',
    'Mobile Apps', 'ai'],
  ['motion', 'Interactive components & motion', 'ساخت کامپوننت تعاملی و موشن رابط',
    'Make a key moment easier to understand, from comparing plans to exploring a product or seeing that a form went through.',
    'تعامل مهمی مثل مقایسهٔ پلن‌ها، دیدن جزئیات محصول یا تأیید ارسال فرم را برای کاربر روشن‌تر کنید.',
    'Motion', 'ys'],
  ['automation', 'Workflow automation', 'اتوماسیون گردش‌کار',
    'Let connected tools move information and send updates automatically so your team spends less time copying data and chasing handoffs.',
    'انتقال اطلاعات و ارسال اعلان‌ها را به ابزارهای متصل بسپارید تا تیم وقت کمتری برای ورود داده و پیگیری دستی بگذارد.',
    'n8n · Workflows', 'automation'],
  ['technical-support', 'Technical fixes & improvements', 'رفع مشکلات فنی و بهبود سیستم',
    'Get a specific issue diagnosed and fixed, whether it’s a broken form, a slow page or a connection that keeps failing.',
    'علت یک مشکل مشخص را پیدا کنید و برطرفش کنید، از فرم خراب و صفحهٔ کند تا اتصالی که مدام قطع می‌شود.',
    'Debugging · Performance', 'integrations'],
];

// Keep existing consultation request links usable outside the public catalog.
const legacyConsultation = ['consulting', 'Systems consulting', 'مشاورهٔ طراحی سیستم'];
const findService = slug => serviceCatalog.find(([id]) => id === slug)
  ?? (slug === legacyConsultation[0] ? legacyConsultation : undefined);

const servicePlanNames = [
  ['essential','Essential','پایه'],
  ['professional','Professional','حرفه‌ای'],
  ['custom','Custom','سفارشی'],
];

const serviceIllustration = (slug, width = 960) =>
  '/concept-02/service-artwork/' + slug + (width === 480 ? '-480' : '') + '.webp';

// English, Persian, Spanish, German, Arabic, Simplified Chinese, Traditional Chinese.
const serviceIllustrationAltRows = {
  "websites": [
    "Responsive website preview on desktop and mobile screens.",
    "پیش‌نمایش وب‌سایت واکنش‌گرا در نمایشگر دسکتاپ و موبایل.",
    "Vista previa de un sitio adaptable en escritorio y móvil.",
    "Vorschau einer responsiven Website auf Desktop und Smartphone.",
    "معاينة موقع متجاوب على الكمبيوتر والهاتف.",
    "桌面和移动设备上的响应式网站预览。",
    "桌面和行動裝置上的響應式網站預覽。"
  ],
  "interface-design": [
    "Design canvas with a selected frame, resize handles and properties.",
    "بوم طراحی با فریم انتخاب‌شده، دستگیره‌ها و تنظیمات.",
    "Lienzo de diseño con marco seleccionado y propiedades.",
    "Designfläche mit ausgewähltem Rahmen und Eigenschaften.",
    "لوحة تصميم بإطار محدد ومقابض وخصائص.",
    "带选中画框、控制点及属性的设计画布。",
    "帶選取畫框、控制點及屬性的設計畫布。"
  ],
  "ai-systems": [
    "AI assistant interface with a report connection and response.",
    "رابط دستیار هوش مصنوعی با گزارش متصل و پاسخ آماده.",
    "Interfaz de asistente de IA con informe conectado y respuesta.",
    "KI-Assistent mit verbundenem Bericht und Antwort.",
    "واجهة مساعد ذكاء اصطناعي بتقرير متصل ورد.",
    "带已连接报告和响应的 AI 助手界面。",
    "帶已連接報告與回應的 AI 助手介面。"
  ],
  "dashboards": [
    "Example dashboard with request metrics and an activity chart.",
    "داشبورد نمونه با شاخص درخواست‌ها و نمودار فعالیت.",
    "Panel de ejemplo con indicadores de solicitudes y actividad.",
    "Beispiel-Dashboard mit Anfragekennzahlen und Aktivitätsdiagramm.",
    "لوحة بيانات تجريبية بمؤشرات الطلبات ومخطط النشاط.",
    "带请求指标和活动图表的示例仪表板。",
    "帶請求指標與活動圖表的示例儀表板。"
  ],
  "software": [
    "Business workspace with project tasks in three status columns.",
    "فضای کاری کسب‌وکار با وظایف پروژه در سه ستون وضعیت.",
    "Espacio de trabajo con tareas en tres columnas de estado.",
    "Arbeitsbereich mit Projektaufgaben in drei Statusspalten.",
    "مساحة عمل تعرض مهام المشروع في ثلاثة أعمدة للحالة.",
    "三列状态中展示项目任务的业务工作区。",
    "三欄狀態中呈現專案工作的企業工作區。"
  ],
  "mobile-apps": [
    "Two mobile app screens showing tasks and example progress.",
    "دو صفحه اپ موبایل با وظایف و پیشرفت نمونه.",
    "Dos pantallas de aplicación móvil con tareas y progreso de ejemplo.",
    "Zwei App-Ansichten mit Aufgaben und beispielhaftem Fortschritt.",
    "شاشتان لتطبيق جوال تعرضان المهام والتقدم التجريبي.",
    "展示任务和示例进度的两个移动应用界面。",
    "展示任務與示例進度的兩個行動應用介面。"
  ],
  "motion": [
    "Interactive component states and a smooth motion curve.",
    "حالت‌های کامپوننت تعاملی و منحنی حرکت نرم.",
    "Estados de un componente interactivo y curva de movimiento.",
    "Interaktive Komponentenzustände und Bewegungskurve.",
    "حالات مكوّن تفاعلي ومنحنى حركة سلس.",
    "交互组件状态和平滑运动曲线。",
    "互動元件狀態與平滑動態曲線。"
  ],
  "automation": [
    "Workflow with connected trigger, processing and action steps.",
    "گردش‌کار با مراحل محرک، پردازش و اجرا.",
    "Flujo de trabajo con pasos de disparador, proceso y acción.",
    "Workflow mit verknüpften Auslöser-, Verarbeitungs- und Aktionsschritten.",
    "سير عمل يربط المشغّل والمعالجة والإجراء.",
    "连接触发、处理和执行步骤的工作流。",
    "連接觸發、處理與執行步驟的工作流程。"
  ],
  "technical-support": [
    "Diagnostics panel with verified issue resolution.",
    "پنل عیب‌یابی با تأیید رفع مشکلات.",
    "Panel de diagnóstico con resolución verificada.",
    "Diagnosepanel mit bestätigter Fehlerbehebung.",
    "لوحة تشخيص توضح معالجة المشكلات.",
    "显示故障已解决的诊断面板。",
    "呈現問題已解決的診斷面板。"
  ]
};

// Descriptions for existing work images that can still be selected in the CMS.
const serviceArtworkAltRows = {
  'ys-hero': [
    'Operations dashboard concept with a globe, activity charts and a system map on a monitor.',
    'طرح داشبورد عملیات روی مانیتور، با کرهٔ زمین، نمودارهای فعالیت و نقشهٔ سیستم.',
    'Concepto de panel de operaciones con un globo, gráficos de actividad y un mapa del sistema en un monitor.',
    'Entwurf eines Betriebsdashboards mit Globus, Aktivitätsdiagrammen und Systemübersicht auf einem Monitor.',
    'تصوّر للوحة عمليات على شاشة تعرض كرة أرضية ومخططات للنشاط وخريطة للنظام.',
    '显示器上的运营仪表盘概念图，包含地球、活动图表和系统地图。',
    '螢幕上的營運儀表板概念圖，包含地球、活動圖表和系統地圖。',
  ],
  'ys-platform': [
    'Business Command Center interface showing metrics, a revenue chart and an activity feed.',
    'رابط مرکز کنترل کسب‌وکار با شاخص‌ها، نمودار درآمد و فهرست فعالیت‌های اخیر.',
    'Interfaz del centro de control con indicadores, un gráfico de ingresos y un registro de actividad.',
    'Oberfläche eines Kontrollzentrums mit Kennzahlen, Umsatzdiagramm und Aktivitätsverlauf.',
    'واجهة مركز تحكم للأعمال تعرض المؤشرات ومخطط الإيرادات وسجل النشاط.',
    '业务控制中心界面，展示指标、营收图表和活动记录。',
    '業務控制中心介面，展示指標、營收圖表和活動紀錄。',
  ],
  'ys-tool': [
    'Concept rendering of stacked server modules with a blue central processor.',
    'تصویر مفهومی از ماژول‌های سرور روی هم، با یک پردازندهٔ آبی در مرکز.',
    'Ilustración conceptual de módulos de servidor apilados con un procesador central azul.',
    'Konzeptdarstellung gestapelter Servermodule mit einem blauen Prozessor in der Mitte.',
    'تصوّر لوحدات خادم متراصّة تتوسطها وحدة معالجة زرقاء.',
    '堆叠的服务器模块概念图，中央是一枚蓝色处理器。',
    '堆疊的伺服器模組概念圖，中央是一枚藍色處理器。',
  ],
  'automation-hero': [
    'Tablet showing a workflow diagram with connected steps, including a bar-chart node.',
    'تبلتی که نمودار گردش‌کار با مراحل متصل، از جمله یک گره با نمودار میله‌ای، را نشان می‌دهد.',
    'Tableta con un diagrama de pasos conectados, entre ellos un nodo con un gráfico de barras.',
    'Tablet mit verknüpften Workflow-Schritten, darunter ein Knoten mit Balkendiagramm.',
    'جهاز لوحي يعرض مخطط سير عمل بخطوات متصلة، بينها عقدة تحمل رسماً بيانياً بالأعمدة.',
    '平板电脑展示由相连步骤组成的工作流，其中一个节点带有柱状图。',
    '平板電腦展示由相連步驟組成的工作流程，其中一個節點帶有長條圖。',
  ],
  'automation-platform': [
    'n8n workflow builder with a series of nodes branching to email and Google Sheets.',
    'محیط طراحی گردش‌کار n8n که یک زنجیرهٔ گره را به ایمیل و Google Sheets وصل می‌کند.',
    'Editor de flujos de n8n con una cadena de nodos que se bifurca hacia el correo y Google Sheets.',
    'Workflow-Editor von n8n mit einer Knotenkette, die sich zu E-Mail und Google Sheets verzweigt.',
    'محرّر سير العمل في n8n يعرض سلسلة عقد تتفرّع إلى البريد الإلكتروني وGoogle Sheets.',
    'n8n 工作流编辑器显示一串节点，分别连接邮件和 Google 表格。',
    'n8n 工作流程編輯器顯示一串節點，分別連接電子郵件和 Google 試算表。',
  ],
  'automation-tool': [
    'Three workflow modules connected by cables, illustrating how steps pass data along.',
    'سه ماژول گردش‌کار که با کابل به هم وصل‌اند و انتقال داده میان مراحل را نشان می‌دهند.',
    'Tres módulos conectados por cables que ilustran cómo los pasos de un flujo se pasan datos.',
    'Drei per Kabel verbundene Module veranschaulichen die Datenübergabe zwischen Arbeitsschritten.',
    'ثلاث وحدات متصلة بكابلات توضّح انتقال البيانات بين خطوات سير العمل.',
    '三个用线缆连接的工作流模块，示意步骤之间如何传递数据。',
    '三個以線材連接的工作流程模組，示意步驟之間如何傳遞資料。',
  ],
  'ai-hero': [
    'Mobile assistant concept with a glowing status indicator and a short conversation on screen.',
    'طرح دستیار موبایل با نشانگر درخشان وضعیت و یک گفت‌وگوی کوتاه روی صفحه.',
    'Concepto de asistente móvil con un indicador luminoso y una conversación breve en pantalla.',
    'Entwurf eines mobilen Assistenten mit leuchtender Statusanzeige und einem kurzen Chat.',
    'تصوّر لمساعد على الهاتف، مع مؤشّر حالة مضيء ومحادثة قصيرة على الشاشة.',
    '移动助手概念界面，屏幕上有发光的状态指示和一段简短对话。',
    '行動助理概念介面，螢幕上有發光的狀態指示和一段簡短對話。',
  ],
  'ai-platform': [
    'Assistant chat prototype with an example question, reply and message input.',
    'نمونهٔ اولیهٔ رابط گفت‌وگوی دستیار با یک پرسش، پاسخ و کادر ورود پیام.',
    'Prototipo de chat de un asistente con una pregunta de ejemplo, su respuesta y un campo de mensaje.',
    'Chat-Prototyp eines Assistenten mit Beispielfrage, Antwort und Eingabefeld.',
    'نموذج أولي لمحادثة مساعد، وفيه سؤال نموذجي وردّ وحقل لكتابة رسالة.',
    '助手聊天原型，包含示例提问、回复和消息输入框。',
    '助理聊天原型，包含範例提問、回覆和訊息輸入框。',
  ],
  'ai-tool': [
    'Illustration of a translucent processor with a glowing violet core.',
    'تصویر یک پردازندهٔ نیمه‌شفاف با هستهٔ بنفش درخشان.',
    'Ilustración de un procesador translúcido con un núcleo violeta luminoso.',
    'Darstellung eines durchscheinenden Prozessors mit leuchtend violettem Kern.',
    'رسم لمعالج شبه شفاف بنواة بنفسجية مضيئة.',
    '半透明处理器插图，核心发出紫色光芒。',
    '半透明處理器插圖，核心發出紫色光芒。',
  ],
  'web-hero': [
    'Laptop displaying an architecture website with a large project photograph and a project gallery.',
    'لپ‌تاپی که وب‌سایت معماری را با عکس بزرگ پروژه و گالری پروژه‌ها نشان می‌دهد.',
    'Portátil con un sitio de arquitectura que muestra una gran fotografía y una galería de proyectos.',
    'Laptop mit einer Architektur-Website, einem großen Projektfoto und einer Projektgalerie.',
    'حاسوب محمول يعرض موقعاً للهندسة المعمارية فيه صورة كبيرة ومعرض للمشروعات.',
    '笔记本电脑展示建筑网站，页面含一张项目大图和项目相册。',
    '筆記型電腦展示建築網站，頁面含一張專案大圖和專案圖庫。',
  ],
  'web-platform': [
    'Figma editor showing a website prototype alongside its layers and design properties.',
    'محیط فیگما که نمونهٔ اولیهٔ وب‌سایت را کنار لایه‌ها و تنظیمات طراحی نشان می‌دهد.',
    'Editor de Figma con un prototipo web, sus capas y las propiedades de diseño.',
    'Figma-Editor mit einem Website-Prototyp sowie den Ebenen und Designeigenschaften.',
    'محرّر Figma يعرض نموذجاً أولياً لموقع إلكتروني بجانب طبقاته وخصائص التصميم.',
    'Figma 编辑器展示网站原型、图层和设计属性。',
    'Figma 編輯器展示網站原型、圖層和設計屬性。',
  ],
  'web-tool': [
    'Tablet and stylus representing a digital design workspace.',
    'تبلت و قلم دیجیتال، به‌عنوان نمادی از محیط طراحی دیجیتال.',
    'Tableta y lápiz digital como representación de un espacio de diseño digital.',
    'Tablet und Eingabestift als Symbol für einen digitalen Designarbeitsplatz.',
    'جهاز لوحي وقلم رقمي يرمزان إلى مساحة عمل للتصميم الرقمي.',
    '平板电脑和触控笔，代表数字设计工作台。',
    '平板電腦和觸控筆，代表數位設計工作台。',
  ],
  'strategy-hero': [
    'Transparent planning board with connected cards for documents, charts and images.',
    'تختهٔ شفاف برنامه‌ریزی با کارت‌های به‌هم‌متصل برای اسناد، نمودارها و تصاویر.',
    'Tablero transparente de planificación con tarjetas conectadas de documentos, gráficos e imágenes.',
    'Transparente Planungstafel mit verknüpften Karten für Dokumente, Diagramme und Bilder.',
    'لوحة تخطيط شفافة تصل بين بطاقات للمستندات والرسوم البيانية والصور.',
    '透明规划板将文档、图表和图片卡片相连。',
    '透明規劃板將文件、圖表和圖片卡片相連。',
  ],
  'strategy-platform': [
    'Notion strategy board with work arranged in columns above a business architecture diagram.',
    'تختهٔ استراتژی در Notion که ستون‌های کار را بالای نمودار معماری کسب‌وکار نشان می‌دهد.',
    'Tablero de estrategia en Notion con tareas en columnas sobre un diagrama de arquitectura empresarial.',
    'Strategietafel in Notion mit Aufgabenspalten über einem Diagramm der Geschäftsarchitektur.',
    'لوحة استراتيجية في Notion ترتّب العمل في أعمدة فوق مخطط لبنية الأعمال.',
    'Notion 策略看板分列展示工作，下方是业务架构图。',
    'Notion 策略看板分欄展示工作，下方是業務架構圖。',
  ],
  'strategy-tool': [
    'Three stacked translucent layers representing the parts of a business system.',
    'سه لایهٔ نیمه‌شفاف روی هم، به‌عنوان نمادی از بخش‌های یک سیستم کسب‌وکار.',
    'Tres capas translúcidas apiladas que representan las partes de un sistema empresarial.',
    'Drei gestapelte, durchscheinende Ebenen stehen für die Teile eines Geschäftssystems.',
    'ثلاث طبقات شبه شفافة متراصّة تمثّل أجزاء نظام للأعمال.',
    '三层堆叠的半透明结构，代表业务系统的组成部分。',
    '三層堆疊的半透明結構，代表業務系統的組成部分。',
  ],
  'integrations-hero': [
    'Two monitors linked by a stream of blue data, illustrating a connection between systems.',
    'دو مانیتور متصل با جریان آبی داده، به‌عنوان نمادی از ارتباط میان سیستم‌ها.',
    'Dos monitores unidos por un flujo azul de datos que ilustra una conexión entre sistemas.',
    'Zwei Monitore, zwischen denen ein blauer Datenstrom die Verbindung von Systemen zeigt.',
    'شاشتان يربط بينهما تدفّق أزرق للبيانات يوضّح اتصال نظامين.',
    '蓝色数据流连接两台显示器，示意系统之间的连接。',
    '藍色資料流連接兩台螢幕，示意系統之間的連線。',
  ],
  'integrations-platform': [
    'Postman workspace displaying an API request and the structured response below it.',
    'محیط Postman که یک درخواست API و پاسخ ساختاریافتهٔ آن را نشان می‌دهد.',
    'Espacio de trabajo de Postman que muestra una petición de API y su respuesta estructurada.',
    'Postman-Arbeitsbereich mit einer API-Anfrage und der strukturierten Antwort darunter.',
    'مساحة عمل في Postman تعرض طلب API والرد المنظّم عليه أسفله.',
    'Postman 工作区展示一条 API 请求及其下方的结构化响应。',
    'Postman 工作區展示一項 API 請求及其下方的結構化回應。',
  ],
  'integrations-tool': [
    'Blue data cable with a connector at each end, illustrating a connection between tools.',
    'کابل آبی داده با یک کانکتور در هر سر، به‌عنوان نمادی از اتصال ابزارها.',
    'Cable de datos azul con un conector en cada extremo, como ejemplo de conexión entre herramientas.',
    'Blaues Datenkabel mit je einem Stecker an beiden Enden als Symbol für verbundene Werkzeuge.',
    'كابل بيانات أزرق له موصل في كل طرف، يرمز إلى الاتصال بين الأدوات.',
    '两端带接头的蓝色数据线，示意工具之间的连接。',
    '兩端帶接頭的藍色資料傳輸線，示意工具之間的連線。',
  ],
};

function serviceArtworkAlt(key, locale = 'en') {
  const row = serviceIllustrationAltRows[key] ?? serviceArtworkAltRows[key];
  if (!Array.isArray(row)) return '';
  const code = locale.toLowerCase();
  const language = /^zh-(tw|hant)/.test(code) ? 'zh-tw' : code.split('-')[0];
  const index = ['en', 'fa', 'es', 'de', 'ar', 'zh', 'zh-tw'].indexOf(language);
  return row[index] ?? row[0];
}
