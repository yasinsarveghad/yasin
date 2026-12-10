const languages = ['en', 'fa', 'es', 'de', 'ar', 'zh-cn', 'zh-tw'];
const inLanguage = (region, values) => values[languages.indexOf(region.language)] ?? values[0];

export const guidesDescription = region => inLanguage(region, [
  'Practical guides to planning websites, testing prototypes and building AI assistants, dashboards and automated workflows.',
  'راهنماهای عملی برای برنامه‌ریزی وب‌سایت، آزمایش نمونهٔ اولیه و ساخت دستیار هوش مصنوعی، داشبورد و گردش‌کار خودکار.',
  'Guías para planificar sitios web, probar prototipos y crear asistentes de IA, paneles y flujos automatizados.',
  'Praxisleitfäden zur Website-Planung, zu Prototypentests und zur Entwicklung von KI-Assistenten, Dashboards und automatisierten Abläufen.',
  'أدلة عملية لتخطيط المواقع واختبار النماذج الأولية وبناء مساعدي الذكاء الاصطناعي ولوحات التحكم وسير العمل الآلي.',
  '从规划网站和测试原型入手，了解如何构建 AI 助手、运营仪表盘和自动化工作流。',
  '從規劃網站與測試原型著手，了解如何建立 AI 助理、營運儀表板與自動化工作流程。',
]);

export const servicesDescription = region => inLanguage(region, [
  'Explore custom websites, UI/UX design, mobile apps, AI assistants, dashboards and workflow automation by Yasin Sarveghad.',
  'خدمات طراحی سایت اختصاصی، طراحی UI/UX، ساخت اپ موبایل، دستیار هوش مصنوعی، داشبورد و اتوماسیون یاسین سروقد را ببینید.',
  'Explora los servicios de Yasin Sarveghad en desarrollo web, diseño UI/UX, aplicaciones móviles, asistentes de IA y automatización.',
  'Entdecken Sie individuelle Websites, UI/UX-Design, mobile Apps, KI-Assistenten, Dashboards und Automatisierung von Yasin Sarveghad.',
  'استكشف خدمات ياسين في تطوير المواقع وتطبيقات الهاتف وتصميم الواجهات ومساعدي الذكاء الاصطناعي وأتمتة سير العمل.',
  '浏览 Yasin 的定制网站、UI/UX 设计、移动应用、AI 助手、仪表盘和工作流自动化服务。',
  '瀏覽 Yasin 的客製網站、UI/UX 設計、行動應用程式、AI 助理、儀表板與工作流程自動化服務。',
]);

export const archiveDescription = region => inLanguage(region, [
  'Browse all articles by Yasin Sarveghad on workflow handoffs, the role of human review in AI and clearer next steps in website design.',
  'همهٔ نوشته‌های یاسین سروقد دربارهٔ تحویل کار بین ابزارها، نقش بازبینی انسانی در هوش مصنوعی و طراحی مسیر روشن برای کاربران سایت.',
  'Explora todos los artículos de Yasin Sarveghad sobre traspasos entre herramientas, revisión humana en IA y recorridos web más claros.',
  'Alle Artikel von Yasin Sarveghad über Übergaben zwischen Tools, menschliche Prüfung bei KI und klare nächste Schritte auf Websites.',
  'تصفّح جميع مقالات ياسين عن تسليم المهام بين الأدوات، والمراجعة البشرية لأنظمة الذكاء الاصطناعي، وتصميم خطوات واضحة لزوار المواقع.',
  '浏览 Yasin 的全部文章，了解工具之间的交接、AI 流程中的人工审核，以及如何让网页上的下一步更明确。',
  '瀏覽 Yasin 的所有文章，了解工具之間的交接、AI 流程中的人工審查，以及如何讓網頁上的下一步更明確。',
]);

export const directoryDescription = region => inLanguage(region, [
  'Choose your language and region to browse Yasin Sarveghad’s services, work, guides and website templates.',
  'زبان و منطقهٔ خود را انتخاب کنید و خدمات، نمونه‌کارها، راهنماها و قالب‌های وب‌سایت یاسین سروقد را ببینید.',
  'Elige tu idioma y región para explorar los servicios, proyectos, guías y plantillas web de Yasin Sarveghad.',
  'Wählen Sie Sprache und Region, um Leistungen, Projekte, Leitfäden und Website-Vorlagen von Yasin Sarveghad zu entdecken.',
  'اختر لغتك ومنطقتك لتصفح خدمات ياسين وأعماله وأدلته وقوالب المواقع.',
  '选择语言和地区，浏览 Yasin 的数字服务、案例、指南和网站模板。',
  '選擇語言與地區，瀏覽 Yasin 的數位服務、案例、指南與網站版型。',
]);

