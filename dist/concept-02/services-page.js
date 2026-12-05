'use strict';

const serviceGroups = [
  ['all', 'All', 'همه'],
  ['design', 'Design & Web', 'طراحی و وب'],
  ['systems', 'AI & Automation', 'هوش مصنوعی و اتوماسیون'],
  ['product', 'Product & Systems', 'محصول و سیستم‌ها'],
];
const serviceDetails = {
  websites: {
    group: 'design',
    intro: [
      'A custom-coded site starts with the action you want visitors to take. We design that path first and build the pages, motion and content around it. If you plan to add languages, an admin panel or integrations later, we plan for that up front.',
      'از کاری شروع می‌کنیم که می‌خواهید بازدیدکننده انجام بدهد. بعد صفحه‌ها، محتوا و موشن را دور همان مسیر طراحی می‌کنیم و سایت را از پایه کدنویسی می‌کنیم. اگر در آینده به زبان‌های بیشتر، پنل مدیریت یا اتصال ابزارها نیاز دارید، از ابتدا آن را در ساختار در نظر می‌گیریم.',
    ],
    outputs: [
      ['A custom-coded, responsive site ready to launch', 'وب‌سایت اختصاصی و واکنش‌گرا، آمادهٔ انتشار'],
      ['Technical SEO setup with metadata, image text alternatives and page structure', 'سئوی فنی شامل متادیتا، متن جایگزین تصاویر و ساختار صفحه'],
      ['Source code and a guide to your site. Content editing, themes, localization and integrations are available when scoped.', 'سورس و راهنمای کار با سایت. مدیریت محتوا، تم‌ها، بومی‌سازی و اتصال ابزارها را می‌توان در محدودهٔ پروژه گنجاند.'],
    ],
    brief: [
      ['What you’d like visitors to do, such as ask for a quote or make a purchase', 'کاری که می‌خواهید بازدیدکننده انجام بدهد، مثل درخواست قیمت یا خرید'],
      ['Your essential pages and existing brand or site, if you have one', 'صفحه‌های ضروری و هویت بصری یا سایت فعلی، اگر دارید'],
      ['Visitors know what you offer and where to go next. Your team has a clear foundation for the next feature.', 'مشتری می‌فهمد چه چیزی ارائه می‌دهید و قدم بعدی چیست. تیم شما هم برای اضافه‌کردن قابلیت بعدی نقطهٔ شروع روشنی دارد.'],
    ],
  },
  'interface-design': {
    group: 'design', visual: 'platform', detail: 'tool',
    intro: [
      'Start with a real task, like signing up or finding the right plan. We turn it into a clickable design so you can compare ideas, see where people pause and make decisions before development.',
      'با یک کار واقعی مثل ثبت‌نام یا پیدا کردن پلن مناسب شروع می‌کنیم. آن را به طرحی قابل‌کلیک تبدیل می‌کنیم تا ایده‌ها را مقایسه کنید، مکث کاربر را ببینید و پیش از توسعه تصمیم بگیرید.',
    ],
    outputs: [
      ['An original concept, user journeys and key screens in Figma', 'کانسپت اختصاصی، مسیرهای کاربر و صفحه‌های کلیدی در فیگما'],
      ['A clickable prototype for reviewing the experience before development', 'پروتوتایپ قابل‌کلیک برای بررسی تجربه پیش از توسعه'],
      ['A custom UI kit with typography, colors, components and their states', 'UI Kit اختصاصی با تایپوگرافی، رنگ‌ها، اجزا و حالت‌هایشان'],
    ],
    brief: [
      ['Who will use it and the task they need to finish', 'مخاطب و کاری که قرار است انجام بدهد'],
      ['Existing screens, references or feedback you’ve collected', 'صفحه‌های فعلی، نمونه‌های مرجع یا بازخوردهایی که گرفته‌اید'],
      ['You can click through the experience, explain the design decisions to your team and hand development a clearer starting point.', 'می‌توانید مسیر را خودتان امتحان کنید، دلیل تصمیم‌های طراحی را به تیم توضیح بدهید و طرح مشخصی برای شروع توسعه داشته باشید.'],
    ],
  },
  'ai-systems': {
    group: 'systems',
    intro: [
      'Choose a task your assistant should handle and show me examples of a good answer or action. Those examples help define which sources it can use, when it needs approval and when to hand the task to a person.',
      'یک وظیفه برای دستیار انتخاب کنید و نمونه‌ای از پاسخ یا اقدام درست نشان بدهید. با این مثال‌ها مشخص می‌کنیم دستیار از چه منابعی استفاده کند، کجا تأیید بگیرد و چه زمانی کار را به یک نفر بسپارد.',
    ],
    outputs: [
      ['A working assistant or agent for the agreed task', 'دستیار یا ایجنت قابل‌استفاده برای وظیفهٔ توافق‌شده'],
      ['Connections to approved sources and tools, with rules for access and handoff', 'اتصال به منابع و ابزارهای مجاز، با قواعد دسترسی و ارجاع'],
      ['Tests with real examples and a guide for running and maintaining the assistant', 'تست با نمونه‌های واقعی و راهنمای اجرا و نگهداری دستیار'],
    ],
    brief: [
      ['Examples of questions, requests or actions the assistant will handle', 'نمونهٔ سؤال‌ها، درخواست‌ها یا اقدام‌هایی که دستیار باید انجام بدهد'],
      ['The source material it can use and the person who should handle exceptions', 'منابع قابل‌استفاده و فردی که موارد خاص را پیگیری می‌کند'],
      ['Routine requests have a first point of contact. Your team knows which answers need review and can focus on the cases that need judgment.', 'درخواست‌های تکراری یک مسیر مشخص پیدا می‌کنند. تیم می‌داند کدام پاسخ نیاز به بررسی دارد و برای مواردی که به تصمیم انسانی نیاز دارند وقت بیشتری پیدا می‌کند.'],
    ],
  },
  dashboards: {
    group: 'product',
    intro: [
      'Start with a decision you need to make, such as which orders need a follow-up. We use that decision to pick the right metrics, connect the relevant data and decide who should see each view.',
      'با یک تصمیم واقعی شروع می‌کنیم، مثلاً اینکه کدام سفارش‌ها به پیگیری نیاز دارند. بعد شاخص‌ها و منابع دادهٔ مرتبط را انتخاب می‌کنیم و مشخص می‌کنیم دسترسی به هر نما با چه کسی باشد.',
    ],
    outputs: [
      ['A working dashboard with agreed indicators, filters and detail views', 'داشبورد قابل‌استفاده با شاخص‌ها، فیلترها و نماهای جزئیات توافق‌شده'],
      ['Connections to the agreed sources and a clear definition of each metric', 'اتصال به منابع دادهٔ توافق‌شده و تعریف روشن هر شاخص'],
      ['Role-based access where needed and a guide to reading and using the panel', 'سطح دسترسی بر اساس نقش، در صورت نیاز، و راهنمای خواندن و استفاده از پنل'],
    ],
    brief: [
      ['The decisions the team needs to make and the reports it uses today', 'تصمیم‌های موردنیاز تیم و گزارش‌هایی که امروز استفاده می‌کند'],
      ['Data sources, sample records and the roles that need access', 'منابع داده، چند رکورد نمونه و نقش‌هایی که به دسترسی نیاز دارند'],
      ['Open one panel and see what changed, which number needs a closer look and who should act on it.', 'با باز کردن یک پنل می‌بینید چه چیزی تغییر کرده، کدام عدد به بررسی نیاز دارد و چه کسی باید پیگیری کند.'],
    ],
  },
  software: {
    group: 'product', visual: 'platform', detail: 'tool',
    intro: [
      'Walk me through one real case, from the first request to its completion. That gives us a way to define the first useful version, including what users can do, who can see each step and what the system needs to record.',
      'یک نمونهٔ واقعی از کار را از اولین درخواست تا پایان با هم مرور می‌کنیم. از روی آن مشخص می‌کنیم نسخهٔ اول چه امکاناتی لازم دارد، چه کسی هر مرحله را می‌بیند و سیستم چه اطلاعاتی را ثبت می‌کند.',
    ],
    outputs: [
      ['A working internal tool or customer-facing application for the agreed scope', 'ابزار داخلی یا نرم‌افزار عمومی قابل‌استفاده در محدودهٔ توافق‌شده'],
      ['The agreed workflows, roles and connections, tested with realistic scenarios', 'فرایندها، نقش‌ها و اتصال‌های توافق‌شده، تست‌شده با سناریوهای واقعی'],
      ['Source code and setup documentation for the team', 'سورس نرم‌افزار و مستندات راه‌اندازی برای تیم'],
    ],
    brief: [
      ['One real example of the work, including how it starts and ends', 'یک نمونهٔ واقعی از کار، از نقطهٔ شروع تا پایان'],
      ['The people involved, required features and tools the software needs to connect to', 'افراد درگیر، قابلیت‌های ضروری و ابزارهایی که باید به نرم‌افزار وصل شوند'],
      ['Your team can carry a request from start to finish in one place and see who owns the next step.', 'تیم می‌تواند یک درخواست را از ابتدا تا انتها در یک محیط پیش ببرد و بداند قدم بعدی با چه کسی است.'],
    ],
  },
  'mobile-apps': {
    group: 'product', visual: 'tool', detail: 'hero',
    intro: [
      'What should someone be able to do from their phone in a few taps? We start there, then shape the screens, navigation and connections around that task. An existing website or backend can be the starting point.',
      'کاربر باید بتواند چه کاری را با چند لمس روی گوشی انجام بدهد؟ از همان‌جا شروع می‌کنیم و صفحه‌ها، ناوبری و اتصال‌ها را دور آن می‌سازیم. سایت یا بک‌اند فعلی هم می‌تواند نقطهٔ شروع باشد.',
    ],
    outputs: [
      ['Mobile screens and navigation designed around the main tasks', 'صفحه‌ها و ناوبری موبایل متناسب با کارهای اصلی کاربر'],
      ['An installable build for the agreed platform with the required connections', 'نسخهٔ قابل‌نصب برای پلتفرم توافق‌شده همراه با اتصال‌های لازم'],
      ['Device testing and release preparation where included in the scope', 'تست روی دستگاه و آماده‌سازی انتشار، در صورت توافق'],
    ],
    brief: [
      ['The main tasks people need on mobile and the platform you want to launch on', 'کارهای اصلی کاربران در موبایل و پلتفرم هدف انتشار'],
      ['Any existing website, product, API or design references', 'وب‌سایت، محصول، API یا مرجع طراحی موجود، اگر دارید'],
      ['Customers can use the core service on their phones with controls and navigation that feel natural on a small screen.', 'مشتری می‌تواند خدمت اصلی را روی گوشی با ناوبری و کنترل‌هایی استفاده کند که برای صفحهٔ کوچک طبیعی‌اند.'],
    ],
  },
  motion: {
    group: 'design',
    intro: [
      'Pick the moment that feels unclear or flat. We design the interaction so the motion shows what changed, where to look or what to do next. It can be a single component, a section or a focused landing page.',
      'لحظه‌ای را انتخاب کنید که برای کاربر مبهم است یا حس مناسبی ندارد. تعامل را طوری طراحی می‌کنیم که حرکت به کاربر بگوید چه چیزی تغییر کرده، کجا را ببیند یا بعدش چه کند. این کار می‌تواند برای یک کامپوننت، سکشن یا لندینگ باشد.',
    ],
    outputs: [
      ['A designed and implemented component, section or focused landing page', 'کامپوننت، سکشن یا لندینگ مشخص، طراحی و پیاده‌سازی‌شده'],
      ['Responsive interaction states for touch, hover and keyboard where relevant', 'حالت‌های تعاملی مناسب لمس، هاور و کیبورد، متناسب با کاربرد'],
      ['Reduced-motion behavior and instructions for adding it to your site', 'حالت کاهش حرکت و راهنمای اضافه‌کردن به سایت'],
    ],
    brief: [
      ['The page and the interaction you want people to understand', 'صفحه و تعاملی که می‌خواهید کاربر بهتر بفهمد'],
      ['A link to the current experience and examples of the feeling you want', 'لینک تجربهٔ فعلی و نمونه‌هایی از حسی که می‌خواهید ایجاد کنید'],
      ['A plan comparison feels easy to scan, a menu shows where it opened from, or a confirmation makes the outcome immediately clear.', 'مقایسهٔ پلن‌ها راحت‌تر می‌شود، کاربر می‌فهمد منو از کجا باز شده یا با دیدن تأیید فرم فوراً متوجه نتیجه می‌شود.'],
    ],
  },
  automation: {
    group: 'systems',
    intro: [
      'Show me one case you handle manually, such as taking a form response, recording it in a CRM and telling the next person. We connect those steps with n8n and code, and decide what should happen if something fails.',
      'یک کار دستی را نشان بدهید، مثلاً گرفتن پاسخ فرم، ثبت آن در CRM و خبر دادن به نفر بعدی. مرحله‌ها را با n8n و کدنویسی به هم وصل می‌کنیم و برای زمانی که مشکلی پیش می‌آید مسیر مشخص می‌گذاریم.',
    ],
    outputs: [
      ['A working workflow connecting the agreed tools, triggers and actions', 'گردش‌کار فعال با اتصال ابزارها، محرک‌ها و اقدام‌های توافق‌شده'],
      ['Validation, error alerts and human review where needed', 'اعتبارسنجی، اعلان خطا و بازبینی انسانی در جاهای لازم'],
      ['Run and maintenance notes. An AI agent can be scoped in for tasks like classification.', 'راهنمای اجرا و نگهداری. برای کارهایی مثل دسته‌بندی می‌توان ایجنت هوش مصنوعی را هم در محدودهٔ پروژه گذاشت.'],
    ],
    brief: [
      ['A sample of the current process, from trigger to result', 'نمونه‌ای از فرایند فعلی، از شروع تا نتیجه'],
      ['The tools involved and the person who decides on exceptions', 'ابزارهای درگیر و کسی که دربارهٔ موارد استثنا تصمیم می‌گیرد'],
      ['Information reaches the right tool and person with fewer manual steps. The team can see what happened when a case needs follow-up.', 'اطلاعات با مراحل دستی کمتر به ابزار و فرد درست می‌رسد. اگر موردی به پیگیری نیاز داشته باشد، تیم می‌بیند چه اتفاقی افتاده است.'],
    ],
  },
  'technical-support': {
    group: 'product',
    intro: [
      'Show me what you expected and what happens instead. I reproduce the issue, trace the cause and test the fix against the real flow, including nearby behavior the change could affect.',
      'بگویید چه انتظاری داشتید و چه اتفاقی می‌افتد. مشکل را بازتولید می‌کنم، علت را پیدا می‌کنم و اصلاح را در مسیر واقعی و بخش‌های مرتبط تست می‌کنم.',
    ],
    outputs: [
      ['A clear diagnosis of the issue and its impact', 'تشخیص روشن علت مشکل و بخش‌هایی که تحت‌تأثیرند'],
      ['A targeted fix and verification in the scenarios agreed on', 'اصلاح مشخص و بررسی آن در سناریوهای توافق‌شده'],
      ['A summary of the change and test results for you or your team', 'خلاصهٔ تغییرات و نتیجهٔ تست برای شما یا تیم‌تان'],
    ],
    brief: [
      ['A link or screenshot, plus the steps that reproduce the problem', 'لینک یا اسکرین‌شات همراه با مراحلی که مشکل را نشان می‌دهند'],
      ['The expected behavior, affected devices and any recent changes you know about', 'رفتار موردانتظار، دستگاه‌های درگیر و تغییرات اخیر، اگر از آن‌ها خبر دارید'],
      ['You can rerun the same steps, see the corrected result and tell your team what changed.', 'می‌توانید همان مراحل را دوباره انجام دهید، نتیجهٔ درست را ببینید و توضیح بدهید چه چیزی تغییر کرده است.'],
    ],
  },
};

