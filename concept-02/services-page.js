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
    group: 'design',
    intro: [
      'Start with a real task, like signing up or finding the right plan. We turn it into a clickable design so you can compare ideas, see where people pause and make decisions before development.',
      'با یک کار واقعی مثل ثبت‌نام یا پیدا کردن پلن مناسب شروع می‌کنیم. آن را به طرحی قابل‌کلیک تبدیل می‌کنیم تا ایده‌ها را مقایسه کنید، مکث کاربر را ببینید و پیش از توسعه تصمیم بگیرید.',
    ],
    outputs: [
      ['A custom design, user journeys and key screens in Figma', 'طرح اختصاصی، مسیرهای کاربر و صفحه‌های کلیدی در فیگما'],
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
    group: 'product',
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
    group: 'product',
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
    ['One priority journey and its key screens', 'یک مسیر اصلی و صفحه‌های کلیدی آن', 'A clickable design to review', 'طرح قابل‌کلیک برای بازبینی'],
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
  'mobile-apps': [
    [['Can you turn my existing website into an app?', 'می‌توانید از وب‌سایت فعلی من اپ بسازید؟'], ['We can check which accounts, data and services are reusable. The app’s screens and navigation are then designed around what people need to do on their phones.', 'بررسی می‌کنیم از کدام حساب‌ها، داده‌ها و سرویس‌های فعلی می‌شود دوباره استفاده کرد. سپس صفحه‌ها و ناوبری را بر اساس کارهایی طراحی می‌کنیم که کاربران با گوشی انجام می‌دهند.']],
    [['Do I need to launch on both iOS and Android?', 'لازم است هم‌زمان در آیفون و اندروید منتشر کنم؟'], ['Start with the devices your customers use and the features they need. The agreed scope can cover one platform or both, including tests on the chosen devices.', 'از گوشی‌هایی که مشتریان‌تان استفاده می‌کنند و قابلیت‌های موردنیازشان شروع کنید. محدودهٔ توافق‌شده می‌تواند یک پلتفرم یا هر دو را همراه با تست روی دستگاه‌های هدف پوشش دهد.']],
    [['What information helps estimate the effort?', 'برای مشخص شدن حجم کار چه اطلاعاتی لازم است؟'], ['Describe the main task, the devices it should work on, and any accounts or data that can be reused. Let me know who will handle updates after launch.', 'کار اصلی، دستگاه‌های هدف و حساب‌ها یا داده‌های قابل‌استفاده را مشخص کنید. بگویید بعد از انتشار چه کسی مسئول به‌روزرسانی‌ها خواهد بود.']],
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
  const art = [['fold',1200,1200],['ribbon',512,1024],['arc',736,1472]];
  const context = new URLSearchParams(location.search);
  const requested = context.get('service') === item[0] ? servicePlanNames.findIndex(([id]) => id === context.get('plan')) : -1;
  const selected = requested < 0 ? 1 : requested;
  const mobile = item[0] === 'mobile-apps';
  const image = ([name,width,height]) => `<img src="/concept-02/work-assets/plan-art/${name}.webp" width="${width}" height="${height}" alt="" decoding="async" loading="lazy">`;
  return `<section class="av-panel av-plans" id="plans" aria-labelledby="av-plans-title">
    <h2 id="av-plans-title">${t('Pick your Plan','پلن خود را انتخاب کنید')}</h2>
    <p class="av-plan-description" data-service-cms-field="planNotes" hidden></p>
    <div class="connect-switch" data-service-plan-switch role="tablist" aria-labelledby="av-plans-title"><span class="connect-lens" aria-hidden="true"></span>${servicePlanNames.map(([id,en,fa],i)=>
      `<button type="button" role="tab" id="av-plan-tab-${id}" aria-selected="${i===selected}" tabindex="${i===selected?0:-1}" aria-controls="av-plan-${id}">${t(en,fa)}</button>`).join('')}</div>
    <div class="av-plan-stage">${servicePlanNames.map(([id,en,fa],i)=>{
      const [first,firstFa,second,secondFa]=panels[i];
      const params=new URLSearchParams({service:item[0],plan:id});
      const persian = document.documentElement.lang === 'fa';
      if (mobile || persian) params.set('lang', persian ? 'fa' : 'en');
      const bullets=[t(first,firstFa),t(second,secondFa)];
      const included=[...bullets,t('Final review and handover for the agreed scope','بازبینی نهایی و تحویل محدودهٔ توافق‌شده')];
      return `<div class="av-plan-pane" id="av-plan-${id}" data-tier="${id}" role="tabpanel" tabindex="0" aria-labelledby="av-plan-tab-${id}" ${i===selected?'':'hidden'}>
        <div class="av-plan-hero">
          <div class="av-plan-intro">
            <h3>${t(en,fa)}</h3>
            <div class="av-plan-quote" data-service-plan-price="${id}"><small data-service-plan-price-prefix hidden></small><span aria-hidden="true">${t('Quote','برآورد')}</span><strong>${t('Quote','برآورد')}</strong><em>${t('/ project','برای پروژه')}</em></div>
            <p class="av-plan-description">${t(...descriptions[i])}</p>
            <ul class="av-plan-highlights">${bullets.map(line=>`<li>${serviceCheck}<span>${line}</span></li>`).join('')}</ul>
            <a class="entry-store market-glass-surface" data-service-plan-action href="/services/request/?${params}">${t('Request this plan','درخواست این پلن')}</a>
          </div>
          <div class="av-plan-art" aria-hidden="true">${image(art[i])}</div>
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
    return Promise.all([...page.querySelectorAll('[data-service-plan-action],[data-service-request-action],[data-service-guide]')].map(async action=>{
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
  const requested=new URLSearchParams(location.search);
  const requestedTab=requested.get('service') && tabs.find(tab=>{
    const {searchParams}=new URL(paneFor(tab).querySelector('[data-service-plan-action]').href);
    return searchParams.get('service')===requested.get('service') && searchParams.get('plan')===requested.get('plan');
  });
  if(requestedTab && requestedTab!==current) activate(requestedTab);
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
  function activate(tab) {
    current=tab;
    tabs.forEach(button=>{
      const active=button===tab;
      button.tabIndex=active?0:-1;
      button.setAttribute('aria-selected',String(active));
      paneFor(button).hidden=!active;
    });
    paneFor(tab).querySelector('.av-plan-art img').loading='eager';
  }
  function select(tab) {
    if(tab===current) return;
    rememberPlan(tab);
    const previousLens=switchLens?.bounds();
    const before=stage.getBoundingClientRect().height;
    resizeMotion?.cancel();
    activate(tab);
    switchLens?.position(previousLens);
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

function builtInServiceIllustration(src) {
  const match = /^\/concept-02\/service-artwork\/([a-z-]+)\.webp$/.exec(src);
  return match && serviceCatalog.some(([slug]) => slug === match[1]) ? match[1] : '';
}

function serviceArtworkLocale() {
  return window.PortfolioRegional?.language || document.documentElement.lang || 'en';
}

function suppliedServiceArtworkAlt(src) {
  const url = new URL(src, location.origin);
  if (url.origin !== location.origin) return '';
  const match = /^\/concept-02\/work-assets\/artwork\/(?:originals\/)?([a-z-]+)\.(?:webp|png)$/.exec(url.pathname);
  return serviceArtworkAlt(builtInServiceIllustration(url.pathname) || match?.[1], serviceArtworkLocale());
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
  const query = new URLSearchParams(location.search);
  const requestedGroup = query.get('category');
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
  const pageHref = (path, values) => {
    const params = new URLSearchParams(values);
    if (regional?.href) return regional.href(path === 'home' ? '' : path, params);
    if (fa || query.get('lang') === 'en') params.set('lang', fa ? 'fa' : 'en');
    return `/${path}/${params.size ? '?' + params : ''}`;
  };
  const catalogHref = category => pageHref('services', category === 'all' ? undefined : {category});
  const layers = svg('<path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>');
  const file = svg('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 12h6m-6 4h6"/>');
  const check = serviceCheck;
  const tag = svg('<path d="M3 5a2 2 0 0 1 2-2h6l10 10-8 8L3 11Z"/><circle cx="7.5" cy="7.5" r="1"/>');
  const deliverable = svg('<path d="m4 7 8-4 8 4v10l-8 4-8-4Z"/><path d="m4 7 8 4 8-4m-8 4v10m-4-6 2 1"/>');
  const image = (entry, {informative = false, eager = false, card = false} = {}) => {
    const slug = entry[0];
    const alt = informative ? serviceArtworkAlt(slug, serviceArtworkLocale()) : '';
    const sizes = card ? '(max-width: 639px) calc(100vw - 92px), (max-width: 959px) 42vw, 335px' : '(max-width: 720px) 85vw, 640px';
    return `<img data-service-illustration src="${serviceIllustration(slug)}" srcset="${serviceIllustration(slug, 480)} 480w, ${serviceIllustration(slug)} 960w" sizes="${sizes}" width="960" height="640" alt="${escapeServiceText(alt)}" decoding="async"${eager ? ' id="av-service-preview-artwork" fetchpriority="high"' : ' loading="lazy"'}>`;
  };
  const badge = (text, icon = '') => `<span class="av-badge">${icon}${text}</span>`;
  const topics = entry => `<div class="av-tags av-service-topics">${badge(`<span data-service-cms-field="category">${groupName(entry)}</span>`, bag)}${badge(`<bdi data-service-cms-field="platform">${entry[5]}</bdi>`, tag)}</div>`;
  const output = entry => t(...serviceHighlights[entry[0]]);
  const facts = entry => `<ul class="av-facts">
    <li>${layers}<bdi data-service-cms-field="platform">${entry[5]}</bdi></li>
    <li>${deliverable}<span data-service-cms-field="output">${output(entry)}</span></li>
  </ul>`;
  const card = (entry, index, compact = false) => {
    const href = pageHref('services/' + entry[0]);
    return `<article class="ys-offer-card${compact ? ' av-card-compact' : ' av-enter'}" ${compact ? '' : `data-service-group="${group(entry)[0]}"`} data-service-card="${entry[0]}" style="--delay:${Math.min(index, 5) * 45}ms">
      <header class="ys-offer-head"><h2 data-service-cms-field="title">${name(entry)}</h2><a class="entry-contact entry-contact--standalone ys-offer-action" href="${href}">${t('View service','مشاهدهٔ خدمت')}</a></header>
      <div class="ys-offer-media">
        <span class="ys-offer-tag" data-service-cms-field="category">${groupName(entry)}</span>
        <a class="ys-offer-art ys-offer-stack" href="${href}" aria-label="${t('Preview', 'پیش‌نمایش')} ${name(entry)}">
          <span class="ys-offer-shot ys-offer-shot--left" aria-hidden="true"><span class="ys-offer-rear-lens"></span></span>
          <span class="ys-offer-shot ys-offer-shot--right" aria-hidden="true"><span class="ys-offer-rear-lens"></span></span>
          <span class="ys-offer-shot ys-offer-shot--front">${image(entry, {card: true})}</span>
        </a>
      </div>
      <dl class="ys-offer-facts">
        ${compact ? `<div><dt>${t('Pricing','قیمت‌گذاری')}</dt><dd data-service-cms-field="price">${t('By quote','پس از برآورد')}</dd></div>` :
          `<div><dt>${t('Pricing','قیمت‌گذاری')}</dt><dd translate="no" data-service-start-price="${entry[0]}"><bdi>${t('By quote','پس از برآورد')}</bdi></dd></div>`}
        <div><dt>${t('You get','خروجی شما')}</dt><dd data-service-cms-field="output">${output(entry)}</dd></div>
      </dl>
      <p class="ys-offer-description" data-service-cms-field="summary">${description(entry)}</p>
    </article>`;
  };

  if (!slug) return `<article class="av-store av-services av-services-catalog" dir="${direction}">
    <section class="av-services-hero" aria-labelledby="av-services-hero-title">
      <picture><source media="(max-width: 699px)" srcset="/concept-02/assets/services-light-hero-mobile.webp"><img class="av-services-hero-photo" src="/concept-02/assets/services-light-hero.webp" srcset="/concept-02/assets/services-light-hero-960.webp 960w, /concept-02/assets/services-light-hero.webp 1920w" sizes="100vw" width="1920" height="800" alt="" fetchpriority="high" decoding="async"></picture>
      <div class="av-services-hero-inner">
        <div class="av-services-hero-title">
          <span class="av-hero-pill"><span class="av-hero-lens" aria-hidden="true"></span><span class="av-hero-dot" aria-hidden="true"></span><span>${t('Services', 'خدمات')}</span></span>
          <h1 id="av-services-hero-title" aria-label="${regional ? escapeServiceText(heroLines.join(' ')) : heroLines.join(' ')}">${renderServiceHeroHeading(heroLines, direction === 'rtl', regional ? escapeServiceText : undefined)}</h1>
        </div>
        <div class="av-services-hero-side">
          <p>${t('Need to launch something, bring your tools together or fix what’s already live? Start with the problem you want solved and see what you’ll get from each service.', 'می‌خواهید چیزی راه بیندازید، ابزارهایتان را به هم وصل کنید یا سیستم فعلی را بهتر کنید؟ از مسئله‌ای شروع کنید که باید حل شود و ببینید هر خدمت چه چیزی تحویل می‌دهد.')}</p>
          <div class="av-services-hero-chips">
            <span class="av-hero-pill"><span class="av-hero-lens" aria-hidden="true"></span><span data-service-cms-count>${t(`${serviceCatalog.length} services`, `${serviceCatalog.length.toLocaleString('fa-IR')} خدمت`)}</span></span>
            <a class="av-hero-pill" href="${pageHref('contact')}"><span class="av-hero-lens" aria-hidden="true"></span><span>${t('Project consultation', 'مشاورهٔ پروژه')}</span></a>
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
      <a class="av-pill av-primary" href="${pageHref('contact')}">${t('Discuss your project', 'دربارهٔ پروژه صحبت کنیم')}</a>
      <a class="av-pill" href="${catalogHref('all')}" data-service-filter="all">${t('All services', 'همهٔ خدمات')}</a>
    </section></article>`;

  if (!item) return `<article class="av-store av-services" dir="${direction}">
    <section class="av-intro"><h1>${t('Service unavailable', 'خدمت پیدا نشد')}</h1>
      <a class="av-pill av-primary" href="${catalogHref('all')}">${t('All services', 'همهٔ خدمات')}</a>
    </section></article>`;

  const details = serviceDetails[item[0]];
  const deliverables = details.outputs.map(pair => t(...pair));
  const brief = details.brief.map(pair => t(...pair));
  const contactHref = pageHref('contact', {service: item[0]});
  const related = [
    ...serviceCatalog.filter(entry => entry !== item && group(entry) === group(item)),
    ...serviceCatalog.filter(entry => group(entry) !== group(item)),
  ];
  const guideHref = serviceGuideRoutes[item[0]] + (fa ? 'fa/' : '');
  const cast = window.CloudCompanions;
  const kai = cast?.cast.find(character => character.id === 'kai');
  const kaiAvatar = kai
    ? cast.character(kai, '/design-system/cloud-companions/assets/').replace('0 0 320 310', '0 22 320 220')
    : '<img src="/design-system/cloud-companions/assets/kai.webp" alt="" width="30" height="30">';

  return `<article class="av-store av-services" dir="${direction}" data-service-detail="${item[0]}">
    <nav class="av-crumbs av-enter" aria-label="${t('Breadcrumb', 'مسیر صفحه')}">
      <a class="av-crumb-home" href="${pageHref('home')}" aria-label="${t('Home', 'خانه')}">${home}</a>${divider}
      <a href="${catalogHref('all')}">${t('Services', 'خدمات')}</a>${divider}
      <a href="${catalogHref(group(item)[0])}" data-service-cms-field="category">${groupName(item)}</a>${divider}
      <span aria-current="page" data-service-cms-field="title">${name(item)}</span>
    </nav>
    <header class="av-detail-title av-enter">
      <h1>${name(item)}</h1>
      <div class="av-detail-actions">
        <a class="entry-store market-glass-surface" data-service-guide href="${guideHref}">${item[0] === 'websites' ? t('2027 website guide', 'راهنمای وب‌سایت ۲۰۲۷') : t('Read the guide', 'خواندن راهنما')}</a>
        <button class="av-pill av-ask-service" type="button" aria-haspopup="dialog" data-ask-service="${item[0]}">
          <span class="av-ask-avatar" aria-hidden="true">${kaiAvatar}</span>
          <span>${t('Ask Kai', 'از کای بپرسید')}</span>
        </button>
      </div>
    </header>
    <div class="av-detail">
      <aside class="av-panel av-summary av-enter" aria-label="${t('Service overview', 'معرفی خدمت')}">
        <h2>${t('How this helps', 'این خدمت چطور کمک می‌کند؟')}</h2>
        <p data-service-cms-field="summary">${regional?.path === 'services/' + item[0] && regional.serviceSummary
          ? escapeServiceText(regional.serviceSummary) : description(item)}</p>
        <p data-service-cms-field="body">${t(...details.intro)}</p>
        <hr><h2>${t('At a glance', 'در یک نگاه')}</h2>${facts(item)}
        <hr><h2>${t('Topics', 'موضوع‌ها')}</h2>${topics(item)}
        <hr><h2>${t('Project lead', 'مسئول پروژه')}</h2>
        <p class="av-service-lead"><span class="av-lead-ring"><img src="/sidefolio/dist/assets/yasin-sarveghad.webp" width="32" height="32" alt=""></span>${t('Yasin Sarveghad', 'یاسین سروقد')}</p>
      </aside>
      <div class="av-detail-content">
        <button type="button" class="av-media av-feature av-enter" data-service-preview aria-haspopup="dialog" aria-label="${t('View full preview', 'مشاهدهٔ پیش‌نمایش کامل')}" aria-describedby="av-service-preview-artwork">
          ${image(item, {informative: true, eager: true})}
        </button>
        ${renderServicePlans(item,t)}
        <section class="av-panel av-enter"><h2>${t('What you get', 'آنچه تحویل می‌گیرید')} <span class="av-section-icon">${check}</span></h2>
          <ul data-service-cms-includes>${deliverables.map(line => `<li>${line}</li>`).join('')}</ul>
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
    </section>
    <dialog class="av-dialog" aria-labelledby="av-service-preview-title">
      <div class="av-dialog-bar"><h2 id="av-service-preview-title" data-service-cms-field="title">${name(item)}</h2>
        <form method="dialog"><button autofocus class="av-pill" aria-label="${t('Close preview', 'بستن پیش‌نمایش')}">${svg('<path d="m6 6 12 12M18 6 6 18"/>')}</button></form>
      </div>
      <div class="av-preview-tabs" hidden role="group" aria-label="${t('Preview images', 'تصاویر پیش‌نمایش')}">
        <button type="button" class="av-pill" data-av-slide="0" aria-pressed="true">${t('Overview', 'نمای اصلی')}</button>
      </div>
      <div class="av-dialog-image"><div data-av-image>${image(item, {informative: true})}</div></div>
    </dialog>
    <section class="av-intro" data-service-unavailable hidden>
      <a class="av-pill av-primary" href="${catalogHref('all')}">${t('All services', 'همهٔ خدمات')}</a>
    </section>
  </article>`;
}

const serviceCmsText = value => typeof value === 'string' ? value.trim() : '';
const serviceCmsList = value => Array.isArray(value) ? value.map(serviceCmsText).filter(Boolean) : [];
const serviceCmsRecord = slug => window.YasinCMS?.document?.('services', slug);

function serviceCmsImage(value) {
  const url = serviceCmsText(value);
  if (/^\/(?![\\/])/.test(url)) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) return parsed.href;
  } catch {}
  return '';
}

function serviceCmsLabel(en, fa) {
  return window.PortfolioRegional?.t?.(en, fa) ?? (document.documentElement.lang === 'fa' ? fa : en);
}

function serviceCmsPrice(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return '';
  const regional = window.PortfolioRegional;
  return regional?.price?.(value, 'USD') ?? new Intl.NumberFormat(regional?.code || document.documentElement.lang || 'en', {
    style: 'currency', currency: 'USD', currencyDisplay: 'code', minimumFractionDigits: 0,
  }).format(value);
}

// The same market seed shown by the dashboard is the public fallback until
// the CMS publishes a plan override. Never substitute a different market amount.
let servicePricingModule;
function refreshServiceStartingPrices(page) {
  const prices = [...page.querySelectorAll('[data-service-start-price]')];
  if (!prices.length) return;
  const locale = window.PortfolioRegional?.code ?? (document.documentElement.lang === 'fa' ? 'fa-IR' : document.documentElement.lang || 'en-US');
  const code = String(locale).toLowerCase();
  const language = code.startsWith('zh-tw') ? 'zh-tw' : code.split('-')[0];
  const starting = {en:'Starting',fa:'شروع قیمت',es:'Desde',de:'Ab',ar:'ابتداءً من',zh:'起价','zh-tw':'起價'}[language] ?? 'Starting';
  for (const node of prices) {
    setServiceCmsText(node.previousElementSibling, starting);
    if (!node.dataset.startPriceLoaded) node.querySelector('bdi').textContent = '—';
  }
  servicePricingModule ??= import('/concept-02/service-pricing.mjs?v=service-plans-1');
  return servicePricingModule.then(({servicePlanPrice,formatServicePlanPrice}) => {
    if (!page.isConnected) return;
    for (const node of prices) {
      const slug = node.dataset.serviceStartPrice;
      const price = servicePlanPrice(slug,'essential',locale,serviceCmsRecord(slug));
      const value = formatServicePlanPrice(price,locale)?.amount ?? serviceCmsLabel('By quote','با برآورد');
      const text = node.querySelector('bdi');
      if (text.textContent !== value) text.textContent = value;
      node.dataset.startPriceLoaded = 'true';
    }
  }).catch(() => {
    servicePricingModule = undefined;
    for (const node of prices) {
      if (node.querySelector('bdi').textContent === '—') node.querySelector('bdi').textContent = serviceCmsLabel('By quote','با برآورد');
    }
  });
}
function refreshServicePlanPrices(page) {
  const slug=page.dataset.serviceDetail;
  if (!slug || !page.querySelector('[data-service-plan-price]')) return;
  servicePricingModule ??= import('/concept-02/service-pricing.mjs?v=service-plans-1');
  return servicePricingModule.then(({servicePlanPrice,formatServicePlanPrice}) => {
    if(!page.isConnected || page.dataset.serviceDetail!==slug) return;
    const regional=window.PortfolioRegional;
    const locale=regional?.code || (document.documentElement.lang === 'fa' ? 'fa-IR' : document.documentElement.lang || 'en-US');
    const record=serviceCmsRecord(slug);
    for(const node of page.querySelectorAll('[data-service-plan-price]')){
      const tier=node.dataset.servicePlanPrice;
      const price=servicePlanPrice(slug,tier,locale,record);
      const formatted=formatServicePlanPrice(price,locale);
      const prefix=node.querySelector('[data-service-plan-price-prefix]');
      const amount=formatted?.amount ?? serviceCmsLabel('Quote','برآورد');
      node.dataset.priceType=price.type;
      node.dataset.priceLong=String(amount.length>12);
      prefix.hidden=!formatted;
      prefix.textContent=formatted?.prefix??'';
      prefix.setAttribute('translate','no');
      for(const field of node.querySelectorAll('strong,span[aria-hidden]')){
        field.setAttribute('translate','no');
        if(field.textContent!==amount)field.textContent=amount;
      }
    }
  }).catch(()=>{servicePricingModule=undefined;});
}

function serviceCmsCategory(value) {
  const category = serviceCmsText(value);
  const group = serviceGroups.slice(1).find(([id]) => id === category);
  return {id: group?.[0], label: group ? serviceCmsLabel(...group.slice(1)) : category};
}

function setServiceCmsText(node, value) {
  if (!node || !value) return;
  node.setAttribute('translate', 'no');
  if (node.textContent !== value) node.textContent = value;
}

function setServiceCmsFields(root, fields, prefix = '') {
  for (const [field, value] of Object.entries(fields)) {
    if (!value) continue;
    for (const node of root.querySelectorAll(prefix + `[data-service-cms-field="${field}"]`)) {
      setServiceCmsText(node, value);
    }
  }
}

function setServiceCmsCover(img, src, alt) {
  if (!img) return;
  if (src && img.getAttribute('src') !== src) {
    const slug = builtInServiceIllustration(src);
    img.toggleAttribute('data-service-illustration', Boolean(slug));
    if (slug) {
      img.srcset = `${serviceIllustration(slug, 480)} 480w, ${serviceIllustration(slug)} 960w`;
      if (!img.sizes) img.sizes = '(max-width: 720px) 85vw, 640px';
      img.width = 960; img.height = 640;
    } else {
      img.removeAttribute('srcset');
    }
    img.src = src;
  }
  if (alt) {
    img.setAttribute('translate', 'no');
    img.alt = alt;
  } else if (src) {
    img.removeAttribute('translate');
    img.alt = suppliedServiceArtworkAlt(src);
  }
}

function updateServiceCmsCards(page) {
  for (const card of page.querySelectorAll('[data-service-card]')) {
    const record = serviceCmsRecord(card.dataset.serviceCard);
    if (!record) continue;
    card.toggleAttribute('data-service-disabled', record.enabled === false);
    if (!card.hasAttribute('data-service-group')) card.hidden = record.enabled === false;
    const category = serviceCmsCategory(record.category);
    if (category.id && card.hasAttribute('data-service-group')) card.dataset.serviceGroup = category.id;
    const title = serviceCmsText(record.title);
    setServiceCmsFields(card, {
      title, category: category.label, summary: serviceCmsText(record.summary),
      output: serviceCmsList(record.includes)[0], price: serviceCmsPrice(record.price),
    });
    const preview = card.querySelector('.ys-offer-art');
    if (title && preview) {
      preview.setAttribute('translate', 'no');
      preview.setAttribute('aria-label', serviceCmsLabel('Preview', 'پیش‌نمایش') + ' ' + title);
    }
    const thumbnail = preview?.querySelector('img');
    const cover = serviceCmsImage(record.cover);
    if (thumbnail && cover) {
      setServiceCmsCover(thumbnail, cover, '');
      thumbnail.alt = '';
    }
  }
}

function updateServiceCmsGallery(page, cover, alt, pictures) {
  const dialog = page.querySelector('.av-dialog');
  const panels = dialog.querySelector('.av-dialog-image');
  setServiceCmsCover(panels.querySelector('img'), cover, alt);
  const overviewUrl = panels.querySelector('img').getAttribute('src');
  const gallery = [...new Set(pictures.map(serviceCmsImage).filter(url => url && url !== overviewUrl))];
  const bar = dialog.querySelector('.av-preview-tabs');
  bar.hidden = !gallery.length;
  const selected = Math.min(Number(bar.querySelector('[aria-pressed="true"]').dataset.avSlide), gallery.length);
  const picturesKey = JSON.stringify(gallery);
  if (panels.dataset.cmsGallery === picturesKey) return;
  panels.dataset.cmsGallery = picturesKey;
  const first = panels.firstElementChild;
  const overview = bar.querySelector('[data-av-slide="0"]');
  const number = new Intl.NumberFormat(document.documentElement.lang);
  const label = serviceCmsLabel('Detail', 'نمای جزئیات');
  first.hidden = selected !== 0;
  overview.setAttribute('aria-pressed', String(selected === 0));
  const galleryPanels = [], galleryTabs = [];
  gallery.forEach((url, index) => {
    const tab = overview.cloneNode(false);
    const labelText = gallery.length === 1 ? label : label + ' ' + number.format(index + 1);
    tab.dataset.avSlide = String(index + 1);
    tab.setAttribute('aria-pressed', String(selected === index + 1));
    setServiceCmsText(tab, labelText);
    const panel = document.createElement('div');
    panel.setAttribute('data-av-image', '');
    panel.hidden = selected !== index + 1;
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    setServiceCmsCover(image, url, '');
    panel.append(image);
    galleryPanels.push(panel);
    galleryTabs.push(tab);
  });
  bar.replaceChildren(overview, ...galleryTabs);
  panels.replaceChildren(first, ...galleryPanels);
}

function updateServiceCmsMetadata(page, record, cover) {
  const name = serviceCmsText(record.title);
  const title = serviceCmsText(record.seoTitle) || (name && name + ' · ' + serviceCmsLabel('Yasin Sarveghad', 'یاسین سروقد'));
  const description = serviceCmsText(record.seoDescription) || serviceCmsText(record.summary);
  if (!title && !description && !cover) return;
  queueMicrotask(() => {
    if (!page.isConnected) return;
    if (title) {
      if (window.PortfolioRegional) window.PortfolioRegional.title = title;
      document.title = title;
    }
    if (location.pathname.startsWith('/concept-02/')) return;
    const image = cover && new URL(cover, location.href).href;
    const fields = [['name', 'description', description], ['property', 'og:title', title],
      ['property', 'og:description', description], ['property', 'og:image', image]];
    for (const [attribute, label, content] of fields) {
      if (!content) continue;
      const meta = document.head.querySelector(`meta[${attribute}="${label}"]`) ?? document.createElement('meta');
      meta.setAttribute(attribute, label);
      meta.content = content;
      if (!meta.isConnected) document.head.append(meta);
    }
    for (const script of document.head.querySelectorAll('script[type="application/ld+json"]')) {
      let schema;
      try { schema = JSON.parse(script.textContent); } catch { continue; }
      if (schema?.['@type'] !== 'Service') continue;
      if (name) schema.name = schema.serviceType = name;
      if (description) schema.description = description;
      if (image) schema.image = image;
      script.textContent = JSON.stringify(schema).replaceAll('<', '\\u003c');
    }
  });
}

function updateServiceCmsDetail(page, record) {
  if (!record) return;
  const fallback = page.querySelector('[data-service-unavailable]');
  const heading = page.querySelector('.av-detail-title h1');
  if (record.enabled === false) {
    if (!heading) return;
    const dialog = page.querySelector('dialog[open]');
    dialog?.close();
    const label = serviceCmsLabel('Service unavailable', 'خدمت پیدا نشد');
    setServiceCmsText(heading, label);
    fallback.prepend(heading);
    fallback.hidden = false;
    page.replaceChildren(fallback);
    updateServiceCmsMetadata(page, {title: label}, '');
    return;
  }
  if (!heading) return;

  const cover = serviceCmsImage(record.cover);
  const alt = serviceCmsText(record.coverAlt);
  const includes = serviceCmsList(record.includes);
  const category = serviceCmsCategory(record.category);
  const body = serviceCmsText(record.body);
  const notes = serviceCmsText(record.planNotes);
  setServiceCmsText(heading, serviceCmsText(record.title));
  setServiceCmsFields(page, {
    title: serviceCmsText(record.title), category: category.label, platform: serviceCmsText(record.platform),
    summary: serviceCmsText(record.summary), body, output: includes[0], planNotes: notes,
  }, ':scope > :not(.av-related) ');
  const crumb = page.querySelector('.av-crumbs a[data-service-cms-field="category"]');
  if (category.id && crumb) {
    const url = new URL(crumb.href);
    url.searchParams.set('category', category.id);
    crumb.href = url.href;
  }
  if (body.includes('\n')) page.querySelector('[data-service-cms-field="body"]').style.whiteSpace = 'pre-line';
  if (notes) page.querySelector('[data-service-cms-field="planNotes"]').hidden = false;
  if (includes.length) {
    const list = page.querySelector('[data-service-cms-includes]');
    list.replaceChildren(...includes.map(value => {
      const item = document.createElement('li');
      setServiceCmsText(item, value);
      return item;
    }));
  }
  const price = serviceCmsPrice(record.price);
  if (price) {
    const facts = page.querySelector('.av-summary .av-facts');
    const line = facts.querySelector('[data-service-cms-price]') ?? document.createElement('li');
    line.setAttribute('data-service-cms-price', '');
    setServiceCmsText(line, serviceCmsLabel('Pricing', 'قیمت‌گذاری') + ' · ' + price);
    if (!line.isConnected) facts.append(line);
  }
  setServiceCmsCover(page.querySelector('.av-feature img'), cover, alt);
  updateServiceCmsGallery(page, cover, alt, serviceCmsList(record.gallery));
  updateServiceCmsMetadata(page, record, cover);
}

function mountRelatedServices(page, reduceMotion) {
  const carousel = page.querySelector('.av-related');
  if (!carousel) return;

  const viewport = carousel.querySelector('.av-related-window');
  const track = carousel.querySelector('.av-related-track');
  const controls = carousel.querySelector('.av-related-controls');
  const availableCards = () => [...track.children].filter(card => !card.hidden);
  const visibleCount = () => Number(getComputedStyle(track).getPropertyValue('--related-visible')) || 1;
  let animation, timer, inView = false, lastMove = performance.now();

  function syncVisibleCards() {
    const cards = availableCards();
    const visible = visibleCount();
    cards.forEach((card, index) => { card.inert = index >= visible; });
    carousel.hidden = cards.length === 0;
    controls.toggleAttribute('inert', cards.length <= visible);
    controls.style.display = cards.length <= visible ? 'none' : '';
  }

  function slide(step) {
    const cards = availableCards();
    if (animation || cards.length <= visibleCount()) return;
    clearTimeout(timer);
    const first = cards[0];
    const last = cards.at(-1);
    const distance = cards[1].offsetLeft - first.offsetLeft;
    lastMove = performance.now();
    if (step < 0) track.prepend(last);

    function finish() {
      if (step > 0) track.append(first);
      animation = undefined;
      syncVisibleCards();
      schedule();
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

  function canPlay() {
    return carousel.isConnected && inView && availableCards().length > visibleCount() && !document.hidden && !reduceMotion.matches &&
      !carousel.matches(':hover, :focus-within') && !animation;
  }

  function schedule() {
    clearTimeout(timer);
    if (!canPlay()) return;
    timer = setTimeout(() => { if (canPlay()) slide(1); }, Math.max(0, 5600 - (performance.now() - lastMove)));
  }

  const observer = new IntersectionObserver(([entry]) => {
    const visible = entry.isIntersecting && entry.intersectionRatio >= .25;
    if (visible === inView) return;
    inView = visible;
    lastMove = performance.now();
    schedule();
  }, {threshold: .25});
  observer.observe(viewport);

  const resize = new ResizeObserver(syncVisibleCards);
  resize.observe(viewport);
  syncVisibleCards();

  const controller = new AbortController();
  const {signal} = controller;
  carousel.addEventListener('pointerenter', schedule, {signal});
  carousel.addEventListener('pointerleave', schedule, {signal});
  carousel.addEventListener('focusin', schedule, {signal});
  carousel.addEventListener('focusout', () => queueMicrotask(schedule), {signal});
  document.addEventListener('visibilitychange', schedule, {signal});
  reduceMotion.addEventListener('change', schedule, {signal});

  const lifecycle = new MutationObserver(() => {
    if (carousel.isConnected) return;
    clearTimeout(timer);
    animation?.cancel();
    observer.disconnect();
    resize.disconnect();
    lifecycle.disconnect();
    controller.abort();
  });
  lifecycle.observe(page.parentElement, {childList:true});
  lifecycle.observe(page, {childList:true});
  return () => {
    syncVisibleCards();
    schedule();
  };
}

let refreshServiceCms;
globalThis.window?.addEventListener?.('yasin-cms-ready', () => refreshServiceCms?.());

function mountServicePage(root) {
  serviceFilterObserver?.disconnect();
  clearServiceLenses.forEach(cleanup => cleanup?.());
  clearServiceLenses = [];
  refreshServiceCms = undefined;
  const page = root.querySelector('.av-services');
  if (!page) return;
  const regional = window.PortfolioRegional;
  const persian = regional ? regional.language === 'fa' : page.dir === 'rtl';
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
  const refreshRelated = mountRelatedServices(page, reduceMotion);
  mountServicePlans(page);
  refreshServicePlanPrices(page);
  refreshServiceStartingPrices(page);
  if (page.querySelector('[data-service-guide]')) mountServiceGlassActions(page);
  function serviceCount(number) {
    const formatted = new Intl.NumberFormat(regional?.code || (persian ? 'fa' : 'en')).format(number);
    const pattern = page.dataset.countFormat || regional?.t?.('{count} services') ||
      (persian ? '{count} خدمت' : '{count} services');
    return pattern.replace('{count}', formatted);
  }
  function updateFilter() {
    let visible = 0;
    cards.forEach(card => {
      card.hidden = card.hasAttribute('data-service-disabled') ||
        (serviceFilter !== 'all' && card.dataset.serviceGroup !== serviceFilter);
      if (!card.hidden) card.style.setProperty('--delay', Math.min(visible++, 5) * 45 + 'ms');
    });
    filters.forEach(button => {
      const selected = String(button.dataset.serviceFilter === serviceFilter);
      button.setAttribute('aria-pressed', selected);
      button.dataset.selected = selected;
    });
    placeFilterLens();
    count.textContent = serviceCount(visible);
  }

  refreshServiceCms = () => {
    if (!page.isConnected || !window.YasinCMS) return;
    updateServiceCmsCards(page);
    refreshServiceStartingPrices(page);
    if (page.dataset.serviceDetail) {
      updateServiceCmsDetail(page, serviceCmsRecord(page.dataset.serviceDetail));
      refreshServicePlanPrices(page);
    }
    if (count) {
      updateFilter();
      const available = cards.filter(card => !card.hasAttribute('data-service-disabled')).length;
      if (available !== cards.length) setServiceCmsText(page.querySelector('[data-service-cms-count]'), serviceCount(available));
    }
    refreshRelated?.();
  };
  refreshServiceCms();
  if (count) updateFilter();
  const ask = page.querySelector('[data-ask-service]');
  ask?.addEventListener('click', () => {
    const entry = findService(ask.dataset.askService);
    const details = serviceDetails[entry[0]];
    const record = serviceCmsRecord(entry[0]) ?? {};
    const category = serviceCmsCategory(record.category);
    const includes = serviceCmsList(record.includes);
    const language = persian ? 1 : 0;
    const text = value => regional?.t ? regional.t(value) : value;
    window.YasinCompanion?.openService({
      name: serviceCmsText(record.title) || text(entry[1 + language]),
      group: category.label || text(serviceGroups.find(([id]) => id === details.group)[1 + language]),
      description: serviceCmsText(record.summary) || text(entry[3 + language]),
      deliverables: includes.length ? includes : details.outputs.map(pair => text(pair[language])),
      brief: details.brief.map(pair => text(pair[language])),
    }, ask);
  });
  const dialog = page.querySelector('.av-dialog');
  page.addEventListener('click', event => {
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