export const aboutTitle = region => inLanguage(region, [
  'About the designer and developer', 'دربارهٔ طراح و توسعه‌دهنده', 'Sobre el diseñador y desarrollador',
  'Über den Designer und Entwickler', 'عن المصمم والمطوّر', '关于这位设计师与开发者', '關於這位設計師與開發者',
]);

export function regionalDescription(region, path, description) {
  if (path !== 'services' && !path.startsWith('services/') && path !== 'contact' && path !== 'templates') return description;
  // Name the targeted market briefly and keep sales-intake prompts out of snippets.
  return description + ' ' + inLanguage(region, [
    'For ' + ({US:'the United States',GB:'the United Kingdom',AE:'the UAE'}[region.region] ?? region.nativeName) + '.',
    'ویژهٔ مخاطبان ' + region.nativeName + '.',
    'Para ' + region.nativeName + '.',
    'Für ' + region.nativeName + '.',
    'للزوار في ' + region.nativeName + '.',
    '适用于' + region.nativeName + '市场。',
    '適用於' + region.nativeName + '市場。',
  ]);
}

// These summaries describe each catalog listing and its demonstrated layout.
const productSummaries = {
  'aspectly-pro': [
    'Preview a Framer storefront with collection browsing and individual product pages. Review the design before adapting it to your catalog.',
    'قالب فروشگاه Framer با مسیر مرور مجموعه‌ها و صفحهٔ مستقل هر محصول. طرح را پیش از تطبیق با کاتالوگ خود ببینید.',
    'Previsualiza una tienda en Framer con navegación por colecciones y fichas individuales antes de adaptarla a tu catálogo.',
    'Sehen Sie sich einen Framer-Shop mit Kollektionen und einzelnen Produktseiten an, bevor Sie ihn an Ihr Sortiment anpassen.',
    'عاين قالب متجر Framer يتيح تصفح المجموعات وعرض صفحات مستقلة للمنتجات قبل تكييفه مع كتالوجك.',
    '预览 Framer 网店的系列浏览和独立商品页，了解布局是否适合你的商品目录。',
    '預覽 Framer 商店的系列瀏覽與獨立商品頁，了解版面是否適合你的商品目錄。',
  ],
  'shoply-pro': [
    'Explore a Webflow store design for grouping merchandise into collections and giving shoppers a clear route from browsing to product details.',
    'طرح فروشگاهی Webflow برای دسته‌بندی کالاها و ساخت یک مسیر روشن از مرور مجموعه تا دیدن جزئیات محصول.',
    'Explora un diseño de tienda Webflow que agrupa productos por colecciones y facilita pasar del catálogo a cada ficha.',
    'Ein Webflow-Shopdesign mit Produktkollektionen und einem klaren Weg vom Stöbern zu den Produktdetails.',
    'استكشف تصميم متجر Webflow يجمع السلع في مجموعات ويوضح المسار من تصفح الكتالوج إلى تفاصيل المنتج.',
    '查看 Webflow 商店设计，按系列组织商品，并让顾客顺畅地从目录进入商品详情。',
    '查看 Webflow 商店設計，依系列整理商品，讓顧客從目錄順暢地前往商品詳情。',
  ],
  coachly: [
    'Preview a Framer site for introducing coaching services and showing selected work before a prospective client gets in touch.',
    'پیش‌نمایش قالب Framer برای معرفی خدمات کوچینگ و نمایش نمونه‌کارهای منتخب پیش از تماس مشتری.',
    'Previsualiza un sitio Framer para presentar servicios de coaching, mostrar trabajos y guiar a los clientes hasta el contacto.',
    'Eine Framer-Vorlage, um Coaching-Angebote und ausgewählte Projekte vor der ersten Kontaktaufnahme vorzustellen.',
    'عاين موقع Framer لعرض خدمات التدريب والأعمال المختارة قبل أن يتواصل العميل المحتمل.',
    '预览面向教练服务的 Framer 网站，集中介绍服务与精选案例，方便潜在客户联系。',
    '預覽教練服務的 Framer 網站，集中介紹服務與精選案例，方便潛在客戶聯絡。',
  ],
  mindspring: [
    'See how a Framer software site can introduce the product, explain its role and lead visitors toward a trial or enquiry.',
    'قالب Framer برای معرفی نرم‌افزار، توضیح کاربرد محصول و هدایت بازدیدکننده به امتحان محصول یا ارسال درخواست.',
    'Ve cómo un sitio Framer presenta un software, explica su utilidad y orienta al visitante hacia una prueba o una consulta.',
    'Eine Framer-Seite für Software, die den Nutzen erklärt und zur Testversion oder zur Kontaktaufnahme führt.',
    'تعرّف على تصميم Framer الذي يشرح وظيفة منتج برمجي ويوجّه الزائر نحو تجربته أو الاستفسار عنه.',
    '查看 Framer 软件网站如何介绍产品用途，并引导访客试用或咨询。',
    '查看 Framer 軟體網站如何介紹產品用途，並引導訪客試用或洽詢。',
  ],
  eldaro: [
    'Inspect a Figma website layout for service businesses, with space for selected projects and a clear route to an enquiry.',
    'طرح وب‌سایت Figma برای کسب‌وکارهای خدماتی با جای مشخص برای پروژه‌های منتخب و مسیری روشن برای درخواست همکاری.',
    'Revisa un diseño de sitio en Figma para empresas de servicios, con espacio para proyectos destacados y un acceso claro a consultas.',
    'Ein Figma-Layout für Dienstleistungsunternehmen mit Platz für ausgewählte Projekte und einem klaren Einstieg zur Anfrage.',
    'راجع مخطط موقع في Figma لشركات الخدمات، مع مساحة لمشاريع مختارة وطريق واضح لإرسال استفسار.',
    '查看面向服务企业的 Figma 网站设计，展示重点项目，并为咨询留出清晰入口。',
    '查看服務企業的 Figma 網站設計，展示重點專案，並提供清楚的洽詢入口。',
  ],
  'storlypro-premium': [
    'Preview a multipage Framer shop design with a storefront, collection layouts and space to present a broader product range.',
    'پیش‌نمایش قالب فروشگاه چندصفحه‌ای Framer با صفحهٔ فروشگاه و چیدمان مجموعه‌ها برای معرفی طیف گسترده‌تری از کالاها.',
    'Previsualiza una tienda Framer multipágina con portada y colecciones para presentar un catálogo más amplio.',
    'Eine mehrseitige Framer-Shopvorlage mit Startseite und Kollektionslayouts für ein breiteres Sortiment.',
    'عاين تصميم متجر Framer متعدد الصفحات يضم واجهة المتجر وتخطيطات مجموعات لعرض تشكيلة واسعة من المنتجات.',
    '预览多页 Framer 店铺设计，通过店铺首页和商品系列布局展示更多商品。',
    '預覽多頁 Framer 商店設計，透過商店首頁與商品系列配置展示更多商品。',
  ],
  'avelio-premium': [
    'Preview a Webflow design that brings service pages, selected work and enquiry paths together in one portfolio site.',
    'پیش‌نمایش طرح Webflow که صفحات خدمات، نمونه‌کارها و مسیر درخواست پروژه را در یک سایت گرد هم می‌آورد.',
    'Previsualiza un diseño Webflow que reúne páginas de servicios, proyectos seleccionados y acceso a consultas en un mismo portafolio.',
    'Ein Webflow-Design, das Leistungsseiten, ausgewählte Arbeiten und Anfragen in einem Portfolio bündelt.',
    'عاين تصميم Webflow يجمع صفحات الخدمات والأعمال المختارة ومسارات الاستفسار في موقع أعمال واحد.',
    '预览 Webflow 作品网站如何整合服务介绍、精选案例和咨询入口。',
    '預覽 Webflow 作品網站如何整合服務介紹、精選案例與洽詢入口。',
  ],
  avelio: [
    'Explore a Framer design for a software marketing site, with product landing pages that explain what the tool does and invite visitors to try it.',
    'طرح Framer برای سایت بازاریابی نرم‌افزار با صفحات فرود برای توضیح کاربرد ابزار و دعوت به امتحان محصول.',
    'Explora un sitio de marketing de software en Framer con páginas de producto que explican la herramienta e invitan a probarla.',
    'Ein Framer-Design für Software-Marketing mit Produktseiten, die die Anwendung erklären und zum Ausprobieren einladen.',
    'استكشف تصميم Framer لتسويق البرمجيات بصفحات تشرح وظيفة الأداة وتدعو الزوار إلى تجربتها.',
    '查看 Framer 软件营销网站，通过产品落地页说明工具用途，并邀请访客试用。',
    '查看 Framer 軟體行銷網站，透過產品登陸頁說明工具用途，並邀請訪客試用。',
  ],
  yogast: [
    'Preview a Framer service website with room to introduce your offering, show relevant work and invite prospective clients to get in touch.',
    'پیش‌نمایش سایت خدماتی Framer با فضا برای توضیح پیشنهاد، نمایش کارهای مرتبط و دعوت مشتری به تماس.',
    'Previsualiza un sitio de servicios en Framer con espacio para explicar tu oferta, mostrar trabajos y facilitar el contacto.',
    'Eine Framer-Vorlage für einen Dienstleistungsauftritt, der Angebot, Arbeitsbeispiele und Kontakt auf einer Website zusammenführt.',
    'عاين موقع خدمات بتصميم Framer يتيح شرح العرض وإظهار نماذج العمل ودعوة العملاء إلى التواصل.',
    '预览 Framer 服务网站布局，向访客介绍服务、展示相关作品并提供联系入口。',
    '預覽 Framer 服務網站配置，向訪客介紹服務、展示相關作品並提供聯絡入口。',
  ],
  coachlypro: [
    'Review a Figma design for a coaching or service website, with layouts for explaining an offer and giving prospective clients a path to enquire.',
    'طرح Figma برای سایت کوچینگ یا خدمات با چیدمان معرفی پیشنهاد و مسیری برای ارسال درخواست همکاری.',
    'Revisa un diseño en Figma para un sitio de coaching o servicios con secciones para explicar la oferta y recibir consultas.',
    'Ein Figma-Entwurf für eine Coaching- oder Dienstleistungsseite mit Platz für das Angebot und einem klaren Weg zur Anfrage.',
    'راجع تصميم Figma لموقع تدريب أو خدمات، مع أقسام لشرح العرض وتسهيل الاستفسار.',
    '查看教练或服务网站的 Figma 设计，利用清晰的布局说明服务并引导潜在客户咨询。',
    '查看教練或服務網站的 Figma 設計，以清楚的版面說明服務並引導潛在客戶洽詢。',
  ],
  storlypro: [
    'Review a multipage Webflow shop layout with separate product pages and a storefront that can be adapted to your merchandise.',
    'طرح فروشگاه چندصفحه‌ای Webflow با صفحهٔ جدا برای محصول‌ها و نمای فروشگاهی قابل تطبیق با کالاهای شما.',
    'Revisa una tienda Webflow multipágina con fichas independientes y una portada que puedes adaptar a tu catálogo.',
    'Ein mehrseitiges Webflow-Shoplayout mit eigenen Produktseiten und einem Schaufenster für Ihr Sortiment.',
    'راجع تخطيط متجر Webflow متعدد الصفحات مع صفحات مستقلة لكل منتج وواجهة قابلة للتكييف مع بضائعك.',
    '查看带独立商品页的多页 Webflow 商店设计，以及可按商品调整的店铺首页。',
    '查看具獨立商品頁的多頁 Webflow 商店設計，以及可依商品調整的商店首頁。',
  ],
  marketlypro: [
    'Preview a single-page Framer site for a software product. Explain the offer and guide visitors toward one next step on the same page.',
    'پیش‌نمایش سایت تک‌صفحه‌ای Framer برای معرفی نرم‌افزار و هدایت بازدیدکننده به یک اقدام مشخص در همان صفحه.',
    'Previsualiza una página única en Framer para explicar un producto de software y llevar al visitante a un siguiente paso.',
    'Eine einseitige Framer-Vorlage, die ein Softwareprodukt erklärt und direkt zum nächsten Schritt führt.',
    'عاين صفحة Framer واحدة لشرح منتج برمجي وتوجيه الزائر إلى خطوة واضحة على الصفحة نفسها.',
    '预览单页 Framer 软件网站，在同一页面介绍产品并引导访客完成下一步。',
    '預覽單頁 Framer 軟體網站，在同一頁介紹產品並引導訪客採取下一步。',
  ],
};