const servicePlanExtras = {
  websites: [
    ['One site page around a clear action', 'یک صفحه با یک اقدام اصلی', 'Mobile and desktop layouts', 'چیدمان موبایل و دسکتاپ'],
    ['A multi-page site with a clear navigation', 'وب‌سایت چندصفحه‌ای با ناوبری روشن', 'Editable sections for recurring content', 'بخش‌های قابل‌ویرایش برای محتوای تکرارشونده'],
    ['A site with agreed themes, locales or integrations', 'سایت با تم‌ها، زبان‌ها یا اتصال‌های توافق‌شده', 'Migration and launch planning where needed', 'برنامهٔ مهاجرت و انتشار در صورت نیاز'],
  ],
  'interface-design': [
    ['One priority journey and its key screens', 'یک مسیر اصلی و صفحه‌های کلیدی آن', 'A clickable concept to review', 'کانسپت قابل‌کلیک برای بازبینی'],
    ['A complete flow with interaction states', 'یک مسیر کامل با حالت‌های تعاملی', 'A prototype and UI kit for the agreed screens', 'پروتوتایپ و UI Kit صفحه‌های توافق‌شده'],
    ['An interface across multiple journeys and roles', 'رابطی برای چند مسیر و نقش کاربری', 'Reusable patterns and developer handover', 'الگوهای قابل‌استفادهٔ مجدد و تحویل به توسعه‌دهنده'],
  ],
  'ai-systems': [
    ['An assistant for one well-defined task', 'یک دستیار برای یک وظیفهٔ مشخص', 'Tests with representative examples', 'تست با نمونه‌های واقعی'],
    ['An assistant connected to your approved knowledge sources', 'دستیار متصل به منابع دانش مجاز شما', 'A handoff route for requests that need review', 'مسیر ارجاع درخواست‌هایی که به بررسی نیاز دارند'],
    ['An agent that can use agreed tools within set permissions', 'ایجنت با دسترسی مشخص به ابزارهای توافق‌شده', 'Approval rules, evaluation and rollout', 'قواعد تأیید، ارزیابی و راه‌اندازی'],
  ],
  dashboards: [
    ['One live view of an agreed data source', 'یک نمای عملیاتی از یک منبع دادهٔ توافق‌شده', 'Definitions and filters for your key metrics', 'تعریف و فیلتر شاخص‌های اصلی'],
    ['Multiple views with a way to open the underlying detail', 'چند نما با امکان مشاهدهٔ جزئیات داده‌ها', 'Connections to the agreed data sources', 'اتصال به منابع دادهٔ توافق‌شده'],
    ['An operations panel with views for different roles', 'پنل عملیاتی با نماهای متناسب با نقش‌ها', 'Access rules and a data refresh process', 'قواعد دسترسی و روند به‌روزرسانی داده'],
  ],
  software: [
    ['A working first version for one core task', 'نسخهٔ قابل‌استفاده برای یک کار اصلی', 'A test of the task from start to finish', 'تست کار از ابتدا تا انتها'],
    ['A tool covering the agreed workflow and screens', 'ابزار عملیاتی با گردش‌کار و صفحه‌های توافق‌شده', 'User roles and the agreed tool connections', 'نقش‌های کاربری و اتصال‌های توافق‌شده'],
    ['A build shaped around several workflows or user groups', 'نرم‌افزار متناسب با چند فرایند یا گروه کاربری', 'Phased delivery and rollout documentation', 'تحویل مرحله‌ای و مستندات راه‌اندازی'],
  ],
  'mobile-apps': [
    ['An installable build for one key journey', 'نسخهٔ قابل‌نصب برای یک مسیر اصلی', 'Testing on the agreed mobile platform', 'تست روی پلتفرم موبایل توافق‌شده'],
    ['An app with the main screens and navigation', 'اپلیکیشن با صفحه‌های اصلی و ناوبری', 'Connections to agreed APIs or your existing system', 'اتصال به APIهای توافق‌شده یا سیستم فعلی'],
    ['A multi-feature build for the agreed platforms', 'نسخهٔ چندقابلیتی برای پلتفرم‌های توافق‌شده', 'Device testing and release preparation', 'تست روی دستگاه و آماده‌سازی انتشار'],
  ],
  motion: [
    ['One component built around one interaction', 'یک کامپوننت برای یک تعامل مشخص', 'Timing and responsive states', 'زمان‌بندی و حالت‌های واکنش‌گرا'],
    ['An interactive section or focused landing page', 'سکشن تعاملی یا لندینگ متمرکز', 'Touch, keyboard and reduced-motion states where relevant', 'حالت‌های لمس، کیبورد و کاهش حرکت در صورت کاربرد'],
    ['A coordinated set of components or sections', 'مجموعه‌ای هماهنگ از کامپوننت‌ها یا سکشن‌ها', 'Reusable motion rules and site integration', 'قواعد موشن قابل‌استفادهٔ مجدد و ادغام با سایت'],
  ],
  automation: [
    ['One trigger connected to one useful outcome', 'یک محرک متصل به یک خروجی مشخص', 'A tested workflow and an error path', 'گردش‌کار تست‌شده با مسیر رسیدگی به خطا'],
    ['A workflow that hands work between tools', 'گردش‌کاری برای انتقال کار بین ابزارها', 'Input checks and exception handling', 'کنترل ورودی و رسیدگی به موارد استثنا'],
    ['Multiple workflows with approval or AI steps where needed', 'چند گردش‌کار با تأیید انسانی یا هوش مصنوعی در صورت نیاز', 'Monitoring and recovery instructions', 'راهنمای پایش و بازیابی'],
  ],
  'technical-support': [
    ['Reproduce and fix one agreed issue', 'بازتولید و رفع یک مشکل توافق‌شده', 'Verify the fix on the affected route or device', 'بررسی اصلاح روی مسیر یا دستگاه درگیر'],
    ['Trace a problem across related screens or tools', 'ردیابی مشکل میان صفحه‌ها یا ابزارهای مرتبط', 'Test affected flows after the fix', 'تست مسیرهای تحت‌تأثیر پس از اصلاح'],
    ['Review several related failures or a performance bottleneck', 'بررسی چند اختلال مرتبط یا یک گلوگاه عملکرد', 'Prioritize fixes and verify the agreed improvements', 'اولویت‌بندی اصلاحات و بررسی بهبودهای توافق‌شده'],
  ],
};

const serviceHighlights = {
  websites: ['A launch-ready website', 'وب‌سایت آمادهٔ انتشار'],
  'interface-design': ['Prototype and UI kit', 'پروتوتایپ و UI Kit'],
  'ai-systems': ['A working AI assistant', 'دستیار هوش مصنوعی قابل‌استفاده'],
  dashboards: ['A connected dashboard', 'داشبورد متصل به داده‌ها'],
  software: ['A working application', 'نرم‌افزار قابل‌استفاده'],
  'mobile-apps': ['An installable app', 'اپلیکیشن قابل‌نصب'],
  motion: ['An interactive section', 'کامپوننت یا سکشن تعاملی'],
  automation: ['A tested workflow', 'گردش‌کار تست‌شده'],
  'technical-support': ['A verified fix', 'اصلاح تست‌شده'],
};

