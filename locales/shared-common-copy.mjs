import catalogue from './content/en.mjs';
import {listCopy} from './list-copy.mjs';

const aliases = {
  'Primary navigation': 'menu',
  'Site navigation': 'menu',
  'Navigation': 'menu',
  'Main menu': 'menu',
  'Choose language and region': 'marketSelect',
  'Choose language': 'marketSelect',
  'All languages and regions': 'marketSelect',
  'Select language': 'marketSelect',
  'Contact': 'contact',
  'Privacy': 'privacy',
  'Contact Yasin': 'contact',
  'Selected work': 'work',
  'Case studies': 'work',
  'The collection': 'store',
  'Yasin — Home': 'home',
  'Yasin · Home': 'home',
  'Home page': 'home',
  'Back to home': 'home',
  'Close menu': 'close',
  'Switch to light mode': 'light',
  'Switch to dark mode': 'dark',
  'Light mode': 'light',
  'Dark mode': 'dark',
  'Read guide': 'readGuide',
  'Related articles': 'related',
  'Start a project': 'project',
  'Get in touch': 'contact',
  'Let’s talk': 'project',
  'Contact me': 'contact',
};

const phrases = [
  'More', 'Explore Store', 'Regions', 'Switch theme', 'Search the site',
  'Search anything…', 'Type to search', 'No results found.', 'Page', 'Product',
  'Open menu', 'Skip to content', 'Pricing', 'Previous', 'Read more',
  'Back to services', 'Back to plans', 'Change', 'Your request', 'Service request',
  'Continue to email', 'Send request', 'Preparing…', 'Sending…', 'Required',
  'Optional', 'Tell me about your project', 'Something went wrong. Please try again.',
  'Send the draft from your email app to complete your request.', 'Your request has been sent.',
];

const localePhrases = {
  es: [
    'Más', 'Explorar tienda', 'Regiones', 'Cambiar tema', 'Buscar en el sitio',
    'Busca lo que necesites…', 'Escribe para buscar', 'No se encontraron resultados.', 'Página', 'Producto',
    'Abrir menú', 'Ir al contenido', 'Precios', 'Anterior', 'Leer más',
    'Volver a servicios', 'Volver a los planes', 'Cambiar', 'Tu solicitud', 'Solicitud de servicio',
    'Continuar al correo', 'Enviar solicitud', 'Preparando…', 'Enviando…', 'Obligatorio',
    'Opcional', 'Cuéntame sobre tu proyecto', 'Ha ocurrido un error. Inténtalo de nuevo.',
    'Envía el borrador desde tu aplicación de correo para completar la solicitud.', 'Tu solicitud se ha enviado.',
  ],
  de: [
    'Mehr', 'Zum Store', 'Regionen', 'Darstellung wechseln', 'Website durchsuchen',
    'Suchbegriff eingeben…', 'Suchbegriff eingeben', 'Keine Ergebnisse gefunden.', 'Seite', 'Produkt',
    'Menü öffnen', 'Zum Inhalt springen', 'Preise', 'Zurück', 'Weiterlesen',
    'Zurück zu den Leistungen', 'Zurück zu den Paketen', 'Ändern', 'Deine Anfrage', 'Leistungsanfrage',
    'Weiter zur E-Mail', 'Anfrage senden', 'Wird vorbereitet…', 'Wird gesendet…', 'Pflichtfeld',
    'Optional', 'Erzähl mir von deinem Projekt', 'Etwas ist schiefgelaufen. Versuch es noch einmal.',
    'Sende den Entwurf aus deinem E-Mail-Programm ab, um die Anfrage abzuschließen.', 'Deine Anfrage wurde gesendet.',
  ],
  fa: [
    'بیشتر', 'دیدن فروشگاه', 'منطقه‌ها', 'تغییر تم', 'جست‌وجو در سایت', 'جست‌وجو کنید…', 'برای جست‌وجو تایپ کنید',
    'نتیجه‌ای پیدا نشد.', 'صفحه', 'محصول', 'باز کردن منو', 'رفتن به محتوا', 'قیمت‌گذاری', 'قبلی', 'بیشتر بخوانید',
    'بازگشت به خدمات', 'بازگشت به پلن‌ها', 'تغییر', 'درخواست شما', 'درخواست خدمات',
    'ادامه به ایمیل', 'ارسال درخواست', 'در حال آماده‌سازی…', 'در حال ارسال…', 'الزامی',
    'اختیاری', 'از پروژه‌تان بگویید', 'مشکلی پیش آمد. دوباره تلاش کنید.',
    'برای تکمیل درخواست، پیش‌نویس را از برنامهٔ ایمیل بفرستید.', 'درخواست شما ارسال شد.',
  ],
  ar: [
    'المزيد', 'تصفّح المتجر', 'المناطق', 'تغيير المظهر', 'البحث في الموقع',
    'اكتب ما ترغب في البحث عنه…', 'اكتب للبحث', 'لم يُعثر على نتائج.', 'صفحة', 'منتج',
    'فتح القائمة', 'انتقل إلى المحتوى', 'الأسعار', 'السابق', 'اقرأ المزيد',
    'العودة إلى الخدمات', 'العودة إلى الخطط', 'تغيير', 'طلبك', 'طلب خدمة',
    'المتابعة إلى البريد الإلكتروني', 'إرسال الطلب', 'جارٍ التحضير…', 'جارٍ الإرسال…', 'مطلوب',
    'اختياري', 'حدّثني عن مشروعك', 'حدث خطأ. يُرجى المحاولة مرة أخرى.',
    'أرسل المسودة من تطبيق البريد الإلكتروني لإكمال طلبك.', 'أُرسل طلبك.',
  ],
  'zh-cn': [
    '更多', '探索商店', '地区', '切换外观', '搜索网站',
    '输入想查找的内容…', '输入关键词搜索', '没有找到结果。', '页面', '产品',
    '打开菜单', '跳转到正文', '价格', '上一项', '继续阅读',
    '返回服务', '返回方案', '更改', '你的需求', '服务需求',
    '继续发送邮件', '提交需求', '正在准备…', '正在发送…', '必填',
    '选填', '说说你的项目', '出现错误，请重试。',
    '请在邮件应用中发送草稿，以完成需求提交。', '你的需求已提交。',
  ],
  'zh-tw': [
    '更多', '瀏覽商店', '地區', '切換外觀', '搜尋網站',
    '輸入想尋找的內容…', '輸入關鍵字搜尋', '找不到結果。', '頁面', '產品',
    '開啟選單', '跳至主要內容', '價格', '上一項', '繼續閱讀',
    '返回服務', '返回方案', '變更', '你的需求', '服務需求',
    '繼續寄送電子郵件', '送出需求', '準備中…', '傳送中…', '必填',
    '選填', '聊聊你的專案', '發生錯誤，請再試一次。',
    '請在電子郵件應用程式中寄出草稿，以完成需求送出。', '你的需求已送出。',
  ],
};