export function productSEO(region, product) {
  const descriptor = inLanguage(region, [
    product.platform + ' Website Template', 'قالب وب‌سایت ' + product.platform, 'Plantilla web para ' + product.platform,
    'Website-Vorlage für ' + product.platform, 'قالب موقع لـ ' + product.platform,
    product.platform + ' 网站模板', product.platform + ' 網站版型',
  ]);
  const summary = inLanguage(region, productSummaries[product.id]);
  return {
    title: product.name + ' — ' + descriptor,
    description: product.name + ' — ' + summary,
  };
}

export const iranSearchCopy = {
  '': ['یاسین سروقد، طراحی سایت و توسعهٔ محصول دیجیتال',
    'یاسین سروقد در طراحی سایت اختصاصی، ساخت اپلیکیشن، طراحی رابط کاربری و توسعهٔ سیستم‌های هوش مصنوعی به کسب‌وکارها کمک می‌کند. نمونه‌کارها و خدمات را ببینید.'],
  about: ['یاسین سروقد، طراح و توسعه‌دهندهٔ محصول دیجیتال',
    'با یاسین سروقد (Yasin Sarveghad)، طراح و توسعه‌دهندهٔ مستقل، آشنا شوید و نمونه‌کارهای طراحی وب، هوش مصنوعی و اتوماسیون را ببینید.'],
  services: ['خدمات طراحی سایت، ساخت اپلیکیشن و هوش مصنوعی',
    'خدمات طراحی سایت فارسی، طراحی UI/UX، ساخت اپلیکیشن، اتوماسیون و توسعهٔ نرم‌افزار برای تیم‌ها و کسب‌وکارهای ایرانی.'],
  'services/websites': ['طراحی و ساخت سایت اختصاصی برای کسب‌وکار',
    'طراحی و ساخت سایت اختصاصی برای معرفی خدمات، جذب مشتری و فروش. صفحه‌های خدمات و فروش، فرم فارسی، تجربهٔ موبایل و مدیریت محتوا را بر اساس نیاز کسب‌وکارتان طراحی کنید.'],
  'services/interface-design': ['طراحی UI/UX و تجربهٔ کاربری',
    'طراحی رابط و تجربهٔ کاربری برای سایت و اپلیکیشن فارسی. وایرفریم، راست‌چین و مسیرهای مهم کاربر را پیش از توسعه روی موبایل بررسی کنید.'],
  'services/mobile-apps': ['طراحی و ساخت اپلیکیشن موبایل',
    'طراحی و ساخت اپلیکیشن موبایل از تعریف قابلیت‌های نسخهٔ اول تا تست روی گوشی، آماده‌سازی انتشار و تعیین نیازهای پشتیبانی.'],
  'services/ai-systems': ['ساخت دستیار هوش مصنوعی برای کسب‌وکار',
    'دستیار هوش مصنوعی فارسی برای پاسخ به سؤال‌های پرتکرار و دسته‌بندی درخواست‌ها، با منابع مشخص و امکان ارجاع به تیم.'],
  'services/dashboards': ['طراحی داشبورد مدیریتی و پنل ادمین',
    'ساخت پنل ادمین و داشبورد مدیریتی برای دیدن وضعیت سفارش‌ها، گزارش‌ها و فعالیت تیم در یک جا، با دسترسی مناسب برای هر نقش.'],
  'services/automation': ['اتوماسیون کسب‌وکار و گردش‌کار',
    'فرایندهای تکراری را با اتصال ابزارها، فرم فارسی و اعلان خودکار ساده‌تر کنید. یک گردش‌کار مشخص را برای شروع انتخاب کنید.'],
  'services/software': ['طراحی و توسعهٔ نرم‌افزار اختصاصی',
    'توسعهٔ نرم‌افزار اختصاصی برای فرایندهای داخلی کسب‌وکار. نقش‌ها، داده‌ها و مراحل کار را پیش از پیاده‌سازی روشن کنید.'],
  'services/motion': ['طراحی موشن رابط کاربری و تعاملات',
    'طراحی انیمیشن و تعامل رابط کاربری برای توضیح تغییر وضعیت، راهنمایی کاربر و ساخت تجربه‌ای روان در وب‌سایت و اپلیکیشن.'],
  'services/technical-support': ['پشتیبانی فنی و رفع باگ سایت',
    'عیب‌یابی و رفع باگ وب‌سایت در موبایل و دسکتاپ. مشکلات لود، خطاهای فرم، چیدمان و اتصال ابزارها را بازتولید و بررسی کنید.'],
  templates: ['خرید قالب سایت و فایل طراحی رابط کاربری',
    'قالب‌های Framer، Figma و Webflow را برای سایت خدماتی و فروشگاهی ببینید. پیش‌نمایش را بررسی کنید تا نیازهای فارسی‌سازی و راست‌چین‌کردن مشخص شود.'],
};