const serviceQuestions = {
  websites: [
    [['Can you improve my current website?', 'می‌شود وب‌سایت فعلی را بهتر کرد؟'], ['Yes. Start with an existing page and the action visitors struggle to complete. We can use that example to decide whether to keep, revise or rebuild parts of the site.', 'بله. از یک صفحهٔ فعلی و کاری که کاربران در آن به مشکل می‌خورند شروع کنید. همان نمونه کمک می‌کند مشخص شود کدام بخش‌ها بمانند، اصلاح شوند یا دوباره ساخته شوند.']],
    [['Can my team update the site after launch?', 'بعد از انتشار، تیم می‌تواند سایت را به‌روز کند؟'], ['Identify the content your team changes regularly. Editable sections and a handover can be scoped around those updates.', 'محتوایی را که تیم مرتب تغییر می‌دهد مشخص کنید. بخش‌های قابل‌ویرایش و آموزش تحویل را می‌توان متناسب با همان تغییرها تعریف کرد.']],
    [['What happens to existing page links?', 'لینک‌های صفحه‌های فعلی چه می‌شوند؟'], ['Share a list of important pages. A migration plan can map changed addresses to their replacements and check that the main routes work after launch.', 'فهرست صفحه‌های مهم را بدهید. در برنامهٔ مهاجرت می‌توان آدرس‌های تغییرکرده را به جایگزینشان وصل کرد و کارکرد مسیرهای اصلی را بعد از انتشار بررسی کرد.']],
  ],
  'interface-design': [
    [['Can we test the design before development?', 'می‌شود طرح را قبل از توسعه تست کرد؟'], ['Yes. A clickable prototype lets you follow the key task on a realistic screen and spot questions before implementation.', 'بله. با پروتوتایپ قابل‌کلیک می‌توانید کار اصلی را روی صفحه‌ای نزدیک به واقعیت دنبال کنید و سؤال‌ها را پیش از پیاده‌سازی پیدا کنید.']],
    [['Can the design use components we already have?', 'می‌شود از کامپوننت‌های فعلی استفاده کرد؟'], ['Share your design files or current interface. We can identify patterns worth keeping and document new ones where the task needs them.', 'فایل‌های طراحی یا رابط فعلی را بفرستید. مشخص می‌کنیم کدام الگوها ارزش حفظ کردن دارند و برای نیازهای جدید چه الگوهایی باید مستند شوند.']],
    [['What does the developer receive?', 'چه چیزهایی به توسعه‌دهنده تحویل داده می‌شود؟'], ['The agreed layouts, interaction states and reusable components can be delivered with notes about screen sizes and edge cases.', 'صفحه‌ها، حالت‌های تعاملی و کامپوننت‌های توافق‌شده می‌توانند همراه با توضیح اندازه‌های صفحه و حالت‌های خاص تحویل داده شوند.']],
  ],
  'ai-systems': [
    [['Can the assistant use our own documents?', 'دستیار می‌تواند از اسناد ما استفاده کند؟'], ['Yes, when the approved sources and access rules are clear. Start with a small set of documents and test real queries against them.', 'بله، وقتی منابع مجاز و قواعد دسترسی مشخص باشند. از چند سند شروع کنید و پرسش‌های واقعی را با همان‌ها آزمایش کنید.']],
    [['What happens when it cannot answer?', 'وقتی دستیار پاسخ را نمی‌داند چه می‌شود؟'], ['Agree on when it should ask for missing details, show an available source or hand the request to a teammate for review.', 'مشخص کنید چه زمانی اطلاعات ناقص را بپرسد، منبع موجود را نشان بدهد یا درخواست را برای بررسی به یکی از اعضای تیم بسپارد.']],
    [['How do we test it before launch?', 'پیش از عرضه چطور آن را امتحان کنیم؟'], ['Bring common requests and a few tricky ones. Review the answers, tool permissions and handoffs before exposing the first version to more users.', 'درخواست‌های رایج و چند نمونهٔ دشوار بیاورید. پاسخ‌ها، دسترسی ابزارها و ارجاع‌ها را پیش از ارائهٔ نسخهٔ اول به مخاطبان بیشتر بررسی کنید.']],
  ],
  dashboards: [
    [['Can the dashboard combine several data sources?', 'داشبورد می‌تواند چند منبع داده را کنار هم بیاورد؟'], ['Yes, if each source has a usable export or connection. Start with one decision and identify the fields, refresh timing and ownership that support it.', 'بله، اگر هر منبع خروجی یا اتصال قابل‌استفاده داشته باشد. از یک تصمیم شروع کنید و فیلدها، زمان به‌روزرسانی و مسئول هرکدام را مشخص کنید.']],
    [['What if a data source is late or unavailable?', 'اگر دادهٔ یک منبع دیر برسد یا در دسترس نباشد چه؟'], ['Show when the source last refreshed and flag affected metrics. People can see the last known result and know who to ask before acting on it.', 'زمان آخرین به‌روزرسانی منبع و شاخص‌های درگیر را نشان دهید. کاربر آخرین مقدار را می‌بیند و می‌داند پیش از اقدام از چه کسی بپرسد.']],
    [['Can different teams see different information?', 'تیم‌ها می‌توانند اطلاعات متفاوتی ببینند؟'], ['Decide what each role needs to view or change. The first version can include views and actions tailored to the agreed responsibilities.', 'مشخص کنید هر نقش چه چیزهایی را باید ببیند یا تغییر دهد. در نسخهٔ اول می‌توان نماها و اقدام‌ها را متناسب با همان مسئولیت‌ها تعریف کرد.']],
  ],
  software: [
    [['Can we start with one workflow?', 'می‌شود از یک گردش‌کار شروع کرد؟'], ['Yes. One complete example from request to outcome is a practical way to define the first release and test it with the people who will use it.', 'بله. دنبال کردن یک نمونهٔ کامل از درخواست تا نتیجه، راهی عملی برای تعریف نسخهٔ اول و آزمایش آن با کاربران واقعی است.']],
    [['Can the tool use our current accounts or data?', 'نرم‌افزار می‌تواند از حساب‌ها و داده‌های فعلی استفاده کند؟'], ['Share the systems you rely on and who owns them. We can check what can be connected, reused or imported before setting the scope.', 'سیستم‌هایی را که با آن‌ها کار می‌کنید و مسئول هرکدام را مشخص کنید. پیش از تعیین محدوده می‌توان بررسی کرد کدام اتصال، استفادهٔ مجدد یا انتقال داده ممکن است.']],
    [['How are roles and changes recorded?', 'نقش‌ها و تغییرها چطور ثبت می‌شوند؟'], ['List who can open, approve or change a record. An activity history can show the agreed changes, who made them and when they happened.', 'مشخص کنید چه کسی می‌تواند پرونده را ببیند، تأیید کند یا تغییر دهد. تاریخچه می‌تواند نوع تغییر، فرد مسئول و زمان آن را نشان بدهد.']],
  ],
  motion: [
    [['Can you add motion to the interface we already have?', 'می‌شود به رابط فعلی موشن اضافه کرد؟'], ['Yes. Share the screen or component and explain what the interaction should make clearer. We can review how it fits the existing layout and behavior.', 'بله. صفحه یا کامپوننت را بفرستید و بگویید تعامل باید چه چیزی را روشن‌تر کند. می‌شود هماهنگی آن را با چیدمان و رفتار فعلی بررسی کرد.']],
    [['Will the interaction work on a phone?', 'تعامل روی گوشی هم کار می‌کند؟'], ['Test the important action on touch devices, with a keyboard and with reduced motion. Each version should communicate the same state or result.', 'اقدام مهم را با لمس، کیبورد و حالت کاهش حرکت آزمایش کنید. در هر حالت، وضعیت یا نتیجه باید به یک اندازه روشن باشد.']],
    [['Can we review the timing before it ships?', 'قبل از انتشار می‌شود زمان‌بندی حرکت را دید؟'], ['Review a working example of the entry, interaction and exit. That gives the team a concrete place to adjust timing and feedback.', 'نسخه‌ای قابل‌اجرا از ورود، تعامل و خروج را مرور کنید. به این ترتیب تیم می‌تواند زمان‌بندی و بازخورد حرکت را روی یک نمونهٔ واقعی تنظیم کند.']],
  ],
  automation: [
    [['Can we keep the tools we use today?', 'می‌توانیم ابزارهای فعلی را نگه داریم؟'], ['Share the trigger, information and destination for one workflow. We can check which existing tools support the connection and which steps need another approach.', 'محرک، اطلاعات و مقصد یک گردش‌کار را مشخص کنید. می‌توان بررسی کرد کدام ابزارهای فعلی از اتصال پشتیبانی می‌کنند و کدام مرحله روش دیگری می‌خواهد.']],
    [['What happens when a workflow fails?', 'اگر گردش‌کار خطا بدهد چه می‌شود؟'], ['Decide what the workflow should record, who gets notified and how a failed attempt can be reviewed or retried without doing the same work twice.', 'مشخص کنید گردش‌کار چه چیزی ثبت کند، به چه کسی خبر بدهد و تلاش ناموفق چطور بررسی یا دوباره اجرا شود تا کار تکراری انجام نشود.']],
    [['Where can AI help in an automation?', 'هوش مصنوعی کجای اتوماسیون کمک می‌کند؟'], ['An assistant can classify unstructured input or prepare drafts. Keep explicit checks and human approval for outcomes that need someone to make a decision.', 'دستیار می‌تواند ورودی‌های بی‌ساختار را دسته‌بندی کند یا پیش‌نویس بسازد. برای نتیجه‌هایی که به تصمیم نیاز دارند، بررسی مشخص و تأیید انسانی در نظر بگیرید.']],
  ],
  'technical-support': [
    [['What should I include with the report?', 'در گزارش مشکل چه چیزهایی را بفرستم؟'], ['Share the page or app, the steps that show the issue, the expected result and the device you used. Screenshots help if the problem changes during loading.', 'صفحه یا اپ، مراحل بروز مشکل، نتیجهٔ موردانتظار و دستگاهی را که استفاده کردید بفرستید. اگر مشکل حین بارگذاری تغییر می‌کند، اسکرین‌شات کمک می‌کند.']],
    [['Can you work with a project already in progress?', 'می‌توانید در یک پروژهٔ در حال اجرا کمک کنید؟'], ['Yes. Agree on the affected flow and the access needed to reproduce it, then choose what can be tested and corrected within that scope.', 'بله. ابتدا مسیر درگیر و دسترسی لازم برای بازتولید را مشخص می‌کنیم، بعد معلوم می‌کنیم در همان محدوده چه چیزهایی قابل‌آزمایش و اصلاح‌اند.']],
    [['How will we know the fix works?', 'از کجا بفهمیم اصلاح درست کار می‌کند؟'], ['Repeat the original failing steps, then test a normal case and nearby behavior. Keep a short record of what changed and what the tests showed.', 'مراحل اولیه‌ای را که خطا می‌داد دوباره اجرا کنید. بعد حالت عادی و رفتار بخش‌های مرتبط را هم بیازمایید و خلاصه‌ای از تغییر و نتیجهٔ تست‌ها ثبت کنید.']],
  ],
};