const extraLanguages = ['es', 'de', 'ar', 'zh-cn', 'zh-tw', 'fa'];
const navigationAndGuide = `
Done¦Listo¦Fertig¦تمّ¦完成¦完成¦انجام شد
All pages¦Todas las páginas¦Alle Seiten¦جميع الصفحات¦所有页面¦所有頁面¦همهٔ صفحه‌ها
Your space. Within reach.¦Tu espacio, a mano.¦Ihr Bereich, schnell erreichbar.¦مساحتك في متناولك.¦所需页面，触手可及¦所需頁面，觸手可及¦فضای شما، در دسترس
Explore your space¦Explorar tu espacio¦Bereich entdecken¦استكشف مساحتك¦探索你的空间¦探索你的空間¦فضای خود را بگردید
Collapse navigation¦Contraer la navegación¦Navigation einklappen¦طيّ شريط التنقّل¦收起导航¦收合導覽¦جمع‌کردن ناوبری
Switch appearance¦Cambiar apariencia¦Darstellung wechseln¦تغيير المظهر¦切换外观¦切換外觀¦تغییر ظاهر
Use light appearance¦Usar apariencia clara¦Helle Darstellung verwenden¦استخدام المظهر الفاتح¦使用浅色外观¦使用淺色外觀¦نمای روشن
Use dark appearance¦Usar apariencia oscura¦Dunkle Darstellung verwenden¦استخدام المظهر الداكن¦使用深色外观¦使用深色外觀¦نمای تیره
Search pages and products¦Buscar páginas y productos¦Seiten und Produkte suchen¦ابحث في الصفحات والمنتجات¦搜索页面和产品¦搜尋頁面與產品¦جست‌وجوی صفحه‌ها و محصولات
Find your next starting point…¦Encuentra tu punto de partida…¦Finden Sie Ihren Ausgangspunkt …¦اعثر على نقطة البداية…¦搜索适合你的内容…¦搜尋適合你的內容…¦نقطهٔ شروع را پیدا کنید…
Search the site¦Buscar en el sitio¦Website durchsuchen¦البحث في الموقع¦搜索网站¦搜尋網站¦جست‌وجو در سایت
Close search¦Cerrar búsqueda¦Suche schließen¦إغلاق البحث¦关闭搜索¦關閉搜尋¦بستن جست‌وجو
↑ ↓ to explore¦↑ ↓ para recorrer¦↑ ↓ zum Navigieren¦↑ ↓ للتنقّل¦↑ ↓ 浏览¦↑ ↓ 瀏覽¦↑ ↓ برای مرور
↵ to open¦↵ para abrir¦↵ zum Öffnen¦↵ للفتح¦↵ 打开¦↵ 開啟¦↵ برای باز کردن
No results. Try “template” or “about”.¦No hay resultados. Prueba «plantilla» o «sobre Yasin».¦Keine Treffer. Versuchen Sie „Vorlage“ oder „Über Yasin“.¦لا نتائج. جرّب «قالب» أو «عن ياسين».¦没有结果。试试「模板」或「关于」。¦找不到結果。試試「範本」或「關於」。¦نتیجه‌ای پیدا نشد. «قالب» یا «درباره» را امتحان کنید.
Template¦Plantilla¦Vorlage¦قالب¦模板¦範本¦قالب
Timeline¦Plazos¦Zeitrahmen¦الجدول الزمني¦时间安排¦時程¦زمان‌بندی
Start a project¦Iniciar un proyecto¦Projekt starten¦ابدأ مشروعاً¦启动项目¦啟動專案¦شروع پروژه
Ask Kai¦Pregunta a Kai¦Kai fragen¦اسأل كاي¦问问 Kai¦問問 Kai¦از کای بپرسید
Ask Kai…¦Pregunta a Kai…¦Fragen Sie Kai …¦اسأل كاي…¦问问 Kai…¦問問 Kai…¦از کای بپرسید…
Looking for a template? Start with your platform.¦¿Buscas una plantilla? Empieza por tu plataforma.¦Sie suchen eine Vorlage? Beginnen Sie mit Ihrer Plattform.¦تبحث عن قالب؟ ابدأ بالمنصة التي تستخدمها.¦在找模板？先选你使用的平台。¦在找範本？先選你使用的平台。¦دنبال قالب می‌گردید؟ از پلتفرمتان شروع کنید.
Open a preview to see what the template includes.¦Abre una vista previa para ver qué incluye la plantilla.¦Öffnen Sie die Vorschau, um den Umfang der Vorlage zu sehen.¦افتح المعاينة لتعرف ما يتضمّنه القالب.¦打开预览，查看模板包含哪些内容。¦開啟預覽，查看範本包含哪些內容。¦پیش‌نمایش را باز کنید تا ببینید قالب چه بخش‌هایی دارد.
No matches? Clear one filter and try again.¦¿Sin resultados? Quita un filtro y vuelve a probar.¦Keine Treffer? Entfernen Sie einen Filter und versuchen Sie es erneut.¦لم تجد نتائج؟ أزِل أحد عوامل التصفية وحاول مجددًا.¦没有匹配项？取消一个筛选条件再试试。¦沒有符合的結果？取消一個篩選條件再試試。¦نتیجه‌ای نیست؟ یکی از فیلترها را بردارید و دوباره امتحان کنید.
Check which license fits the projects you have in mind.¦Comprueba qué licencia encaja con tus proyectos.¦Prüfen Sie, welche Lizenz zu Ihren Projekten passt.¦تحقّق من الترخيص المناسب لمشاريعك.¦看看哪种授权适合你的项目。¦看看哪種授權適合你的專案。¦ببینید کدام مجوز برای پروژه‌هایتان مناسب‌تر است.
Personal covers one project. Studio covers multiple.¦Personal cubre un proyecto. Studio cubre varios.¦Personal gilt für ein Projekt. Studio gilt für mehrere.¦الترخيص الشخصي لمشروع واحد، وترخيص Studio لعدة مشاريع.¦个人授权适用于一个项目，Studio 授权适用于多个。¦個人授權適用於一個專案，Studio 授權適用於多個。¦مجوز شخصی برای یک پروژه است و استودیو برای چند پروژه.
Browse each service to see what you’ll get.¦Explora cada servicio para ver qué recibirás.¦Sehen Sie sich die Leistungen und ihre Ergebnisse an.¦تصفّح كل خدمة لتعرف ما ستحصل عليه.¦查看每项服务，了解你会获得什么。¦查看每項服務，了解你會獲得什麼。¦هر خدمت را باز کنید تا ببینید چه چیزی تحویل می‌گیرید.
Have a project in mind? Start by checking the deliverables.¦¿Tienes un proyecto en mente? Empieza por revisar los entregables.¦Sie haben ein Projekt vor Augen? Prüfen Sie zuerst den Leistungsumfang.¦هل لديك مشروع في ذهنك؟ ابدأ بمراجعة المخرجات.¦已经有项目构想？先看看交付内容。¦已經有專案構想？先看看交付內容。¦پروژه‌ای در ذهن دارید؟ اول خروجی‌های خدمت را بررسی کنید.
Check what’s included before requesting this plan.¦Revisa qué incluye antes de solicitar este plan.¦Prüfen Sie den Umfang, bevor Sie dieses Paket anfragen.¦راجع ما تتضمّنه هذه الخطة قبل طلبها.¦申请这个方案前，先看看包含哪些内容。¦申請這個方案前，先看看包含哪些內容。¦پیش از درخواست، ببینید این پلن چه چیزهایی را پوشش می‌دهد.
Kai¦Kai¦Kai¦كاي¦Kai¦Kai¦کای
Open Yasin’s companion¦Abrir el asistente de Yasin¦Yasins Begleiter öffnen¦افتح مساعد ياسين¦打开 Yasin 的助手¦開啟 Yasin 的助理¦باز کردن همراه یاسین
Close chat¦Cerrar chat¦Chat schließen¦إغلاق المحادثة¦关闭对话¦關閉對話¦بستن گفت‌وگو
Start a new conversation¦Iniciar una conversación nueva¦Neues Gespräch beginnen¦ابدأ محادثة جديدة¦开始新对话¦開始新對話¦شروع گفت‌وگوی تازه
Your message¦Tu mensaje¦Ihre Nachricht¦رسالتك¦你的留言¦你的留言¦پیام شما
Send message¦Enviar mensaje¦Nachricht senden¦أرسل رسالة¦发送消息¦傳送訊息¦ارسال پیام
Thinking…¦Pensando…¦Denkt nach …¦جارٍ التفكير…¦正在思考…¦正在思考…¦در حال فکر کردن…
Typing…¦Escribiendo…¦Schreibt …¦جارٍ الكتابة…¦正在输入…¦正在輸入…¦در حال نوشتن…
Yasin’s site guide¦Guía del sitio de Yasin¦Wegweiser für Yasins Website¦دليل موقع ياسين¦Yasin 网站指南¦Yasin 網站指南¦راهنمای سایت یاسین
A little conversation, a good beginning.¦Una conversación para empezar.¦Ein kurzes Gespräch zum Einstieg.¦محادثة قصيرة وبداية موفقة.¦从一段简短对话开始¦從一段簡短對話開始¦با یک گفت‌وگوی کوتاه شروع کنیم
Demo guide · messages stay in this browser session¦Guía de demostración · Los mensajes se guardan solo en esta sesión del navegador.¦Demo-Begleiter · Nachrichten bleiben in dieser Browsersitzung.¦دليل تجريبي · تبقى الرسائل في جلسة المتصفح هذه.¦演示助手 · 消息仅保留在当前浏览器会话中。¦預覽助理 · 訊息只留在目前的瀏覽器工作階段。¦راهنمای نمونه · پیام‌ها در همین نشست مرورگر می‌مانند
A little curious? You’re in the right place. I’m Kai, Yasin’s companion. What would you like to explore?¦Hola, soy Kai, el asistente de Yasin. ¿Qué te gustaría explorar?¦Hallo, ich bin Kai, Yasins Begleiter. Was möchten Sie sich ansehen?¦مرحباً، أنا كاي، مساعد ياسين. ماذا تودّ أن تستكشف؟¦你好，我是 Kai，Yasin 的助手。你想先了解什么？¦你好，我是 Kai，Yasin 的助理。你想先了解什麼？¦سلام، من کای، همراه یاسین هستم. دوست دارید از کجا شروع کنیم؟
See selected work¦Ver proyectos seleccionados¦Ausgewählte Arbeiten ansehen¦عرض الأعمال المختارة¦查看精选作品¦查看精選作品¦دیدن نمونه‌کارها
Show me your work¦Muéstrame los proyectos¦Zeigen Sie mir die Arbeiten¦أرني أعمالك¦给我看看你的作品¦給我看看你的作品¦نمونه‌کارها را نشان بده
I want to start a project¦Quiero empezar un proyecto¦Ich möchte ein Projekt starten¦أريد أن أبدأ مشروعاً¦我想启动一个项目¦我想開始一個專案¦می‌خواهم یک پروژه شروع کنم
Find a template¦Encontrar una plantilla¦Eine Vorlage finden¦ابحث عن قالب¦查找模板¦尋找範本¦انتخاب قالب
Help me choose a template¦Ayúdame a elegir una plantilla¦Helfen Sie mir bei der Vorlagenauswahl¦ساعدني في اختيار قالب¦帮我挑选模板¦幫我挑選範本¦برای انتخاب قالب کمک کن
Explore the collection ↗¦Explorar la colección ↗¦Kollektion ansehen ↗¦استكشف المجموعة ↗¦查看模板合集 ↗¦瀏覽範本系列 ↗¦مشاهدهٔ فروشگاه ↗
See selected work ↗¦Ver proyectos seleccionados ↗¦Ausgewählte Arbeiten ansehen ↗¦عرض الأعمال المختارة ↗¦查看精选作品 ↗¦查看精選作品 ↗¦مشاهدهٔ نمونه‌کارها ↗
Prepare a project inquiry ↗¦Preparar una consulta ↗¦Projektanfrage vorbereiten ↗¦حضّر استفساراً عن المشروع ↗¦准备项目咨询 ↗¦準備專案詢問 ↗¦آماده‌کردن درخواست پروژه ↗
What’s included?¦¿Qué incluye?¦Was ist enthalten?¦ما الذي تتضمّنه الخدمة؟¦包含哪些内容？¦包含哪些內容？¦چه چیزی تحویل می‌گیرم؟
What’s included in this service?¦¿Qué incluye este servicio?¦Was ist in dieser Leistung enthalten?¦ما الذي تتضمّنه هذه الخدمة؟¦这项服务包含什么？¦這項服務包含什麼？¦چه چیزی در این خدمت تحویل می‌گیرم؟
How do I start?¦¿Cómo empiezo?¦Wie fange ich an?¦كيف أبدأ؟¦我该如何开始？¦我該如何開始？¦چطور شروع کنم؟
What do I need to get started?¦¿Qué necesito para empezar?¦Was muss ich für den Einstieg vorbereiten?¦ماذا أحتاج للبدء؟¦开始前要准备什么？¦開始前要準備什麼？¦برای شروع چه چیزهایی لازم است؟
Expected outcome¦Resultado esperado¦Erwartetes Ergebnis¦النتيجة المتوقّعة¦预期结果¦預期成果¦نتیجهٔ مورد انتظار
What outcome can I expect?¦¿Qué resultado puedo esperar?¦Was kann ich als Ergebnis erwarten?¦ما النتيجة التي يمكنني توقّعها؟¦能得到什么结果？¦能得到什麼成果？¦چه نتیجه‌ای می‌توانم انتظار داشته باشم؟
What fits my project?¦¿Qué encaja con mi proyecto?¦Was passt zu meinem Projekt?¦ما الخيار المناسب لمشروعي؟¦哪个选项适合我的项目？¦哪個選項適合我的專案？¦چه گزینه‌ای به پروژه‌ام می‌خورد؟
Where should I start?¦¿Por dónde empiezo?¦Wo fange ich an?¦من أين أبدأ؟¦我该从哪里开始？¦我該從哪裡開始？¦از کجا شروع کنم؟
How it works¦Cómo funciona¦So funktioniert’s¦طريقة العمل¦使用方式¦使用方式¦چطور کار می‌کند
About {topic}¦Sobre {topic}¦Über {topic}¦عن {topic}¦关于{topic}¦關於{topic}¦دربارهٔ {topic}
{service} is part of {group}. {description} Ask me what’s included or what you’ll need to get started.¦{service} forma parte de {group}. {description} Pregúntame qué incluye o qué necesitas para empezar.¦{service} gehört zum Bereich {group}. {description} Fragen Sie mich, was enthalten ist oder was Sie für den Einstieg brauchen.¦تندرج خدمة {service} ضمن {group}. {description} اسألني عمّا تتضمّنه أو عمّا تحتاجه للبدء.¦{service}属于{group}。{description} 你可以问我服务内容或开始前的准备。¦{service}屬於{group}。{description} 你可以詢問服務內容或開始前要做的準備。¦«{service}» در دستهٔ «{group}» است. {description} می‌توانید دربارهٔ خروجی‌ها و آمادگی برای شروع بپرسید.
Pricing and timing for {service} depend on the scope. Share your goal and constraints with Yasin so you can discuss both.¦El presupuesto y el plazo de {service} dependen del alcance. Comparte con Yasin tu objetivo y las restricciones del proyecto.¦Preis und Zeitrahmen für {service} hängen vom Umfang ab. Teilen Sie Yasin Ihr Ziel und Ihre Rahmenbedingungen mit.¦يعتمد السعر والجدول الزمني لخدمة {service} على نطاقها. شارك هدفك والقيود مع ياسين لمناقشتهما.¦{service}的报价和周期取决于项目范围。请和 Yasin 分享你的目标与限制。¦{service}的報價與時程取決於專案範圍。請和 Yasin 分享你的目標與限制。¦هزینه و زمان «{service}» به محدودهٔ پروژه بستگی دارد. هدف و محدودیت‌ها را با یاسین در میان بگذارید.
For {service}, start with {first} and {second}.¦Para {service}, prepara primero {first} y {second}.¦Für {service} beginnen Sie mit {first} und {second}.¦للبدء بخدمة {service}، حضّر {first} و{second}.¦准备启动{service}时，先整理{first}和{second}。¦準備啟動{service}時，先整理{first}與{second}。¦برای شروع «{service}»، این موارد را آماده کنید: {first} و {second}.
The intended outcome is {outcome}.¦El resultado previsto es {outcome}.¦Das angestrebte Ergebnis ist {outcome}.¦النتيجة المرجوّة هي {outcome}.¦预期成果为{outcome}。¦預期成果為{outcome}。¦نتیجهٔ مورد انتظار {outcome} است.
{service} includes {deliverables}.¦{service} incluye {deliverables}.¦{service} umfasst {deliverables}.¦تتضمّن خدمة {service} مخرجات مثل {deliverables}.¦{service}包含{deliverables}。¦{service}包含{deliverables}。¦خروجی‌های «{service}» شامل {deliverables} است.
Can you tell me about {service} and what’s included?¦¿Puedes contarme en qué consiste {service} y qué incluye?¦Was bietet {service} und was ist enthalten?¦هل تخبرني عن خدمة {service} وما الذي تتضمّنه؟¦能介绍一下{service}和它包含的内容吗？¦能介紹一下{service}及其包含的內容嗎？¦دربارهٔ «{service}» توضیح می‌دهی و می‌گویی چه چیزهایی تحویل می‌گیرم؟
{service} is part of {group}. {description} The service includes {deliverables}.¦{service} forma parte de {group}. {description} Incluye {deliverables}.¦{service} gehört zum Bereich {group}. {description} Die Leistung umfasst {deliverables}.¦تندرج خدمة {service} ضمن {group}. {description} وتشمل {deliverables}.¦{service}属于{group}。{description} 服务包含{deliverables}。¦{service}屬於{group}。{description} 服務包含{deliverables}。¦«{service}» در دستهٔ «{group}» است. {description} خروجی‌های این خدمت شامل {deliverables} است.
What is {category}, and how do I choose the right option?¦¿Qué es {category} y cómo elijo la opción adecuada?¦Was ist {category} und wie finde ich die passende Option?¦ما المقصود بـ{category}، وكيف أختار الخيار المناسب؟¦什么是{category}？怎样选出适合自己的方案？¦什麼是{category}？怎麼選出適合自己的方案？¦«{category}» چیست و چطور گزینهٔ مناسب را انتخاب کنم؟
The collection brings together website templates and design resources. You can filter by platform, explore a full product page and prepare an order draft. It’s a preview for now — payment and delivery aren’t connected.¦En la colección encontrarás plantillas web y recursos de diseño. Filtra por plataforma, consulta la ficha completa y prepara un borrador de pedido. El pago y la entrega aún no están activos.¦Die Kollektion umfasst Website-Vorlagen und Designmaterial. Filtern Sie nach Plattform, öffnen Sie die Produktseite und bereiten Sie einen Bestellentwurf vor. Zahlung und Lieferung sind noch nicht verfügbar.¦تجمع المجموعة قوالب مواقع وموارد تصميم. يمكنك التصفية حسب المنصّة وعرض تفاصيل المنتج وإعداد مسوّدة طلب. الدفع والتسليم غير متاحين في هذه النسخة التجريبية.¦系列包含网站模板和设计资源。你可以按平台筛选，查看完整产品页并准备订单草稿。演示版本尚未开通支付和交付。¦系列包含網站範本與設計資源。你可以依平台篩選、查看完整商品頁並準備訂單草稿。預覽版本尚未開通付款與交付。¦در فروشگاه قالب‌ها و منابع طراحی را بر اساس پلتفرم فیلتر کنید، صفحهٔ محصول را ببینید و پیش‌نویس سفارش بسازید. پرداخت و تحویل هنوز فعال نیست.
Yasin works on AI systems, workflow automation, APIs and thoughtful web interfaces. Tell him what you’re building, what needs to work better and your timeframe. The contact page helps you prepare that inquiry.¦Yasin desarrolla sistemas de IA, automatizaciones, integraciones e interfaces web. Cuéntale qué quieres crear, qué debería mejorar y en qué plazo. Puedes preparar tu consulta en la página de contacto.¦Yasin entwickelt KI-Systeme, automatisierte Abläufe, Schnittstellen und Weboberflächen. Beschreiben Sie Ihr Vorhaben, die gewünschte Verbesserung und Ihren Zeitrahmen. Auf der Kontaktseite können Sie Ihre Anfrage vorbereiten.¦يطوّر ياسين أنظمة الذكاء الاصطناعي وسير العمل المؤتمت وواجهات الربط والويب. أخبره عمّا تريد بناءه وتحسينه والوقت المتاح. يمكنك إعداد استفسارك في صفحة التواصل.¦Yasin 开发 AI 系统、自动化流程、API 集成和网站界面。告诉他你想做什么、希望改善什么以及时间安排。你可以在联系页准备咨询。¦Yasin 開發 AI 系統、自動化流程、API 整合與網站介面。告訴他你想做什麼、希望改善什麼及時程。你可以在聯絡頁準備詢問。¦یاسین روی سیستم‌های هوش مصنوعی، اتوماسیون، اتصال API و رابط وب کار می‌کند. بگویید چه می‌سازید، چه چیزی باید بهتر شود و زمان‌بندی‌تان چیست. درخواست را در صفحهٔ تماس آماده کنید.
Explore Yasin’s work in AI operations, automation, assistants, websites, business systems and API integrations.¦Explora el trabajo de Yasin en operaciones con IA, automatización, asistentes, sitios web, sistemas empresariales e integraciones de API.¦Entdecken Sie Yasins Arbeit an KI-Prozessen, Automatisierung, Assistenten, Websites, Geschäftssystemen und API-Integrationen.¦استكشف أعمال ياسين في تشغيل أنظمة الذكاء الاصطناعي والأتمتة والمساعدات والمواقع وأنظمة الأعمال وربط واجهات API.¦查看 Yasin 在 AI 运营、自动化、助手、网站、业务系统和 API 集成方面的作品。¦查看 Yasin 在 AI 營運、自動化、助理、網站、業務系統和 API 串接方面的作品。¦نمونه‌کارهای یاسین را در زمینهٔ عملیات هوش مصنوعی، اتوماسیون، دستیارها، وب‌سایت‌ها، سیستم‌های کسب‌وکار و اتصال API ببینید.
Yasin Sarveghad designs and develops AI systems, workflow automation and digital products. You can explore his projects and discuss yours on the contact page.¦Yasin Sarveghad diseña y desarrolla sistemas de IA, automatizaciones y productos digitales. Puedes ver sus proyectos y hablar del tuyo desde la página de contacto.¦Yasin Sarveghad gestaltet und entwickelt KI-Systeme, Automatisierungen und digitale Produkte. Sehen Sie sich seine Projekte an und besprechen Sie Ihr Vorhaben über die Kontaktseite.¦يصمّم ياسين سروقد أنظمة الذكاء الاصطناعي وسير العمل المؤتمت والمنتجات الرقمية ويطوّرها. يمكنك استكشاف أعماله والتحدث عن مشروعك عبر صفحة التواصل.¦Yasin Sarveghad 设计并开发 AI 系统、工作流自动化和数字产品。你可以查看他的项目，并通过联系页面讨论自己的项目。¦Yasin Sarveghad 設計並開發 AI 系統、工作流程自動化和數位產品。你可以查看他的專案，並透過聯絡頁面討論自己的專案。¦یاسین سروقد سیستم‌های هوش مصنوعی، اتوماسیون گردش‌کار و محصولات دیجیتال را طراحی و توسعه می‌دهد. می‌توانید نمونه‌کارهایش را ببینید و از صفحهٔ تماس دربارهٔ پروژهٔ خودتان گفت‌وگو کنید.
Hello! Lovely to have you here. We can explore Yasin’s work, find a template or talk through how to start a project.¦¡Hola! Podemos explorar los proyectos de Yasin, buscar una plantilla o hablar de cómo empezar un proyecto.¦Hallo! Wir können Yasins Arbeiten ansehen, eine Vorlage suchen oder den Einstieg in ein Projekt besprechen.¦أهلاً بك! يمكننا استكشاف أعمال ياسين أو البحث عن قالب أو التحدّث عن بداية مشروع.¦你好！我们可以看看 Yasin 的作品、挑选模板，或聊聊怎样开始一个项目。¦你好！我們可以看看 Yasin 的作品、挑選範本，或聊聊如何開始一個專案。¦سلام! خوش آمدید. می‌توانیم نمونه‌کارهای یاسین را ببینیم، قالبی پیدا کنیم یا دربارهٔ شروع پروژه صحبت کنیم.
I’m a local preview guide, so I can help with Yasin’s background, the portfolio, templates and starting a project. I don’t have a live AI connection yet. Which of those would be useful?¦Soy una guía de demostración local. Puedo orientarte sobre Yasin, su portafolio, las plantillas o cómo empezar un proyecto. Esta demo aún no está conectada a un modelo de IA. ¿Qué te interesa?¦Ich bin ein lokaler Demo-Begleiter und kann zu Yasin, dem Portfolio, den Vorlagen und dem Projektstart Auskunft geben. Diese Demo ist noch nicht mit einem KI-Modell verbunden. Was wäre für Sie hilfreich?¦أنا دليل تجريبي محلي. يمكنني مساعدتك في التعرّف إلى ياسين وأعماله والقوالب وطريقة بدء مشروع. هذه النسخة غير متصلة بنموذج ذكاء اصطناعي مباشر. ما الذي يفيدك؟¦我是本地演示助手，可以介绍 Yasin、作品集、模板以及项目启动方式。这项演示尚未连接实时 AI。你想了解哪一项？¦我是本機預覽助理，可以介紹 Yasin、作品集、範本與專案啟動方式。這項預覽尚未連上即時 AI。你想了解哪一項？¦من راهنمای نمونهٔ محلی‌ام و می‌توانم دربارهٔ یاسین، پرتفولیو، قالب‌ها یا شروع پروژه راهنمایی کنم. این نسخه هنوز به هوش مصنوعی زنده وصل نیست. کدام مورد برایتان مفید است؟
For a Webflow storefront, start with Shoply Pro. For a service site or portfolio, look at Avelio Premium.¦Para una tienda en Webflow, empieza por Shoply Pro. Para un sitio de servicios o un portafolio, mira Avelio Premium.¦Für einen Webflow-Onlineshop eignet sich Shoply Pro als Ausgangspunkt. Für eine Leistungsseite oder ein Portfolio sehen Sie sich Avelio Premium an.¦ابدأ بـShoply Pro لمتجر على Webflow. لموقع خدمات أو معرض أعمال، اطّلع على Avelio Premium.¦用 Webflow 搭建网店时可以先看 Shoply Pro。服务网站或作品集可以参考 Avelio Premium。¦用 Webflow 架設網店時可以先看 Shoply Pro。服務網站或作品集可以參考 Avelio Premium。¦برای فروشگاه Webflow از Shoply Pro شروع کنید. برای سایت خدماتی یا نمونه‌کار، Avelio Premium را ببینید.
If you want to customize the design in Figma, compare Eldaro and CoachlyPro. Both are service-site layouts.¦Si quieres personalizar el diseño en Figma, compara Eldaro y CoachlyPro. Ambos son diseños para sitios de servicios.¦Wenn Sie den Entwurf in Figma anpassen möchten, vergleichen Sie Eldaro und CoachlyPro. Beide sind Layouts für Leistungsseiten.¦إذا أردت تخصيص التصميم في Figma، قارن Eldaro وCoachlyPro. كلاهما لتصميم مواقع الخدمات.¦想在 Figma 中定制设计，可以比较 Eldaro 和 CoachlyPro。两者都是服务网站布局。¦想在 Figma 中客製設計，可以比較 Eldaro 與 CoachlyPro。兩者都是服務網站版型。¦برای شخصی‌سازی طرح در Figma، Eldaro و CoachlyPro را مقایسه کنید. هر دو برای سایت‌های خدماتی هستند.
MindSpring is a Framer option for a software landing page. Compare it with Avelio if you want another Framer layout.¦MindSpring es una opción de Framer para una página de presentación de software. Compárala con Avelio para ver otro diseño de Framer.¦MindSpring ist eine Framer-Vorlage für Software-Landingpages. Vergleichen Sie sie mit Avelio, um ein weiteres Framer-Layout zu sehen.¦MindSpring خيار في Framer لصفحة هبوط لمنتج برمجي. قارنه بـAvelio إذا أردت رؤية تصميم آخر على Framer.¦MindSpring 是一款适合软件落地页的 Framer 模板。想看看其他 Framer 布局，可以与 Avelio 比较。¦MindSpring 是適合軟體著陸頁的 Framer 範本。想看其他 Framer 版型，可以與 Avelio 比較。¦MindSpring قالبی در Framer برای صفحهٔ فرود نرم‌افزار است. برای دیدن چیدمانی دیگر، آن را با Avelio مقایسه کنید.
Start with a support assistant connected to your help articles. Collect five typical questions, test the answers, and send uncertain cases to a person.¦Empieza con un asistente de soporte conectado a tus artículos de ayuda. Reúne cinco preguntas habituales, prueba las respuestas y deriva los casos dudosos a una persona.¦Beginnen Sie mit einem Support-Assistenten, der Ihre Hilfeartikel nutzt. Sammeln Sie fünf typische Fragen, testen Sie die Antworten und leiten Sie unsichere Fälle an einen Menschen weiter.¦ابدأ بمساعد دعم مرتبط بمقالات المساعدة. اجمع خمسة أسئلة شائعة واختبر الإجابات وحوّل الحالات غير الواضحة إلى موظف.¦先做一个连接帮助文档的客服助手，收集五个常见问题测试回答，并将无法确认的情况转给人工。¦先做一個連接說明文章的客服助理，收集五個常見問題測試回答，並將無法確認的情況轉交人員處理。¦از دستیار پشتیبانی متصل به راهنما شروع کنید. پنج پرسش معمول جمع کنید، پاسخ‌ها را بیازمایید و موارد مبهم را به پشتیبان ارجاع دهید.
Start with a form-to-CRM workflow. Validate the required fields, check for an existing record, and send incomplete entries to a review queue.¦Empieza con un flujo del formulario al CRM. Valida los campos obligatorios, comprueba si ya existe un registro y envía las entradas incompletas a revisión.¦Beginnen Sie mit einem Ablauf vom Formular zum CRM. Prüfen Sie Pflichtfelder und bestehende Datensätze und legen Sie unvollständige Eingaben zur Prüfung vor.¦ابدأ بسير عمل ينقل بيانات النموذج إلى نظام إدارة العملاء. تحقّق من الحقول المطلوبة والسجلات الموجودة وأرسل الطلبات الناقصة للمراجعة.¦从表单到 CRM 的流程开始。校验必填字段、检查记录是否已存在，并将不完整的条目送入审核队列。¦從表單到 CRM 的流程開始。驗證必填欄位、檢查資料是否已存在，並將不完整的項目送入審核佇列。¦از یک گردش‌کار فرم به CRM شروع کنید. فیلدهای ضروری و رکوردهای موجود را بررسی کنید و موارد ناقص را برای بازبینی بفرستید.
For an internal tool, prototype one workflow first. List what operators need to view or change, and where a manager needs to approve something.¦Para una herramienta interna, crea primero un prototipo de un flujo. Enumera qué necesita ver o modificar el equipo y en qué paso hace falta aprobación.¦Erstellen Sie für ein internes Werkzeug zuerst einen Prototyp für einen Ablauf. Legen Sie fest, was Mitarbeitende sehen oder ändern müssen und wann eine Freigabe nötig ist.¦لأداة داخلية، صمّم نموذجاً أولياً لسير عمل واحد. حدّد ما يحتاجه الفريق للعرض أو التعديل، وأين تلزم موافقة المدير.¦内部工具可以先为一个工作流做原型。列出操作人员要查看或修改的内容，并明确需要经理审批的环节。¦內部工具可以先為一個工作流程製作原型。列出操作人員需要查看或修改的內容，並確認需要主管核准的環節。¦برای ابزار داخلی ابتدا نمونهٔ یک گردش‌کار را بسازید. مشخص کنید اعضای تیم چه چیزهایی را باید ببینند یا تغییر دهند و تأیید مدیر کجا لازم است.
`.trim().split('\n').map(row => row.split('¦'));

export function sharedCommonCopy({region, copy}) {
  const strings = new Map(Object.entries(catalogue.ui).map(([key, text]) => [text, copy.ui[key]]));
  for (const [phrase, key] of Object.entries(aliases)) strings.set(phrase, copy.ui[key]);
  const labels = localePhrases[region.language];
  if (labels) {
    if (phrases.length !== labels.length) throw new RangeError('Missing interface copy for ' + region.language);
    for (const [index, phrase] of phrases.entries()) strings.set(phrase, labels[index]);
  }
  const language = extraLanguages.indexOf(region.language);
  if (language >= 0) {
    for (const [phrase, ...values] of navigationAndGuide) {
      if (values.length !== extraLanguages.length || !values[language]) throw new RangeError('Missing interface copy: ' + phrase);
      strings.set(phrase, values[language]);
    }
  }
  strings.set('Search', listCopy[region.language].search);
  strings.set('Open email app', listCopy[region.language].openEmail);
  return strings;
}