// One commercial search topic per landing page. Language order matches inLanguage.
const commercialSearchTitles = {
  'services': ['Web, UI/UX and AI development services', null,
    'Servicios de desarrollo web, diseño UX/UI e IA', 'Leistungen für Webentwicklung, UI/UX und KI',
    'خدمات تطوير المواقع وتصميم UX/UI والذكاء الاصطناعي', '网站开发、UI/UX 设计与 AI 开发服务', '網站開發、UI/UX 設計與 AI 開發服務'],
  'services/websites': ['Custom website design and development', null,
    'Diseño y desarrollo web a medida', 'Individuelles Webdesign und Webentwicklung',
    'تصميم وتطوير مواقع إلكترونية مخصصة', '定制网站设计与开发', '客製網站設計與開發'],
  'services/interface-design': ['UI/UX design for websites and apps', null,
    'Diseño UX/UI para sitios web y aplicaciones', 'UI/UX-Design für Websites und Apps',
    'تصميم تجربة المستخدم وواجهات المواقع والتطبيقات', '网站与应用 UI/UX 设计', '網站與 App UI/UX 設計'],
  'services/mobile-apps': ['Mobile app design and development', null,
    'Diseño y desarrollo de aplicaciones móviles', 'Design und Entwicklung mobiler Apps',
    'تصميم وتطوير تطبيقات الجوال', '移动应用设计与开发', '手機 App 設計與開發'],
  'services/ai-systems': ['AI assistant development for businesses', null,
    'Desarrollo de asistentes de IA para empresas', 'KI-Assistenten für Unternehmen entwickeln',
    'تطوير مساعدي الذكاء الاصطناعي للأعمال', '企业 AI 助手开发', '企業 AI 助理開發'],
  'services/dashboards': ['Custom dashboards and admin panels', null,
    'Paneles de control y administración a medida', 'Individuelle Dashboards und Admin-Oberflächen',
    'تطوير لوحات البيانات ولوحات الإدارة المخصصة', '定制数据仪表盘与管理后台', '客製資料儀表板與管理後台'],
  'services/automation': ['Workflow automation for businesses', null,
    'Automatización de flujos de trabajo para empresas', 'Workflow-Automatisierung für Unternehmen',
    'أتمتة سير العمل للشركات', '企业工作流程自动化', '企業工作流程自動化'],
  'services/software': ['Custom software development for businesses', null,
    'Desarrollo de software a medida para empresas', 'Individuelle Softwareentwicklung für Unternehmen',
    'تطوير برمجيات مخصصة للشركات', '企业定制软件开发', '企業客製軟體開發'],
  'services/motion': ['UI motion design and microinteractions', null,
    'Diseño de animación y microinteracciones para interfaces', 'UI-Motion-Design und Mikrointeraktionen',
    'تصميم حركة الواجهات والتفاعلات الدقيقة', '界面动效与微交互设计', '介面動態與微互動設計'],
  'services/technical-support': ['Website troubleshooting and technical support', null,
    'Soporte técnico y solución de errores web', 'Technischer Website-Support und Fehlerbehebung',
    'دعم المواقع وإصلاح المشكلات التقنية', '网站故障排查与技术支持', '網站疑難排解與技術支援'],
  'templates': ['Website templates for Framer, Webflow and Figma', null,
    'Plantillas web para Framer, Webflow y Figma', 'Website-Vorlagen für Framer, Webflow und Figma',
    'قوالب مواقع Framer وWebflow وFigma', 'Framer、Webflow 与 Figma 网站模板', 'Framer、Webflow 與 Figma 網站版型'],
};