function renderQuestionBox({id,heading,label,lead,entries,level=2}) {
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const key = escape(id);
  const h = level === 3 ? 'h3' : 'h2';
  return `<section class="site-question-box" id="${key}" aria-labelledby="${key}-heading" data-question-box>
    <header class="site-question-box__intro">
      <span class="site-question-box__tag" data-site-section-tag data-section-icon="question">${escape(label)}</span>
      <${h} id="${key}-heading">${escape(heading)}</${h}>
      ${lead ? `<p>${escape(lead)}</p>` : ''}
    </header>
    <div class="site-question-box__panel concept-faq">
      ${entries.map(([question,answer],i)=>`<details class="concept-faq-item"${i===0?' open':''}>
        <summary id="${key}-question-${i}"><span class="concept-faq-question">${escape(question)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></summary>
        <div class="concept-faq-body"><div><p>${escape(answer)}</p></div></div>
      </details>`).join('')}
    </div>
  </section>`;
}

const serviceCheck = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>';

function renderServicePlans(item,t) {
  const panels = servicePlanExtras[item[0]];
  const descriptions = [
    ['Start with one clear need.','از یک نیاز مشخص شروع کنید.'],
    ['Cover the main things you need to use day to day.','نیازهای اصلی کار روزمره را پوشش دهید.'],
    ['Shape the work around your team, tools and constraints.','محدوده را متناسب با تیم، ابزارها و شرایط‌تان تعریف کنید.'],
  ];
  const art = ['fold','ribbon','arc'];
  const context = new URLSearchParams(location.search);
  const requested = context.get('service') === item[0] ? servicePlanNames.findIndex(([id]) => id === context.get('plan')) : -1;
  const selected = requested < 0 ? 1 : requested;
  const mobile = item[0] === 'mobile-apps';
  const image = (name, eager=false) => `<img src="/concept-02/work-assets/plan-art/${name}.webp" alt="" decoding="async"${eager?'':' loading="lazy"'}>`;
  return `<section class="av-panel av-plans" aria-labelledby="av-plans-title">
    <h2 id="av-plans-title">${mobile ? t('Choose a project scope','محدودهٔ پروژه را انتخاب کنید') : t('Pick your Plan','پلن خود را انتخاب کنید')}</h2>
    <div class="connect-switch" data-service-plan-switch role="tablist" aria-labelledby="av-plans-title"><span class="connect-lens" aria-hidden="true"></span>${servicePlanNames.map(([id,en,fa],i)=>
      `<button type="button" role="tab" id="av-plan-tab-${id}" aria-selected="${i===selected}" tabindex="${i===selected?0:-1}" aria-controls="av-plan-${id}">${t(en,fa)}</button>`).join('')}</div>
    <div class="av-plan-stage">${servicePlanNames.map(([id,en,fa],i)=>{
      const [first,firstFa,second,secondFa]=panels[i];
      const params=new URLSearchParams({service:item[0],plan:id});
      if (mobile || t(false,true)) params.set('lang',t('en','fa'));
      const bullets=[t(first,firstFa),t(second,secondFa)];
      const included=[...bullets,t('Final review and handover for the agreed scope','بازبینی نهایی و تحویل محدودهٔ توافق‌شده')];
      return `<div class="av-plan-pane" id="av-plan-${id}" data-tier="${id}" role="tabpanel" tabindex="0" aria-labelledby="av-plan-tab-${id}" ${i===selected?'':'hidden'}>
        <div class="av-plan-hero">
          <div class="av-plan-intro">
            <h3>${t(en,fa)}</h3>
            ${mobile ? '' : `<div class="av-plan-quote"><span aria-hidden="true">${t('Quote','برآورد')}</span><strong>${t('Quote','برآورد')}</strong><em>${t('/ project','برای پروژه')}</em></div>`}
            <p class="av-plan-description">${t(...descriptions[i])}</p>
            <ul class="av-plan-highlights">${bullets.map(line=>`<li>${serviceCheck}<span>${line}</span></li>`).join('')}</ul>
            <a class="entry-store market-glass-surface" data-service-plan-action href="/services/request/?${params}">${t('Request this plan','درخواست این پلن')}</a>
          </div>
          <div class="av-plan-art" aria-hidden="true">${image(art[i],i===selected && item[0]!=='mobile-apps')}</div>
        </div>
        <div class="av-plan-included"><h4>${t('What’s included','چه چیزهایی تحویل می‌گیرید؟')}</h4>
          <ul>${included.map(line=>`<li>${serviceCheck}<span>${line}</span></li>`).join('')}</ul></div>
      </div>`;
    }).join('')}</div></section>`;
}

function mountServiceGlassActions(page) {
  const documentIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h7l4 4v12H7zM14 4v5h4M10 12h5m-5 4h5"/></svg>';
  const guideIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.8C10.7 5.7 9 5.2 7.3 5.2H5.4A1.9 1.9 0 0 0 3.5 7.1v10a1.9 1.9 0 0 0 1.9 1.9h1.9c1.7 0 3.4.5 4.7 1.6 1.3-1.1 3-1.6 4.7-1.6h1.9a1.9 1.9 0 0 0 1.9-1.9v-10a1.9 1.9 0 0 0-1.9-1.9h-1.9c-1.7 0-3.4.5-4.7 1.6Zm0 0v13.8"/></svg>';
  import('/concept-02/glass-action.mjs?v=1').then(({glassActionContent,mountGlassAction})=>{
    return Promise.all([...page.querySelectorAll('[data-service-plan-action],[data-service-request-action],[data-service-guide],[data-mobile-article-jump].entry-store')].map(async action=>{
      if(!action.isConnected) return;
      const icon=action.hasAttribute('data-service-guide') ? guideIcon : documentIcon;
      action.innerHTML=glassActionContent(action.textContent,icon);
      const cleanup=await mountGlassAction(action);
      if(action.isConnected) clearServiceLenses.push(cleanup);
      else cleanup?.();
    }));
  }).catch(()=>{});
}

function mountServicePlans(page) {
  const track=page.querySelector('[data-service-plan-switch]');
  if (!track) return;
  const tabs=[...track.querySelectorAll('[role=tab]')];
  const stage=track.nextElementSibling;
  const paneFor=tab=>page.querySelector('#'+tab.getAttribute('aria-controls'));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let current=tabs.find(tab=>tab.getAttribute('aria-selected')==='true');
  let resizeMotion;
  let switchLens;
  import('/concept-02/connect-switch.mjs').then(({mountConnectSwitchLens})=>{
    if(!track.isConnected) return;
    switchLens=mountConnectSwitchLens(track,()=>current);
    switchLens.position();
    clearServiceLenses.push(()=>switchLens.destroy());
  }).catch(()=>{});
  function rememberPlan(tab) {
    const {searchParams} = new URL(paneFor(tab).querySelector('[data-service-plan-action]').href);
    const url = new URL(location.href);
    url.searchParams.set('service', searchParams.get('service'));
    url.searchParams.set('plan', searchParams.get('plan'));
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }
  stage.addEventListener('click', event => {
    if (event.target.closest('[data-service-plan-action]') && event.button === 0 &&
        !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) rememberPlan(current);
  });
  function select(tab) {
    if(tab===current) return;
    rememberPlan(tab);
    const previousLens=switchLens?.bounds();
    const before=stage.getBoundingClientRect().height;
    resizeMotion?.cancel();
    current=tab;
    tabs.forEach(button=>{
      const active=button===tab;
      button.tabIndex=active?0:-1;
      button.setAttribute('aria-selected',String(active));
      paneFor(button).hidden=!active;
    });
    switchLens?.position(previousLens);
    paneFor(tab).querySelector('.av-plan-art img').loading='eager';
    if(motion.matches) return;
    const after=stage.getBoundingClientRect().height;
    if(Math.abs(before-after)>1) resizeMotion=stage.animate([{height:before+'px'},{height:after+'px'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  track.addEventListener('click',event=>{
    const tab=event.target.closest('[role=tab]');
    if(tab) select(tab);
  });
  track.addEventListener('keydown',event=>{
    const index=tabs.indexOf(event.target);
    if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const direction=page.dir==='rtl'?-1:1;
    const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:
      (index+tabs.length+direction*(event.key==='ArrowRight'?1:-1))%tabs.length;
    select(tabs[next]);
    tabs[next].focus();
  });
}

let serviceFilter = 'all';
let serviceFilterObserver;
let clearServiceLenses = [];

function serviceArtwork(item, variant = 'hero') {
  return '/concept-02/work-assets/artwork/' + item[6] + '-' + variant + '.webp';
}

const glowAsset = (name, width, height, attributes = 'loading="lazy"') =>
  `<img src="/concept-02/assets/glow/${name}" width="${width}" height="${height}" alt="" decoding="async" ${attributes}>`;

function glowText(source, values = {}, key = source) {
  const regional = globalThis.window?.PortfolioRegional;
  const translation = regional?.t?.(key);
  const text = translation && translation !== key ? translation : source;
  return escapeServiceText(text.replace(/\{([a-z]+)\}/g, (token, key) => values[key] ?? token));
}

function renderGlowVisaStack() {
  return `<div class="glow-card-stack glow-visa-stack" data-reference-reveal="replay" aria-hidden="true" dir="ltr">
    ${[['black','Glow Black'],['gold','Glow Gold'],['blue','Glow']].map(([color,label]) => `<div class="glow-pass glow-pass--${color}">
      ${glowAsset('card-texture.webp',404,229,'class="glow-visa-texture" loading="lazy"')}
      <small>${glowText('One-time card')}</small>
      <div class="glow-visa-brand"><strong>${label}</strong>${glowAsset('visa.svg',77,25)}</div>
    </div>`).join('')}
  </div>`;
}

function renderGlowBankScreen(view) {
  const lang = globalThis.window?.PortfolioRegional?.code ?? 'en';
  const enabledTab = ['Overview','Cashback','Stocks','Cryptos'][view];
  const asset = glowAsset;
  const panel = (heading, content) => `<div class="glow-bank-panel"><div class="glow-bank-panel-title">${glowText(heading)}<span>›</span></div>${content}</div>`;
  const balance = panel('Balance', `<div class="glow-bank-row glow-bank-row--cash">
    ${asset('bank-cash.svg',40,40)}<div><div><b>${glowText('Cash')}</b><b>$467.20</b></div><small><span>${glowText('Dollar')}</span><span>$370.13</span></small><small><span>${glowText('Euro')}</span><span>€98.07</span></small></div>
  </div><div class="glow-bank-row glow-bank-row--cash">
    ${asset('bank-stocks.svg',40,40)}<div><div><b>${glowText('Stocks')}</b><b>$2067.83</b></div><small><span>${glowText('{count} stocks', {count: 3})}</span><span class="glow-bank-gain">3.17%</span></small></div>
  </div>`);
  const cards = () => panel('Cards', [
    ['blue','Main','Debit','2424','$368.13'],['gold','Gold','Virtual','6589','$2.07'],['black','Black','Credit','3476','$120.000'],
  ].map(([color,name,kind,number,price]) => `<div class="glow-bank-row glow-bank-row--card">
    ${asset('card-'+color+'.webp',128,80)}<div><b>${glowText(name)}</b><small>${glowText(kind)} - ${number}</small></div><b>${price}</b>
  </div>`).join(''));
  const stocks = () => panel('Stocks', [
    ['stock-apple.svg',20,24,'Apple','AAPL','+6.38','219.62','+2.99%'],['stock-amd.svg',20,20,'AMD','AMD','+10.05','173.34','+6.23%'],['stock-intel.svg',32,12,'Intel','INTC','-0.56','19.84','-2.79%'],
  ].map(([icon,w,h,name,ticker,change,price,gain],i) => `<div class="glow-bank-row glow-bank-row--equity">
    <span class="glow-bank-stock-mark" data-stock="${i}">${asset(icon,w,h)}</span><div><b>${name}</b><small>${ticker}</small></div>
    <div class="glow-bank-quote"><b>${price}</b><small class="${gain.startsWith('-')?'glow-bank-loss':'glow-bank-gain'}">${change} · ${gain}</small></div>
  </div>`).join(''));
  const cryptos = () => panel('Cryptos', [
    ['coin-bitcoin.svg',24,24,'Bitcoin','BTC','$117,153.55','+1.82%'],['coin-ethereum.svg',16,24,'Ethereum','ETH','$3,871.20','+5.52%'],['coin-dogecoin.svg',16,16,'Dogecoin','DOGE','$0.2190','+6.7%'],
  ].map(([mark,w,h,name,ticker,price,gain],i) => `<div class="glow-bank-row glow-bank-row--equity">
    <span class="glow-bank-coin-mark" data-coin="${i}">${asset(mark,w,h)}</span><div><b>${name}</b><small>${ticker}</small></div><div class="glow-bank-quote"><b>${price}</b><small class="glow-bank-gain">${gain}</small></div>
  </div>`).join(''));
  const cashback = () => panel('Featured', `<div class="glow-bank-offers">${[
    ['rewards-abstract.webp',600,337,'Listenify','10%'],['rewards-green.webp',363,480,'Lumecosta','3%'],
    ['rewards-purple.webp',452,600,'Pinpoint','3%'],['rewards-orange.webp',387,480,'Lumecosta','3%'],
  ].map(([src,w,h,label,reward]) => `<div>${asset(src,w,h)}<b>${label}</b><small>${glowText('{rate} cashback', {rate: reward})}</small></div>`).join('')}</div>`);

  return `<div class="glow-bank-screen" data-glow-bank-view="${enabledTab.toLowerCase()}" lang="${escapeServiceText(lang)}" dir="ltr">
    <div class="glow-bank-status"><time datetime="09:41">9:41</time><span>▴ ▰ ▰</span></div>
    <div class="glow-bank-navigation"><span class="glow-bank-avatar">JM</span><strong>${glowText('Welcome, Jeff')}</strong><div>${asset('bank-bell.svg',24,24)}${asset('bank-settings.svg',24,24)}</div></div>
    <div class="glow-bank-tabs">${['Overview','Cards','Stocks','Cryptos','Cashback'].map(tab => `<span${tab===enabledTab?' data-active':''}>${glowText(tab, {}, 'Bank tab ' + tab)}</span>`).join('')}</div>
    ${view===0 ? `<div class="glow-bank-account"><small>${glowText('Personal Account')} ⌄</small><strong><sup>$</sup> 467.20</strong></div>` : ''}
    ${balance}
    ${view===1 ? cashback() : `${view!==3 ? cards() : ''}${stocks()}${view===3 ? cryptos() : ''}`}
  </div>`;
}

function renderGlowBankPhone(view) {
  return `<div class="glow-phone iphone-18-frame glow-bank-phone" aria-hidden="true">
    <div class="glow-device-camera iphone-18-island"></div>
    <div class="glow-device-screen iphone-18-screen">${renderGlowBankScreen(view)}</div>
  </div>`;
}

function mobileArticleLink(t, id, label, primary = false) {
  const direct = /^\/services\/mobile-apps\/(?:fa\/)?$/.test(location.pathname);
  const base = direct ? '' : '/services/mobile-apps/' + t('', 'fa/');
  const styles = primary ? 'entry-store market-glass-surface' : 'entry-contact entry-contact--standalone';
  return `<a class="${styles} glow-article-link" href="${base}#${id}" data-mobile-article-jump="${id}">${label}</a>`;
}

function renderMobileAppGlow({t, guideHref, kaiAvatar, guide}) {
  const asset = glowAsset;
  const cardStack = () => guide ? `<div class="glow-card-stack" data-reference-reveal="replay" aria-hidden="true">${[
    ['black', guide ? t('Mobile web', 'وب‌اپ موبایل') : t('Native iOS', 'اپ بومی آیفون')],
    ['gold', guide ? t('Native app', 'اپ بومی') : t('Native Android', 'اپ بومی اندروید')],
    ['blue', t('Cross-platform', 'اپ چندسکویی')],
  ].map(([color,label]) => `<div class="glow-pass glow-pass--${color}"><span>${label}</span><b>YS</b></div>`).join('')}</div>` : renderGlowVisaStack();
  const phoneContent = guide?.d.workflow.map(([, , , title, detail], i) => [
    guide.e(title), guide.e(detail), [
      [t('Find a service','انتخاب خدمت'),t('Choose a time','انتخاب زمان'),t('View availability','دیدن زمان‌های آزاد')],
      [t('Selected appointment','نوبت انتخاب‌شده'),t('Details saved on device','اطلاعات روی گوشی ذخیره شد'),t('Retry when online','تلاش دوباره پس از اتصال')],
      [t('Availability checked','ظرفیت بررسی شد'),t('Confirmed by server','تأیید سرور'),t('Booking reference','شمارهٔ رزرو')],
      [t('Time and location','زمان و آدرس'),t('Change appointment','تغییر نوبت'),t('Reminder preferences','تنظیمات یادآوری')],
    ][i],
  ]);
  const phone = index => {
    if (!guide) return renderGlowBankPhone(index);
    const [title, description, rows] = phoneContent[index];
    return `<div class="glow-phone iphone-18-frame" aria-hidden="true">
      <div class="glow-device-camera iphone-18-island"></div>
      <div class="glow-device-screen iphone-18-screen">
        <div class="glow-device-status"><time dir="ltr">9:41</time><span>● ▰</span></div>
        <div class="glow-device-intro"><span class="glow-device-mark">YS</span><strong>${title}</strong></div>
        <div class="glow-device-tabs"><b>${t('Explore','جست‌وجو')}</b><span>${t('Bookings','رزروها')}</span><span>${t('Profile','پروفایل')}</span></div>
        <div class="glow-device-summary"><small>${guide ? t('Appointment','نوبت') : t('Workspace','فضای کار')}</small><strong>${description}</strong></div>
        ${index === 1 ? `<div class="glow-device-collage">${[
          ['rewards-abstract.webp',600,337], ['rewards-green.webp',363,480], ['rewards-purple.webp',452,600], ['rewards-orange.webp',387,480],
        ].map(([src,w,h]) => asset(src,w,h)).join('')}</div>` : ''}
        <div class="glow-device-rows">${rows.map((row,i) => `<div>${asset(['card-blue.webp','card-gold.webp','card-black.webp'][i],128,80)}<span>${row}</span><b>›</b></div>`).join('')}</div>
      </div>
    </div>`;
  };
  const foundations = guide ? guide.d.essentials.slice(0,3).map(([, title, body]) => [guide.e(title), guide.e(body)]) : [
    [t('Start with one job','از یک کار مشخص شروع کنید'),t('Describe the moment a person reaches for their phone and what they should be able to finish in a few taps.','مشخص کنید کاربر در چه موقعیتی سراغ گوشی می‌رود و چه کاری را باید با چند لمس تمام کند.')],
    [t('Choose a way to build','روش ساخت را انتخاب کنید'),t('Compare a native app, a shared iOS and Android codebase, and a mobile web app against your device needs and release plans.','اپ بومی، کد مشترک آیفون و اندروید و وب‌اپ موبایل را با توجه به نیازهای دستگاه و برنامهٔ انتشار مقایسه کنید.')],
    [t('Plan for real devices','برای گوشی‌های واقعی برنامه‌ریزی کنید'),t('Test smaller screens, slower connections and permissions. Make it clear what users can still do when the app is offline.','صفحه‌های کوچک، اتصال کند و مجوزها را تست کنید. مشخص کنید کاربر در حالت آفلاین هنوز چه کارهایی می‌تواند انجام دهد.')],
  ];
  const approaches = guide ? guide.d.types.map(({label, body}) => [guide.e(label), guide.e(body)]) : [
    [t('Mobile web app','وب‌اپ موبایل'),t('Start with a link if most people find you through search or visit occasionally. Test browser support for any device feature the task depends on.','اگر بیشتر کاربران از جست‌وجو وارد می‌شوند یا گهگاه به شما سر می‌زنند، از یک لینک شروع کنید. قابلیت‌های ضروری دستگاه را در مرورگرهای هدف بسنجید.')],
    [t('Cross-platform app','اپ چندسکویی'),t('Use a shared codebase when returning users need an installed app on iOS and Android. Test permissions and navigation on each platform.','وقتی کاربران به اپ نصب‌شده روی آیفون و اندروید نیاز دارند، بخش‌های مناسب کد را مشترک کنید. مجوزها و ناوبری را روی هر پلتفرم جداگانه تست کنید.')],
    [t('Native app','اپ بومی'),t('Use platform-specific development when the core journey depends on advanced device APIs, performance or interactions unique to iOS or Android.','اگر مسیر اصلی به قابلیت خاص دستگاه، عملکرد بالا یا تعامل ویژهٔ آیفون یا اندروید وابسته است، ساخت بومی را بررسی کنید.')],
  ];
  const showcases = guide ? [
    [t('Prototype','پروتوتایپ'),t('Make the first booking testable.','اولین رزرو را قابل‌آزمایش کنید.'),t('Start with one appointment from time selection to confirmation. Watch where people get stuck and test a different time before adding more screens.','یک نوبت را از انتخاب زمان تا تأیید نمونه‌سازی کنید. ببینید کاربر کجا مکث می‌کند و پیش از اضافه‌کردن صفحه‌های بیشتر، تغییر زمان را هم امتحان کنید.'),[t('User task','کار کاربر'),t('Availability','ظرفیت'),t('Confirmation','تأیید')]],
    [t('Development','توسعه'),t('Keep the booking through a dropped connection.','با قطع اتصال اطلاعات رزرو را نگه دارید.'),t('Save the chosen time and form details on the device when appropriate. Keep the booking visibly pending until the server rechecks availability and confirms it.','زمان انتخابی و اطلاعات لازم فرم را در صورت نیاز روی گوشی ذخیره کنید. تا سرور دوباره ظرفیت را بررسی و رزرو را تأیید نکرده، وضعیت را در انتظار تأیید نشان بدهید.'),[t('Saved input','ورودی ذخیره‌شده'),t('Pending state','در انتظار تأیید'),t('Server response','پاسخ سرور')]],
    [t('Testing and release','تست و انتشار'),t('Test the app on the phones people use.','اپ را روی گوشی‌هایی که کاربران دارند تست کنید.'),t('Check your main journey at small screen sizes, through a permission prompt and on a slow connection. Then define who monitors failures and ships updates.','مسیر اصلی را روی صفحهٔ کوچک، هنگام درخواست مجوز و با اینترنت کند امتحان کنید. بعد مشخص کنید چه کسی خطاها را پیگیری می‌کند و نسخه‌های بعدی را منتشر می‌کند.'),[t('Device tests','تست روی دستگاه'),t('Release readiness','آمادگی انتشار'),t('Maintenance','نگهداری')]],
  ] : [
    [t('Design','طراحی'),t('Map the first useful journey.','اولین مسیر کاربردی را مشخص کنید.'),t('Start with a real scenario such as reserving a desk. A clickable prototype shows what people need to know, where they hesitate and how they recover if a time fills up.','از سناریویی مثل رزرو میز شروع کنید. پروتوتایپ قابل‌کلیک نشان می‌دهد کاربر چه اطلاعاتی نیاز دارد، کجا مکث می‌کند و اگر زمان پر شود چطور ادامه می‌دهد.'),[t('User flow','مسیر کاربر'),t('Clickable prototype','پروتوتایپ قابل‌کلیک'),t('Screen states','وضعیت‌های رابط')]],
    [t('Development','توسعه'),t('Connect it to the systems you use.','اپ را به سیستم‌های فعلی وصل کنید.'),t('Decide what the phone can do offline, what needs a server and which accounts or data can be shared with your existing website.','تصمیم بگیرید چه کاری روی گوشی در حالت آفلاین انجام می‌شود، چه کاری به سرور نیاز دارد و کدام حساب‌ها یا داده‌ها با وب‌سایت مشترک هستند.'),[t('Accounts','حساب‌ها'),t('API integration','اتصال API'),t('Offline handling','حالت آفلاین')]],
    [t('Release','انتشار'),t('Test the app people will install.','نسخه‌ای را تست کنید که کاربر نصب می‌کند.'),t('Run the full flow on representative devices and fix the issues you find. Agree on store requirements, ownership and updates before release.','تمام مسیر را روی دستگاه‌های نماینده تست کنید و ایرادها را رفع کنید. پیش از انتشار، الزامات فروشگاه، مالکیت و به‌روزرسانی‌ها را مشخص کنید.'),[t('Device tests','تست روی دستگاه'),t('Store preparation','آماده‌سازی انتشار'),t('Handover','تحویل')]],
  ];
  const editorial = guide ? [
    ['editorial-style.webp',660,497,t('Retail','فروشگاه')],
    ['editorial-shop.webp',660,660,t('Orders','سفارش‌ها')],
    ['rewards-purple.webp',452,600,t('Membership','عضویت')],
    ['editorial-listen.webp',480,480,t('Media','رسانه')],
    ['editorial-health.webp',453,600,t('Appointments','نوبت‌گیری')],
    ['editorial-travel.webp',336,600,t('Travel','سفر')],
    ['rewards-orange.webp',387,480,t('Local services','خدمات محلی')],
  ] : [
    ['editorial-style.webp',660,497,t('Retail','فروشگاه')],
    ['editorial-shop.webp',660,660,t('Orders','سفارش‌ها')],
    ['rewards-purple.webp',452,600,t('Membership','عضویت')],
    ['editorial-vectorgrid.webp',400,86,t('Business tools','ابزارهای کسب‌وکار')],
    ['editorial-listen.webp',480,480,t('Media','رسانه')],
    ['editorial-health.webp',453,600,t('Appointments','نوبت‌گیری')],
    ['editorial-travel.webp',336,600,t('Travel','سفر')],
  ];
  const outputs = guide ? [
    [t('A reviewed first journey','بازبینی مسیر اصلی'),t('Get from the first screen to confirmation in one run. Repeat with a full slot and make sure the app offers another time.','در یک نوبت تست، از اولین صفحه تا تأیید پیش بروید. مسیر را با یک زمان پر تکرار کنید و ببینید آیا اپ زمان دیگری پیشنهاد می‌دهد.')],
    [t('A plan for weak connections','برنامه‌ای برای اتصال ضعیف'),t('Use a slow or disconnected test device to check what the app stores and what it needs to confirm with the server.','با گوشی تست و اتصال کند یا قطع بررسی کنید اپ چه اطلاعاتی نگه می‌دارد و برای تأیید کدام کار به سرور نیاز دارد.')],
    [t('An installation test','تست نصب'),t('Install a test build on the devices you intend to support. Check the first launch, text size, permissions and the upgrade from an earlier build.','نسخهٔ آزمایشی را روی گوشی‌های هدف نصب کنید. اولین اجرا، اندازهٔ متن، مجوزها و به‌روزرسانی از نسخهٔ قبلی را بررسی کنید.')],
    [guide.e(guide.d.essentials[3][1]), guide.e(guide.d.essentials[3][2])],
  ] : [
    [t('Test the whole task','مسیر کار را از ابتدا تا انتها تست کنید'), t('Give a tester the goal and watch them go from the first screen to a result. Include empty, loading and error states.','هدف را به آزمونگر بگویید و ببینید از صفحهٔ اول چطور به نتیجه می‌رسد. حالت‌های خالی، بارگذاری و خطا را هم امتحان کنید.')],
    [t('Confirm the data flow','مسیر داده را بررسی کنید'), t('Identify which system owns each record. Verify that account and record updates are reflected in the app after a refresh or interrupted session.','مشخص کنید مرجع هر رکورد کدام سیستم است. بررسی کنید تغییر حساب یا رکورد پس از به‌روزرسانی یا قطع اتصال چطور در اپ دیده می‌شود.')],
    [t('Install a test build','نسخهٔ آزمایشی را نصب کنید'), t('Use representative phones to test first use, large text, permissions, slow connections and upgrades from an earlier build.','با گوشی‌های نمایندهٔ مخاطبان، اولین اجرا، متن درشت، مجوزها، اتصال کند و ارتقا از نسخهٔ قبلی را امتحان کنید.')],
    [t('Prepare for release and updates','برای انتشار و نگهداری آماده شوید'), t('Decide who owns the store account and who reviews failures. Prepare the listing, privacy information and support contact before submission.','مالک حساب فروشگاه و مسئول پیگیری خطاها را مشخص کنید. معرفی اپ، اطلاعات حریم خصوصی و راه پشتیبانی را پیش از ارسال آماده کنید.')],
  ];
  const sectionHeader = (id, title, lead) => `<header class="glow-section-header"><h2 id="${id}">${title}</h2><p>${lead}</p></header>`;
  const phoneDemo = label => `<span class="glow-demo-label">${label}</span>`;
  const titleId = guide ? 'guide-title' : 'glow-title';
  const heroTag = guide ? 'header' : 'section';
  const platforms = `<div class="glow-platforms" aria-label="${guide ? t('App store platforms','فروشگاه‌های اپلیکیشن') : t('Supported development platforms','پلتفرم‌های توسعه')}">
        <span>${asset('app-store.svg',40,40,'')}<strong>iOS</strong><small>App Store</small></span>
        <span>${asset('play-store.svg',40,40,'')}<strong>Android</strong><small>Google Play</small></span>
      </div>`;
  const showcaseLinks = [
    [t('Try the booking demo', 'امتحان کردن دموی رزرو'), '#journey'],
    [t('Compare platforms', 'مقایسهٔ پلتفرم‌ها'), '#platforms'],
    [t('Prepare for launch', 'آماده‌سازی برای انتشار'), '#launch'],
  ];
  const articleLinks = [
    ['app-roadmap',t('Read the roadmap','خواندن مسیر ساخت')],
    ['app-resilience',t('Read about weak connections','طراحی برای قطع اتصال')],
    ['app-release',t('Read the launch checklist','خواندن چک‌لیست انتشار')],
  ];

  return `<${heroTag} class="glow-hero" aria-labelledby="${titleId}">
    <div class="glow-hero-copy">
      ${guide ? '' : platforms + '\n      '}<h1 id="${titleId}">${guide ? guide.e(guide.d.title) : t('How to build a mobile app for iOS and Android','چطور برای آیفون و اندروید اپلیکیشن بسازیم؟')}</h1>
      <p>${guide ? guide.e(guide.d.lead) : t('Turn one useful task into an app people can install and return to. Learn when a link is enough, how to choose between iOS and Android, and what to test before publishing.','از یک کار مشخص به اپی برسید که کاربر بتواند نصبش کند و دوباره به آن برگردد. ببینید چه زمانی یک لینک کافی است، بین آیفون و اندروید چطور تصمیم بگیرید و پیش از انتشار چه چیزهایی را امتحان کنید.')}</p>${guide ? '\n      ' + platforms : ''}
      <div class="glow-hero-actions av-detail-actions">${guide ? `
        ${guide.jump(t('Try the booking demo','امتحان کردن دموی رزرو'),'#journey')}
        <a class="entry-contact entry-contact--standalone" href="${guide.e(guide.serviceUrl)}">${t('View the app service','دیدن سرویس ساخت اپلیکیشن')}</a>` : `
        ${mobileArticleLink(t,'app-roadmap',t('Read the roadmap','خواندن مسیر ساخت'),true)}
        <a class="entry-store market-glass-surface" data-service-guide href="${guideHref}">${t('Read the app guide','خواندن راهنمای ساخت اپ')}</a>
        <button class="av-pill av-ask-service" type="button" aria-haspopup="dialog" data-ask-service="mobile-apps"><span class="av-ask-avatar" aria-hidden="true">${kaiAvatar}</span><span>${t('Ask Kai','از کای بپرسید')}</span></button>`}
      </div>${guide ? `\n      ${guide.byline()}` : ''}
    </div>
    ${guide ? `<figure class="glow-hero-device">
      ${phone(0)}<figcaption class="glow-demo-label">${t('Example appointment app','نمونهٔ اپلیکیشن رزرو')}</figcaption>
    </figure>` : `<figure class="glow-hero-device">
      ${phone(0)}
      <button class="glow-hero-preview-hit" type="button" data-service-preview aria-haspopup="dialog" aria-label="${t('Open app preview','باز کردن پیش‌نمایش اپلیکیشن')}">${phoneDemo(t('Glow app preview','پیش‌نمایش اپ Glow'))}</button>
    </figure>`}
  </${heroTag}>

  <section class="glow-foundations" aria-labelledby="glow-foundations">
    ${sectionHeader('glow-foundations',t('What makes an app worth opening?','چه چیزی اپ را به انتخاب کاربر تبدیل می‌کند؟'),t('Start with a job people already want to do on their phones. A focused first version gives you something real to test before you commit to more screens.','با کاری شروع کنید که کاربر از قبل می‌خواهد با گوشی انجام دهد. نسخهٔ اولِ متمرکز به شما کمک می‌کند قبل از اضافه کردن صفحه‌های بیشتر، همان مسیر را امتحان کنید.'))}
    <div class="glow-foundation-grid">${foundations.map(([title,copy],i) => `<article>
      <div class="glow-foundation-visual" aria-hidden="true">${i === 0
        ? `<div class="glow-mini-schedule"><span>${t('Find a space','پیدا کردن فضا')}</span><span>${t('Pick a time','انتخاب زمان')}</span><span>${t('Confirm','تأیید')}</span></div>`
        : i === 1
          ? `<div class="glow-mini-platforms"><span>iOS</span><span>Android</span><span>Web</span></div>`
          : asset('secure.webp',256,252)}</div>
      <h3>${title}</h3><p>${copy}</p>
    </article>`).join('')}</div>
  </section>

  <section class="glow-approaches"${guide ? ' id="platforms"' : ''} aria-labelledby="glow-approaches">
    <div class="glow-approach-art">${cardStack()}</div>
    <div class="glow-approach-copy">
      <h2 id="glow-approaches">${t('Three ways to build a mobile app','سه مسیر برای ساخت اپلیکیشن موبایل')}</h2>
      <p>${guide ? guide.e(guide.d.decision.lead) : t('The right approach depends on where people use the app and which phone capabilities you need.','مسیر مناسب به موقعیت استفادهٔ کاربر و قابلیت‌هایی بستگی دارد که از گوشی لازم دارید.')}</p>
      <ul>${approaches.map(([title,copy]) => `<li><span class="glow-lens" aria-hidden="true">✓</span><div><h3>${title}</h3><p>${copy}</p></div></li>`).join('')}</ul>
    </div>
  </section>

  <section class="glow-showcase"${guide ? ' id="glow-build-steps"' : ''} aria-label="${guide ? t('Steps to build an app','مراحل ساخت اپلیکیشن') : t('How we build the app','مراحل ساخت اپلیکیشن')}">
    ${showcases.map(([label,title,copy,tags],i) => `<article class="glow-showcase-card">
      <div class="glow-showcase-copy"><span ${guide ? 'class="ys-section-tag" data-section-icon="process"' : 'class="glow-lens glow-showcase-label"'}>${label}</span><h2>${title}</h2><p>${copy}</p>
        <ul>${tags.map(tag => `<li class="glow-lens">${tag}</li>`).join('')}</ul>
        ${guide ? guide.jump(...showcaseLinks[i]) : mobileArticleLink(t,...articleLinks[i])}</div>
      <div class="glow-showcase-device"${guide ? '' : ' data-reference-reveal="replay" data-reference-threshold="0"'}>${phone(i+1)}${phoneDemo(guide ? t('Illustrative app screen','نمای نمونهٔ اپلیکیشن') : t('Glow app screen','نمای اپ Glow'))}</div>
    </article>`).join('')}
  </section>

  <section class="glow-use-cases" aria-labelledby="glow-use-cases">${guide ? '' : '\n    <div class="glow-use-cases-inner">'}
    <header><h2 id="glow-use-cases">${t('Where do people need your app?','کاربر کجا به اپ شما نیاز دارد؟')}</h2><p>${t('Think about the moment someone needs to book, order, check progress or return to an account on the go.','به لحظه‌ای فکر کنید که کسی می‌خواهد با گوشی رزرو کند، سفارش بدهد، وضعیت کاری را ببیند یا به حسابش برگردد.')}</p></header>
    <div class="glow-editorial-grid">${editorial.map(([src,w,h,label]) => `<figure data-reference-reveal="replay">${asset(src,w,h)}<figcaption class="glow-lens">${label}</figcaption></figure>`).join('')}</div>${guide ? '' : '\n    </div>'}
  </section>

  <section class="glow-delivery"${guide ? ' id="launch"' : ''} aria-labelledby="glow-delivery">
    ${guide
      ? sectionHeader('glow-delivery',t('What to check before you publish','پیش از انتشار چه چیزهایی را بررسی کنید؟'),t('Use a build you can install to test the first journey. Set a clear release owner before publishing on the first platform.','مسیر اول را با نسخه‌ای که می‌توانید نصب کنید آزمایش کنید. پیش از انتشار روی پلتفرم اول، مسئول انتشار را مشخص کنید.'))
      : sectionHeader('glow-delivery',t('How to tell if a mobile app is ready to launch','از کجا بفهمیم اپ آمادهٔ انتشار است؟'),t('Use a build you can install to check the first journey on real phones. Review the data, permissions and responsibilities before submitting it to a store.','مسیر اصلی را با نسخهٔ قابل‌نصب روی گوشی‌ واقعی امتحان کنید. پیش از ارسال به فروشگاه، داده‌ها، مجوزها و مسئولیت‌ها را مرور کنید.'))}
    <div class="glow-delivery-grid">
      ${outputs.map(([title,copy],i) => `<article class="glow-output glow-output--${i+1}">
        <div class="glow-output-copy"><h3>${title}</h3><p>${copy}</p></div>
        <div class="glow-output-art" aria-hidden="true">${i===0 ? cardStack() : i===1 ? asset('global.webp',600,323) : i===2
          ? `<div class="glow-preview-receipt glow-lens" data-reference-reveal="replay"><span>✓</span><strong>${t('Build ready for testing','نسخه آمادهٔ تست است')}</strong><small>iOS · Android</small></div>`
          : `<div class="glow-release-steps">${[t('Test','تست'),t('Prepare','آماده‌سازی'),t('Release','انتشار')].map(step=>`<span class="glow-lens">${glowText(step)} ✓</span>`).join('')}</div>`}</div>
      </article>`).join('')}
      <dl class="glow-delivery-metrics">${guide ? guide.d.decision.visual.slice(1).map(([label, detail]) => `<div><dt>${guide.e(label)}</dt><dd>${guide.e(detail)}</dd></div>`).join('') : `
        <div><dt>${t('Check first','اول بررسی کنید')}</dt><dd>${t('One complete task','یک مسیر کامل')}</dd></div>
        <div><dt>${t('Test the edge case','حالت حساس را تست کنید')}</dt><dd>${t('Slow or lost connection','اتصال کند یا قطع‌شده')}</dd></div>
        <div><dt>${t('Set up before launch','قبل از انتشار تعیین کنید')}</dt><dd>${t('An owner for updates','مسئول به‌روزرسانی')}</dd></div>`}
      </dl>
    </div>
  </section>`;
}

function renderMobileAppEditorial({t, guideHref, contactHref}) {
  const chapters = t([
    {
      id:'app-roadmap', label:'Development roadmap', title:'Define the first useful version',
      paragraphs:[
        'Write down the moment someone reaches for their phone, the task they want to finish and the result they should see. For a local service, that could mean checking availability, requesting a time and finding the appointment again later.',
        'Start with the full path for that task. List the information needed, the systems that already hold it and the person who maintains it. Put extra journeys such as loyalty, billing history or recommendations in a separate list until the core path is easy to complete.',
      ],
      steps:[['Sketch the journey','Show where someone enters, makes a decision and sees the outcome.'],['Try the risky step','Make a prototype of the step most likely to fail. Test it with realistic data and a phone someone will actually use.'],['Choose one release to learn from','Decide who will try it, which task they should complete and how their feedback will reach the team.']],
    },
    {
      id:'app-platforms', label:'iOS, Android or web', title:'Choose a platform from the task',
      paragraphs:[
        'A link can be the shortest route when people find the service through search or use it infrequently. If they use it often, check whether an installed app would make the repeated task easier to reach or help it work in conditions the website currently cannot handle.',
        'When a website already holds accounts and customer records, use a shared backend where it fits. Map login, permissions and data ownership before designing a mobile route through those records.',
      ],
      steps:[['Mobile web','Run the task in the browsers your customers use. Verify any installation, notifications or offline needs on those browsers.'],['Cross-platform','Use a shared build where it fits and test navigation, permissions and interrupted tasks on both iOS and Android.'],['Native','Prototype the key device capability early. Start on the platform your first users need and plan what maintaining a second platform would involve.']],
    },
    {
      id:'app-resilience', label:'Offline and recovery', title:'Design the moments when things go wrong',
      paragraphs:[
        'Consider a person uploading a document from their phone when the network drops. The app can keep the draft and show a retry option. If the server confirms receipt, show the time and a reference. An upload still waiting for confirmation should keep its pending state.',
        'Keep only the device data needed for the task. Explain permissions when the person needs the feature and make it clear what they can still do if they decline access.',
      ],
      steps:[['Before the action','Show which information was saved and what the person can edit.'],['While it is pending','Keep the next step visible and make repeat attempts safe.'],['After confirmation','Show the outcome, record any reference and make the next relevant action easy to find.']],
    },
    {
      id:'app-release', label:'Testing and launch', title:'Run a launch checklist on real phones',
      paragraphs:[
        'Install a test build before preparing the store listing. Try the most common task on a small screen, with enlarged text, on a slow connection and after denying a permission. Upgrade from the previous build if you have one and check that the app preserves existing records.',
        'For store distribution, have the account owner prepare the listing and privacy disclosures. Agree on who reads support requests, learns about crashes and decides when a fix is ready to release.',
      ],
      steps:[['Pick your first test devices','Use evidence about your first users to decide which iOS and Android versions to test.'],['Check the handoff','Record how to build the app, who controls release access and how to review issues.'],['Plan the next release','Use feedback from the first task to decide what to improve before adding new journeys.']],
    },
  ],[
    {
      id:'app-roadmap', label:'مسیر ساخت اپ', title:'اولین نسخهٔ مفید را تعریف کنید',
      paragraphs:[
        'موقعیتی را بنویسید که کاربر در آن سراغ گوشی می‌رود. چه کاری باید تمام کند و در پایان چه نتیجه‌ای ببیند؟ برای یک کسب‌وکار محلی، این مسیر می‌تواند دیدن زمان‌های آزاد، درخواست نوبت و پیدا کردن دوبارهٔ نوبت باشد.',
        'از مسیر کامل همان کار شروع کنید. مشخص کنید چه اطلاعاتی لازم است، اکنون کجا نگهداری می‌شود و چه کسی مسئول آن است. قابلیت‌هایی مثل وفاداری، تاریخچهٔ پرداخت یا پیشنهادها را جداگانه ثبت کنید تا زمانی که انجام کار اصلی برای کاربر راحت شده باشد.',
      ],
      steps:[['مسیر را روی کاغذ بیاورید','نشان بدهید کاربر از کجا وارد می‌شود، کجا تصمیم می‌گیرد و نتیجه را کجا می‌بیند.'],['مرحلهٔ پرریسک را امتحان کنید','از مرحله‌ای که احتمال شکستش بیشتر است نمونه بسازید. آن را با دادهٔ واقع‌نما و گوشی‌ مشابه گوشی کاربران تست کنید.'],['هدف نسخهٔ اول را مشخص کنید','معلوم کنید چه کسانی آن را آزمایش می‌کنند، چه کاری را باید تمام کنند و بازخوردشان چطور به تیم می‌رسد.']],
    },
    {
      id:'app-platforms', label:'آیفون، اندروید یا وب', title:'پلتفرم را براساس کار انتخاب کنید',
      paragraphs:[
        'وقتی بیشتر افراد از جست‌وجو وارد می‌شوند یا گهگاه به خدمات نیاز دارند، یک لینک می‌تواند کوتاه‌ترین مسیر باشد. اگر مرتب برمی‌گردند، بررسی کنید نصب اپ دسترسی به کار تکراری را ساده‌تر می‌کند یا در شرایطی کمک می‌کند که وب‌سایت فعلی پاسخ‌گو نیست.',
        'اگر وب‌سایت از قبل حساب‌ها و سوابق مشتریان را دارد، در صورت امکان همان زیرساخت را به کار بگیرید. پیش از طراحی مسیر موبایل، ورود به حساب، دسترسی‌ها و مالکیت داده را مشخص کنید.',
      ],
      steps:[['وب‌اپ موبایل','کار را در مرورگرهای پرکاربرد مشتریان امتحان کنید. نیاز به نصب، اعلان یا استفادهٔ آفلاین را در همان مرورگرها بسنجید.'],['اپ چندسکویی','بخش‌های مناسب کد را مشترک کنید. ناوبری، مجوزها و ادامهٔ کار پس از اختلال را روی آیفون و اندروید جداگانه تست کنید.'],['اپ بومی','قابلیت اصلی دستگاه را زود نمونه‌سازی کنید. از پلتفرم موردنیاز کاربران اولیه شروع کنید و نگهداری پلتفرم دوم را هم در نظر بگیرید.']],
    },
    {
      id:'app-resilience', label:'قطعی و ادامهٔ کار', title:'برای وقتی که کار طبق انتظار پیش نمی‌رود طراحی کنید',
      paragraphs:[
        'فرض کنید کاربری با گوشی مدرکی می‌فرستد و اینترنت قطع می‌شود. اپ می‌تواند پیش‌نویس را نگه دارد و امکان تلاش دوباره بدهد. وقتی سرور دریافت را تأیید کرد، زمان و شمارهٔ پیگیری را نشان دهید. تا پیش از آن، وضعیت در انتظار باقی بماند.',
        'فقط اطلاعات لازم برای همان کار را روی دستگاه نگه دارید. وقتی کاربر به قابلیتی نیاز دارد دلیل درخواست مجوز را توضیح بدهید و روشن کنید در صورت رد مجوز چه کارهایی هنوز ممکن است.',
      ],
      steps:[['قبل از اقدام','نشان بدهید چه اطلاعاتی ذخیره شده و کدام موارد هنوز قابل ویرایش‌اند.'],['در انتظار نتیجه','قدم بعدی را روشن بگذارید و مطمئن شوید تلاش دوباره درخواست تکراری ایجاد نمی‌کند.'],['بعد از تأیید','نتیجه و شمارهٔ پیگیری را نشان بدهید و اقدام مرتبط بعدی را در دسترس بگذارید.']],
    },
    {
      id:'app-release', label:'آزمایش و انتشار', title:'چک‌لیست انتشار را روی گوشی واقعی اجرا کنید',
      paragraphs:[
        'قبل از آماده کردن معرفی فروشگاه، نسخهٔ آزمایشی را نصب کنید. کار اصلی را روی صفحهٔ کوچک، با متن درشت، اینترنت کند و بعد از رد یک مجوز امتحان کنید. اگر نسخهٔ قبلی دارید، ارتقا را هم تست کنید و ببینید اطلاعات قبلی حفظ می‌شود.',
        'برای عرضه در فروشگاه، مالک حساب معرفی اپ و اطلاعات حریم خصوصی را آماده کند. مشخص کنید چه کسی درخواست‌های پشتیبانی و خطاها را می‌بیند و چه کسی آماده بودن اصلاحات برای انتشار را تأیید می‌کند.',
      ],
      steps:[['گوشی‌های تست را انتخاب کنید','برای انتخاب نسخه‌های آیفون و اندروید، به دستگاه‌های کاربران اولیه نگاه کنید.'],['اطلاعات تحویل را ثبت کنید','روش ساخت نسخه، مالک دسترسی انتشار و مسیر گزارش و بررسی مشکل را ثبت کنید.'],['برای نسخهٔ بعد برنامه داشته باشید','با بازخورد کار اصلی تصمیم بگیرید پیش از افزودن مسیرهای دیگر، کدام قسمت را بهتر کنید.']],
    },
  ]);
  const questions = t([
    ['Can you turn an existing website into an app?','You can often reuse accounts, data and services that already work. Choose a task that benefits from a mobile-specific flow and decide which parts of the website are worth bringing into the app.'],
    ['Should the first app launch on both iOS and Android?','Start from the devices your early users own. If both platforms matter, test the first complete task on both. If most early users are on one, releasing there first can leave more room to learn and fix issues.'],
    ['What information helps estimate the effort?','Describe the task, the devices it needs to support, the existing accounts or data to reuse and who will look after updates. Features such as offline recovery or payments are easier to assess when tied to a real example.'],
  ],[
    ['می‌شود از روی یک وب‌سایت موجود اپ بسازیم؟','در بسیاری از پروژه‌ها می‌شود از حساب‌ها، داده‌ها و سرویس‌هایی که از قبل کار می‌کنند دوباره استفاده کرد. کاری را انتخاب کنید که مسیر مخصوص موبایل به انجامش کمک می‌کند و ببینید کدام بخش از سایت در اپ هم لازم است.'],
    ['نسخهٔ اول هم‌زمان برای آیفون و اندروید منتشر شود؟','به دستگاه‌های کاربران اولیه نگاه کنید. اگر هر دو پلتفرم مهم‌اند، مسیر کامل کار اول را روی هر دو تست کنید. اگر بیشتر کاربران از یکی استفاده می‌کنند، شروع از همان پلتفرم برای بررسی بازخورد و رفع ایرادها وقت می‌دهد.'],
    ['برای مشخص شدن حجم کار چه اطلاعاتی لازم است؟','کار اصلی، گوشی‌های هدف، حساب‌ها یا داده‌های قابل‌استفاده و مسئول نگهداری را مشخص کنید. نیازهایی مثل ادامهٔ کار آفلاین یا پرداخت وقتی با مثال واقعی بیان شوند بهتر قابل ارزیابی‌اند.'],
  ]);
  const sections = [...chapters.map(({id,label}) => [id,label]), ['app-questions',t('Common questions','پرسش‌های متداول')]];
  return `<section class="mobile-service-editorial" aria-labelledby="mobile-article-title" data-mobile-editorial>
    <header class="mobile-article-intro">
      <h2 id="mobile-article-title">${t('A practical roadmap for mobile app development','مسیر عملی طراحی و ساخت اپلیکیشن موبایل')}</h2>
      <p>${t('Use this roadmap to make the first decisions before you build. Start from the user’s task, test the capability that determines your platform, and plan who will look after the app once it is live.','با این راهنما تصمیم‌های اول را پیش از ساخت بگیرید. از کار کاربر شروع کنید، قابلیتی را که تعیین‌کنندهٔ پلتفرم است آزمایش کنید و مسئول نگهداری اپ بعد از انتشار را مشخص کنید.')}</p>
      <a class="mobile-article-byline" href="/concept-02/?lang=${t('en','fa')}#/about" rel="author"><img src="/sidefolio/dist/assets/yasin-sarveghad.webp" width="32" height="32" alt="" loading="lazy" decoding="async">${t('Yasin Sarveghad','یاسین سروقد')}</a>
    </header>
    <div class="mobile-article-columns">
      <nav class="mobile-article-contents" aria-label="${t('On this page','بخش‌های این صفحه')}">
        <span>${t('On this page','بخش‌های این صفحه')}</span>
        <ul>${sections.map(([id,label]) => `<li>${mobileArticleLink(t,id,label)}</li>`).join('')}</ul>
      </nav>
      <div class="mobile-article-body">
        ${chapters.map(({id,title,paragraphs,steps}) => `<section class="mobile-article-chapter" id="${id}" aria-labelledby="${id}-heading">
          <h3 id="${id}-heading">${title}</h3>
          ${paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('')}
          <dl>${steps.map(([label,detail]) => `<div><dt>${label}</dt><dd>${detail}</dd></div>`).join('')}</dl>
        </section>`).join('')}
        ${renderQuestionBox({id:'app-questions',heading:t('Common questions about mobile app development','پرسش‌های متداول دربارهٔ ساخت اپلیکیشن موبایل'),label:t('FAQ','پرسش‌ها'),entries:questions,level:3})}
      </div>
    </div>
    <div class="mobile-legacy-plans" data-mobile-legacy-plans></div>
    <section class="mobile-article-ending" aria-labelledby="mobile-article-next">
      <div><h3 id="mobile-article-next">${t('Start with one real task','از یک کار واقعی شروع کنید')}</h3>
        <p>${t('Follow a booking from time selection to server confirmation, or share the task you would like your own users to finish.','مسیر یک نوبت را از انتخاب زمان تا تأیید سرور دنبال کنید، یا توضیح دهید کاربر اپ شما باید چه کاری را تمام کند.')}</p></div>
      <div class="mobile-article-actions">
        <a class="entry-contact entry-contact--standalone" href="${guideHref}#journey">${t('Try the booking walkthrough','دموی رزرو را امتحان کنید')}</a>
        <a class="entry-contact entry-contact--standalone" data-mobile-project-request href="${contactHref}">${t('Discuss an app project','دربارهٔ ساخت اپ صحبت کنیم')}</a>
      </div>
    </section>
  </section>`;
}

const escapeServiceText = text => String(text).replace(/[&<>"']/g, character =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[character]);

function renderServiceHeroHeading(lines, rtl, escapeUnit = unit => unit) {
  let step = 0;
  return lines.map(line => `<span class="av-hero-line" aria-hidden="true">${line.split(/(\s+)/u).map(word => {
    if (!word.trim()) return word;
    const units = rtl ? [word] : Array.from(word);
    return `<span class="av-hero-word">${units.map(unit => `<span class="av-hero-unit" style="--hero-step:${step++}">${escapeUnit(unit)}</span>`).join('')}</span>`;
  }).join('')}</span>`).join(' ');
}

function renderServicePage(slug) {
  const fa = document.documentElement.lang === 'fa';
  const t = (en, per) => fa ? per : en;
  const regional = window.PortfolioRegional;
  const direction = regional?.dir ?? (fa ? 'rtl' : 'ltr');
  const item = serviceCatalog.find(entry => entry[0] === slug);
  const requestedGroup = new URLSearchParams(location.search).get('category');
  if (!item) serviceFilter = serviceGroups.some(([id]) => id === requestedGroup) ? requestedGroup : 'all';
  const name = entry => entry[fa ? 2 : 1];
  const description = entry => entry[fa ? 4 : 3];
  const group = entry => serviceGroups.find(([id]) => id === serviceDetails[entry[0]].group);
  const groupName = entry => t(...group(entry).slice(1));
  const svg = (path) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  const heroLines = [t('Design and build', 'طراحی و ساخت'), t('for how you work.', 'برای شیوهٔ کار شما')];
  if (regional?.t) {
    for (const [index, line] of heroLines.entries()) heroLines[index] = regional.t(line);
  }
  const bag = svg('<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18m-11 0v2h4v-2"/>');
  const home = svg('<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1Z"/>');
  const divider = '<svg class="av-crumb-divider" viewBox="0 0 12 12" aria-hidden="true"><path d="m4.5 2.75 3 3.25-3 3.25" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const catalogHref = category => {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (fa || slug === 'mobile-apps') params.set('lang', t('en','fa'));
    return '/concept-02/' + (params.size ? '?' + params : '') + '#/services';
  };
  const layers = svg('<path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>');
  const file = svg('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 12h6m-6 4h6"/>');
  const check = serviceCheck;
  const tag = svg('<path d="M3 5a2 2 0 0 1 2-2h6l10 10-8 8L3 11Z"/><circle cx="7.5" cy="7.5" r="1"/>');
  const deliverable = svg('<path d="m4 7 8-4 8 4v10l-8 4-8-4Z"/><path d="m4 7 8 4 8-4m-8 4v10m-4-6 2 1"/>');
  const image = (entry, variant, eager) => `<img src="${serviceArtwork(entry, variant)}" width="640" height="800" alt="" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
  const badge = (text, icon = '') => `<span class="av-badge">${icon}${text}</span>`;
  const topics = entry => `<div class="av-tags av-service-topics">${badge(groupName(entry), bag)}${badge(`<bdi>${entry[5]}</bdi>`, tag)}</div>`;
  const output = entry => t(...serviceHighlights[entry[0]]);
  const facts = entry => `<ul class="av-facts">
    <li>${layers}<bdi>${entry[5]}</bdi></li>
    <li>${deliverable}${output(entry)}</li>
  </ul>`;
  const card = (entry, index, compact = false) => {
    const href = '#/services/' + entry[0];
    const preview = serviceDetails[entry[0]].visual ?? 'hero';
    return `<article class="ys-offer-card${compact ? ' av-card-compact' : ' av-enter'}" ${compact ? '' : `data-service-group="${group(entry)[0]}"`} style="--delay:${Math.min(index, 5) * 45}ms">
      <header class="ys-offer-head"><h2>${name(entry)}</h2><a class="entry-contact entry-contact--standalone ys-offer-action" href="${href}">${t('View service','مشاهدهٔ خدمت')}</a></header>
      <div class="ys-offer-media">
        <span class="ys-offer-tag">${groupName(entry)}</span>
        <a class="ys-offer-art ys-offer-stack" href="${href}" aria-label="${t('Preview', 'پیش‌نمایش')} ${name(entry)}">
          <span class="ys-offer-shot ys-offer-shot--left" aria-hidden="true"><span class="ys-offer-rear-lens"></span></span>
          <span class="ys-offer-shot ys-offer-shot--right" aria-hidden="true"><span class="ys-offer-rear-lens"></span></span>
          <span class="ys-offer-shot ys-offer-shot--front">${image(entry, preview, !compact && index < 3)}</span>
        </a>
      </div>
      <dl class="ys-offer-facts">
        <div><dt>${t('Pricing','قیمت‌گذاری')}</dt><dd>${t('By quote','پس از برآورد')}</dd></div>
        <div><dt>${t('You get','خروجی شما')}</dt><dd>${output(entry)}</dd></div>
      </dl>
      <p class="ys-offer-description">${description(entry)}</p>
    </article>`;
  };

  if (!slug) return `<article class="av-store av-services av-services-catalog" dir="${direction}">
    <section class="av-services-hero" aria-labelledby="av-services-hero-title">
      <img class="av-services-hero-photo" src="/concept-02/assets/services-cloud-hero.webp" width="1536" height="1024" alt="" fetchpriority="high" decoding="async">
      <div class="av-services-hero-inner">
        <div class="av-services-hero-title">
          <span class="av-hero-pill"><span class="av-hero-lens" aria-hidden="true"></span><span class="av-hero-dot" aria-hidden="true"></span><span>${t('Services', 'خدمات')}</span></span>
          <h1 id="av-services-hero-title" aria-label="${regional ? escapeServiceText(heroLines.join(' ')) : heroLines.join(' ')}">${renderServiceHeroHeading(heroLines, direction === 'rtl', regional ? escapeServiceText : undefined)}</h1>
        </div>
        <div class="av-services-hero-side">
          <p>${t('Need to launch something, bring your tools together or fix what’s already live? Start with the problem you want solved and see what you’ll get from each service.', 'می‌خواهید چیزی راه بیندازید، ابزارهایتان را به هم وصل کنید یا سیستم فعلی را بهتر کنید؟ از مسئله‌ای شروع کنید که باید حل شود و ببینید هر خدمت چه چیزی تحویل می‌دهد.')}</p>
          <div class="av-services-hero-chips">
            <span class="av-hero-pill"><span class="av-hero-lens" aria-hidden="true"></span><span>${t(`${serviceCatalog.length} services`, `${serviceCatalog.length.toLocaleString('fa-IR')} خدمت`)}</span></span>
            <a class="av-hero-pill" href="#/contact"><span class="av-hero-lens" aria-hidden="true"></span><span>${t('Project consultation', 'مشاورهٔ پروژه')}</span></a>
          </div>
        </div>
      </div>
    </section>
    <div class="av-services-catalog-body">
    <div class="av-filters av-enter">
      <div class="av-filter-bar" role="group" aria-label="${t('Service categories', 'دسته‌بندی خدمات')}">
        <span class="liquid-lens" aria-hidden="true"></span>
        ${serviceGroups.map(([id, en, per]) => {
          const label = regional?.t ? escapeServiceText(regional.t(en, per)) : t(en, per);
          return `<button class="liquid-nav-item" type="button" data-service-filter="${id}" data-selected="${serviceFilter === id}" aria-pressed="${serviceFilter === id}" data-filter-label="${label}"><span>${label}</span></button>`;
        }).join('')}
      </div>
    </div>
    <p class="av-sr" data-service-count role="status"></p>
    <div class="av-grid">${serviceCatalog.map((entry, index) => card(entry, index)).join('')}</div>
    ${portfolioNextSteps(t)}
    </div>
  </article>`;

  if (slug === legacyConsultation[0]) return `<article class="av-store av-services" dir="${direction}">
    <section class="av-intro"><h1>${t('Find the right starting point', 'نقطهٔ شروع مناسب را پیدا کنید')}</h1>
      <p>${t('Tell me where the work gets stuck. We can use that to choose a service or define a way to work together.', 'بگویید کار کجا گیر می‌کند تا بتوانیم خدمت مناسب یا روش همکاری را مشخص کنیم.')}</p>
      <a class="av-pill av-primary" href="#/contact">${t('Discuss your project', 'دربارهٔ پروژه صحبت کنیم')}</a>
      <a class="av-pill" href="#/services" data-service-filter="all">${t('All services', 'همهٔ خدمات')}</a>
    </section></article>`;

  if (!item) return `<article class="av-store av-services" dir="${direction}">
    <section class="av-intro"><h1>${t('Service unavailable', 'خدمت پیدا نشد')}</h1>
      <a class="av-pill av-primary" href="#/services">${t('All services', 'همهٔ خدمات')}</a>
    </section></article>`;

  const details = serviceDetails[item[0]];
  const deliverables = details.outputs.map(pair => t(...pair));
  const brief = details.brief.map(pair => t(...pair));
  const isMobileApp = item[0] === 'mobile-apps';
  const contactParams = new URLSearchParams({service: item[0]});
  if (fa || isMobileApp) contactParams.set('lang', t('en','fa'));
  const contactHref = '/concept-02/?' + contactParams + '#/contact';
  const related = [
    ...serviceCatalog.filter(entry => entry !== item && group(entry) === group(item)),
    ...serviceCatalog.filter(entry => group(entry) !== group(item)),
  ];
  const visual = isMobileApp ? 'hero' : details.visual ?? 'hero';
  const secondaryVisual = isMobileApp ? 'platform' : details.detail ?? 'platform';
  const guideHref = serviceGuideRoutes[item[0]] + (fa ? 'fa/' : '');
  const cast = window.CloudCompanions;
  const kai = cast?.cast.find(character => character.id === 'kai');
  const kaiAvatar = kai
    ? cast.character(kai, '/design-system/cloud-companions/assets/').replace('0 0 320 310', '0 22 320 220')
    : '<img src="/design-system/cloud-companions/assets/kai.webp" alt="" width="30" height="30">';

  return `<article class="av-store av-services${isMobileApp ? ' av-mobile-glow av-mobile-glow--reference' : ''}" dir="${direction}">
    <nav class="av-crumbs av-enter" aria-label="${t('Breadcrumb', 'مسیر صفحه')}">
      <a class="av-crumb-home" href="/concept-02/${isMobileApp ? '?lang=' + t('en','fa') : ''}#/home" aria-label="${t('Home', 'خانه')}">${home}</a>${divider}
      <a href="${catalogHref('all')}">${t('Services', 'خدمات')}</a>${divider}
      <a href="${catalogHref(group(item)[0])}">${groupName(item)}</a>${divider}
      <span aria-current="page">${name(item)}</span>
    </nav>
    ${isMobileApp ? renderMobileAppGlow({t, guideHref, kaiAvatar}) : `<header class="av-detail-title av-enter">
      <h1>${name(item)}</h1>
      <div class="av-detail-actions">
        <a class="entry-store market-glass-surface" data-service-guide href="${guideHref}">${item[0] === 'websites' ? t('2027 website guide', 'راهنمای وب‌سایت ۲۰۲۷') : t('Read the guide', 'خواندن راهنما')}</a>
        <button class="av-pill av-ask-service" type="button" aria-haspopup="dialog" data-ask-service="${item[0]}">
          <span class="av-ask-avatar" aria-hidden="true">${kaiAvatar}</span>
          <span>${t('Ask Kai', 'از کای بپرسید')}</span>
        </button>
      </div>
    </header>`}
    ${isMobileApp ? renderMobileAppEditorial({t, guideHref, contactHref}) : `<div class="av-detail">
      <aside class="av-panel av-summary av-enter" aria-label="${t('Service overview', 'معرفی خدمت')}">
        <h2>${t('How this helps', 'این خدمت چطور کمک می‌کند؟')}</h2>
        <p>${description(item)}</p>
        <p>${t(...details.intro)}</p>
        <hr><h2>${t('At a glance', 'در یک نگاه')}</h2>${facts(item)}
        <hr><h2>${t('Topics', 'موضوع‌ها')}</h2>${topics(item)}
        <hr><h2>${t('Project lead', 'مسئول پروژه')}</h2>
        <p class="av-service-lead"><span class="av-lead-ring"><img src="/sidefolio/dist/assets/yasin-sarveghad.webp" width="32" height="32" alt=""></span>${t('Yasin Sarveghad', 'یاسین سروقد')}</p>
      </aside>
      <div class="av-detail-content">
        <button type="button" class="av-media av-feature av-enter" data-service-preview aria-label="${t('View full preview', 'مشاهدهٔ پیش‌نمایش کامل')}">
          ${image(item, visual, true)}
        </button>
        ${renderServicePlans(item,t)}
        <section class="av-panel av-enter"><h2>${t('What you get', 'آنچه تحویل می‌گیرید')} <span class="av-section-icon">${check}</span></h2>
          <ul>${deliverables.map(line => `<li>${line}</li>`).join('')}</ul>
        </section>
        <section class="av-panel av-enter"><h2>${t('What we need to get started', 'برای شروع چه نیاز داریم')} <span class="av-section-icon">${file}</span></h2>
          <ul>${brief.slice(0, 2).map(line => `<li>${line}</li>`).join('')}</ul>
        </section>
        <section class="av-panel av-enter"><h2>${t('What changes for you', 'بعد از تحویل چه فرقی حس می‌کنید؟')} <span class="av-section-icon">${layers}</span></h2>
          <p>${brief[2]}</p>
        </section>
        ${renderQuestionBox({id:'service-questions',heading:t('Questions, answered.','پاسخ پرسش‌های شما'),label:t('FAQ','پرسش‌های متداول'),entries:serviceQuestions[item[0]].map(([question,answer])=>[t(...question),t(...answer)])})}
        <section class="av-panel av-service-next av-enter">
          <div><h2>${t('Have a project in mind?', 'پروژه‌ای در ذهن دارید؟')}</h2><p>${t('Share what you want to build or improve. We can use one example to define where to start.', 'بگویید چه چیزی می‌خواهید بسازید یا بهتر کنید. با یک نمونه می‌توانیم نقطهٔ شروع را مشخص کنیم.')}</p></div>
          <a class="entry-store market-glass-surface" data-service-request-action href="${contactHref}">${t('Discuss your project', 'دربارهٔ پروژه صحبت کنیم')}</a>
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
    </section>`}
    <dialog class="av-dialog" aria-labelledby="av-service-preview-title">
      <div class="av-dialog-bar"><h2 id="av-service-preview-title">${name(item)}</h2>
        <form method="dialog"><button autofocus class="av-pill" aria-label="${t('Close preview', 'بستن پیش‌نمایش')}">${svg('<path d="m6 6 12 12M18 6 6 18"/>')}</button></form>
      </div>
      <div class="av-preview-tabs" role="group" aria-label="${t('Preview images', 'تصاویر پیش‌نمایش')}">
        <button type="button" class="av-pill" data-av-slide="0" aria-pressed="true">${t('Overview', 'نمای اصلی')}</button>
        <button type="button" class="av-pill" data-av-slide="1" aria-pressed="false">${t('Detail', 'نمای جزئیات')}</button>
      </div>
      <div class="av-dialog-image">${isMobileApp
        ? `<figure class="glow-bank-preview" data-av-image tabindex="0" aria-label="${t('Glow banking app overview','نمای کلی اپ بانکی Glow')}">${renderGlowBankScreen(0)}</figure>
          <figure class="glow-bank-preview" data-av-image tabindex="0" hidden aria-label="${t('Glow banking app cashback screen','نمای پاداش خرید اپ بانکی Glow')}">${renderGlowBankScreen(1)}</figure>`
        : `<div data-av-image>${image(item, visual, false)}</div><div data-av-image hidden>${image(item, secondaryVisual, false)}</div>`}</div>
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
  serviceFilterObserver?.disconnect();
  clearServiceLenses.forEach(cleanup => cleanup?.());
  clearServiceLenses = [];
  const page = root.querySelector('.av-services');
  if (!page) return;
  const regional = window.PortfolioRegional;
  const persian = regional ? regional.language === 'fa' : page.dir === 'rtl';
  const editorial = page.querySelector('[data-mobile-editorial]');
  if (editorial) {
    const params = new URLSearchParams(location.search);
    if (params.get('service') === 'mobile-apps' && params.get('view') === 'plans') {
      const target = editorial.querySelector('[data-mobile-legacy-plans]');
      const item = serviceCatalog.find(entry => entry[0] === 'mobile-apps');
      const t = (en, fa) => persian ? fa : en;
      if (!target.firstElementChild) target.innerHTML = renderServicePlans(item,t);
    }
  }
  if (page.classList.contains('av-mobile-glow')) {
    import('/concept-02/reference-motion.mjs?v=2').then(({mountReferenceMotion}) => {
      if (page.isConnected) clearServiceLenses.push(mountReferenceMotion(page));
    }).catch(() => {});
  }
  const cards = [...page.querySelectorAll('[data-service-group]')];
  const count = page.querySelector('[data-service-count]');
  const filters = [...page.querySelectorAll('button[data-service-filter]')];
  const filterBar = page.querySelector('.av-filter-bar');
  const lens = filterBar?.querySelector('.liquid-lens');
  const glass = [...page.querySelectorAll('.av-hero-lens, .ys-offer-rear-lens, .ys-next-lens, .av-card :is(.av-overlay, .av-card-glass)')];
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
  mountServicePlans(page);
  if (page.querySelector('[data-service-guide]')) mountServiceGlassActions(page);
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
    if (regional?.t) {
      const localizedCount = new Intl.NumberFormat(regional.code).format(visible);
      count.textContent = regional.t('{count} services').replace('{count}', localizedCount);
    } else {
      count.textContent = persian ? new Intl.NumberFormat('fa').format(visible) + ' خدمت' : visible + ' services';
    }
  }

  if (count) updateFilter();
  const ask = page.querySelector('[data-ask-service]');
  ask?.addEventListener('click', () => {
    const entry = findService(ask.dataset.askService);
    const details = serviceDetails[entry[0]];
    const language = persian ? 1 : 0;
    const text = value => regional?.t ? regional.t(value) : value;
    window.YasinCompanion?.openService({
      name: text(entry[1 + language]),
      group: text(serviceGroups.find(([id]) => id === details.group)[1 + language]),
      description: text(entry[3 + language]),
      deliverables: details.outputs.map(pair => text(pair[language])),
      brief: details.brief.map(pair => text(pair[language])),
    }, ask);
  });
  const dialog = page.querySelector('.av-dialog');
  page.addEventListener('click', event => {
    const jump = event.target.closest('[data-mobile-article-jump]');
    if (jump && location.pathname === '/concept-02/' && event.button === 0 &&
        !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      const target = document.getElementById(jump.dataset.mobileArticleJump);
      if (editorial?.contains(target)) {
        event.preventDefault();
        const heading = target.querySelector('h3');
        heading.tabIndex = -1;
        heading.focus({preventScroll:true});
        target.scrollIntoView({block:'start',behavior:reduceMotion.matches ? 'instant' : 'smooth'});
      }
    }
    const filter = event.target.closest('[data-service-filter]');
    if (filter && count && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      serviceFilter = filter.dataset.serviceFilter;
      const url = new URL(location.href);
      if (serviceFilter === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', serviceFilter);
      if (url.href !== location.href) history.replaceState(history.state, '', url);
      updateFilter();
      if (!reduceMotion.matches) cards.filter(card => !card.hidden).forEach((card, i) => {
        card.getAnimations().forEach(animation => animation.cancel());
        card.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}],
          {duration: 280, delay: i * 30, fill: 'backwards', easing: 'ease-out'});
      });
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
