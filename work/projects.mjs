// Work entries share one detail layout. Practice areas are labeled as studies.
export const projects = [
  {
    id: 'ys', slug: 'ys-ai-syndicate',
    en: {
      title: 'YS AI Syndicate', intro: 'An operating concept for AI, connected tools and the people running the business.',
      kind: 'Founder initiative', role: 'Founder · Systems strategy', focus: 'AI infrastructure',
      brief: 'How could a business coordinate its AI tools and workflows from a single operating view?',
      story: [
        'A growing set of automations needs a shared way to see what is happening, assign responsibility and follow up on exceptions.',
        'The concept brings activity, approvals and system health into a command center. Routine work stays visible, and decisions that need a person get a clear handoff.',
        'This is my independent initiative. The artwork illustrates the direction and gives the next round of prototyping a concrete starting point.',
      ],
      views: ['Command center', 'Platform concept', 'Infrastructure study'],
    },
    fa: {
      title: 'YS AI Syndicate', intro: 'طرحی برای هماهنگ‌کردن هوش مصنوعی، ابزارهای متصل و آدم‌هایی که کسب‌وکار را اداره می‌کنند.',
      kind: 'ابتکار شخصی', role: 'بنیان‌گذار و طراح سیستم', focus: 'زیرساخت هوش مصنوعی',
      brief: 'یک کسب‌وکار چطور می‌تواند ابزارهای هوش مصنوعی و گردش‌کارهایش را از یک نمای مشترک هماهنگ کند؟',
      story: [
        'با بیشتر شدن اتوماسیون‌ها، تیم به راهی مشترک برای دیدن وضعیت، تعیین مسئول و پیگیری موارد استثنا نیاز دارد.',
        'این طرح فعالیت‌ها، تأییدها و سلامت سیستم را در یک مرکز کنترل کنار هم می‌آورد. کارهای روزمره قابل‌مشاهده می‌مانند و تصمیم‌های انسانی به مسئول مشخص ارجاع داده می‌شوند.',
        'این ابتکار مستقل من است. تصاویر مسیر طراحی را نشان می‌دهند و نقطهٔ شروع مشخصی برای ساخت نمونهٔ بعدی فراهم می‌کنند.',
      ],
      views: ['مرکز کنترل', 'طرح پلتفرم', 'مطالعهٔ زیرساخت'],
    },
  },
  {
    id: 'automation', slug: 'workflow-automation',
    en: {
      title: 'Workflow automation', intro: 'Connect repetitive tasks to the tools and people that keep work moving.',
      kind: 'Practice study', role: 'Workflow design', focus: 'Process mapping · n8n',
      brief: 'Give a repeated process a clear trigger, a predictable outcome and a sensible path when something needs attention.',
      story: [
        'The starting point is a real example of how a request moves today. It reveals where data is re-entered, where the team waits and who decides what happens next.',
        'I map the trigger, checks and destination, then separate fixed rules from decisions that need context or review. An exception has an owner and a clear next step.',
        'The visuals illustrate how a workflow can be mapped and communicated. They are studies of the approach, with each implementation scoped around the team’s tools and approvals.',
      ],
      views: ['Workflow concept', 'Flow builder study', 'Connected steps'],
    },
    fa: {
      title: 'اتوماسیون گردش‌کار', intro: 'کارهای تکراری را به ابزارها و آدم‌هایی وصل کنیم که فرایند را پیش می‌برند.',
      kind: 'مطالعهٔ طراحی', role: 'طراحی گردش‌کار', focus: 'ترسیم فرایند و n8n',
      brief: 'برای یک فرایند تکراری، محرک مشخص، خروجی قابل‌پیش‌بینی و مسیری برای رسیدگی به موارد خاص تعریف کنیم.',
      story: [
        'با یک نمونه از مسیر فعلی درخواست شروع می‌کنم. این نمونه نشان می‌دهد اطلاعات کجا دوباره وارد می‌شوند، تیم کجا منتظر می‌ماند و چه کسی قدم بعدی را تعیین می‌کند.',
        'محرک، کنترل‌ها و مقصد را ترسیم می‌کنم و قواعد ثابت را از تصمیم‌هایی که به زمینه یا بازبینی نیاز دارند جدا می‌کنم. هر مورد استثنا مسئول و قدم بعدی مشخص دارد.',
        'تصاویر نحوهٔ ترسیم و توضیح گردش‌کار را نشان می‌دهند. اجرای هر پروژه را بر اساس ابزارها و قواعد تأیید همان تیم تعریف می‌کنم.',
      ],
      views: ['طرح گردش‌کار', 'مطالعهٔ ابزار ساخت فرایند', 'مراحل متصل'],
    },
  },
  {
    id: 'ai', slug: 'ai-systems-and-assistants',
    en: {
      title: 'AI systems & assistants', intro: 'Design the assistant around the work it needs to do.',
      kind: 'Practice study', role: 'Assistant and interface design', focus: 'Knowledge · Tools · Human review',
      brief: 'Create an assistant that answers with useful context and makes its next action clear.',
      story: [
        'The audience and task come first: a customer looking for an answer, an operator reviewing a case or a teammate preparing a draft.',
        'I define the knowledge sources, the tools the assistant can use and the moments that need human approval. Example conversations help make the boundaries concrete.',
        'The images show an assistant interface and conceptual studies. The project scope determines what the assistant can do and how that behavior should be tested.',
      ],
      views: ['Assistant concept', 'Conversation study', 'System illustration'],
    },
    fa: {
      title: 'سیستم‌ها و دستیارهای هوش مصنوعی', intro: 'دستیار را حول کاری طراحی کنیم که واقعاً باید انجام بدهد.',
      kind: 'مطالعهٔ طراحی', role: 'طراحی دستیار و رابط', focus: 'دانش، ابزار و بازبینی انسانی',
      brief: 'دستیار با اطلاعات مرتبط پاسخ بدهد و قدم بعدی‌اش برای کاربر روشن باشد.',
      story: [
        'از کاربر و نیازش شروع می‌کنم. ممکن است مشتری دنبال پاسخ باشد، اپراتور پرونده‌ای را بررسی کند یا همکار بخواهد پیش‌نویسی آماده کند.',
        'منابع دانش، ابزارهای مجاز و مرحله‌هایی را که به تأیید انسان نیاز دارند مشخص می‌کنم. گفتگوهای نمونه کمک می‌کنند این مرزها روشن شوند.',
        'تصاویر یک رابط دستیار و مطالعات مفهومی آن را نشان می‌دهند. محدودهٔ پروژه تعیین می‌کند دستیار چه کاری مجاز است انجام دهد و رفتارش چطور آزمایش شود.',
      ],
      views: ['طرح دستیار', 'مطالعهٔ گفتگو', 'تصویر مفهومی سیستم'],
    },
  },
  {
    id: 'web', slug: 'websites-and-interfaces',
    en: {
      title: 'Websites & interfaces', intro: 'Give visitors a clear path from first impression to the next useful step.',
      kind: 'Practice study', role: 'Web and interface design', focus: 'Responsive design · Interaction',
      brief: 'Bring content, responsive layouts and purposeful interactions together in one experience.',
      story: [
        'A useful site starts with a visitor’s question and a clear action they can take. Those two things guide the structure before the first screen is designed.',
        'I shape the content hierarchy, build reusable interface patterns and refine high-value interactions across widths and input methods.',
        'The imagery collects layout and interface studies. It shows how content, typography and interaction can work together across devices.',
      ],
      views: ['Responsive web concept', 'Interface study', 'Device composition'],
    },
    fa: {
      title: 'وب‌سایت‌ها و رابط‌ها', intro: 'از اولین نگاه تا قدم بعدی، مسیر روشنی برای بازدیدکننده بسازیم.',
      kind: 'مطالعهٔ طراحی', role: 'طراحی وب و رابط', focus: 'طراحی واکنش‌گرا و تعامل',
      brief: 'محتوا، چیدمان واکنش‌گرا و تعامل‌های هدفمند را در یک تجربه کنار هم قرار دهیم.',
      story: [
        'یک سایت کاربردی با سؤال بازدیدکننده و یک اقدام روشن شروع می‌شود. این دو پیش از طراحی اولین صفحه، ساختار را مشخص می‌کنند.',
        'سلسله‌مراتب محتوا و الگوهای قابل‌استفادهٔ مجدد را طراحی می‌کنم و تعامل‌های اصلی را برای اندازه‌های مختلف و روش‌های متفاوت ورودی بهبود می‌دهم.',
        'این مجموعه مطالعات چیدمان و طراحی رابط را نشان می‌دهد. محتوا، تایپوگرافی و تعامل روی دستگاه‌های مختلف در کنار هم دیده می‌شوند.',
      ],
      views: ['طرح وب واکنش‌گرا', 'مطالعهٔ رابط', 'ترکیب دستگاه‌ها'],
    },
  },
  {
    id: 'strategy', slug: 'business-systems-strategy',
    en: {
      title: 'Business systems strategy', intro: 'Define the business problem before deciding what to build.',
      kind: 'Practice study', role: 'Discovery and systems planning', focus: 'Process · Requirements · Priorities',
      brief: 'Turn a complex business need into a scope the people doing the work can explain and review.',
      story: [
        'Start by listening to the people who use the process. Their examples show where work slows, which decisions repeat and where the outcome matters most.',
        'I map the current process, name the constraints and prioritize opportunities. The first scope has a realistic outcome and an owner who can review it.',
        'These views represent the planning artifacts: a process map, a shared planning workspace and a way to think about the layers of the system.',
      ],
      views: ['System map concept', 'Planning workspace', 'Architecture illustration'],
    },
    fa: {
      title: 'استراتژی سیستم‌های کسب‌وکار', intro: 'پیش از تصمیم دربارهٔ ساخت، مسئلهٔ کسب‌وکار را تعریف کنیم.',
      kind: 'مطالعهٔ طراحی', role: 'کشف نیاز و برنامه‌ریزی سیستم', focus: 'فرایند، نیازمندی‌ها و اولویت‌ها',
      brief: 'نیاز پیچیدهٔ کسب‌وکار را به محدوده‌ای تبدیل کنیم که افراد مسئول اجرا بتوانند آن را توضیح دهند و بررسی کنند.',
      story: [
        'از گفتگو با افرادی شروع می‌کنم که با فرایند کار می‌کنند. مثال‌هایشان نشان می‌دهد کار کجا کند می‌شود، چه تصمیم‌هایی تکرار می‌شوند و کدام نتیجه مهم‌تر است.',
        'فرایند فعلی و محدودیت‌ها را مشخص می‌کنم و فرصت‌ها را اولویت می‌دهم. محدودهٔ اول یک نتیجهٔ عملی و یک مسئول برای بازبینی دارد.',
        'این نماها ابزارهای برنامه‌ریزی را نشان می‌دهند: نقشهٔ فرایند، فضای کار مشترک و لایه‌های معماری سیستم.',
      ],
      views: ['طرح نقشهٔ سیستم', 'فضای برنامه‌ریزی', 'تصویر معماری'],
    },
  },
  {
    id: 'integrations', slug: 'apis-and-integrations',
    en: {
      title: 'APIs & integrations', intro: 'Connect systems with clear data flows and predictable handoffs.',
      kind: 'Practice study', role: 'Integration design', focus: 'APIs · Validation · Exceptions',
      brief: 'Give each connection a clear input, destination and recovery path.',
      story: [
        'When information moves between tools, small differences matter: which system owns the record, when it is updated and who sees a failed exchange.',
        'I describe the data contract, map the successful path and make failures visible. Test examples check each handoff before the connection goes live.',
        'The artwork illustrates data moving between services, a testing workspace and the connection itself. It is a visual study of the practice.',
      ],
      views: ['Connected systems', 'API testing study', 'Connection illustration'],
    },
    fa: {
      title: 'رابط‌های API و یکپارچه‌سازی', intro: 'سیستم‌ها را با جریان دادهٔ روشن و انتقال‌های قابل‌پیش‌بینی به هم وصل کنیم.',
      kind: 'مطالعهٔ طراحی', role: 'طراحی اتصال سیستم‌ها', focus: 'API، اعتبارسنجی و موارد استثنا',
      brief: 'برای هر اتصال، ورودی، مقصد و مسیر بازیابی مشخص تعریف کنیم.',
      story: [
        'وقتی اطلاعات بین ابزارها جابه‌جا می‌شود، جزئیات اهمیت دارند: کدام سیستم مالک داده است، چه زمانی به‌روز می‌شود و چه کسی از خطا باخبر می‌شود.',
        'قرارداد داده و مسیر اجرای موفق را تعریف می‌کنم و خطاها را قابل‌مشاهده می‌سازم. نمونه‌های تست هر انتقال را پیش از راه‌اندازی بررسی می‌کنند.',
        'این تصاویر انتقال اطلاعات بین سرویس‌ها، محیط تست و مفهوم خود اتصال را نشان می‌دهند. این صفحه یک مطالعهٔ بصری از این حوزه است.',
      ],
      views: ['سیستم‌های متصل', 'مطالعهٔ تست API', 'تصویر مفهوم اتصال'],
    },
  },
];