const marketSearchCopy = {
  'en-US': {
    '': ['Custom websites, apps and AI for small businesses',
      'Yasin Sarveghad designs and builds custom websites, mobile apps and AI assistants for small businesses and product teams in the US.'],
    services: ['Web design, app development and AI services',
      'Compare custom web design, UX, mobile app development, workflow automation and AI services for businesses and product teams in the US.'],
    'services/websites': ['Custom web design for small businesses',
      'Build a fast, mobile-friendly business website with clear service pages and a contact form that sends leads to the right team.'],
    'services/interface-design': ['UI/UX design for web and mobile products',
      'Prototype your web app or mobile product before development. Test onboarding, navigation and key tasks with users early.'],
    'services/mobile-apps': ['Mobile app development for iOS and Android',
      'Scope your first mobile app with a clear feature list, device testing needs and a plan for app store release and post-launch updates.'],
    'services/ai-systems': ['AI assistants for customer support',
      'Build an AI assistant that handles routine customer questions from approved resources and hands complex requests to your team.'],
    'services/automation': ['Workflow automation for small businesses',
      'Connect your forms, CRM and notifications so leads move to the right owner and staff spend less time re-entering data.'],
    'services/dashboards': ['Custom operations dashboards and admin panels',
      'Track leads, orders and exceptions in a dashboard that gives each role the information and actions it needs.'],
    'services/software': ['Custom business software development',
      'Replace spreadsheet-based work with custom software built around one well-defined business process and your existing tools.'],
    'services/motion': ['Motion design for websites and apps',
      'Use interface animation to clarify loading, progress and changes of state. Plan motion that also respects reduced-motion preferences.'],
    'services/technical-support': ['Website troubleshooting and bug fixes',
      'Investigate broken forms, mobile layout issues and slow pages. Reproduce the issue, fix the cause and verify the result.'],
    templates: ['Framer, Webflow and Figma website templates',
      'Browse website templates for US service businesses, startups and online stores. Compare the platform, included layouts and setup options.'],
  },
  'en-AE': {
    '': ['Bilingual web design, apps and AI',
      'Yasin Sarveghad designs bilingual websites, apps and AI tools for businesses serving Arabic- and English-speaking customers in the UAE.'],
    services: ['Bilingual website, app and AI development',
      'Explore web design, mobile app development, customer support assistants and workflow automation for UAE businesses serving customers in Arabic and English.'],
    'services/websites': ['Bilingual website design and development',
      'Plan an Arabic–English business website for the UAE. Design mobile navigation, enquiry forms and right-to-left layouts for both language journeys.'],
    'services/interface-design': ['Arabic–English UI/UX design',
      'Design and test bilingual interfaces with right-to-left layouts, mixed-language forms and key customer journeys across mobile and desktop.'],
    'services/mobile-apps': ['Bilingual mobile app development',
      'Plan an Arabic–English mobile app for customers in the UAE. Define the first release, language switching, device testing and store submission.'],
    'services/ai-systems': ['Bilingual AI assistants for customer support',
      'Plan an Arabic–English assistant for routine enquiries, backed by your own support content, with a handover to your team for complex cases.'],
    'services/automation': ['Business workflow and enquiry automation',
      'Route Arabic and English enquiries from forms into the right workflow. Connect intake and follow-up with the tools your team uses.'],
    'services/dashboards': ['Custom business dashboards and admin panels',
      'Give your team a shared view of enquiries, orders and follow-up across channels, with access suited to each operational role.'],
    'services/software': ['Custom software for business operations',
      'Build an internal tool for a specific process, with workflows, roles and language requirements defined before development.'],
    'services/motion': ['UI motion design for bilingual products',
      'Design transitions and feedback that communicate state clearly in both left-to-right and right-to-left interfaces.'],
    'services/technical-support': ['Bilingual website troubleshooting',
      'Diagnose mobile layout, right-to-left rendering and enquiry form issues in Arabic–English websites and check the fix in both versions.'],
    templates: ['Website templates for UAE businesses',
      'Compare Framer, Webflow and Figma templates for service websites, online stores and digital products. Review the included screens and localisation needs.'],
  },
  'ar-AE': {
    '': ['تصميم مواقع ثنائية اللغة وتطوير تطبيقات',
      'يصمّم ياسين سروقد مواقع وتطبيقات وأدوات ذكاء اصطناعي للشركات التي تخدم العملاء بالعربية والإنجليزية في الإمارات.'],
    services: ['خدمات تصميم المواقع والتطبيقات والذكاء الاصطناعي',
      'استكشف خدمات تطوير المواقع الثنائية اللغة وتصميم التطبيقات ومساعدي خدمة العملاء وأتمتة العمل للشركات في الإمارات.'],
    'services/websites': ['تصميم وتطوير مواقع عربية وإنجليزية',
      'خطّط لموقع أعمال باللغتين العربية والإنجليزية في الإمارات، مع تجربة واضحة على الهاتف ونماذج للاستفسار وتصميم يدعم اتجاه النص في اللغتين.'],
    'services/interface-design': ['تصميم واجهات وتجربة مستخدم بالعربية والإنجليزية',
      'اختبر التنقّل والنماذج ومسارات العملاء في واجهات عربية وإنجليزية، مع مراعاة اتجاه الكتابة على الهاتف والحاسوب.'],
    'services/mobile-apps': ['تصميم وتطوير تطبيقات جوال ثنائية اللغة',
      'خطّط لتطبيق يخدم عملاءك بالعربية والإنجليزية. حدّد ميزات الإصدار الأول وتبديل اللغة والاختبار على الأجهزة قبل النشر.'],
    'services/ai-systems': ['مساعد ذكاء اصطناعي عربي وإنجليزي لخدمة العملاء',
      'صمّم مساعدًا يجيب عن الاستفسارات المعتادة من محتوى الدعم المعتمد، ويحوّل الحالات المعقّدة إلى فريقك.'],
    'services/automation': ['أتمتة سير العمل واستفسارات العملاء',
      'وجّه الاستفسارات العربية والإنجليزية إلى الفريق المناسب واربط النماذج والمتابعة بالأدوات التي تستخدمها شركتك.'],
    'services/dashboards': ['تطوير لوحات بيانات وإدارة مخصصة للشركات',
      'تابع الاستفسارات والطلبات والحالات التي تحتاج متابعة في مكان واحد، مع صلاحيات تناسب دور كل عضو في الفريق.'],
    'services/software': ['تطوير برمجيات مخصصة للعمليات الداخلية',
      'طوّر أداة داخلية لعملية محددة، وحدّد الأدوار والبيانات واللغات التي يحتاجها فريقك قبل التنفيذ.'],
    'services/motion': ['تصميم حركة الواجهات للتطبيقات الثنائية اللغة',
      'صمّم انتقالات وتغذية راجعة توضّح تغيّر الحالة في الواجهات العربية والإنجليزية، مع احترام إعدادات تقليل الحركة.'],
    'services/technical-support': ['دعم المواقع العربية والإنجليزية وإصلاح المشكلات',
      'شخّص مشكلات نماذج التواصل وعرض الهاتف واتجاه النص، وتحقّق من الحل في النسختين العربية والإنجليزية.'],
    templates: ['قوالب مواقع للشركات في الإمارات',
      'قارن قوالب Framer وWebflow وFigma للمواقع الخدمية والمتاجر والمنتجات الرقمية، وراجع الصفحات المضمّنة ومتطلبات التعريب.'],
  },
  'en-GB': {'services/websites': [
    'Bespoke website design and development',
    'Plan a bespoke website for your business, from content and mobile layout to the enquiry form and how your team follows up.',
  ]},
  'es-MX': {'services/websites': [
    'Diseño de sitios web a medida para negocios',
    'Planea un sitio web para tu negocio en México, con contenido claro, navegación móvil y un formulario que ayude a captar y atender solicitudes.',
  ]},
};

const shortMarketNames = {'en-US':'US', 'en-GB':'UK', 'en-AE':'UAE'};

export function commercialSearchCopy(region, path) {
  if (region.code === 'fa-IR' && Object.hasOwn(iranSearchCopy, path)) return iranSearchCopy[path];
  const marketCopy = marketSearchCopy[region.code]?.[path];
  const terms = Object.hasOwn(commercialSearchTitles, path) ? commercialSearchTitles[path] : null;
  const title = marketCopy?.[0] ?? (terms && inLanguage(region, terms));
  if (!title) return [];
  return [title + ' — ' + (shortMarketNames[region.code] ?? region.nativeName), marketCopy?.[1]];
}
