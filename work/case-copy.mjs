export const projects = [
{
 id:"ys", slug:"ys-ai-syndicate", accent:"#2864E6",
 en:{
  title:"Titana Intelligence Hub",
  intro:"A bilingual business workspace where people, AI assistants and operational information come together under deliberate human oversight.",
  kind:"Internal business platform",
  role:"AI systems, product interface design & development",
  focus:"Agent experiences · Operational workflows",
  caption:"AI operations · Agent workspace · Human oversight",
  brief:"Make a complex operational system feel like one understandable product.",
  story:[
   "A multi-department organization needs more than a chat interface. People need to understand what an assistant can access, where information comes from and which decisions still belong to them.",
   "The product separates conversation, operational views and decision-making while giving them a common interface. Review, ownership and revision are part of the workflow rather than afterthoughts. Persian and English experiences share the same visual language across light and dark modes.",
   "The project documents a published workspace, its release process, source code and product acceptance tests. The portfolio illustrations use synthetic content rather than internal records or customer data."
  ],
  views:["The intelligence workspace","Action Center — review & ownership","From team request to human review"],
  medium:"Responsive bilingual web application",
  tools:"React · TypeScript · Authenticated APIs",
  outcome:"A documented operational workspace that brings agent interactions, structured tasks and human review together.",
  highlights:[
   {title:"A unified workspace",description:"A common starting point for agent chat, operational information and the business views people use throughout their work."},
   {title:"Review built into the product",description:"Action, Knowledge and Growth interfaces make revisions, ownership and review status visible."},
   {title:"Intentional access boundaries",description:"Authenticated interfaces, persistent state and scoped data access keep responsibilities explicit."}
  ],
  features:["Bilingual interface","Agent workspace","Structured work","Human oversight"],
  alts:["Illustrative Titana Intelligence Hub workspace on cobalt blue","Illustrative Action Center showing request and review status","Sanitized diagram from team request through agent workspace to human review"]
 },
 fa:{
  title:"مرکز هوشمندی تیتانا",
  intro:"یک فضای کاری دوزبانه که افراد، دستیارهای هوش مصنوعی و اطلاعات عملیاتی را در کنار نظارت انسانی به هم متصل می‌کند.",
  kind:"پلتفرم داخلی کسب‌وکار",
  role:"سیستم‌های هوش مصنوعی، طراحی رابط و توسعه محصول",
  focus:"تجربه ایجنت‌ها · فرایندهای عملیاتی",
  caption:"عملیات هوش مصنوعی · فضای کاری ایجنت‌ها · نظارت انسانی",
  brief:"تبدیل یک سیستم عملیاتی پیچیده به یک تجربه محصول یکپارچه و قابل‌فهم.",
  story:[
   "یک سازمان چندبخشی به چیزی فراتر از رابط گفت‌وگو نیاز دارد. کاربران باید بدانند دستیار به چه اطلاعاتی دسترسی دارد، منبع اطلاعات چیست و مسئولیت تصمیم‌های مهم همچنان با چه کسی است.",
   "محصول، گفت‌وگو، اطلاعات عملیاتی و تصمیم‌گیری را از هم تفکیک می‌کند، اما همگی را با زبان طراحی مشترک ارائه می‌دهد. بازبینی، مالکیت وظایف و اصلاحات جزئی از جریان کار هستند. تجربه فارسی و انگلیسی نیز در حالت روشن و تاریک هویت یکپارچه‌ای دارد.",
   "نسخه منتشرشده فضای کاری، فرایند انتشار، کد و آزمون‌های پذیرش محصول مستند شده‌اند. تصاویر نمونه این مطالعه موردی از داده‌های ساختگی استفاده می‌کنند و شامل اطلاعات داخلی یا مشتریان نیستند."
  ],
  views:["فضای کاری هوشمند","مرکز اقدامات؛ بازبینی و مسئولیت","از درخواست تیم تا بازبینی انسانی"],
  medium:"وب‌اپلیکیشن واکنش‌گرا و دوزبانه",
  tools:"React · TypeScript · APIهای احراز هویت‌شده",
  outcome:"فضای کاری مستندی که تعامل با ایجنت‌ها، وظایف ساختاریافته و بازبینی انسانی را کنار هم قرار می‌دهد.",
  highlights:[
   {title:"فضای کاری یکپارچه",description:"نقطه شروع مشترک برای گفت‌وگو با ایجنت‌ها، مشاهده اطلاعات عملیاتی و دسترسی به بخش‌های مختلف کسب‌وکار."},
   {title:"بازبینی در قلب محصول",description:"وضعیت بررسی، مسئولیت و اصلاحات در بخش‌های اقدامات، دانش و رشد قابل مشاهده است."},
   {title:"مرزبندی دسترسی",description:"رابط‌های احراز هویت‌شده، ذخیره وضعیت و دسترسی محدود به داده، مسئولیت‌ها را شفاف نگه می‌دارند."}
  ],
  features:["رابط دوزبانه","فضای کاری ایجنت‌ها","وظایف ساختاریافته","نظارت انسانی"],
  alts:["نمای نمونه فضای کاری هوشمند تیتانا روی زمینه آبی","نمای نمونه مرکز اقدامات شامل درخواست و وضعیت بازبینی","دیاگرام نمونه از درخواست تیم تا بازبینی انسانی"]
 }
},
{
 id:"automation",slug:"workflow-automation",accent:"#129F86",
 en:{
  title:"Titana Data",
  intro:"A private data management platform and machine-oriented API designed around reliable ingestion, source identity and controlled access.",
  kind:"Data infrastructure & integration platform",
  role:"Data product architecture, API & console development",
  focus:"Data quality · Catalog synchronization · APIs",
  caption:"Data infrastructure · APIs · Catalog synchronization",
  brief:"Give applications, workflows and assistants a dependable boundary for operational data.",
  story:[
   "Connected applications can only be as reliable as their inputs. Repeated imports, inconsistent records and failed synchronizations create ambiguity unless ownership and quality checks are explicit.",
   "The design combines source-bound ingestion, normalization, validation and stable record identity. A private management console makes synchronization status and failures reviewable, while a separate machine API exposes controlled access to accepted records.",
   "Documented local integration tests cover duplicate ingestion, validation, access scopes and pagination. The case illustrates data architecture and quality controls, not production throughput or confidential business records."
  ],
  views:["Data management console","Data quality — validation & source status","Source → Validate → Store → API"],
  medium:"Private web console and machine API",
  tools:"React · TypeScript · Cloudflare D1 · Webhooks",
  outcome:"A documented ingestion and data-access layer with durable storage and reviewable synchronization.",
  highlights:[
   {title:"Source-aware ingestion",description:"Records retain explicit source identity and are normalized before acceptance into the application data model."},
   {title:"Quality and recovery",description:"Validation, deduplication, failure review and retry give operators meaningful control over data quality."},
   {title:"Scoped integration access",description:"Machine-oriented endpoints, request logging and structured pagination support connected tools within defined boundaries."}
  ],
  features:["Source identity","Data validation","Scoped API","Synchronization audit"],
  alts:["Illustrative data explorer using synthetic records on teal","Illustrative data quality card showing validation and review states","Sanitized four-step data ingestion and access pipeline"]
 },
 fa:{
  title:"تیتانا دیتا",
  intro:"پلتفرم خصوصی مدیریت داده و API ارتباط سیستمی، با تمرکز بر ورود قابل‌اعتماد داده، هویت منبع و کنترل دسترسی.",
  kind:"زیرساخت داده و یکپارچه‌سازی",
  role:"معماری محصول داده، توسعه API و پنل مدیریت",
  focus:"کیفیت داده · همگام‌سازی کاتالوگ · API",
  caption:"زیرساخت داده · API · همگام‌سازی کاتالوگ",
  brief:"ایجاد یک مرز قابل‌اعتماد برای استفاده اپلیکیشن‌ها، فرایندها و دستیارها از داده‌های عملیاتی.",
  story:[
   "قابلیت اطمینان سیستم‌های متصل به کیفیت داده ورودی وابسته است. ورودهای تکراری، رکوردهای ناسازگار و خطاهای همگام‌سازی در نبود مالکیت مشخص داده و کنترل کیفیت، ابهام ایجاد می‌کنند.",
   "در معماری محصول، ورود داده وابسته به منبع، یکسان‌سازی ساختار، اعتبارسنجی و شناسه پایدار رکوردها در کنار هم قرار گرفته‌اند. پنل خصوصی مدیریت، وضعیت همگام‌سازی و خطاها را قابل بازبینی می‌کند؛ API مجزا نیز دسترسی کنترل‌شده به رکوردهای پذیرفته‌شده فراهم می‌کند.",
   "آزمون‌های یکپارچه‌سازی محلی، سناریوهای ورود تکراری، اعتبارسنجی، محدوده دسترسی و صفحه‌بندی را پوشش می‌دهند. نمونه‌های تصویری، نمایی از معماری و کنترل کیفیت هستند، نه عملکرد واقعی محیط تولید یا داده‌های محرمانه."
  ],
  views:["پنل مدیریت داده","کیفیت داده؛ اعتبارسنجی و وضعیت منبع","منبع، اعتبارسنجی، ذخیره‌سازی و API"],
  medium:"پنل خصوصی وب و API سیستمی",
  tools:"React · TypeScript · Cloudflare D1 · Webhooks",
  outcome:"لایه ورود و دسترسی به داده با ذخیره‌سازی پایدار و فرایند همگام‌سازی قابل بازبینی.",
  highlights:[
   {title:"ورود داده مبتنی بر منبع",description:"هر رکورد هویت منبع مشخصی دارد و پیش از ورود به ساختار اصلی داده استانداردسازی می‌شود."},
   {title:"کنترل کیفیت و بازیابی",description:"اعتبارسنجی، حذف موارد تکراری، بررسی خطا و تلاش مجدد به مدیریت کیفیت داده کمک می‌کنند."},
   {title:"دسترسی محدود و ساختاریافته",description:"نقاط اتصال سیستمی، ثبت درخواست‌ها و صفحه‌بندی ساختاریافته مرز ارتباط ابزارهای متصل را مشخص می‌کنند."}
  ],
  features:["هویت منبع","اعتبارسنجی داده","API محدودشده","گزارش همگام‌سازی"],
  alts:["نمای نمونه کاوشگر داده با رکوردهای ساختگی روی زمینه سبزآبی","کارت نمونه وضعیت اعتبارسنجی و بازبینی داده","دیاگرام نمونه چهارمرحله‌ای ورود داده و دسترسی سیستمی"]
 }
},
{
 id:"ai",slug:"ai-systems-and-assistants",accent:"#59A54D",
 en:{
  title:"ASIDAAT",
  intro:"A multilingual agricultural B2B website that connects product discovery, educational content and purchase inquiries.",
  kind:"Business website & content platform",
  role:"Web product design & full-stack implementation",
  focus:"Product discovery · Multilingual content · CMS",
  caption:"Agricultural B2B · Multilingual website · CMS",
  brief:"Make specialized agricultural products easier to discover, understand and inquire about.",
  story:[
   "A specialist catalog must work for informed buyers and people exploring alternatives. The business also needs to maintain localized content and product details without changing source code.",
   "The interface guides visitors from discovery to product information and inquiry. Persian, English and Arabic share an adaptable layout, while a Persian-first content workspace separates editorial drafts from publication.",
   "The project documents a deployed Pages preview and tested CMS and inquiry infrastructure. Request capture is distinct from a completed purchase; the portfolio visuals are illustrative product-interface scenes."
  ],
  views:["Multilingual product discovery","Product information & inquiry","Discover → Compare → Request"],
  medium:"Responsive multilingual business website",
  tools:"Cloudflare Pages · D1 · Content management",
  outcome:"A designed catalog experience with editable content, localized routes and structured inquiry capture.",
  highlights:[
   {title:"Three-language experience",description:"Persian, English and Arabic follow their own reading directions with consistent component styling."},
   {title:"Editorial independence",description:"A private draft/publish workflow, media controls and product details give content a maintainable structure."},
   {title:"Guided product discovery",description:"A rule-based product guide, educational pages and inquiry actions help visitors navigate the catalog."}
  ],
  features:["Persian · English · Arabic","Light & dark modes","Product catalog","Inquiry capture"],
  alts:["Illustrative ASIDAAT agricultural discovery website on leaf green","Illustrative product information module and inquiry action","Diagram showing product discovery, comparison and inquiry"]
 },
 fa:{
  title:"ASIDAAT",
  intro:"وب‌سایت چندزبانه B2B در حوزه کشاورزی که کشف محصولات، محتوای آموزشی و درخواست خرید را به یکدیگر متصل می‌کند.",
  kind:"وب‌سایت کسب‌وکار و پلتفرم محتوا",
  role:"طراحی محصول وب و پیاده‌سازی فول‌استک",
  focus:"کشف محصول · محتوای چندزبانه · CMS",
  caption:"کشاورزی B2B · وب‌سایت چندزبانه · سیستم مدیریت محتوا",
  brief:"آسان‌تر کردن کشف، شناخت و ثبت درخواست برای محصولات تخصصی کشاورزی.",
  story:[
   "کاتالوگ تخصصی باید هم برای خریداران آشنا با محصولات و هم برای افرادی که در حال مقایسه گزینه‌ها هستند قابل‌فهم باشد. کسب‌وکار نیز باید بتواند اطلاعات محصولات و محتوای چندزبانه را بدون تغییر کد مدیریت کند.",
   "رابط کاربری بازدیدکننده را از کشف محصولات به مطالعه مشخصات و ثبت درخواست هدایت می‌کند. فارسی، انگلیسی و عربی ساختاری هماهنگ متناسب با جهت خواندن خود دارند. پنل محتوای فارسی‌محور نیز پیش‌نویس را از انتشار جدا می‌کند.",
   "نسخه پیش‌نمایش Pages و زیرساخت آزموده‌شده مدیریت محتوا و ثبت درخواست مستند هستند. ثبت درخواست به معنای خرید تکمیل‌شده نیست؛ تصاویر این مطالعه موردی نمونه‌های تصویری رابط محصول هستند."
  ],
  views:["کشف محصولات به سه زبان","اطلاعات محصول و ثبت درخواست","کشف، مقایسه و ثبت درخواست"],
  medium:"وب‌سایت کسب‌وکار واکنش‌گرا و چندزبانه",
  tools:"Cloudflare Pages · D1 · سیستم مدیریت محتوا",
  outcome:"کاتالوگی با ساختار محتوای قابل ویرایش، مسیرهای بومی‌سازی‌شده و ثبت ساختاریافته درخواست‌ها.",
  highlights:[
   {title:"تجربه سه‌زبانه",description:"فارسی، انگلیسی و عربی زبان طراحی یکسانی را با رعایت جهت خواندن هر زبان ارائه می‌دهند."},
   {title:"مدیریت مستقل محتوا",description:"گردش کار پیش‌نویس و انتشار، مدیریت رسانه و اطلاعات محصول ساختاری قابل نگهداری برای محتوا فراهم می‌کند."},
   {title:"کشف هدایت‌شده محصولات",description:"راهنمای محصول مبتنی بر قواعد، صفحات آموزشی و امکان ثبت درخواست، مسیر شناخت کاتالوگ را ساده می‌کنند."}
  ],
  features:["فارسی · انگلیسی · عربی","حالت روشن و تاریک","کاتالوگ محصولات","ثبت درخواست"],
  alts:["نمای نمونه وب‌سایت کشاورزی ASIDAAT روی زمینه سبز","نمونه کامپوننت اطلاعات محصول و ثبت درخواست","دیاگرام کشف، مقایسه و ثبت درخواست محصول"]
 }
},
{
 id:"web",slug:"websites-and-interfaces",accent:"#CADB39",
 en:{
  title:"Moein Abdi",
  intro:"A bilingual athlete-brand website combining editorial storytelling, photography and a clear coaching inquiry experience.",
  kind:"Athlete portfolio & personal-brand website",
  role:"Creative direction, web interface design & development",
  focus:"Editorial design · Photography · Bilingual experience",
  caption:"Athlete brand · Bilingual website · Editorial experience",
  brief:"Translate a personal athletic identity into an energetic, credible digital experience.",
  story:[
   "An athlete’s website needs an identity that feels as distinctive as their discipline while avoiding claims the site cannot substantiate. Personal story and coaching inquiries must remain easy to navigate.",
   "The editorial hierarchy uses generous imagery, confident typography, restraint in the interface and deliberate transitions. English and Arabic routes adapt their reading direction while retaining a shared brand language.",
   "The project documents supplied photography, responsive image variants, browser checks and private administration testing. The build remains subject to athlete content approval. Portfolio art is illustrative and does not present verified sports results or endorsements."
  ],
  views:["The athlete brand experience","Gallery & coaching inquiry","Portfolio → Story → Coaching inquiry"],
  medium:"Bilingual responsive editorial website",
  tools:"Static web client · Worker runtime · Responsive WebP",
  outcome:"A documented editorial website build with gallery and inquiry flows, subject to athlete content approval.",
  highlights:[
   {title:"An expressive identity",description:"Large image areas, confident typography and a restrained chartreuse accent establish a distinctive editorial rhythm."},
   {title:"Adaptable storytelling",description:"English and Arabic layouts, an image gallery and editorial routes accommodate different viewing and reading contexts."},
   {title:"A purposeful inquiry flow",description:"Coaching and contact inquiries have a defined path, supported by private draft record management."}
  ],
  features:["English & Arabic","Editorial gallery","Coaching inquiry","Responsive typography"],
  alts:["Illustrative athlete portfolio layout on chartreuse","Illustrative editorial gallery filter and coaching inquiry component","Diagram from athlete portfolio and story to coaching inquiry"]
 },
 fa:{
  title:"معین عبدی",
  intro:"وب‌سایت دوزبانه برند شخصی یک ورزشکار، با ترکیب روایت تصویری، عکاسی و مسیری روشن برای درخواست مربیگری.",
  kind:"پورتفولیو و وب‌سایت برند شخصی ورزشکار",
  role:"هدایت خلاقانه، طراحی رابط و توسعه وب",
  focus:"طراحی ادیتوریال · عکاسی · تجربه دوزبانه",
  caption:"برند ورزشکار · وب‌سایت دوزبانه · تجربه ادیتوریال",
  brief:"ترجمه هویت ورزشی به یک تجربه دیجیتال پرانرژی، متمایز و معتبر.",
  story:[
   "وب‌سایت یک ورزشکار باید هویتی به اندازه رشته ورزشی او متمایز داشته باشد، بدون اینکه ادعاهای تأییدنشده مطرح کند. همچنین مسیر شناخت داستان شخصی و ثبت درخواست مربیگری باید روشن باشد.",
   "ساختار ادیتوریال با فضای وسیع تصاویر، تایپوگرافی شاخص، کنترل‌های مینیمال و حرکت‌های هدفمند طراحی شده است. نسخه‌های انگلیسی و عربی با جهت خواندن متفاوت، زبان بصری مشترکی دارند.",
   "تصاویر ارائه‌شده، نسخه‌های واکنش‌گرای تصاویر، بررسی مرورگر و آزمون مدیریت خصوصی در پروژه مستند هستند. انتشار محتوای نهایی به تأیید ورزشکار وابسته است. تصاویر نمونه، نتیجه مسابقات یا تأییدیه تجاری را نمایش نمی‌دهند."
  ],
  views:["تجربه برند ورزشکار","گالری و درخواست مربیگری","پورتفولیو، روایت و درخواست مربیگری"],
  medium:"وب‌سایت ادیتوریال واکنش‌گرا و دوزبانه",
  tools:"Static web client · Worker runtime · Responsive WebP",
  outcome:"نسخه مستند وب‌سایت با گالری و مسیر ثبت درخواست، مشروط به تأیید محتوای ورزشکار.",
  highlights:[
   {title:"هویتی با بیان بصری",description:"تصاویر بزرگ، تایپوگرافی شاخص و استفاده کنترل‌شده از سبز لیمویی ریتم بصری متمایزی می‌سازند."},
   {title:"روایت سازگار با مخاطب",description:"چیدمان انگلیسی و عربی، گالری تصاویر و صفحات ادیتوریال با شرایط مختلف مطالعه هماهنگ‌اند."},
   {title:"مسیر هدفمند درخواست",description:"درخواست‌های مربیگری و تماس مسیر مشخصی دارند که با مدیریت خصوصی پیش‌نویس رکوردها پشتیبانی می‌شود."}
  ],
  features:["انگلیسی و عربی","گالری ادیتوریال","درخواست مربیگری","تایپوگرافی واکنش‌گرا"],
  alts:["طرح نمونه پورتفولیو ورزشکار روی زمینه سبز لیمویی","کامپوننت نمونه گالری و درخواست مربیگری","دیاگرام مسیر پورتفولیو و روایت ورزشکار تا درخواست مربیگری"]
 }
},
{
 id:"strategy",slug:"business-systems-strategy",accent:"#8D62DF",
 en:{
  title:"YS Publishing Studio",
  intro:"An editorial system designed to turn structured writing, visuals and interactive demonstrations into coherent public articles.",
  kind:"Independent publishing product",
  role:"Product strategy, UI/UX & publishing-system engineering",
  focus:"Structured authoring · Interactive articles · Localization",
  caption:"Editorial system · Structured content · Interactive publishing",
  brief:"Give an article the structure of a digital product, not just a page of text.",
  story:[
   "Editorial work becomes fragmented when writing, design, translation and publishing happen across disconnected tools. A growing body of content needs a repeatable structure without requiring a full site deployment for every article update.",
   "The system separates authoring and revision from public rendering. Articles use structured content and a consistent design language, supporting localized routes, related reading and deliberate visual or interactive sections.",
   "Public Journal rendering, dynamic article publication and consent-aware article interactions have been verified. The portfolio images use illustrative editorial content and show intended workspace patterns rather than implying every integration has been verified."
  ],
  views:["The structured editorial workspace","Article blocks — content & diagrams","Draft → Review → Publish → Read"],
  medium:"Private authoring interface and public Journal",
  tools:"CMS Worker · Structured content · Interactive charts",
  outcome:"A working publication flow supporting editorial revisions, public articles and interactive reading experiences.",
  highlights:[
   {title:"Content as structured data",description:"Article content, revision handling and draft/public states give editorial decisions a maintainable foundation."},
   {title:"Designed for the reader",description:"Purposeful typography, responsive visual covers, relevant related articles and interactive blocks make articles more usable."},
   {title:"Built for publishing",description:"Localized routes, social preview metadata, dynamic sitemap and consent-aware engagement events support public distribution."}
  ],
  features:["Structured articles","Drafts & revisions","Interactive visuals","Localized publishing"],
  alts:["Illustrative structured editorial workspace on violet","Illustrative article block editor showing text, image and diagram blocks","Diagram of draft, review, publication and reading stages"]
 },
 fa:{
  title:"استودیوی انتشار YS",
  intro:"یک سیستم ادیتوریال برای تبدیل نوشته‌های ساختاریافته، عناصر بصری و نمایش‌های تعاملی به مقالات هماهنگ و قابل انتشار.",
  kind:"محصول مستقل انتشار محتوا",
  role:"استراتژی محصول، طراحی UI/UX و مهندسی سیستم انتشار",
  focus:"نگارش ساختاریافته · مقالات تعاملی · بومی‌سازی",
  caption:"سیستم ادیتوریال · محتوای ساختاریافته · انتشار تعاملی",
  brief:"تبدیل مقاله از یک صفحه متن به تجربه‌ای با ساختار یک محصول دیجیتال.",
  story:[
   "وقتی نگارش، طراحی، ترجمه و انتشار در ابزارهای جداگانه انجام می‌شوند، فرایند تولید محتوا پراکنده می‌شود. مجموعه‌ای رو به رشد از مقالات به چارچوبی تکرارپذیر نیاز دارد که هر به‌روزرسانی محتوا را به انتشار دوباره کل وب‌سایت وابسته نکند.",
   "سیستم، نگارش و اصلاحات را از نمایش عمومی جدا می‌کند. مقالات با محتوای ساختاریافته و زبان طراحی یکسان، مسیرهای بومی‌سازی‌شده، مطالب مرتبط و بخش‌های بصری یا تعاملی هدفمند ارائه می‌شوند.",
   "نمایش عمومی ژورنال، انتشار پویای مقاله و تعاملات مبتنی بر رضایت کاربر بررسی شده‌اند. تصاویر نمونه حاوی محتوای نمایشی ادیتوریال هستند و به معنای تایید تمامی یکپارچه‌سازی‌ها نیستند."
  ],
  views:["فضای کاری ساختاریافته ادیتوریال","بلوک‌های مقاله؛ محتوا و دیاگرام","پیش‌نویس، بازبینی، انتشار و مطالعه"],
  medium:"رابط خصوصی نگارش و ژورنال عمومی",
  tools:"CMS Worker · محتوای ساختاریافته · نمودارهای تعاملی",
  outcome:"فرایند عملی انتشار با پشتیبانی از اصلاحات ادیتوریال، مقالات عمومی و تجربه مطالعه تعاملی.",
  highlights:[
   {title:"محتوا به‌عنوان داده ساختاریافته",description:"ساختار مقاله، مدیریت اصلاحات و وضعیت پیش‌نویس و انتشار، تصمیم‌های ادیتوریال را قابل نگهداری می‌کند."},
   {title:"طراحی برای خواننده",description:"تایپوگرافی هدفمند، تصاویر واکنش‌گرا، مقالات مرتبط و بلوک‌های تعاملی به درک بهتر محتوا کمک می‌کنند."},
   {title:"آماده‌سازی برای انتشار",description:"مسیرهای بومی‌سازی‌شده، فراداده نمایش در شبکه‌های اجتماعی، نقشه سایت پویا و تعاملات مبتنی بر رضایت کاربر، توزیع عمومی را پشتیبانی می‌کنند."}
  ],
  features:["مقالات ساختاریافته","پیش‌نویس و اصلاحات","عناصر بصری تعاملی","انتشار بومی‌سازی‌شده"],
  alts:["نمای نمونه فضای ادیتوریال ساختاریافته روی زمینه بنفش","نمونه ویرایشگر بلوک‌های متن، تصویر و دیاگرام","دیاگرام پیش‌نویس، بازبینی، انتشار و مطالعه مقاله"]
 }
},
{
 id:"integrations",slug:"apis-and-integrations",accent:"#EC836D",
 en:{
  title:"YS Sales Intelligence",
  intro:"A controlled internal research workspace for organizing prospect evidence, evaluating business fit and preparing a reviewable CRM handoff.",
  kind:"Independent internal research system",
  role:"Business-system strategy, data model & workflow design",
  focus:"Evidence-based research · Qualification · CRM workflows",
  caption:"Sales research · CRM workflows · Decision support",
  brief:"Turn scattered prospect research into a transparent decision-making process.",
  story:[
   "A long list of companies is not a qualified pipeline. Incomplete evidence, duplicated records and unclear contact eligibility make sales decisions harder rather than easier.",
   "The research system separates discovery, qualification, CRM eligibility and outreach decisions. Source evidence, structured gates and review status remain visible; even prepared outreach is distinct from authorization to send.",
   "A private decision panel was deployed and access controls were checked. CRM activity demonstrates research preparation and review only. The illustrations use synthetic records; they do not represent actual prospects, outreach or sales outcomes."
  ],
  views:["The research & qualification workspace","Qualification — evidence & eligibility","Discover → Qualify → CRM → Review"],
  medium:"Private research workspace and CRM handoff",
  tools:"Structured research data · Worker · CRM workflows",
  outcome:"A documented, reviewable research workflow with explicit eligibility and human decision gates.",
  highlights:[
   {title:"Evidence before decisions",description:"Company research retains its sources, classification and qualification criteria rather than collapsing everything into a contact list."},
   {title:"Quality before handoff",description:"Duplicate checks, market filters and eligibility gates support a more deliberate CRM preparation process."},
   {title:"Review before outreach",description:"Research status, draft next steps and controlled sync records keep outreach authorization separate from data collection."}
  ],
  features:["Research evidence","Duplicate detection","Qualification gates","Reviewable CRM handoff"],
  alts:["Illustrative research dashboard with synthetic company records on coral","Illustrative prospect qualification card showing evidence and eligibility","Diagram from discovery and qualification to CRM and human review"]
 },
 fa:{
  title:"سیستم هوشمندی فروش YS",
  intro:"فضای کاری خصوصی برای سازمان‌دهی شواهد تحقیقاتی، ارزیابی تناسب کسب‌وکارها و آماده‌سازی انتقال قابل بازبینی به CRM.",
  kind:"سیستم مستقل تحقیقاتی داخلی",
  role:"استراتژی سیستم کسب‌وکار، مدل داده و طراحی فرایند",
  focus:"تحقیق مبتنی بر شواهد · ارزیابی تناسب · فرایندهای CRM",
  caption:"تحقیقات فروش · فرایندهای CRM · پشتیبانی تصمیم‌گیری",
  brief:"تبدیل تحقیقات پراکنده درباره مشتریان بالقوه به فرایند تصمیم‌گیری شفاف.",
  story:[
   "فهرستی طولانی از شرکت‌ها لزوماً خط فروش واجد شرایط نیست. شواهد ناقص، رکوردهای تکراری و ابهام درباره شرایط ارتباط با مخاطب، تصمیم‌گیری فروش را دشوارتر می‌کنند.",
   "سیستم تحقیقاتی، کشف شرکت، ارزیابی تناسب، بررسی شرایط ورود به CRM و تصمیم درباره ارتباط را از یکدیگر جدا می‌کند. منابع، معیارها و وضعیت بازبینی قابل مشاهده هستند و آماده‌سازی متن ارتباط با مجوز ارسال آن یکی نیست.",
   "پنل خصوصی تصمیم‌گیری منتشر و کنترل دسترسی بررسی شده است. فعالیت CRM فقط آماده‌سازی تحقیقات و بازبینی را نشان می‌دهد. تصاویر نمونه از رکوردهای ساختگی استفاده می‌کنند و نمایشگر مشتریان واقعی، ارسال پیام یا نتایج فروش نیستند."
  ],
  views:["فضای تحقیق و ارزیابی","ارزیابی تناسب؛ شواهد و شرایط","کشف، ارزیابی، CRM و بازبینی"],
  medium:"فضای کاری خصوصی تحقیقات و انتقال به CRM",
  tools:"داده تحقیقاتی ساختاریافته · Worker · فرایندهای CRM",
  outcome:"فرایند تحقیقاتی مستند و قابل بازبینی با معیارهای مشخص و مرحله تصمیم‌گیری انسانی.",
  highlights:[
   {title:"شواهد پیش از تصمیم",description:"منابع تحقیق، دسته‌بندی و معیارهای ارزیابی هر شرکت حفظ می‌شوند؛ نه اینکه همه‌چیز به یک فهرست تماس خلاصه شود."},
   {title:"کیفیت پیش از انتقال",description:"بررسی موارد تکراری، فیلترهای بازار و شرایط ورود، فرایند آماده‌سازی CRM را دقیق‌تر می‌کنند."},
   {title:"بازبینی پیش از ارتباط",description:"وضعیت تحقیق، پیش‌نویس مرحله بعد و سوابق انتقال کنترل‌شده، مجوز ارتباط را از جمع‌آوری اطلاعات جدا نگه می‌دارند."}
  ],
  features:["شواهد تحقیقاتی","تشخیص موارد تکراری","معیارهای ارزیابی","انتقال قابل بازبینی به CRM"],
  alts:["نمای نمونه داشبورد تحقیقات با رکوردهای ساختگی روی زمینه مرجانی","نمونه کارت ارزیابی مشتری بالقوه و وضعیت بررسی شواهد","دیاگرام کشف، ارزیابی، CRM و بازبینی انسانی"]
 }
}
];
