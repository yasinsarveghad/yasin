/* Storefront catalog, filters, and checkout navigation. */
(()=>{'use strict';
const root='/concept-02/',esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const regional = window.PortfolioRegional;
const pathname = regional ? '/' + regional.path.replace(/^\/+/, '') : location.pathname;
const standalone = /^\/templates(?:\/|$)/.test(pathname);
const storeUrl = id => {
  if (!standalone) return '#/store' + (id ? '/' + id : '');
  if (regional) return regional.href('templates' + (id ? '/' + id : ''));
  const requested = new URLSearchParams(location.search).get('lang');
  const locale = requested === 'en' || requested === 'fa' ? requested : fa() ? 'fa' : '';
  return '/templates/' + (id ? id + '/' : '') + (locale ? '?lang=' + locale : '');
};
const categoryDescriptions = {
  'E-Commerce': ['Storefront and product layouts', 'چیدمان فروشگاه و صفحهٔ محصول'],
  Service: ['Service and portfolio layouts', 'چیدمان خدمات و نمونه‌کار'],
  SaaS: ['Software and landing page layouts', 'چیدمان نرم‌افزار و صفحهٔ فرود'],
};
const collectionTopics = {
  'E-Commerce': {
    label:['E-Commerce','فروشگاهی'],
    heading:['E-commerce templates','قالب‌های فروشگاهی'],
    description:['Explore storefront and product-page layouts built around browsing collections and choosing what to buy.','چیدمان‌هایی برای نمایش مجموعه‌ها، معرفی محصولات و ساده‌تر کردن انتخاب مشتری ببینید.'],
    action:['Explore storefronts','مشاهدهٔ قالب‌های فروشگاهی'],
    icon:'<path d="M4 10h16l-2-5H6l-2 5Zm1 0v9h14v-9M9 19v-5h6v5"/><path d="M4 10a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0"/>',
    questions:[
      [['How do I choose a storefront template?','قالب فروشگاهی مناسب را چطور انتخاب کنم؟'],['Start with your assortment. Compare how the previews organize collections, show product details and guide a shopper from discovery to a decision.','از تنوع محصولات شروع کنید. در پیش‌نمایش ببینید دسته‌ها چطور مرتب شده‌اند، جزئیات محصول کجا دیده می‌شوند و مشتری چطور از جست‌وجو به انتخاب می‌رسد.']],
      [['What should I check for products with variants?','برای محصولات دارای تنوع چه چیزهایی را بررسی کنم؟'],['Look at where sizes, colors, availability and delivery information would appear. Try the layout with your own longest product name and smallest phone size.','جای نمایش سایز، رنگ، موجودی و اطلاعات ارسال را بررسی کنید. چیدمان را با بلندترین نام محصولتان و یک صفحهٔ کوچک امتحان کنید.']],
      [['Where do payment and inventory fit in?','پرداخت و موجودی کجای کار قرار می‌گیرند؟'],['Check the product’s listed platform and preview. Payment, stock tracking and shipping need to be configured and tested with the commerce tools your store uses.','پلتفرم و پیش‌نمایش قالب را بررسی کنید. پرداخت، موجودی و ارسال باید با ابزارهای فروشگاه خودتان تنظیم و آزمایش شوند.']],
    ],
  },
  Service: {
    label:['Service','خدماتی'],
    heading:['Service website templates','قالب‌های وب‌سایت خدماتی'],
    description:['Find layouts that explain what you do, show relevant work and give visitors a clear way to get in touch.','چیدمان‌هایی برای توضیح خدمات، نمایش نمونه‌کارهای مرتبط و راهی روشن برای تماس بازدیدکننده پیدا کنید.'],
    action:['Explore service templates','مشاهدهٔ قالب‌های خدماتی'],
    icon:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12a21 21 0 0 0 18 0m-9 0v2"/>',
    questions:[
      [['What should a service website explain first?','سایت خدماتی اول باید چه چیزی را توضیح بدهد؟'],['Show who the service is for, what it helps them accomplish and how to take the next step. Then use an example or portfolio piece to make that offer concrete.','روشن کنید خدمات برای چه کسی است، چه کاری را آسان می‌کند و بازدیدکننده چطور قدم بعدی را بردارد. سپس با یک نمونهٔ واقعی یا نمونه‌کار، خدمت را ملموس کنید.']],
      [['How do I choose between a one-service page and a larger website?','صفحهٔ یک خدمت بهتر است یا وب‌سایت چندصفحه‌ای؟'],['Use a focused page when visitors share one goal and one way to enquire. Look for navigation and room for separate service pages when you serve distinct audiences.','اگر مخاطبان یک هدف و راه ارتباطی مشترک دارند، یک صفحهٔ متمرکز مناسب است. برای گروه‌های متفاوت، جای کافی برای ناوبری و صفحه‌های جداگانهٔ هر خدمت در نظر بگیرید.']],
      [['What should I check before adding a booking or enquiry form?','قبل از افزودن فرم رزرو یا درخواست چه چیزی را بررسی کنم؟'],['Check where the form fits in the preview and which tools the listed platform can connect to. Test how enquiries are received and what confirmation the visitor sees.','جای فرم را در پیش‌نمایش ببینید و ابزارهای قابل‌اتصال به پلتفرم را بررسی کنید. دریافت درخواست و پیامی را که بازدیدکننده بعد از ارسال می‌بیند آزمایش کنید.']],
    ],
  },
  SaaS: {
    label:['SaaS','نرم‌افزار'],
    heading:['SaaS website templates','قالب‌های وب‌سایت نرم‌افزار'],
    description:['Compare software marketing layouts for explaining a product, showing how it works and inviting visitors to try it.','چیدمان‌های معرفی نرم‌افزار را برای توضیح محصول، نمایش شیوهٔ کار و دعوت مخاطب به امتحان کردن آن مقایسه کنید.'],
    action:['Explore SaaS templates','مشاهدهٔ قالب‌های نرم‌افزار'],
    icon:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-14-2.5h.01m3 0h.01m0 7 2-2 2 2m-2-2v5m4 0 2 2 2-2m-2 2v-5"/>',
    questions:[
      [['What should a SaaS landing page say up front?','صفحهٔ معرفی نرم‌افزار اول باید چه بگوید؟'],['Show which user problem the product solves and what someone can do with it. An actual screen or short example helps people decide whether to try it, request a demo or join a waitlist.','نشان بدهید محصول کدام مسئله را حل می‌کند و کاربر با آن چه کاری می‌تواند انجام دهد. یک صفحهٔ واقعی از محصول یا نمونه‌ای کوتاه به تصمیم برای شروع آزمایشی، درخواست دمو یا ثبت‌نام در لیست انتظار کمک می‌کند.']],
      [['What if I am still validating the product?','اگر محصول هنوز در مرحلهٔ اعتبارسنجی باشد چه؟'],['Choose a layout that gives one audience a clear explanation and one useful action. Check for space to show an example, collect interest and learn what visitors ask about.','چیدمانی انتخاب کنید که برای یک گروه مخاطب توضیح روشنی بدهد و یک اقدام مشخص داشته باشد. جایی برای نمایش نمونه، ثبت علاقه‌مندی و شنیدن سؤال‌های مخاطبان در نظر بگیرید.']],
      [['How does the marketing site connect to the app?','سایت معرفی چطور به خود نرم‌افزار وصل می‌شود؟'],['Use the template for the public website and link its actions to your app, demo or signup flow. Set up and verify accounts, billing and product data through the systems that handle them.','قالب را برای سایت عمومی به کار ببرید و دکمه‌ها را به نرم‌افزار، دمو یا مسیر ثبت‌نام وصل کنید. حساب، پرداخت و دادهٔ محصول را در سیستم‌های مسئولشان تنظیم و بررسی کنید.']],
    ],
  },
};
const collectionTopicsInOrder = Object.keys(collectionTopics);
const fa=()=>regional?.language === 'fa' || document.documentElement.lang==='fa';
const rtl=()=>document.documentElement.dir==='rtl'||fa();
const t=(en,per)=>regional?.t ? regional.t(en,per) : fa()?per:en;
const formatPrice = value => regional?.price ? regional.price(value,'USD') : '$' + value;
const formatNumber = value => new Intl.NumberFormat(regional?.code || (fa() ? 'fa' : 'en')).format(value);
const searchKey = value => value.normalize('NFKD').replace(/[\p{M}\u0640\u200c\u200d]/gu,'')
  .replace(/[يى]/g,'ی').replace(/ك/g,'ک').toLocaleLowerCase(regional?.code || (fa() ? 'fa' : 'en'));
const artworkDescriptions = {
  'aspectly-pro':['Orange phone mockup on a curved metal stand','ماکت گوشی نارنجی روی پایهٔ فلزی خمیده','Maqueta de un teléfono naranja sobre un soporte metálico curvo','Oranges Smartphone-Mockup auf einem gebogenen Metallständer','نموذج هاتف برتقالي على حامل معدني منحني','弧形金属支架上的橙色手机模型','弧形金屬支架上的橙色手機模型'],
  'shoply-pro':['Side profile with sculptural silver earrings','نمای نیم‌رخ با گوشوارهٔ نقره‌ای حجمی','Retrato de perfil con pendientes plateados escultóricos','Profilporträt mit skulpturalen Silberohrringen','صورة جانبية بأقراط فضية منحوتة','佩戴雕塑感银色耳饰的侧脸','配戴雕塑感銀色耳飾的側臉'],
  coachly:['Turquoise profile crossed by red horizontal streaks','نیم‌رخ فیروزه‌ای با رگه‌های افقی قرمز','Perfil turquesa atravesado por franjas rojas','Türkisfarbenes Profil mit roten horizontalen Streifen','صورة جانبية فيروزية تتقاطع معها خطوط حمراء أفقية','带红色横纹的青绿色侧脸','帶紅色橫紋的青綠色側臉'],
  mindspring:['Hand using a stylus on a tablet stand','دستی در حال کار با قلم روی تبلت پایه‌دار','Una mano usa un lápiz en una tableta sobre un soporte','Eine Hand nutzt einen Eingabestift auf einem Tabletständer','يد تستخدم قلماً على جهاز لوحي مثبت على حامل','手持触控笔操作支架上的平板电脑','手持觸控筆操作支架上的平板電腦'],
  eldaro:['Black figure wearing a glowing orange visor','پیکری سیاه با عینک محافظ نارنجی درخشان','Figura negra con un visor naranja brillante','Schwarze Figur mit leuchtend orangem Visier','شخصية سوداء ترتدي واقياً برتقالياً متوهجاً','佩戴发光橙色面罩的黑色人形','配戴發光橙色面罩的黑色人形'],
  'storlypro-premium':['Cream canvas tote bag in sunlight','ساک پارچه‌ای کرم‌رنگ در نور خورشید','Bolsa de lona color crema iluminada por el sol','Cremefarbener Stoffbeutel im Sonnenlicht','حقيبة قماشية كريمية في ضوء الشمس','阳光下的米白色帆布手提袋','陽光下的米白色帆布提袋'],
  'avelio-premium':['Laptop with an orange screen on a ribbed white plinth','لپ‌تاپ با نمایشگر نارنجی روی سکوی سفید شیاردار','Portátil con pantalla naranja sobre un pedestal blanco acanalado','Laptop mit orangefarbenem Display auf einem geriffelten weißen Sockel','حاسوب محمول بشاشة برتقالية على قاعدة بيضاء مخددة','白色条纹底座上摆着橙色屏幕的笔记本电脑','白色條紋底座上擺著橙色螢幕的筆記型電腦'],
  avelio:['Person in a white turtleneck wearing a mirrored visor','فردی با یقه‌اسکی سفید و عینک آینه‌ای','Persona con jersey blanco de cuello alto y visor reflectante','Person im weißen Rollkragenpullover mit spiegelndem Visier','شخص يرتدي قميصاً أبيض بياقة عالية وواقياً عاكساً','穿白色高领衫、佩戴镜面护目镜的人','穿白色高領衫、配戴鏡面護目鏡的人'],
  yogast:['Gloved hand holding a phone with a lime-green screen','دستکش مشکی و گوشی با نمایشگر سبز لیمویی','Mano enguantada que sostiene un teléfono con pantalla verde lima','Behandschuhte Hand hält ein Smartphone mit limettengrünem Display','يد بقفاز تمسك هاتفاً بشاشة خضراء ليمونية','戴手套的手拿着一部青柠绿色屏幕的手机','戴手套的手拿著一部萊姆綠色螢幕的手機'],
  coachlypro:['Desktop monitor showing a red gradient','نمایشگر رومیزی با طیف قرمز','Monitor de escritorio con un degradado rojo','Desktopmonitor mit rotem Farbverlauf','شاشة حاسوب مكتبي تعرض تدرجاً أحمر','显示红色渐变的台式显示器','顯示紅色漸層的桌上型螢幕'],
  storlypro:['Portrait in a white helmet with an orange visor','پرتره‌ای با کلاه سفید و محافظ نارنجی صورت','Retrato con casco blanco y visor naranja','Porträt mit weißem Helm und orangem Visier','صورة لشخص بخوذة بيضاء وواقٍ برتقالي','戴白色头盔和橙色面罩的肖像','戴白色頭盔和橙色面罩的肖像'],
  marketlypro:['Hand holding a phone with an orange lock screen','دستی که گوشی با صفحهٔ قفل نارنجی را گرفته است','Mano que sostiene un teléfono con pantalla de bloqueo naranja','Hand hält ein Smartphone mit orangem Sperrbildschirm','يد تمسك هاتفاً بشاشة قفل برتقالية','一只手拿着橙色锁屏的手机','一隻手拿著橙色鎖定畫面的手機'],
  'detail-gallery-1':['Hand holding an orange fitness watch','دستی که ساعت ورزشی نارنجی را گرفته است','Mano que sostiene un reloj deportivo naranja','Hand hält eine orangefarbene Sportuhr','يد تمسك ساعة رياضية برتقالية','一只手拿着橙色运动手表','一隻手拿著橙色運動手錶'],
  'detail-gallery-2':['Translucent blue glass figure with an orange streak','پیکر شیشه‌ای آبی نیمه‌شفاف با رگهٔ نارنجی','Figura de vidrio azul translúcido con una franja naranja','Durchscheinende blaue Glasfigur mit orangem Streifen','مجسم زجاجي أزرق شبه شفاف بخط برتقالي','带橙色纹路的半透明蓝色玻璃人形','帶橙色紋路的半透明藍色玻璃人形'],
};
const artworkAliases = {'detail-gallery-3':'coachlypro','detail-study-1':'avelio','detail-study-2':'eldaro'};
function artworkAlt(src) {
  const prefix = root + 'store-assets/';
  if (!src.startsWith(prefix)) return '';
  const file = src.slice(prefix.length).split('?')[0].replace(/\.webp$/,'');
  const words = artworkDescriptions[artworkAliases[file] || file];
  const locale = (regional?.code || globalThis.document?.documentElement?.lang || 'en').toLowerCase();
  const language = /^zh-(?:tw|hk|hant)(?:-|$)/.test(locale) ? 'zh-tw' : locale.split('-')[0];
  const column = {en:0,fa:1,es:2,de:3,ar:4,zh:5,'zh-tw':6}[language] ?? 0;
  return Array.isArray(words) ? words[column] : '';
}
const raw=[['aspectly-pro','Aspectly Pro',19,'Framer','E-Commerce'],['shoply-pro','Shoply Pro',19,'Webflow','E-Commerce'],['coachly','Coachly',19,'Framer','Service'],['mindspring','MindSpring',59,'Framer','SaaS'],['eldaro','Eldaro',59,'Figma','Service'],['storlypro-premium','StorlyPro Premium',59,'Framer','E-Commerce'],['avelio-premium','Avelio Premium',19,'Webflow','Service'],['avelio','Avelio',59,'Framer','SaaS'],['yogast','Yogast',59,'Framer','Service'],['coachlypro','CoachlyPro',59,'Figma','Service'],['storlypro','Storlypro',19,'Webflow','E-Commerce'],['marketlypro','MarketlyPro',0,'Framer','SaaS']];
const catalog=raw.map(([id,name,price,platform,category],i)=>{
  const image = root + 'store-assets/' + id + '.webp';
  return {id,name,price,platform,category,type:i===11?'Single page':'Multipage',image,alt:artworkAlt(image)};
});

const referenceRecords = [{"id":"framer-nouva","name":"Nouva","category":"SaaS","platform":"Framer","creator":"Kadir Calik","marketplace":"https://www.framer.com/marketplace/templates/nouva/","preview":"https://nouva-template.framer.website","niche":{"en":"AI SaaS","fa":"نوشتن و بهره‌وری","es":"Producto de escritura y productividad con IA","de":"KI-Produkt für Schreiben und Produktivität","ar":"منتج للكتابة والإنتاجية بالذكاء الاصطناعي","zh":"AI 写作和效率工具","zh-TW":"AI 寫作和效率工具"},"summary":{"en":"Launch an AI writing or productivity product with a cinematic product-led presentation and feature blocks.","fa":"قالب مناسب نوشتن و بهره‌وری؛ معرفی ابزار AI، کارت قابلیت‌ها و بلوک‌های نمایشی UI.","es":"Presentación de producto y bloques de funciones para herramientas de escritura o productividad con IA.","de":"Produktpräsentation und Funktionsblöcke für KI-Schreib- und Produktivitätstools.","ar":"عرض المنتج وميزاته لأدوات الكتابة والإنتاجية بالذكاء الاصطناعي.","zh":"用产品展示与功能模块介绍 AI 写作或效率工具。","zh-TW":"以產品展示與功能區塊介紹 AI 寫作或效率工具。"},"image":"/concept-02/store-assets/reference/framer-nouva.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-nouva-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/771c68e5-95fd-4ffd-9875-dc3422984931/019fc8eb-862c-73e7-9509-31c5fa2621d2.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-nouva-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/771c68e5-95fd-4ffd-9875-dc3422984931/019fcc2f-11d1-7519-8e63-873bef88ef78.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-nouva-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/771c68e5-95fd-4ffd-9875-dc3422984931/019fcbde-35f5-76a6-89e9-34e50ef3a005.png","crop":false}]},{"id":"framer-manufact","name":"Manufact","category":"Service","platform":"Framer","creator":"Salim from Webestica","marketplace":"https://www.framer.com/marketplace/templates/manufact/","preview":"https://manufact-wbs.framer.website","niche":{"en":"Industrial B2B","fa":"صنعت و تولید","es":"Fabricación industrial y negocios B2B","de":"Industriefertigung und B2B","ar":"التصنيع الصناعي والأعمال بين الشركات","zh":"工业制造与 B2B","zh-TW":"工業製造與 B2B"},"summary":{"en":"Showcase manufacturing services, capabilities and industrial projects through a professional B2B website.","fa":"قالب مناسب صنعت و تولید؛ نمایش تجهیزات و خدمات صنعتی، پروژه و تماس.","es":"Servicios industriales, capacidades de fabricación, proyectos y contacto comercial B2B.","de":"Industrieleistungen, Fertigungskapazitäten, Projekte und B2B-Anfragen.","ar":"الخدمات الصناعية وقدرات التصنيع والمشاريع وطلبات التواصل بين الشركات.","zh":"工业服务、制造能力、项目与 B2B 商务询价。","zh-TW":"工業服務、製造能力、專案與 B2B 商務詢價。"},"image":"/concept-02/store-assets/reference/framer-manufact.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-manufact-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58918/manufact-0hE4uHomrJ3LHKXiacAonblfPbCvm8","crop":false},{"path":"/concept-02/store-assets/reference/framer-manufact-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58918/manufact-YBgZeYiCA3lmavKh1ykSy58BJ7TFYM","crop":false},{"path":"/concept-02/store-assets/reference/framer-manufact-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58918/manufact-hQ1zLl5tJ469xzFZnmDlXEA8kwEeBu","crop":false}]},{"id":"framer-carina","name":"Carina","category":"E-Commerce","platform":"Framer","creator":"Oleksii Sandul","marketplace":"https://www.framer.com/marketplace/templates/carina/","preview":"https://carina-studio.framer.website","niche":{"en":"Furniture","fa":"فروشگاه دکور و مبلمان","es":"Mobiliario y decoración de interiores","de":"Möbel und Inneneinrichtung","ar":"الأثاث والديكور الداخلي","zh":"家具与室内装饰","zh-TW":"家具與室內裝飾"},"summary":{"en":"Display premium furniture and lifestyle products with a Shopify-connected storefront using Frameship; subscriptions and plugin are separate.","fa":"قالب مناسب فروشگاه دکور و مبلمان؛ کاتالوگ محصول و Shopify از طریق پلاگین Frameship؛ اشتراک‌ها جدا.","es":"Catálogo visual de mobiliario y productos de estilo de vida con navegación de tienda.","de":"Visueller Möbel- und Lifestyle-Katalog mit Shop-Navigation.","ar":"كتالوج بصري للأثاث ومنتجات نمط الحياة مع تصفح المتجر.","zh":"家具与生活用品的视觉目录和商店导航。","zh-TW":"家具與生活用品的視覺目錄和商店導覽。"},"image":"/concept-02/store-assets/reference/framer-carina.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-carina-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/57687/carina-D0pYJJbvDafGNArcTLNm7N0ZTVV4ku","crop":false},{"path":"/concept-02/store-assets/reference/framer-carina-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/57687/carina-LTCJYjXIAt4bk2pneDXTAgxzPLdEPD","crop":false},{"path":"/concept-02/store-assets/reference/framer-carina-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/57687/carina-tPvTxV5o1EkYnJB8usIQbe8YMUXQGN","crop":false}]},{"id":"framer-pilates","name":"Pilates","category":"Service","platform":"Framer","creator":"Wellness Studio","marketplace":"https://www.framer.com/marketplace/templates/pilates/","preview":"https://pilate.framer.website","niche":{"en":"Fitness","fa":"استودیو پیلاتس","es":"Estudio de pilates y fitness","de":"Pilates- und Fitnessstudio","ar":"استوديو بيلاتس ولياقة بدنية","zh":"普拉提与健身工作室","zh-TW":"皮拉提斯與健身工作室"},"summary":{"en":"Introduce a Pilates studio, classes and instructors, with clear booking and inquiry pathways.","fa":"قالب مناسب استودیو پیلاتس؛ معرفی کلاس‌ها و مربیان و درخواست رزرو.","es":"Clases, instructores y solicitudes de reserva para un estudio de pilates.","de":"Kurse, Trainer und Buchungsanfragen für ein Pilates-Studio.","ar":"حصص ومدربون وطلبات الحجز لاستوديو بيلاتس.","zh":"普拉提课程、教练与预约入口。","zh-TW":"皮拉提斯課程、教練與預約入口。"},"image":"/concept-02/store-assets/reference/framer-pilates.webp","visualKind":"live-pair","type":"Single page","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-pilates-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f48d4eaa-e5f6-4916-9db6-16f725b7addb/01a18c7c-da5e-753b-bde5-bd05455fa1d8.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-pilates-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f48d4eaa-e5f6-4916-9db6-16f725b7addb/01a191bd-2bb8-70e2-8a06-09de90e87f1d.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-pilates-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f48d4eaa-e5f6-4916-9db6-16f725b7addb/01a18c7c-da5e-753b-bde5-bd05455fa1d8.jpg","crop":true}]},{"id":"framer-developer-template","name":"Developer Template","category":"Service","platform":"Framer","creator":"PRODIGI Studios","marketplace":"https://www.framer.com/marketplace/templates/developer-template/","preview":"https://haris-dev.framer.website","niche":{"en":"Developer","fa":"برنامه‌نویس","es":"Portafolio de desarrollador","de":"Entwicklerportfolio","ar":"معرض أعمال مطور برمجيات","zh":"开发者作品集","zh-TW":"開發者作品集"},"summary":{"en":"Present a software developer's skills, work and contact pathways with dedicated project pages.","fa":"قالب مناسب برنامه‌نویس؛ معرفی تخصص، صفحه Works و جزئیات پروژه.","es":"Habilidades de desarrollo, proyectos de software y contacto profesional.","de":"Entwicklerfähigkeiten, Softwareprojekte und beruflicher Kontakt.","ar":"مهارات التطوير ومشاريع البرمجيات والتواصل المهني.","zh":"开发技能、软件项目与专业联系。","zh-TW":"開發技能、軟體專案與專業聯絡。"},"image":"/concept-02/store-assets/reference/framer-developer-template.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-developer-template-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/cb110d9e-7a85-4ebb-b2c4-d8f2486d2e23/01a11afe-26be-7769-b165-bfda523f3e97.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-developer-template-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/cb110d9e-7a85-4ebb-b2c4-d8f2486d2e23/01a11afe-2e5f-7183-ac8f-2ed3e7e58be4.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-developer-template-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/cb110d9e-7a85-4ebb-b2c4-d8f2486d2e23/01a11afe-3798-72ee-ad29-0ea67db9e767.png","crop":false}]},{"id":"framer-clearpath","name":"ClearPath","category":"Service","platform":"Framer","creator":"Anton Drukarov","marketplace":"https://www.framer.com/marketplace/templates/clearpath/","preview":"https://clearpath-template.framer.website","niche":{"en":"Mental health","fa":"درمانگر و روان‌شناس","es":"Psicología y salud mental","de":"Psychologie und psychische Gesundheit","ar":"علم النفس والصحة النفسية","zh":"心理咨询与心理健康","zh-TW":"心理諮詢與心理健康"},"summary":{"en":"Present a therapy or mental-wellness practice with a calm, trustworthy layout and content management.","fa":"قالب مناسب درمانگر و روان‌شناس؛ خدمات درمانی، CMS داستان و بلاگ.","es":"Servicios de terapia y bienestar mental en una presentación tranquila y profesional.","de":"Therapie- und Mental-Wellness-Leistungen in einer ruhigen, professionellen Darstellung.","ar":"خدمات العلاج النفسي والعافية النفسية بتصميم هادئ ومهني.","zh":"以平静专业的设计展示心理治疗与健康服务。","zh-TW":"以平靜專業的設計展示心理治療與健康服務。"},"image":"/concept-02/store-assets/reference/framer-clearpath.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-clearpath-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/53653/clearpath-as0qTkX51A233O09b7U5ZHJTq3YgkI","crop":false},{"path":"/concept-02/store-assets/reference/framer-clearpath-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/53653/clearpath-YcqSC76Z3CbmcBi6UdGrAbMY6rfqLb","crop":false},{"path":"/concept-02/store-assets/reference/framer-clearpath-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/53653/clearpath-ERCAYFdRNnE7GaAtzZ5uHLq087IZjG","crop":false}]},{"id":"framer-oberon","name":"Oberon®","category":"SaaS","platform":"Framer","creator":"Tymofii Bak","marketplace":"https://www.framer.com/marketplace/templates/oberon/","preview":"https://oberon.framer.website","niche":{"en":"AI automation","fa":"خدمات فناوری","es":"Servicios de automatización e IA","de":"KI- und Automatisierungsdienste","ar":"خدمات الذكاء الاصطناعي والأتمتة","zh":"AI 与自动化服务","zh-TW":"AI 與自動化服務"},"summary":{"en":"Present an AI automation consultancy with service and industry pages, solutions and case studies.","fa":"قالب مناسب خدمات فناوری؛ راهکارها، صنایع، CMS کیس‌استادی.","es":"Páginas de servicios, sectores, soluciones y casos de estudio para consultoría de automatización.","de":"Service-, Branchen-, Lösungs- und Referenzseiten für KI-Automatisierungsberatung.","ar":"صفحات الخدمات والقطاعات والحلول ودراسات الحالة لاستشارات الأتمتة.","zh":"展示自动化咨询的服务、行业、解决方案和案例研究。","zh-TW":"展示自動化顧問的服務、產業、解決方案和案例研究。"},"image":"/concept-02/store-assets/reference/framer-oberon.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-oberon-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/ebaf78c9-2512-46d7-b33f-5cd3e97a4ed5/i81pndo8","crop":false},{"path":"/concept-02/store-assets/reference/framer-oberon-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/ebaf78c9-2512-46d7-b33f-5cd3e97a4ed5/01a2a450-5155-7179-bdc6-ab1d9a95d903.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-oberon-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/ebaf78c9-2512-46d7-b33f-5cd3e97a4ed5/01a0c032-331a-7665-a1aa-49741e46cd6e.png","crop":false}]},{"id":"framer-fuse","name":"Fuse","category":"SaaS","platform":"Framer","creator":"Imran Khan","marketplace":"https://www.framer.com/marketplace/templates/fuse/","preview":"https://fuse-fintech.framer.website","niche":{"en":"Fintech","fa":"خدمات مالی","es":"Producto fintech y servicios financieros","de":"Fintech-Produkt und Finanzdienstleistungen","ar":"منتج تقني مالي وخدمات مالية","zh":"金融科技产品与金融服务","zh-TW":"金融科技產品與金融服務"},"summary":{"en":"Introduce a fintech product or financial platform with a structured, responsive product presentation.","fa":"قالب مناسب خدمات مالی؛ معرفی محصول مالی، بخش‌های محصول و سایت ریسپانسیو.","es":"Presentación estructurada de un producto fintech y sus funciones financieras.","de":"Strukturierte Präsentation eines Fintech-Produkts und seiner Finanzfunktionen.","ar":"عرض منظم لمنتج التقنية المالية وميزاته.","zh":"结构化展示金融科技产品与金融功能。","zh-TW":"結構化展示金融科技產品與金融功能。"},"image":"/concept-02/store-assets/reference/framer-fuse.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-fuse-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/bfaa0dfb-3797-4487-8c7e-4462418c03cf/01a01ffc-0df9-747f-a5e0-c1772bb912df.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-fuse-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/bfaa0dfb-3797-4487-8c7e-4462418c03cf/01a01ffc-268a-773c-9568-cf99878c7d4a.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-fuse-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/bfaa0dfb-3797-4487-8c7e-4462418c03cf/01a01ffc-0df9-747f-a5e0-c1772bb912df.png","crop":true}]},{"id":"framer-neurflo","name":"NeurFlo","category":"SaaS","platform":"Framer","creator":"Pixsellz","marketplace":"https://www.framer.com/marketplace/templates/neurflo/","preview":"https://neurflo.framer.ai","niche":{"en":"AI analytics","fa":"تحلیل داده","es":"Análisis de datos con IA","de":"KI-gestützte Datenanalyse","ar":"تحليل البيانات بالذكاء الاصطناعي","zh":"AI 数据分析","zh-TW":"AI 資料分析"},"summary":{"en":"Showcase an AI analytics or workflow tool through dashboard-style feature blocks and product storytelling.","fa":"قالب مناسب تحلیل داده؛ کارت داشبورد، نمایش workflow و قابلیت‌های محصول.","es":"Bloques de funciones inspirados en paneles de datos para presentar una herramienta de análisis o automatización.","de":"Dashboard-inspirierte Funktionsblöcke für Analyse- oder Automatisierungstools.","ar":"أقسام وظائف مستوحاة من لوحات البيانات لأدوات التحليل والأتمتة.","zh":"以仪表盘式功能模块展示分析或自动化工具。","zh-TW":"以儀表板式功能區塊展示分析或自動化工具。"},"image":"/concept-02/store-assets/reference/framer-neurflo.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-neurflo-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e84c38af-d724-45da-ab04-9b8dbd63d3ef/5iqnkynr","crop":false},{"path":"/concept-02/store-assets/reference/framer-neurflo-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e84c38af-d724-45da-ab04-9b8dbd63d3ef/x7h0tg0d","crop":false},{"path":"/concept-02/store-assets/reference/framer-neurflo-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e84c38af-d724-45da-ab04-9b8dbd63d3ef/dfkmla9o","crop":false}]},{"id":"framer-appdrop","name":"AppDrop","category":"SaaS","platform":"Framer","creator":"Zain Malik","marketplace":"https://www.framer.com/marketplace/templates/appdrop/","preview":"https://appdrop.framer.website","niche":{"en":"Mobile App","fa":"اپلیکیشن","es":"Presentación de una aplicación móvil","de":"Mobil-App präsentieren","ar":"عرض تطبيق للهواتف المحمولة","zh":"移动应用展示","zh-TW":"行動應用展示"},"summary":{"en":"Promote a mobile app through a dedicated landing page, feature highlights and download calls to action.","fa":"قالب مناسب اپلیکیشن؛ صفحه معرفی اپ، ویژگی‌ها و CTA دانلود.","es":"Página de presentación de la app, ventajas y llamadas a la descarga.","de":"App-Landingpage mit Funktionen, Vorteilen und Download-Aufrufen.","ar":"صفحة تقديم التطبيق مع الميزات وفوائد الاستخدام وروابط التنزيل.","zh":"应用落地页、功能优势与下载入口。","zh-TW":"應用程式登陸頁、功能優勢與下載入口。"},"image":"/concept-02/store-assets/reference/framer-appdrop.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-appdrop-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60661/appdrop-KRDI3IDgzGLdy4oeqVnSiLjiBpgf5p","crop":false},{"path":"/concept-02/store-assets/reference/framer-appdrop-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60661/appdrop-sxui2l78i0IhfcAgCirzB489qdlwSP","crop":false},{"path":"/concept-02/store-assets/reference/framer-appdrop-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60661/appdrop-qgoMbhtKf2oO1PYvCeo61K4ic4r8mi","crop":false}]},{"id":"framer-consulta","name":"Consulta","category":"Service","platform":"Framer","creator":"Sam Hills","marketplace":"https://www.framer.com/marketplace/templates/consulta/","preview":"https://consulta-template.framer.website","niche":{"en":"Consulting","fa":"مشاوره کسب‌وکار","es":"Consultoría empresarial","de":"Unternehmensberatung","ar":"استشارات الأعمال","zh":"企业咨询","zh-TW":"企業顧問"},"summary":{"en":"Present consulting services, expertise, client work and articles with a clear inquiry path.","fa":"قالب مناسب مشاوره کسب‌وکار؛ خدمات، کیس‌استادی، Journal و درخواست همکاری.","es":"Servicios de consultoría, experiencia, proyectos, artículos y contacto.","de":"Beratungsleistungen, Expertise, Projekte, Artikel und Kontakt.","ar":"خدمات الاستشارات والخبرة والمشاريع والمقالات والتواصل.","zh":"咨询服务、专业经验、项目、文章与联系入口。","zh-TW":"顧問服務、專業經驗、專案、文章與聯絡入口。"},"image":"/concept-02/store-assets/reference/framer-consulta.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-consulta-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/fa2369bc-0502-46e7-9ab7-39a14e15b764/dhwuh0sx","crop":false},{"path":"/concept-02/store-assets/reference/framer-consulta-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/fa2369bc-0502-46e7-9ab7-39a14e15b764/nhjf8gvj","crop":false},{"path":"/concept-02/store-assets/reference/framer-consulta-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/fa2369bc-0502-46e7-9ab7-39a14e15b764/a4b6kmsz","crop":false}]},{"id":"framer-lexexge","name":"LexExge","category":"Service","platform":"Framer","creator":"Artificer Design Agency LLC","marketplace":"https://www.framer.com/marketplace/templates/lexexge/","preview":"https://lexedge.framer.website","niche":{"en":"Legal","fa":"وکیل و دفتر حقوقی","es":"Bufete de abogados y servicios jurídicos","de":"Anwaltskanzlei und Rechtsdienstleistungen","ar":"مكتب محاماة وخدمات قانونية","zh":"律师事务所与法律服务","zh-TW":"律師事務所與法律服務"},"summary":{"en":"Introduce a legal practice, its services, team and contact pathways with a professional presentation.","fa":"قالب مناسب وکیل و دفتر حقوقی؛ صفحات خدمات حقوقی، معرفی تیم و تماس.","es":"Presentación del bufete, áreas de práctica, equipo y solicitud de consulta.","de":"Kanzleiprofil, Rechtsgebiete, Team und Beratungsanfrage.","ar":"التعريف بمكتب المحاماة ومجالات العمل والفريق وطلب الاستشارة.","zh":"律所介绍、业务领域、团队与咨询预约。","zh-TW":"律所介紹、業務領域、團隊與諮詢預約。"},"image":"/concept-02/store-assets/reference/framer-lexexge.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-lexexge-detail-1.webp","source":"https://image.mux.com/Z28U3w00vM6MdP1hkMiMETCKcIaUr01TLES8iYXd2MKVU/thumbnail.webp?time=77.55","crop":false},{"path":"/concept-02/store-assets/reference/framer-lexexge-detail-2.webp","source":"https://image.mux.com/Z28U3w00vM6MdP1hkMiMETCKcIaUr01TLES8iYXd2MKVU/thumbnail.webp?time=77.55","crop":true},{"path":"/concept-02/store-assets/reference/framer-lexexge-detail-3.webp","source":"https://image.mux.com/Z28U3w00vM6MdP1hkMiMETCKcIaUr01TLES8iYXd2MKVU/thumbnail.webp?time=77.55","crop":true}]},{"id":"framer-clenybuz","name":"Clenybuz","category":"Service","platform":"Framer","creator":"R.k Abir","marketplace":"https://www.framer.com/marketplace/templates/clenybuz/","preview":"https://clenybuz.framer.website","niche":{"en":"Home services","fa":"نظافت","es":"Servicios de limpieza y mantenimiento","de":"Reinigungs- und Haushaltsdienste","ar":"خدمات التنظيف والصيانة المنزلية","zh":"清洁与家居服务","zh-TW":"清潔與居家服務"},"summary":{"en":"Present cleaning and home-service offerings with a clear path to request a quote or service.","fa":"قالب مناسب نظافت؛ خدمات نظافت و مسیر ثبت درخواست.","es":"Servicios de limpieza, información de confianza y solicitudes de presupuesto.","de":"Reinigungsleistungen, Vertrauensinformationen und Angebotsanfragen.","ar":"خدمات التنظيف ومعلومات الثقة وطلبات عروض الأسعار.","zh":"清洁服务、信任信息与报价申请。","zh-TW":"清潔服務、信任資訊與報價申請。"},"image":"/concept-02/store-assets/reference/framer-clenybuz.webp","visualKind":"creator","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-clenybuz-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/d82bbad9-24f2-4b22-8848-30322b938a14/01a0a603-1a6d-769c-8828-a870279b4ce7.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-clenybuz-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/d82bbad9-24f2-4b22-8848-30322b938a14/01a0a602-e65a-714c-98f4-db4527b93650.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-clenybuz-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/d82bbad9-24f2-4b22-8848-30322b938a14/01a06739-b03c-76a8-8035-10d1c0cc565f.png","crop":false}]},{"id":"framer-scissor","name":"Scissor","category":"Service","platform":"Framer","creator":"TechUptodate","marketplace":"https://www.framer.com/marketplace/templates/scissor/","preview":"https://scissor.framer.website","niche":{"en":"Salon","fa":"سالن زیبایی","es":"Salón de belleza y peluquería","de":"Friseur- und Schönheitssalon","ar":"صالون تجميل وتصفيف الشعر","zh":"美容美发沙龙","zh-TW":"美容美髮沙龍"},"summary":{"en":"Show salon services, stylist profiles and pricing, then guide visitors to a booking request.","fa":"قالب مناسب سالن زیبایی؛ قیمت خدمات، صفحه آرایشگر و فرم رزرو.","es":"Servicios del salón, estilistas, precios y solicitud de cita.","de":"Salonleistungen, Stylisten, Preise und Terminanfragen.","ar":"خدمات الصالون والمصففون والأسعار وطلبات الحجز.","zh":"沙龙服务、造型师、价格与预约。","zh-TW":"沙龍服務、造型師、價格與預約。"},"image":"/concept-02/store-assets/reference/framer-scissor.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-scissor-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9c150c6e-be19-4cfe-a82c-d6aea23c13c9/01a15e58-eb67-7170-9b32-2d0cb7a0704f.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-scissor-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9c150c6e-be19-4cfe-a82c-d6aea23c13c9/01a15e58-ea4f-70cc-b7ab-f45eab1464d9.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-scissor-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9c150c6e-be19-4cfe-a82c-d6aea23c13c9/01a15e58-ea7b-7569-acc2-ae4bc45dc9ce.jpg","crop":false}]},{"id":"framer-onething","name":"OneThing","category":"E-Commerce","platform":"Framer","creator":"Adheeb Hameed","marketplace":"https://www.framer.com/marketplace/templates/onething/","preview":"https://onething.framer.ai","niche":{"en":"Single product","fa":"فروش تک‌محصول","es":"Tienda de un solo producto","de":"Einzelprodukt-Shop","ar":"متجر لمنتج واحد","zh":"单品商店","zh-TW":"單品商店"},"summary":{"en":"Launch a focused single-product storefront with a product story and purchase call to action.","fa":"قالب مناسب فروش تک‌محصول؛ صفحه فروش متمرکز بر یک کالا و CTA خرید.","es":"Tienda de un producto centrada en su historia, ventajas y conversión.","de":"Einzelprodukt-Shop mit Produktgeschichte, Vorteilen und Kaufaufruf.","ar":"متجر منتج واحد يركز على قصته وفوائده ودعوة الشراء.","zh":"聚焦单品故事、优势与转化。","zh-TW":"聚焦單品故事、優勢與轉換。"},"image":"/concept-02/store-assets/reference/framer-onething.webp","visualKind":"live-pair","type":"Single page","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-onething-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/62140/onething-41ahmUXT4kFhKA8dYCJIdYbjiBj6vG","crop":false},{"path":"/concept-02/store-assets/reference/framer-onething-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/62140/onething-zZfzMxTv1W12UdmUUELQEYpONB1IYx","crop":false},{"path":"/concept-02/store-assets/reference/framer-onething-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/62140/onething-ntPzQTo42PQc15CI7zsxhxdNvOTSWF","crop":false}]},{"id":"framer-luts-lab","name":"LUTs Lab","category":"E-Commerce","platform":"Framer","creator":"Thanh Tran","marketplace":"https://www.framer.com/marketplace/templates/luts-lab/","preview":"https://luts-lab.framer.website","niche":{"en":"Digital goods","fa":"فروش فایل دیجیتال","es":"Tienda de recursos digitales","de":"Shop für digitale Ressourcen","ar":"متجر للموارد الرقمية","zh":"数字资源商店","zh-TW":"數位資源商店"},"summary":{"en":"Showcase and sell digital presets or LUTs through a visual gallery and product-focused pages.","fa":"قالب مناسب فروش فایل دیجیتال؛ پیش‌نمایش LUTها، گالری و عرضه محصولات دیجیتال.","es":"Galería de presets y LUT, detalles de producto y presentación de recursos digitales.","de":"Galerie für Presets und LUTs, Produktdetails und digitale Ressourcen.","ar":"معرض الإعدادات المسبقة وLUT وتفاصيل المنتجات والموارد الرقمية.","zh":"预设与 LUT 画廊、产品详情和数字资源。","zh-TW":"預設與 LUT 圖庫、產品詳情和數位資源。"},"image":"/concept-02/store-assets/reference/framer-luts-lab.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-luts-lab-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/64497/luts-lab-x77w4yRbDEL772PBM6ohMbrMBI7MqG","crop":false},{"path":"/concept-02/store-assets/reference/framer-luts-lab-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/64497/luts-lab-CeVFnipblgNYjt0Xn3asgAlnBmwjEs","crop":false},{"path":"/concept-02/store-assets/reference/framer-luts-lab-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/64497/luts-lab-14R2AwyE1btuGD46FBRuDjCesvzbYX","crop":false}]},{"id":"framer-ondine","name":"Ondine","category":"E-Commerce","platform":"Framer","creator":"Mirjalol Tilavov","marketplace":"https://www.framer.com/marketplace/templates/ondine/","preview":"https://ondine.framer.website","niche":{"en":"Skincare","fa":"فروشگاه محصولات زیبایی","es":"Marca de cosmética y cuidado de la piel","de":"Kosmetik- und Hautpflegemarke","ar":"علامة تجارية لمستحضرات التجميل والعناية بالبشرة","zh":"护肤与美容品牌","zh-TW":"護膚與美容品牌"},"summary":{"en":"Present a skincare or cosmetics catalog with CMS-driven product pages, filters and before/after visuals.","fa":"قالب مناسب فروشگاه محصولات زیبایی؛ CMS محصول، جستجو، فیلتر و نمایش قبل/بعد.","es":"Catálogo de cosmética con páginas de producto, filtros y comparación visual.","de":"Kosmetikkatalog mit Produktseiten, Filtern und visuellen Vergleichen.","ar":"كتالوج مستحضرات التجميل مع صفحات المنتجات والفلاتر والمقارنات البصرية.","zh":"护肤目录、产品页、筛选和视觉对比。","zh-TW":"護膚目錄、產品頁、篩選和視覺對比。"},"image":"/concept-02/store-assets/reference/framer-ondine.webp","visualKind":"creator","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-ondine-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/555621ea-5ed8-4c46-8a27-0c8ee0895e5e/01a21778-3ea5-744c-8053-71b5011df5dd.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-ondine-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/555621ea-5ed8-4c46-8a27-0c8ee0895e5e/01a21778-3eb4-729c-9c03-126327b693b9.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-ondine-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/555621ea-5ed8-4c46-8a27-0c8ee0895e5e/01a21778-3ec7-70a3-a43c-86419f64122a.png","crop":false}]},{"id":"framer-studio222","name":"Studio222","category":"E-Commerce","platform":"Framer","creator":"Mainnet Design","marketplace":"https://www.framer.com/marketplace/templates/studio222/","preview":"https://s222.framer.ai","niche":{"en":"Fashion","fa":"برند پوشاک","es":"Marca de moda y ropa","de":"Mode- und Bekleidungsmarke","ar":"علامة تجارية للأزياء والملابس","zh":"时装与服饰品牌","zh-TW":"時裝與服飾品牌"},"summary":{"en":"Show fashion collections and product imagery with an editorial storefront layout.","fa":"قالب مناسب برند پوشاک؛ نمایش مجموعه‌های مد و محصولات؛ اتصال خرید نیازمند بررسی.","es":"Colecciones de moda e imágenes de producto con un estilo editorial.","de":"Modekollektionen und Produktbilder mit redaktionellem Layout.","ar":"مجموعات الأزياء وصور المنتجات بتصميم تحريري.","zh":"以编辑风格展示时装系列和产品图片。","zh-TW":"以編輯風格展示時裝系列和產品圖片。"},"image":"/concept-02/store-assets/reference/framer-studio222.webp","visualKind":"creator","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-studio222-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/46580/th-min-kFxpzeWcCjLz5Q7G7RyA5SlF11vKiB.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-studio222-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/46580/s2-min-OjWApS0qzvf8EtShowVwmjrR3LW6BB.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-studio222-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/46580/s1-min-VzA2o0ju9oy91zOHUZIViIKRCloJ0H.jpg","crop":false}]},{"id":"framer-holistic","name":"Holistic","category":"Service","platform":"Framer","creator":"Hamza Ehsan","marketplace":"https://www.framer.com/marketplace/templates/holistic/","preview":"https://holistic.framer.media","niche":{"en":"Wellness","fa":"کوچ سلامت","es":"Bienestar y asesoramiento de salud","de":"Wellness und Gesundheitscoaching","ar":"العافية والإرشاد الصحي","zh":"健康与生活方式指导","zh-TW":"健康與生活方式指導"},"summary":{"en":"Present wellness services and expertise in an eight-page responsive website.","fa":"قالب مناسب کوچ سلامت؛ ساختار هشت صفحه برای معرفی خدمات و محتوا.","es":"Servicios de bienestar, experiencia profesional y contenido de salud.","de":"Wellness-Angebote, berufliche Expertise und Gesundheitsinhalte.","ar":"خدمات العافية والخبرة المهنية ومحتوى الصحة.","zh":"健康服务、专业经验与健康内容。","zh-TW":"健康服務、專業經驗與健康內容。"},"image":"/concept-02/store-assets/reference/framer-holistic.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-holistic-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58974/holistic-ibtQFQVymBa3yNoRrO3IwkKJRHSxCT","crop":false},{"path":"/concept-02/store-assets/reference/framer-holistic-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58974/holistic-l4txAdvZldiOGBVjCKI473jG93ZPIG","crop":false},{"path":"/concept-02/store-assets/reference/framer-holistic-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58974/holistic-Tfz3aPWz3cBCSy4I8KxeinaASO6Z8I","crop":false}]},{"id":"framer-vitala-clinic","name":"Vitala Clinic","category":"Service","platform":"Framer","creator":"Andrei Alba","marketplace":"https://www.framer.com/marketplace/templates/vitala-clinic/","preview":"https://vitala-clinic.framer.website","niche":{"en":"Medical","fa":"درمانگاه و کلینیک","es":"Clínica y servicios médicos","de":"Klinik und medizinische Dienstleistungen","ar":"عيادة وخدمات طبية","zh":"诊所与医疗服务","zh-TW":"診所與醫療服務"},"summary":{"en":"Build a clinic showcase with specialties, physician profiles, locations, journal and appointment-request forms.","fa":"قالب مناسب درمانگاه و کلینیک؛ پزشکان، تخصص، مکان، فرم‌های رزرو نمایشی و ۹ CMS.","es":"Especialidades, médicos, sedes, artículos y solicitud de cita.","de":"Fachgebiete, Ärzte, Standorte, Artikel und Terminanfragen.","ar":"التخصصات والأطباء والفروع والمقالات وطلبات المواعيد.","zh":"专科、医生、院区、文章与预约申请。","zh-TW":"專科、醫師、院區、文章與預約申請。"},"image":"/concept-02/store-assets/reference/framer-vitala-clinic.webp","visualKind":"creator","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-vitala-clinic-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/1f9a2130-1718-490a-97cb-bf94c3897a39/01a24b7f-20aa-71df-b2e6-280c7aecde83.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-vitala-clinic-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/1f9a2130-1718-490a-97cb-bf94c3897a39/01a24b7f-3cbb-7405-9b3e-c014437d18b4.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-vitala-clinic-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/1f9a2130-1718-490a-97cb-bf94c3897a39/01a24b7f-5856-72c9-aabc-dac7fd353a20.png","crop":false}]},{"id":"framer-ambience","name":"Ambience","category":"Service","platform":"Framer","creator":"Dario Volkmann","marketplace":"https://www.framer.com/marketplace/templates/ambience/","preview":"https://ambience.framer.website","niche":{"en":"Real estate","fa":"مشاور املاک","es":"Agencia inmobiliaria","de":"Immobilienmakler","ar":"وكالة عقارية","zh":"房地产中介","zh-TW":"房地產仲介"},"summary":{"en":"Present a real-estate business and property projects in a polished visual portfolio.","fa":"قالب مناسب مشاور املاک؛ نمایش پروژه‌ها و ملک‌ها، طرح قابل شخصی‌سازی.","es":"Portafolio visual de negocios inmobiliarios y proyectos de propiedades.","de":"Visuelles Portfolio für Immobilienunternehmen und Immobilienprojekte.","ar":"معرض أعمال بصري للشركات العقارية ومشاريع العقارات.","zh":"房地产企业和物业项目视觉作品集。","zh-TW":"房地產企業和物業專案視覺作品集。"},"image":"/concept-02/store-assets/reference/framer-ambience.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-ambience-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9520ee2b-28d9-40b4-912d-3fcb20b3c954/01a06ce3-898f-7559-a38a-b82699228cfe.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-ambience-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9520ee2b-28d9-40b4-912d-3fcb20b3c954/01a06ce3-898f-7559-a38a-b82699228cfe.png","crop":true},{"path":"/concept-02/store-assets/reference/framer-ambience-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9520ee2b-28d9-40b4-912d-3fcb20b3c954/01a06ce3-898f-7559-a38a-b82699228cfe.png","crop":true}]},{"id":"framer-solenne","name":"Solenne","category":"Service","platform":"Framer","creator":"Salahudeen Ahmad Idowu","marketplace":"https://www.framer.com/marketplace/templates/solenne/","preview":"https://solenne.framer.website","niche":{"en":"Property listings","fa":"املاک لوکس","es":"Inmuebles de lujo y propiedades","de":"Luxusimmobilien und Angebote","ar":"العقارات الفاخرة وعروضها","zh":"高端房地产与物业","zh-TW":"高端房地產與物業"},"summary":{"en":"Showcase premium properties with listing and detail pages, galleries and lead forms.","fa":"قالب مناسب املاک لوکس؛ فهرست و جزئیات ملک، گالری و فرم لید.","es":"Listados de propiedades premium, fichas, galerías y formularios de contacto.","de":"Premium-Immobilienangebote, Detailseiten, Galerien und Kontaktformulare.","ar":"عروض العقارات الفاخرة وصفحات التفاصيل والمعارض ونماذج التواصل.","zh":"高端房产列表、详情、图库和咨询表单。","zh-TW":"高端房產列表、詳情、圖庫和諮詢表單。"},"image":"/concept-02/store-assets/reference/framer-solenne.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-solenne-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e3c3fb71-b51f-4b9a-b2eb-a6bc9b05faf5/01a1880b-669b-705f-8c9b-b4d22215d4d4.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-solenne-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e3c3fb71-b51f-4b9a-b2eb-a6bc9b05faf5/01a1880b-6699-769b-880e-70d5b25b3dc5.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-solenne-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e3c3fb71-b51f-4b9a-b2eb-a6bc9b05faf5/01a1880b-66d9-7023-8572-0e0f406c1be1.png","crop":false}]},{"id":"framer-resido","name":"Resido","category":"Service","platform":"Framer","creator":"Aureus.Design","marketplace":"https://www.framer.com/marketplace/templates/resido/","preview":"https://resido.framer.website","niche":{"en":"Property developer","fa":"توسعه‌دهنده ملک","es":"Promoción inmobiliaria","de":"Immobilienentwicklung","ar":"التطوير العقاري","zh":"房地产开发","zh-TW":"房地產開發"},"summary":{"en":"Present property-development or renovation projects with integrated project and blog CMS.","fa":"قالب مناسب توسعه‌دهنده ملک؛ CMS پروژه‌ها و بلاگ؛ معرفی ساخت/نوسازی.","es":"Proyectos de promoción o renovación de inmuebles con contenido de proyectos y blog.","de":"Immobilienentwicklungs- oder Renovierungsprojekte mit Projekt- und Blog-Inhalten.","ar":"مشاريع التطوير أو التجديد العقاري مع محتوى المشاريع والمدونة.","zh":"房地产开发或改造项目与项目内容和博客。","zh-TW":"房地產開發或改造專案與專案內容和部落格。"},"image":"/concept-02/store-assets/reference/framer-resido.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-resido-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60248/resido-PFHKkGiTMBlLu0FzHjaAXiQqXulW1E","crop":false},{"path":"/concept-02/store-assets/reference/framer-resido-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60248/resido-NbCAZrVa9rd49hWgwumTFmUzg2vuIf","crop":false},{"path":"/concept-02/store-assets/reference/framer-resido-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60248/resido-SO5CRPVy9WbH0oF8DNW7d0Pt67PG0C","crop":false}]},{"id":"framer-strukt","name":"STRUKT","category":"Service","platform":"Framer","creator":"Flowmance","marketplace":"https://www.framer.com/marketplace/templates/strukt/","preview":"https://strukt-template.framer.website","niche":{"en":"Construction","fa":"پیمانکار","es":"Construcción y contratistas","de":"Bauunternehmen und Bauleistungen","ar":"شركات البناء والمقاولات","zh":"建筑与承包服务","zh-TW":"建築與承包服務"},"summary":{"en":"Showcase contractor services, projects and updates and guide visitors to estimate requests.","fa":"قالب مناسب پیمانکار؛ خدمات، پروژه‌ها، نیوز CMS و درخواست برآورد.","es":"Servicios de construcción, proyectos, novedades y solicitudes de presupuesto.","de":"Bauleistungen, Projekte, Neuigkeiten und Angebotsanfragen.","ar":"خدمات البناء والمشاريع والأخبار وطلبات عروض الأسعار.","zh":"建筑服务、项目、动态与估价申请。","zh-TW":"建築服務、專案、動態與估價申請。"},"image":"/concept-02/store-assets/reference/framer-strukt.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-strukt-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/5a8fe6df-024d-4c89-8b1a-570e37bcbe89/01a174a8-d63d-7121-a838-f01a4e487d56.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-strukt-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/5a8fe6df-024d-4c89-8b1a-570e37bcbe89/01a174a8-d64e-749b-a22f-960995a06677.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-strukt-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/5a8fe6df-024d-4c89-8b1a-570e37bcbe89/01a174a8-d65c-7732-ada7-40350c28153f.jpg","crop":false}]},{"id":"framer-asterre","name":"Asterre","category":"Service","platform":"Framer","creator":"NutsDev","marketplace":"https://www.framer.com/marketplace/templates/asterre/","preview":"https://asterre.framer.website","niche":{"en":"Boutique hotel","fa":"هتل و اقامتگاه","es":"Hotel boutique y alojamiento","de":"Boutiquehotel und Unterkunft","ar":"فندق بوتيك وإقامة","zh":"精品酒店与住宿","zh-TW":"精品飯店與住宿"},"summary":{"en":"Present a boutique hotel or retreat with property imagery and a clear reservation inquiry path.","fa":"قالب مناسب هتل و اقامتگاه؛ معرفی اقامتگاه، تجربه و CTA درخواست رزرو.","es":"Imágenes del alojamiento, experiencia del huésped y consulta de reserva.","de":"Unterkunftsbilder, Gästeerlebnis und Reservierungsanfrage.","ar":"صور الإقامة وتجربة النزيل وطلبات الحجز.","zh":"住宿图片、宾客体验与预订咨询。","zh-TW":"住宿圖片、賓客體驗與預訂諮詢。"},"image":"/concept-02/store-assets/reference/framer-asterre.webp","visualKind":"creator","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-asterre-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/4b25900a-f920-4deb-8c53-760a3b72d42c/01a05d15-0f00-766c-b572-0eb8aca463bd.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-asterre-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/4b25900a-f920-4deb-8c53-760a3b72d42c/01a05d15-0ed3-72c0-9f4b-8a7f3a7f44f8.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-asterre-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/4b25900a-f920-4deb-8c53-760a3b72d42c/01a05d15-0eb0-7545-bca9-5904d543a7dc.jpg","crop":false}]},{"id":"framer-bramble","name":"BRAMBLE","category":"Service","platform":"Framer","creator":"Dan Marek","marketplace":"https://www.framer.com/marketplace/templates/bramble/","preview":"https://bramble.framer.website","niche":{"en":"Restaurant","fa":"رستوران","es":"Restaurante y gastronomía","de":"Restaurant und Gastronomie","ar":"مطعم ومأكولات","zh":"餐厅与餐饮","zh-TW":"餐廳與餐飲"},"summary":{"en":"Present a restaurant menu, ambience, events and reservation calls to action.","fa":"قالب مناسب رستوران؛ منو، رویدادها، تصاویر فضا و رزرو.","es":"Menú, ambiente del restaurante, eventos y reserva.","de":"Speisekarte, Restaurantambiente, Veranstaltungen und Reservierung.","ar":"قائمة الطعام والأجواء والفعاليات والحجز.","zh":"餐厅菜单、氛围、活动与预订。","zh-TW":"餐廳菜單、氛圍、活動與預訂。"},"image":"/concept-02/store-assets/reference/framer-bramble.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-bramble-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/45494/bramble-qSA8ofCjpta9RB93zlgio3PHr0SJb5","crop":false},{"path":"/concept-02/store-assets/reference/framer-bramble-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/45494/bramble-dXBr2if1sODe8B2GyHD8la7LqIvjWo","crop":false},{"path":"/concept-02/store-assets/reference/framer-bramble-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/45494/bramble-0KRTvaoNShGCE6tSlR6t7KuQKUjXXJ","crop":false}]},{"id":"framer-moka-cafe","name":"MOKA Cafe","category":"Service","platform":"Framer","creator":"Ambie","marketplace":"https://www.framer.com/marketplace/templates/moka-cafe/","preview":"https://cafe-moka.framer.website","niche":{"en":"Cafe","fa":"کافی‌شاپ و رستری","es":"Cafetería y tostadora de café","de":"Café und Kaffeerösterei","ar":"مقهى ومحمصة قهوة","zh":"咖啡馆与烘焙坊","zh-TW":"咖啡館與烘焙坊"},"summary":{"en":"Showcase a café or roastery with a CMS menu, brand story, space and table-booking section.","fa":"قالب مناسب کافی‌شاپ و رستری؛ منو CMS، فضای کافه، Merch و Book a Table.","es":"Menú de cafetería, historia de marca, espacio y reservas de mesa.","de":"Café-Speisekarte, Markengeschichte, Raum und Tischreservierung.","ar":"قائمة المقهى وقصة العلامة والمساحة وحجز الطاولات.","zh":"咖啡馆菜单、品牌故事、空间与订台。","zh-TW":"咖啡館菜單、品牌故事、空間與訂位。"},"image":"/concept-02/store-assets/reference/framer-moka-cafe.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-moka-cafe-detail-1.webp","source":"https://image.mux.com/UzO02xeGqd7ds1MLWxuaMl3r18401z1s8cqk24VgfpfUE/thumbnail.webp?time=30.333","crop":false},{"path":"/concept-02/store-assets/reference/framer-moka-cafe-detail-2.webp","source":"https://image.mux.com/UzO02xeGqd7ds1MLWxuaMl3r18401z1s8cqk24VgfpfUE/thumbnail.webp?time=30.333","crop":true},{"path":"/concept-02/store-assets/reference/framer-moka-cafe-detail-3.webp","source":"https://image.mux.com/UzO02xeGqd7ds1MLWxuaMl3r18401z1s8cqk24VgfpfUE/thumbnail.webp?time=30.333","crop":true}]},{"id":"framer-wayfare","name":"Wayfare","category":"Service","platform":"Framer","creator":"Khushal Dewra (KDX Studios)","marketplace":"https://www.framer.com/marketplace/templates/wayfare/","preview":"https://touroperator.framer.website","niche":{"en":"Travel","fa":"تورگردان و آژانس","es":"Agencia de viajes y operador turístico","de":"Reiseagentur und Reiseveranstalter","ar":"وكالة سفر ومنظم رحلات","zh":"旅行社与旅游服务","zh-TW":"旅行社與旅遊服務"},"summary":{"en":"Present travel experiences and tour offerings with focused inquiry pathways.","fa":"قالب مناسب تورگردان و آژانس؛ سفرها، تجربه‌ها و بخش‌های تور قابل انتخاب.","es":"Experiencias de viaje, circuitos, destinos y solicitudes de información.","de":"Reiseerlebnisse, Touren, Reiseziele und Reiseanfragen.","ar":"تجارب السفر والجولات والوجهات وطلبات الاستفسار.","zh":"旅行体验、线路、目的地与咨询入口。","zh-TW":"旅遊體驗、路線、目的地與諮詢入口。"},"image":"/concept-02/store-assets/reference/framer-wayfare.webp","visualKind":"creator","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-wayfare-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9bdea070-ea37-40d2-9943-455415b514f5/01a0c301-3295-748d-9028-948b2f6127bb.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-wayfare-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9bdea070-ea37-40d2-9943-455415b514f5/01a0c302-10fe-73e8-876e-67254287346b.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-wayfare-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9bdea070-ea37-40d2-9943-455415b514f5/01a0c302-10ed-713e-8151-48869541d49e.jpg","crop":false}]},{"id":"framer-kanso","name":"Kanso","category":"Service","platform":"Framer","creator":"Thaer Swailem","marketplace":"https://www.framer.com/marketplace/templates/kanso/","preview":"https://kanso.framer.media","niche":{"en":"Creative studio","fa":"استودیو طراحی","es":"Estudio creativo y de diseño","de":"Kreativ- und Designstudio","ar":"استوديو إبداعي وتصميم","zh":"创意设计工作室","zh-TW":"創意設計工作室"},"summary":{"en":"Introduce a creative studio and highlight client projects and design expertise with an editorial portfolio.","fa":"قالب مناسب استودیو طراحی؛ صفحات کیس‌استادی و نمایش تخصص طراحی.","es":"Proyectos de clientes y experiencia de diseño en un portafolio editorial.","de":"Kundenprojekte und Designexpertise in einem redaktionellen Portfolio.","ar":"مشاريع العملاء وخبرة التصميم في معرض أعمال تحريري.","zh":"以编辑式作品集展示客户项目与设计经验。","zh-TW":"以編輯式作品集展示客戶專案與設計經驗。"},"image":"/concept-02/store-assets/reference/framer-kanso.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-kanso-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c311fc9b-5855-4020-b9a2-8710155f6d86/ip3ubyx5","crop":false},{"path":"/concept-02/store-assets/reference/framer-kanso-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c311fc9b-5855-4020-b9a2-8710155f6d86/01a056d9-c0f1-74a3-9617-247e34d02eb0.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-kanso-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c311fc9b-5855-4020-b9a2-8710155f6d86/01a00995-9383-741c-ac2b-ac7144446f71.jpg","crop":false}]},{"id":"framer-adscale","name":"AdScale","category":"Service","platform":"Framer","creator":"ismail @PrimeUI","marketplace":"https://www.framer.com/marketplace/templates/adscale/","preview":"https://adscale.framer.website","niche":{"en":"Performance marketing","fa":"آژانس تبلیغات","es":"Agencia de publicidad y marketing","de":"Werbe- und Marketingagentur","ar":"وكالة إعلانات وتسويق","zh":"广告与营销机构","zh-TW":"廣告與行銷機構"},"summary":{"en":"Present a performance-marketing agency's services and lead inquiry path.","fa":"قالب مناسب آژانس تبلیغات؛ خدمات تبلیغاتی و جذب درخواست همکاری.","es":"Presentación de servicios de marketing de rendimiento y captación de clientes.","de":"Performance-Marketing-Leistungen und Lead-Anfragen.","ar":"عرض خدمات التسويق القائم على الأداء واستقطاب العملاء.","zh":"效果营销服务展示与潜在客户咨询。","zh-TW":"成效行銷服務展示與潛在客戶諮詢。"},"image":"/concept-02/store-assets/reference/framer-adscale.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-adscale-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/666b5808-f730-4d41-b5a2-c9972bd1cffd/be07qhj6","crop":false},{"path":"/concept-02/store-assets/reference/framer-adscale-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/666b5808-f730-4d41-b5a2-c9972bd1cffd/01a18726-e1fe-719e-a258-d11bcd497ed6.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-adscale-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/666b5808-f730-4d41-b5a2-c9972bd1cffd/01a19c01-2b1c-75de-861d-a4f038da3ac2.png","crop":false}]},{"id":"framer-operatorx","name":"OperatorX","category":"Service","platform":"Framer","creator":"UX Ridham","marketplace":"https://www.framer.com/marketplace/templates/operatorx/","preview":"https://operatorx.framer.website","niche":{"en":"Web studio","fa":"آژانس طراحی وب","es":"Estudio de diseño web","de":"Webdesign-Studio","ar":"استوديو تصميم مواقع الويب","zh":"网页设计工作室","zh-TW":"網頁設計工作室"},"summary":{"en":"Present a web design studio's capabilities, projects and methods with clearly structured pages.","fa":"قالب مناسب آژانس طراحی وب؛ صفحات خدمات و نمونه‌کار طراحی وب.","es":"Capacidades de diseño web, proyectos y metodología del estudio.","de":"Webdesign-Kompetenzen, Projekte und Methoden des Studios.","ar":"قدرات تصميم الويب ومشاريع الاستوديو ومنهجيته.","zh":"网页设计能力、项目与工作室方法。","zh-TW":"網頁設計能力、專案與工作室方法。"},"image":"/concept-02/store-assets/reference/framer-operatorx.webp","visualKind":"creator","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-operatorx-detail-1.webp","source":"https://image.mux.com/01A9Rj902CyjJZqD6ScEkv5UNZvX8uSFG3YuY2bZh00bXo/thumbnail.webp?time=2.967","crop":false},{"path":"/concept-02/store-assets/reference/framer-operatorx-detail-2.webp","source":"https://image.mux.com/01A9Rj902CyjJZqD6ScEkv5UNZvX8uSFG3YuY2bZh00bXo/thumbnail.webp?time=2.967","crop":true},{"path":"/concept-02/store-assets/reference/framer-operatorx-detail-3.webp","source":"https://image.mux.com/01A9Rj902CyjJZqD6ScEkv5UNZvX8uSFG3YuY2bZh00bXo/thumbnail.webp?time=2.967","crop":true}]},{"id":"framer-neue-grafik-arch","name":"Neue Grafik Arch","category":"Service","platform":"Framer","creator":"Stevie LeValley","marketplace":"https://www.framer.com/marketplace/templates/neue-grafik-arch/","preview":"https://neuegrafikarchitecture.framer.website","niche":{"en":"Architecture","fa":"استودیو معماری","es":"Estudio de arquitectura","de":"Architekturstudio","ar":"استوديو معماري","zh":"建筑设计工作室","zh-TW":"建築設計工作室"},"summary":{"en":"Showcase architecture projects through a disciplined, minimalist visual grid.","fa":"قالب مناسب استودیو معماری؛ گرید معماری و نمایش پروژه‌ها.","es":"Proyectos de arquitectura en una cuadrícula visual minimalista.","de":"Architekturprojekte in einem minimalistischen visuellen Raster.","ar":"مشاريع معمارية ضمن شبكة بصرية بسيطة.","zh":"以极简视觉网格展示建筑项目。","zh-TW":"以極簡視覺網格展示建築專案。"},"image":"/concept-02/store-assets/reference/framer-neue-grafik-arch.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-neue-grafik-arch-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/51717460-47e1-4f35-a97c-92db6cd6026b/019f5c86-86fc-772e-a01b-3eae9e3faf7b.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-neue-grafik-arch-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/51717460-47e1-4f35-a97c-92db6cd6026b/019f5c86-ad9b-76a3-8788-67ec4d543fef.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-neue-grafik-arch-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/51717460-47e1-4f35-a97c-92db6cd6026b/019f5c86-bb7a-7551-88d3-1fad2d838806.jpg","crop":false}]},{"id":"framer-amber","name":"Amber","category":"Service","platform":"Framer","creator":"Thaer Swailem","marketplace":"https://www.framer.com/marketplace/templates/amber/","preview":"https://amber.framer.media","niche":{"en":"Filmmaking","fa":"فیلم‌سازی","es":"Portafolio de cine y vídeo","de":"Film- und Videoportfolio","ar":"معرض أعمال السينما والفيديو","zh":"影视作品集","zh-TW":"影視作品集"},"summary":{"en":"Present film and motion projects with a refined portfolio for producers and filmmakers.","fa":"قالب مناسب فیلم‌سازی؛ نمونه‌کارهای ویدیو و استودیو خلاق.","es":"Proyectos de cine y vídeo en un portafolio para productores y realizadores.","de":"Film- und Videoprojekte in einem Portfolio für Filmschaffende.","ar":"مشاريع السينما والفيديو في معرض أعمال للمنتجين وصناع الأفلام.","zh":"面向制片人与电影创作者的影视项目作品集。","zh-TW":"面向製片人與電影創作者的影視專案作品集。"},"image":"/concept-02/store-assets/reference/framer-amber.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-amber-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c311fc9b-5855-4020-b9a2-8710155f6d86/azlmv148","crop":false},{"path":"/concept-02/store-assets/reference/framer-amber-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c311fc9b-5855-4020-b9a2-8710155f6d86/rk1zxyvc","crop":false},{"path":"/concept-02/store-assets/reference/framer-amber-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c311fc9b-5855-4020-b9a2-8710155f6d86/xxjc2s52","crop":false}]},{"id":"framer-rec","name":"Rec","category":"Service","platform":"Framer","creator":"Mickael zimmer","marketplace":"https://www.framer.com/marketplace/templates/rec/","preview":"https://rec.framer.photos","niche":{"en":"Photography","fa":"عکاسی","es":"Portafolio de fotografía","de":"Fotografieportfolio","ar":"معرض أعمال التصوير الفوتوغرافي","zh":"摄影作品集","zh-TW":"攝影作品集"},"summary":{"en":"Show photography projects in an editorial grid with dedicated project detail and personal profile pages.","fa":"قالب مناسب عکاسی؛ گرید پروژه، جزئیات عکس و معرفی شخصی.","es":"Proyectos fotográficos, detalles de cada proyecto y perfil del fotógrafo.","de":"Fotoprojekte, Projektdetails und Fotografenprofil.","ar":"مشاريع التصوير وتفاصيلها وملف المصور.","zh":"摄影项目、项目详情与摄影师简介。","zh-TW":"攝影專案、專案詳情與攝影師簡介。"},"image":"/concept-02/store-assets/reference/framer-rec.webp","visualKind":"creator","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-rec-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f262e31d-c4ea-42ed-b7b3-de6184206e4d/ecx6anh5","crop":false},{"path":"/concept-02/store-assets/reference/framer-rec-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f262e31d-c4ea-42ed-b7b3-de6184206e4d/01a067d7-989a-74e2-be48-380f2985551d.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-rec-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f262e31d-c4ea-42ed-b7b3-de6184206e4d/01a0b598-8edf-776a-9f81-2cba0f657b8e.png","crop":false}]},{"id":"framer-neue-journal","name":"Neue Journal","category":"Service","platform":"Framer","creator":"Crafted","marketplace":"https://www.framer.com/marketplace/templates/neue-journal/","preview":"https://neuejournal.framer.website","niche":{"en":"Editorial journal","fa":"ژورنال حرفه‌ای","es":"Revista editorial y publicaciones","de":"Redaktionelles Journal und Publikationen","ar":"مجلة تحريرية ومنشورات","zh":"编辑型期刊与出版","zh-TW":"編輯型期刊與出版"},"summary":{"en":"Publish a professional editorial journal using nine designed page layouts.","fa":"قالب مناسب ژورنال حرفه‌ای؛ ۹ صفحه مجزا برای انتشار محتوای ادیتوریال.","es":"Revista editorial con diseños diferenciados para páginas de publicación.","de":"Redaktionelles Journal mit unterschiedlichen Publikationsseiten.","ar":"مجلة تحريرية بتصاميم متنوعة لصفحات النشر.","zh":"具有多种发布页面布局的编辑型期刊。","zh-TW":"具有多種發布頁面配置的編輯型期刊。"},"image":"/concept-02/store-assets/reference/framer-neue-journal.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-neue-journal-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/63132/neue-journal-d4FnRFeWpbu1cOpzeRt9Ireagl2LAH","crop":false},{"path":"/concept-02/store-assets/reference/framer-neue-journal-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/63132/neue-journal-xOSwvsRVoejhV5XoJM5OeejzVMITRA","crop":false},{"path":"/concept-02/store-assets/reference/framer-neue-journal-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/63132/neue-journal-Rob9HPGoZwrfAS9R4ceImhhSMDpj8m","crop":false}]},{"id":"framer-magazin","name":"MAGAZIN®","category":"Service","platform":"Framer","creator":"Marsform Studio","marketplace":"https://www.framer.com/marketplace/templates/magazin/","preview":"https://magazin.framer.wiki","niche":{"en":"News magazine","fa":"مجله و پادکست","es":"Revista de noticias y pódcast","de":"Nachrichtenmagazin und Podcast","ar":"مجلة أخبار وبودكاست","zh":"新闻杂志与播客","zh-TW":"新聞雜誌與 Podcast"},"summary":{"en":"Publish a digital magazine with CMS-managed topics, articles, authors and audio/podcast content.","fa":"قالب مناسب مجله و پادکست؛ CMS موضوعات، نویسندگان، مقاله و بخش صوت.","es":"Temas, artículos, autores y contenido de audio o pódcast.","de":"Themen, Artikel, Autoren und Audio- oder Podcastinhalte.","ar":"موضوعات ومقالات ومؤلفون ومحتوى صوتي أو بودكاست.","zh":"专题、文章、作者与音频或播客内容。","zh-TW":"專題、文章、作者與音訊或 Podcast 內容。"},"image":"/concept-02/store-assets/reference/framer-magazin.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-magazin-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/225d8f05-9bc6-4b1d-bbcb-a67d3b601b48/01a08fda-95d0-769a-8dd2-96789ee59a9c.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-magazin-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/225d8f05-9bc6-4b1d-bbcb-a67d3b601b48/01a08fda-a824-745c-bbe5-18b3e533ff5b.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-magazin-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/225d8f05-9bc6-4b1d-bbcb-a67d3b601b48/01a08fda-b87f-7599-bce8-e662d0bbb56f.png","crop":false}]},{"id":"framer-write","name":"Write","category":"Service","platform":"Framer","creator":"Charu Consul","marketplace":"https://www.framer.com/marketplace/templates/write/","preview":"https://write-blog.framer.website","niche":{"en":"Personal blog","fa":"نویسنده و بلاگر","es":"Blog personal y escritura","de":"Persönlicher Blog und Schreiben","ar":"مدونة شخصية وكتابة","zh":"个人博客与写作","zh-TW":"個人部落格與寫作"},"summary":{"en":"Create a personal writing site with articles, topic navigation and a Now page.","fa":"قالب مناسب نویسنده و بلاگر؛ صفحات Home، Now، دسته‌بندی CMS و مقاله.","es":"Artículos personales, navegación por temas y página de actualidad.","de":"Persönliche Artikel, Themennavigation und aktuelle Informationen.","ar":"مقالات شخصية وتصفح الموضوعات وصفحة المستجدات.","zh":"个人文章、主题导航和近况页面。","zh-TW":"個人文章、主題導覽和近況頁面。"},"image":"/concept-02/store-assets/reference/framer-write.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-write-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/a7f83637-aa70-440e-827a-92484b0a3755/01a1863d-0236-777c-9cde-6b98236eb210.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-write-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/a7f83637-aa70-440e-827a-92484b0a3755/01a1863d-27ac-7007-8afd-cdb821d62b08.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-write-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/a7f83637-aa70-440e-827a-92484b0a3755/01a1863d-5997-7548-9c9d-e681ef13e005.png","crop":false}]},{"id":"framer-kidora","name":"Kidora","category":"Service","platform":"Framer","creator":"RedDevs","marketplace":"https://www.framer.com/marketplace/templates/kidora/","preview":"https://kidora.framer.website","niche":{"en":"School","fa":"مدرسه و مهدکودک","es":"Escuela y centro infantil","de":"Schule und Kinderbetreuung","ar":"مدرسة ومركز للأطفال","zh":"学校与幼儿教育","zh-TW":"學校與幼兒教育"},"summary":{"en":"Introduce a school or kindergarten with admissions, learning programs and teacher profiles.","fa":"قالب مناسب مدرسه و مهدکودک؛ پذیرش، برنامه‌های آموزشی، معلم‌ها و نظرات نمونه.","es":"Admisiones escolares, programas de aprendizaje y perfiles de docentes.","de":"Schulaufnahme, Lernprogramme und Lehrerprofile.","ar":"القبول المدرسي وبرامج التعلم وملفات المعلمين.","zh":"学校招生、学习项目与教师简介。","zh-TW":"學校招生、學習項目與教師簡介。"},"image":"/concept-02/store-assets/reference/framer-kidora.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-kidora-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/830039ba-56b1-42fc-a371-361e8f7a1e4c/9lkjtgbn","crop":false},{"path":"/concept-02/store-assets/reference/framer-kidora-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/830039ba-56b1-42fc-a371-361e8f7a1e4c/01a032bf-5732-76fe-8600-e340c1c20575.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-kidora-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/830039ba-56b1-42fc-a371-361e8f7a1e4c/019f55c1-6e71-71b1-946c-95428dde6d88.png","crop":false}]},{"id":"framer-kiln-academy","name":"Kiln Academy","category":"Service","platform":"Framer","creator":"Shubhang Chouhan","marketplace":"https://www.framer.com/marketplace/templates/kiln-academy/","preview":"https://kiln-academy.framer.website","niche":{"en":"Online course","fa":"آکادمی و دوره","es":"Academia y cursos en línea","de":"Akademie und Onlinekurse","ar":"أكاديمية ودورات عبر الإنترنت","zh":"学院与在线课程","zh-TW":"學院與線上課程"},"summary":{"en":"Promote an educational cohort or course with curriculum timeline, mentors and enrollment calls to action.","fa":"قالب مناسب آکادمی و دوره؛ تایم‌لاین سرفصل، مربیان، قیمت و دعوت به ثبت‌نام.","es":"Currículo, calendario del curso, mentores e inscripción.","de":"Lehrplan, Kurszeitplan, Mentoren und Anmeldung.","ar":"المنهج وجدول الدورة والمرشدون والتسجيل.","zh":"课程大纲、时间表、导师与报名入口。","zh-TW":"課程大綱、時間表、導師與報名入口。"},"image":"/concept-02/store-assets/reference/framer-kiln-academy.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-kiln-academy-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c6f53443-cee5-4e78-bc12-743a77582626/01a19ded-062c-753b-ba40-798d40a4328a.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-kiln-academy-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c6f53443-cee5-4e78-bc12-743a77582626/01a19def-504f-710c-ae29-00d1d26b60f8.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-kiln-academy-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c6f53443-cee5-4e78-bc12-743a77582626/01a19def-6275-7703-afa4-949dd0fd6b08.jpg","crop":false}]},{"id":"framer-conclave","name":"Conclave","category":"Service","platform":"Framer","creator":"Adheeb Hameed","marketplace":"https://www.framer.com/marketplace/templates/conclave/","preview":"https://conclave26.framer.ai","niche":{"en":"Conference","fa":"کنفرانس و رویداد","es":"Conferencia y eventos","de":"Konferenz und Veranstaltungen","ar":"مؤتمر وفعاليات","zh":"会议与活动","zh-TW":"會議與活動"},"summary":{"en":"Present a conference with a schedule, speaker cards, agenda and registration calls to action.","fa":"قالب مناسب کنفرانس و رویداد؛ زمان‌بندی، سخنران، قیمت بلیت و CTA.","es":"Programa de conferencia, ponentes, agenda y registro.","de":"Konferenzprogramm, Referenten, Agenda und Registrierung.","ar":"برنامج المؤتمر والمتحدثون وجدول الأعمال والتسجيل.","zh":"会议日程、演讲嘉宾、议程与注册。","zh-TW":"會議日程、演講嘉賓、議程與註冊。"},"image":"/concept-02/store-assets/reference/framer-conclave.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-conclave-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/61621/conclave-Itih6zwNYRZjF97buu7MA95BqmULgB","crop":false},{"path":"/concept-02/store-assets/reference/framer-conclave-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/61621/conclave-KH0loPZlqhnJtsB5UjqL1qcyjYCdYx","crop":false},{"path":"/concept-02/store-assets/reference/framer-conclave-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/61621/conclave-aITFdDN6vTAfyFsEnHXwrSCHEZFlyM","crop":false}]}];
const referenceLabels = {"creator":{"en":"Reference designer","fa":"طراح مرجع","es":"Diseñador de referencia","de":"Referenzdesigner","ar":"مصمم المرجع","zh":"参考设计作者","zh-TW":"參考設計作者"},"open":{"en":"View reference source","fa":"مشاهده منبع طرح","es":"Ver fuente de referencia","de":"Referenzquelle ansehen","ar":"عرض مصدر التصميم","zh":"查看参考来源","zh-TW":"查看參考來源"},"preview":{"en":"Open reference demo","fa":"مشاهده دموی مرجع","es":"Abrir demo de referencia","de":"Referenzdemo öffnen","ar":"فتح العرض المرجعي","zh":"打开参考演示","zh-TW":"開啟參考示範"},"service":{"en":"Request a custom-coded website","fa":"درخواست وب‌سایت اختصاصی با کدنویسی","es":"Solicitar un sitio web a medida","de":"Individuell programmierten Website-Auftrag anfragen","ar":"طلب موقع ويب مبرمج خصيصًا","zh":"申请定制代码网站","zh-TW":"申請客製化程式網站"},"note":{"en":"Design inspiration only. The preview belongs to its original designer and is not a YS-built website or a template for sale. YS designs and develops a separate, custom-coded website for your project.","fa":"این تصویر فقط مرجع الهام طراحی است و به طراح اصلی تعلق دارد. نه پروژه ساخته‌شده توسط YS است و نه قالب قابل فروش. YS وب‌سایت مستقل و اختصاصی پروژه شما را با کدنویسی طراحی و توسعه می‌دهد.","es":"Solo inspiración de diseño. La vista pertenece a su diseñador original, no es un sitio desarrollado por YS ni una plantilla en venta. YS diseña y programa un sitio independiente a medida para tu proyecto.","de":"Nur als Designinspiration. Die Vorschau gehört dem ursprünglichen Designer und ist weder eine von YS erstellte Website noch eine käufliche Vorlage. YS gestaltet und programmiert eine eigenständige Website für Ihr Projekt.","ar":"للاستلهام التصميمي فقط. المعاينة من عمل المصمم الأصلي وليست موقعًا أنشأته YS أو قالبًا للبيع. تصمم YS وتبرمج موقعًا مستقلًا ومخصصًا لمشروعك.","zh":"仅供设计灵感参考。演示属于原设计者，并非 YS 开发的网站，也不出售该模板。YS 为您的项目单独设计和开发定制代码网站。","zh-TW":"僅供設計靈感參考。示範屬於原設計者，並非 YS 開發的網站，也不出售該範本。YS 為您的專案獨立設計與開發客製化程式網站。"},"hero":{"en":"Explore design references for your next website. Built separately with custom code by YS.","fa":"سبک طراحی وب‌سایت بعدی‌ات را انتخاب کن؛ پیاده‌سازی مستقل و اختصاصی با کدنویسی YS.","es":"Explora referencias de diseño para tu próximo sitio. YS desarrolla un sitio independiente a medida.","de":"Entdecken Sie Designreferenzen für Ihre nächste Website. YS programmiert Ihre Website individuell.","ar":"استكشف مراجع تصميم موقعك القادم. تطور YS موقعك بشكل مستقل ببرمجة مخصصة.","zh":"探索下一站网站的设计参考。由 YS 独立定制开发。","zh-TW":"探索下一個網站的設計參考。由 YS 獨立客製化開發。"},"quote":{"en":"By quote","fa":"براساس برآورد","es":"Presupuesto","de":"Auf Anfrage","ar":"حسب عرض السعر","zh":"按需报价","zh-TW":"按需報價"},"reference":{"en":"Design reference","fa":"مرجع طراحی","es":"Referencia de diseño","de":"Designreferenz","ar":"مرجع تصميم","zh":"设计参考","zh-TW":"設計參考"},"platform":{"en":"Reference platform","fa":"پلتفرم مرجع","es":"Plataforma de referencia","de":"Referenzplattform","ar":"منصة المرجع","zh":"参考平台","zh-TW":"參考平台"},"delivery":{"en":"Custom-coded website","fa":"وب‌سایت کدنویسی اختصاصی","es":"Sitio programado a medida","de":"Individuell programmierte Website","ar":"موقع مبرمج خصيصًا","zh":"定制代码网站","zh-TW":"客製化程式網站"},"previewUnavailable":{"en":"Open the original demo","fa":"دموی اصلی را ببینید","es":"Abrir demo original","de":"Originaldemo öffnen","ar":"افتح العرض الأصلي","zh":"打开原始演示","zh-TW":"開啟原始示範"},"previewAlt":{"en":"Desktop and mobile reference preview by","fa":"پیش‌نمایش دسکتاپ و موبایل اثر","es":"Vista de escritorio y móvil de","de":"Desktop- und Mobilvorschau von","ar":"معاينة سطح المكتب والهاتف من","zh":"桌面与移动端参考预览，作者","zh-TW":"桌面與行動端參考預覽，作者"},"creatorPreview":{"en":"Original creator preview","fa":"پیش‌نمایش رسمی طراح","es":"Vista original del diseñador","de":"Originalvorschau des Designers","ar":"معاينة المصمم الأصلية","zh":"原创作者预览","zh-TW":"原創作者預覽"},"livePair":{"en":"Live demo screenshots · desktop and mobile","fa":"اسکرین دموی واقعی · دسکتاپ و موبایل","es":"Capturas del demo · escritorio y móvil","de":"Live-Demo-Screenshots · Desktop und Mobil","ar":"لقطات العرض الفعلي · الكمبيوتر والهاتف","zh":"实时演示截图 · 桌面与移动端","zh-TW":"即時示範截圖 · 桌面與行動端"},"quoteShort":{"en":"Quote","fa":"توافقی","es":"Cotizar","de":"Anfrage","ar":"عرض سعر","zh":"询价","zh-TW":"詢價"},"faqIncluded":{"en":"You see a design reference, original creator, live demo link and suggested use. A custom-coded website is scoped separately; no Framer template file is sold.","fa":"مرجع طراحی، طراح اصلی، لینک دمو و کاربرد پیشنهادی را می‌بینید. وب‌سایت اختصاصی جداگانه برآورد می‌شود؛ فایل قالب Framer فروخته نمی‌شود.","es":"Verás una referencia, su creador, el demo y el uso sugerido. El sitio a medida se presupuesta por separado; no se vende el archivo Framer.","de":"Sie sehen die Designreferenz, den Ersteller, die Demo und den Einsatzbereich. Die individuelle Website wird separat kalkuliert; keine Framer-Datei wird verkauft.","ar":"ترى مرجع التصميم والمصمم والعرض واستخدامه المقترح. يُسعّر الموقع المخصص بشكل منفصل ولا يُباع ملف Framer.","zh":"您可查看设计参考、原创作者、演示与建议用途。定制网站另行报价，不销售 Framer 模板文件。","zh-TW":"您可查看設計參考、原創作者、示範與建議用途。客製網站另行報價，不銷售 Framer 範本檔案。"},"faqClient":{"en":"Yes, request an independently designed and coded website for your client. The original reference is not transferred or resold.","fa":"بله، می‌توانید طراحی و کدنویسی مستقل وب‌سایت مشتری را درخواست کنید. مرجع اصلی منتقل یا بازفروش نمی‌شود.","es":"Sí, solicita un sitio diseñado y programado de forma independiente para tu cliente. La referencia original no se transfiere ni revende.","de":"Ja, fragen Sie eine eigenständig gestaltete und programmierte Kundenwebsite an. Die Originalreferenz wird weder übertragen noch weiterverkauft.","ar":"نعم، اطلب تصميم وبرمجة موقع مستقل لعميلك. لا يتم نقل المرجع الأصلي أو إعادة بيعه.","zh":"可以，为客户申请独立设计和开发的网站。原参考不转让、不转售。","zh-TW":"可以，為客戶申請獨立設計與開發的網站。原參考不移轉、不轉售。"},"faqCustomize":{"en":"Absolutely. We design a separate website for your brand, content, functionality and technical requirements rather than editing the original Framer template.","fa":"حتماً. بر اساس برند، محتوا، قابلیت‌ها و نیاز فنی شما یک وب‌سایت مستقل طراحی می‌کنیم، نه ویرایش قالب Framer.","es":"Por supuesto. Diseñamos un sitio independiente para tu marca, contenido, funciones y requisitos técnicos, sin editar la plantilla original.","de":"Natürlich. Wir entwickeln eine eigenständige Website für Ihre Marke, Inhalte, Funktionen und Technik statt die Framer-Vorlage zu bearbeiten.","ar":"بالتأكيد. نصمم موقعًا مستقلًا لعلامتك ومحتواك ووظائفك ومتطلباتك التقنية بدل تعديل القالب الأصلي.","zh":"当然。我们根据品牌、内容、功能和技术需求独立设计网站，而非修改原 Framer 模板。","zh-TW":"當然。我們依品牌、內容、功能和技術需求獨立設計網站，而非修改原 Framer 範本。"},"faqOrder":{"en":"Choose a reference, open its custom website request, and describe your project. We agree on scope, price and delivery before work begins.","fa":"مرجع را انتخاب کنید، درخواست ساخت وب‌سایت را باز کنید و نیاز پروژه را بنویسید. پیش از اجرا، محدوده، قیمت و زمان تحویل توافق می‌شود.","es":"Elige una referencia, abre la solicitud de sitio a medida y describe el proyecto. Acordamos alcance, precio y entrega antes de comenzar.","de":"Wählen Sie eine Referenz, öffnen Sie die Website-Anfrage und beschreiben Sie Ihr Projekt. Umfang, Preis und Lieferung werden vorab vereinbart.","ar":"اختر مرجعًا وافتح طلب الموقع المخصص وصف مشروعك. نتفق على النطاق والسعر والتسليم قبل البدء.","zh":"选择参考，打开定制网站申请并描述项目。开工前确认范围、价格与交付。","zh-TW":"選擇參考，開啟客製網站申請並描述專案。開工前確認範圍、價格與交付。"}};
Object.assign(referenceLabels, {"projectPath":{"en":"Project path","fa":"مسیر پروژه","es":"Ruta del proyecto","de":"Projektweg","ar":"مسار المشروع","zh":"项目路径","zh-TW":"專案路徑"},"chooseDirection":{"en":"Follow this design direction","fa":"ساخت اختصاصی با همین مسیر طراحی","es":"Seguir esta dirección de diseño","de":"Dieser Designrichtung folgen","ar":"اتباع هذا التوجه التصميمي","zh":"沿用此设计方向","zh-TW":"沿用此設計方向"},"directionHint":{"en":"A separately coded site inspired by this visual reference.","fa":"وب‌سایتی مستقل و کدنویسی‌شده با الهام از این مرجع بصری.","es":"Sitio independiente desarrollado a partir de esta referencia visual.","de":"Eine eigenständig entwickelte Website, inspiriert von dieser visuellen Referenz.","ar":"موقع مستقل مبرمج خصيصًا مستوحى من هذا المرجع البصري.","zh":"参考此视觉方向，独立编写网站。","zh-TW":"參考此視覺方向，獨立編寫網站。"},"chooseBrand":{"en":"Custom brand adaptation","fa":"طراحی اختصاصی متناسب با برند","es":"Adaptación a tu marca","de":"Individuelle Markenanpassung","ar":"تصميم مخصص للعلامة التجارية","zh":"定制品牌设计","zh-TW":"客製品牌設計"},"brandHint":{"en":"Adapt layout, content, interactions and visual identity to your business.","fa":"چیدمان، محتوا، تعاملات و هویت بصری را متناسب با کسب‌وکار شما طراحی می‌کنیم.","es":"Adaptar estructura, contenido, interacciones e identidad a tu negocio.","de":"Layout, Inhalte, Interaktionen und Identität an Ihr Unternehmen anpassen.","ar":"تكييف التخطيط والمحتوى والتفاعلات والهوية مع نشاطك.","zh":"根据业务调整布局、内容、交互与视觉识别。","zh-TW":"依業務調整版面、內容、互動與視覺識別。"},"overview":{"en":"Product overview","fa":"معرفی محصول","es":"Descripción del producto","de":"Produktübersicht","ar":"نظرة عامة","zh":"产品概览","zh-TW":"產品概覽"},"about":{"en":"About the design","fa":"درباره طراحی","es":"Sobre el diseño","de":"Über das Design","ar":"عن التصميم","zh":"关于设计","zh-TW":"關於設計"},"audience":{"en":"Who it is for","fa":"مناسب برای چه کسانی","es":"Para quién es","de":"Für wen geeignet","ar":"لمن يناسب","zh":"适用对象","zh-TW":"適用對象"},"scope":{"en":"Suggested project scope","fa":"محدوده پیشنهادی پروژه","es":"Alcance recomendado","de":"Empfohlener Projektumfang","ar":"نطاق المشروع المقترح","zh":"建议项目范围","zh-TW":"建議專案範圍"},"deliverables":{"en":"Delivery and ownership","fa":"تحویل و مالکیت","es":"Entrega y propiedad","de":"Lieferung und Eigentum","ar":"التسليم والملكية","zh":"交付与所有权","zh-TW":"交付與所有權"},"productInfo":{"en":"Product information","fa":"اطلاعات محصول","es":"Información del producto","de":"Produktinformationen","ar":"معلومات المنتج","zh":"产品信息","zh-TW":"產品資訊"},"market":{"en":"Business fit","fa":"کاربرد کسب‌وکار","es":"Tipo de negocio","de":"Geschäftsbereich","ar":"مجال النشاط","zh":"业务类型","zh-TW":"業務類型"},"category":{"en":"Category","fa":"دسته‌بندی","es":"Categoría","de":"Kategorie","ar":"الفئة","zh":"类别","zh-TW":"類別"},"layout":{"en":"Layout","fa":"چیدمان","es":"Estructura","de":"Layout","ar":"التخطيط","zh":"布局","zh-TW":"版面"},"platform":{"en":"Reference platform","fa":"پلتفرم مرجع","es":"Plataforma de referencia","de":"Referenzplattform","ar":"منصة المرجع","zh":"参考平台","zh-TW":"參考平台"},"notSpecified":{"en":"Confirm during scoping","fa":"در تعیین محدوده مشخص می‌شود","es":"Confirmar al definir el alcance","de":"Im Projektumfang klären","ar":"يحدد عند تحديد النطاق","zh":"项目规划时确认","zh-TW":"專案規劃時確認"},"galleryStudy":{"en":"Official design preview","fa":"پیش‌نمایش رسمی طراحی","es":"Vista previa oficial","de":"Offizielle Designvorschau","ar":"معاينة التصميم الرسمية","zh":"官方设计预览","zh-TW":"官方設計預覽"},"galleryCrop":{"en":"Detail crop of official preview","fa":"برش جزئیات پیش‌نمایش رسمی","es":"Recorte de la vista oficial","de":"Ausschnitt der offiziellen Vorschau","ar":"تفصيل من المعاينة الرسمية","zh":"官方预览的局部细节","zh-TW":"官方預覽的局部細節"},"websiteScope":{"en":"Responsive design, original implementation, content architecture and deployment. Final pages and integrations are agreed during scoping.","fa":"طراحی واکنش‌گرا، پیاده‌سازی مستقل، معماری محتوا و انتشار؛ صفحات و اتصال‌ها پس از تعیین محدوده نهایی می‌شوند.","es":"Diseño adaptable, implementación original, arquitectura de contenido y publicación. Las páginas e integraciones se acuerdan al definir el proyecto.","de":"Responsives Design, eigenständige Implementierung, Inhaltsarchitektur und Veröffentlichung. Seiten und Integrationen werden bei der Planung vereinbart.","ar":"تصميم متجاوب وتنفيذ مستقل وبنية المحتوى والنشر؛ يتم الاتفاق على الصفحات والتكاملات أثناء تحديد النطاق.","zh":"响应式设计、独立开发、内容架构与发布；具体页面和集成在规划时确认。","zh-TW":"響應式設計、獨立開發、內容架構與發布；具體頁面和整合在規劃時確認。"},"faqSource":{"en":"Reference and original creator","fa":"مرجع و سازنده اصلی","es":"Referencia y creador original","de":"Referenz und ursprünglicher Designer","ar":"المرجع والمصمم الأصلي","zh":"参考与原作者","zh-TW":"參考與原作者"},"askKai":{"en":"Ask Kai","fa":"از کای بپرسید","es":"Pregunta a Kai","de":"Kai fragen","ar":"اسأل كاي","zh":"询问 Kai","zh-TW":"詢問 Kai"},"previewAction":{"en":"Live preview","fa":"پیش‌نمایش زنده","es":"Vista previa en vivo","de":"Live-Vorschau","ar":"معاينة مباشرة","zh":"实时预览","zh-TW":"即時預覽"}});
const referenceLanguage = () => {
  const code=(regional?.code || document.documentElement.lang || 'en').toLowerCase();
  return /^zh-(tw|hk|hant)(-|$)/.test(code) ? 'zh-TW' : code.split('-')[0];
};
const referenceText = values => values[referenceLanguage()] ?? values.en;
const referenceLabel = key => referenceText(referenceLabels[key]);
function referenceCatalog() {
  return referenceRecords.map(item=>({...item, external:true,inquiry:true,summary:referenceText(item.summary),body:referenceText(item.summary),includes:[],gallery:(item.detailGallery || []).map(frame=>frame.path),galleryAlt:(item.detailGallery || []).map((frame,index)=>referenceLabel(frame.crop?'galleryCrop':'galleryStudy')+' · '+item.name+' · '+(index+1)),price:null,alt:item.image?(item.visualKind==='live-pair'?referenceLabel('previewAlt'):referenceLabel('creatorPreview'))+' — '+item.creator:'',planNotes:referenceLabel('note')}));
}
const visibleCatalog = items => standalone && !activeItem ? items.filter(item=>item.external) : items;

const productSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
let displayedCatalog = catalog;
let activeItem, cmsDetail = false;
const stockCategories = new Map([['service','Service'], ['saas','SaaS'], ['e-commerce','E-Commerce'], ['free','Free']]);
const stockCategoryChoices = [...stockCategories.values()];
let categorySettings = new Map(), categoryIntake, managedCategories = false;
let intakeConfiguration = () => window.YasinIntake?.configuration?.();
const stockProduct = id => catalog.find(item => item.id === id);
const displayedProduct = id => displayedCatalog.find(item => item.id === id);
const plain = value => typeof value === 'string' ? value.trim() : '';
function categoryTranslation(entry) {
  const locale = regional?.code || document.documentElement.lang || 'en';
  const language = locale.toLowerCase().split('-')[0];
  const keys = {fa:'labelFa',ar:'labelAr',es:'labelEs',de:'labelDe',zh:'labelZh'};
  const traditional = /^zh-(tw|hk|hant)(-|$)/i.test(locale);
  return (traditional && plain(entry.labelZhTw)) || plain(entry[keys[language]]) || plain(entry.label);
}
function publicImage(value) {
  const source = plain(value);
  if (!/^\/(?!\/)|^https:\/\//i.test(source) || source.includes('\\')) return '';
  try {
    const url = new URL(source, location.href);
    if (url.username || url.password || !/\.(?:avif|gif|jpe?g|png|webp)$/i.test(url.pathname)) return '';
    return source.startsWith('/') ? url.pathname + url.search : url.href;
  } catch {
    return '';
  }
}
function publishedCatalog() {
  const records = window.YasinCMS?.list?.('products');
  if (!Array.isArray(records) || !records.length) return catalog;
  const published = new Map();
  const disabled = new Set();
  for (const record of records) {
    const id = plain(record?.slug);
    if (id.length > 80 || !productSlug.test(id) || published.has(id)) continue;
    if (record.enabled === false) {
      disabled.add(id);
      continue;
    }
    const stock = stockProduct(id);
    const name = plain(record.title) || stock?.name;
    if (!name) continue;
    const includes = Array.isArray(record.includes) ? record.includes.map(plain).filter(Boolean) : [];
    const gallery = [], galleryAlt = [];
    const descriptions = Array.isArray(record.galleryAlt) ? record.galleryAlt : [];
    if (Array.isArray(record.gallery)) record.gallery.forEach((candidate, index) => {
      const src = publicImage(candidate);
      if (!src) return;
      gallery.push(src);
      galleryAlt.push(typeof descriptions[index] === 'string' ? descriptions[index].trim() : null);
    });
    const cover = publicImage(record.cover);
    const coverDecorative = Boolean(cover && record.coverDecorative === true);
    const category = plain(record.category);
    published.set(id, {
      ...stock, id, name, inquiry: !stock,
      image: cover || stock?.image || '',
      alt: coverDecorative ? '' : cover ? plain(record.coverAlt) || artworkAlt(cover) : stock?.alt || '',
      gallery, galleryAlt,
      summary: plain(record.summary), body: plain(record.body), includes, planNotes: plain(record.planNotes),
      seoTitle: plain(record.seoTitle), seoDescription: plain(record.seoDescription),
      category: stock?.category ?? (Object.keys(categoryDescriptions).find(value => value.toLowerCase() === category.toLowerCase()) ?? category),
      platform: stock?.platform ?? plain(record.platform),
      price: typeof record.price === 'number' && Number.isFinite(record.price) && record.price >= 0
        ? record.price : stock?.price ?? null,
    });
  }
  return [...catalog.filter(item => !disabled.has(item.id)).map(item => published.get(item.id) ?? item),
    ...[...published.values()].filter(item => item.inquiry)];
}
function configuredCatalog() {
  const standard = publishedCatalog();
  const disabledRefs = new Set((window.YasinCMS?.list?.('products') || []).filter(record=>record?.enabled===false).map(record=>record.slug));
  const existing = new Set(standard.map(item=>item.id));
  const items = [...standard, ...referenceCatalog().filter(item=>!existing.has(item.id)&&!disabledRefs.has(item.id))];
  const config = intakeConfiguration();
  const settings = config?.settings;
  categorySettings = new Map();
  managedCategories = Boolean(config?.revision || settings?.categories?.length);
  if (!settings) return items;
  if (Array.isArray(settings.categories)) {
    for (const entry of settings.categories) {
      const id = plain(entry?.id);
      if (!productSlug.test(id) || entry.active === false || !plain(entry.label)) continue;
      categorySettings.set(stockCategories.get(id) || id, categoryTranslation(entry));
    }
  }
  const assignments = settings.assignments ?? {};
  if (!categorySettings.size && !Object.keys(assignments).length) return items;
  return items.map(item => {
    const assignment = Object.hasOwn(assignments, item.id) ? assignments[item.id] : undefined;
    const id = plain(settings.productCategories ? settings.productCategories[item.id] : assignment?.categoryId);
    const categoryId = stockCategories.get(id) || id;
    const assignedCategory = categorySettings.get(categoryId);
    const categoryLabel = assignedCategory || categorySettings.get(item.category);
    const requestedType = plain(assignment?.type);
    const normalizedType = requestedType.toLowerCase().replace(/\s+/g, '-');
    const assignedType = normalizedType === 'single-page' ? 'Single page'
      : ['multi-page', 'multipage'].includes(normalizedType) ? 'Multipage' : requestedType;
    if (!categoryLabel && !assignedType) return item;
    return {...item, categoryId: assignedCategory ? categoryId : undefined, categoryLabel, type: assignedType || item.type};
  });
}
let host,observer,query='',platform='',category='',type='',faq='General',requestedCategory='';
let searchIndex = new Map();
const catalogPageSize = 6;
let catalogLimit = catalogPageSize;
let stopSpotlight, loadMoreTimer, settledSearchTimer, growth;
const storeGrowth = () => growth ??= import('/concept-02/store-growth.mjs?v=1').catch(() => null);
const legacySpotlightPicks = [
  { id: 'shoply-pro', label: ['Featured', 'منتخب'], icon: '<path d="m3 4 8 .1L21 14l-7 7L4 11z"/><circle cx="8" cy="8" r="1"/>' },
  { id: 'aspectly-pro', label: ['For storefronts', 'ویژهٔ فروشگاه'], icon: '<path d="M4 9h16l-2-5H6zM5 9v11h14V9m-10 11v-6h6v6"/>' },
  { id: 'marketlypro', label: ['Recommended', 'پیشنهاد شده'], icon: '<path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><path d="M12 6c0 3-3 6-6 6 3 0 6 3 6 6 0-3 3-6 6-6-3 0-6-3-6-6Z"/>' },
  { id: 'mindspring', label: ['Trend', 'ترند'], icon: '<path d="m3 17 6-6 4 4 7-8m-6 0h6v6"/>' },
];
const spotlightPicks = [
  { id: 'framer-carina', label: ['Featured', 'منتخب'], icon: '<path d="m3 4 8 .1L21 14l-7 7L4 11z"/><circle cx="8" cy="8" r="1"/>' },
  { id: 'framer-manufact', label: ['For storefronts', 'ویژهٔ فروشگاه'], icon: '<path d="M4 9h16l-2-5H6zM5 9v11h14V9m-10 11v-6h6v6"/>' },
  { id: 'framer-nouva', label: ['Recommended', 'پیشنهاد شده'], icon: '<path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><path d="M12 6c0 3-3 6-6 6 3 0 6 3 6 6 0-3 3-6 6-6-3 0-6-3-6-6Z"/>' },
  { id: 'framer-neurflo', label: ['Trend', 'ترند'], icon: '<path d="m3 17 6-6 4 4 7-8m-6 0h6v6"/>' },
];
const spotlightWallpapers = [
  ['light-ys-v2', 'dark'],
  ['violet-ys-v2', 'mint'],
  ['crimson-ys-v2', 'frost'],
  ['neon-ys-v2', 'rose'],
];
const wallpaperUrl = (name, compact = false) => root + 'store-assets/catalog-banner-' + name + (compact ? '-mobile.webp' : '-wide.webp');
const price=p=>p.external ? referenceLabel('quoteShort') : p.price === null ? t('By quote','براساس برآورد') : p.price ? formatPrice(p.price) : t('Free','رایگان');
const licenseAmount = (product, license) => product.price + (license === 'studio' ? 40 : 0);
const productSummary = item => item.summary || (Object.hasOwn(categoryDescriptions, item.category) ? t(...categoryDescriptions[item.category]) : '');
function marketLink(path, query) {
  if (regional) return regional.href(path, query);
  const parameters = new URLSearchParams(query);
  const lang = new URLSearchParams(location.search).get('lang');
  if (lang === 'en' || lang === 'fa') parameters.set('lang', lang);
  else if (fa()) parameters.set('lang', 'fa');
  return '/' + path + '/' + (parameters.size ? '?' + parameters : '');
}
const productLink = item => item.inquiry ? marketLink('templates/product', {item:item.id}) : storeUrl(item.id);
const arrow='<span aria-hidden="true">↗</span>';
const filterIcons = {
  platform: '<rect x="3" y="4" width="13" height="11" rx="2"/><path d="M6 19h7"/><rect x="17" y="8" width="4" height="11" rx="1"/>',
  category: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  type: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18m0-10h12"/>',
};
function action(label,attrs='',secondary=false){return `<button class="ys-action ${secondary?'ys-secondary':''}" ${attrs}><span class="ys-action-label"><span>${label}</span><span aria-hidden="true">${label}</span></span>${arrow}</button>`;}
function card(p, i = 0, hidden = false) {
  const href = productLink(p);
  const categoryLabel = p.categoryLabel || filterLabel(p.category);
  const preview = '<svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 25 25 7M11 7h14v14"/></svg>';
  return `<article class="market-card ys-reveal" data-store-product="${p.id}"${p.inquiry ? ' data-store-inquiry' : ''}${p.external?' data-reference-card':''}${hidden ? ' hidden' : ''} style="--reveal-delay:${i % 4 * 50}ms">
    <a href="${esc(href)}" class="market-card-link" aria-label="${esc(t('View {product}', 'مشاهدهٔ {product}').replace('{product}', p.name))}">
      <div class="market-photo">
        ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.alt || '')}" width="800" height="1200" loading="lazy" decoding="async">` : p.external ? `<div class="market-reference-placeholder" style="display:grid;place-items:center;height:100%;padding:24px;background:#fff;color:#70757d;text-align:center"><span>${esc(referenceLabel('previewUnavailable'))}</span></div>` : ''}
        ${standalone ? '' : `<span class="market-photo-hint" aria-hidden="true">${preview}</span>`}
      </div>
      ${standalone ? `<span class="market-card-category">${esc(categoryLabel)}</span>` : ''}
      <div class="market-card-body">
        <div class="market-card-top"><h2><span class="market-title-motion"><bdi>${esc(p.name)}</bdi></span></h2><span class="market-price market-card-glass"><bdi>${esc(price(p))}</bdi></span></div>
        <p>${p.external ? esc(referenceLabel('reference')+' · '+referenceText(p.niche)) : esc(productSummary(p))}</p>
      </div>
    </a>
    ${standalone ? (p.inquiry
      ? `<a href="${esc(href)}" class="market-card-buy" aria-label="${esc(t('View {product}', 'مشاهدهٔ {product}').replace('{product}', p.name))}"><span class="market-buy-lens" aria-hidden="true"></span><span class="market-buy-default">${t('View','مشاهده')}</span><span class="market-buy-hover">${t('View product','مشاهدهٔ محصول')}</span></a>`
      : `<a href="${href}#choose-license" class="market-card-buy" aria-label="${esc((p.price?t('Buy','خرید'):t('View','مشاهده'))+' · '+t('Get started','شروع کار')+' · '+p.name)}"><span class="market-buy-lens" aria-hidden="true"></span><span class="market-buy-default">${p.price?t('Buy','خرید'):t('View','مشاهده')}</span><span class="market-buy-hover">${t('Get started','شروع کار')}</span></a>`) : ''}
  </article>`;
}
function icon(name) {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${filterIcons[name]}</svg>`;
}
const filterLabels = {Free:'رایگان', Service:'خدمات', SaaS:'نرم‌افزار', 'E-Commerce':'فروشگاه', Multipage:'چندصفحه‌ای', 'Single page':'تک‌صفحه‌ای'};
const filterLabel = value => categorySettings.get(value) || t(value, Object.hasOwn(filterLabels, value) ? filterLabels[value] : value);
const categoryChoices = () => managedCategories ? [...categorySettings.keys()] : stockCategoryChoices;
const typeChoices = () => [...new Set(['Multipage', 'Single page', ...displayedCatalog.map(item => item.type).filter(Boolean)])];
const nativeOptions = (label, items) => `<option value="">${esc(label)}</option>${items.map(value => `<option value="${esc(value)}">${esc(filterLabel(value))}</option>`).join('')}`;
const glassOptions = (label, items) => ['', ...items].map(value =>
  `<button type="button" data-filter-option="${esc(value)}" aria-pressed="false"><span>${esc(value ? filterLabel(value) : label)}</span><span aria-hidden="true">✓</span></button>`).join('');
function nativeSelect(label,key,items){return `<label class="market-select"><svg class="filter-symbol" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${filterIcons[key]}</svg><span class="sr-only">${label}</span><select data-market-filter="${key}">${nativeOptions(label, items)}</select><span aria-hidden="true">⌄</span></label>`;}
function select(label, key, items) {
  if (!standalone) return nativeSelect(label, key, items);
  return `<details class="market-filter" data-glass-filter="${key}">
    <summary class="market-filter-trigger market-glass-surface" aria-controls="market-filter-${key}">
      <svg class="filter-symbol" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${filterIcons[key]}</svg>
      <span class="sr-only">${label}: </span><span data-filter-label>${label}</span><span class="market-filter-chevron" aria-hidden="true">⌄</span>
    </summary>
    <div class="market-filter-panel market-glass-surface" id="market-filter-${key}" role="group" aria-label="${label}">
      ${glassOptions(label, items)}
    </div>
  </details>`;
}
const search=()=>`<label class="market-search filter-search market-glass-surface"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><span class="sr-only">${t('Search templates','جست‌وجوی قالب‌ها')}</span><input type="search" data-market-search placeholder="${t('Try searching SaaS, startup, business…','جست‌وجوی قالب، فروشگاه، کسب‌وکار…')}" value="${esc(query)}" autocomplete="off"></label>`;
function collections() {
  const sets = [
    ['Framer', [4, 2, 5, 8], [5, 7, 6, 0]],
    ['Figma', [8, 3], []],
    ['Webflow', [7, 4, 2, 1], [8, 7, 6, 3]],
  ];
  const tile = index => `<img src="${catalog[index].image}" alt="" width="800" height="1200" loading="lazy" decoding="async">`;
  const characterSets = [
    { rows: [[1,2,3], [3,1,2]], kind: 'portrait' },
    { rows: [[1,2]], kind: 'service' },
    { rows: [[4,5,6], [6,4,5]], kind: 'portrait' },
  ];
  const characterTile = (number, kind) => `<img src="${root}store-assets/ys-monkey-${kind}-${number}.webp" alt="" width="${kind === 'portrait' ? 400 : 440}" height="${kind === 'portrait' ? 400 : 880}" loading="lazy" decoding="async">`;
  return `<section class="market-collections" aria-label="${t('Explore collections', 'مجموعه‌ها')}">
    ${sets.map(([platformName, first, second], index) => {
      const name = standalone ? collectionTopicsInOrder[index] : platformName;
      const topic = collectionTopics[name];
      const images = standalone ? catalog.flatMap((item,i) => item.category === name ? [i] : []) : [];
      const sequence = images.length === 3 ? [images[0], images[1], images[2], images[1]] : images;
      const rowFor = (row,offset) => standalone ? row.map((_,i) => sequence[(i+offset)%sequence.length]) : row;
      return `<article class="collection-feature ys-reveal"${!standalone || second.length ? ' data-market-reel' : ''}>
      <div class="collection-copy">
        <h2>${topic ? t(...topic.heading) : t(`Explore ${name} Templates`, `قالب‌های ${name} را ببینید`)}</h2>
        <p>${topic ? t(...topic.description) : t(`Browse the ${name} collection and find a starting point for your next website.`, `مجموعهٔ ${name} را مرور کنید و برای وب‌سایت بعدی خود قالبی پیدا کنید.`)}</p>
        ${standalone ? `<button type="button" class="entry-store market-glass-surface market-collection-action" data-collection="${name}" aria-controls="market-catalog">${t(...topic.action)}</button>`
          : action(t('Explore templates', 'مشاهدهٔ قالب‌ها'), `data-collection="${name}"`)}
      </div>
      <div class="collection-art ${second.length ? '' : 'collection-still'}" aria-hidden="true" dir="ltr">
        ${standalone ? characterSets[index].rows.map((row,i) => {
          const kind = characterSets[index].kind;
          if (kind === 'service') return row.map(number => characterTile(number, kind)).join('');
          return `<div class="collection-rail"><div class="collection-reel reel-${i}">${[...row,...row].map(number => characterTile(number,kind)).join('')}</div></div>`;
        }).join('') : [rowFor(first,0), rowFor(second.length ? second : first,1)].map((row, i) => {
          const reel = `<div class="collection-reel reel-${i}">${[...row, ...row].map(tile).join('')}</div>`;
          return standalone ? `<div class="collection-rail">${reel}</div>` : reel;
        }).join('')}
      </div>
    </article>`;
    }).join('')}
  </section>`;
}
const faqItems=()=>[
[t('What is in this collection?','این مجموعه چیست؟'),t('Explore the templates and compare their preview prices and license options. Checkout saves a draft on this device.','قالب‌ها، قیمت‌های نمایش‌داده‌شده و گزینه‌های مجوز را مقایسه کنید. در مرحلهٔ تسویه می‌توانید پیش‌نویس سفارش را روی همین دستگاه ذخیره کنید.')],
[t('What is included with a template?','همراه هر قالب چه چیزی دریافت می‌کنم؟'),t('Each product page shows its preview, platform, layouts and sample license options. Final downloadable files will be connected when the store is ready to sell.','در صفحه هر محصول پیش‌نمایش، پلتفرم، چیدمان و مجوزهای نمونه را می‌بینید. فایل قابل دانلود هنگام فعال‌شدن فروشگاه متصل می‌شود.')],
[t('Can I use it for a client project?','برای پروژه مشتری هم می‌توانم استفاده کنم؟'),t('Choose a personal or studio license in the order preview. The final usage terms must be confirmed before a real purchase.','در پیش‌نمایش سفارش، مجوز شخصی یا استودیو را انتخاب کنید. شرایط استفاده نهایی باید قبل از خرید واقعی تأیید شود.')],
[t('Can I customize the design?','می‌توانم طراحی را تغییر بدهم؟'),t('The collection is organized around editable layouts, typography and reusable components. Check the platform on each product before choosing.','این مجموعه بر پایه چیدمان قابل ویرایش، تایپوگرافی و کامپوننت‌های قابل استفاده مجدد است. قبل از انتخاب، پلتفرم هر محصول را بررسی کنید.')],
[t('How does ordering work?','ثبت سفارش چطور انجام می‌شود؟'),t('You can prepare and save an order draft on this browser. Nothing is sent, no payment is taken, and no order is confirmed with Yasin.','فعلاً می‌توانید پیش‌نویس سفارش را در همین مرورگر آماده و ذخیره کنید. اطلاعات ارسال نمی‌شود، پرداختی انجام نمی‌شود و سفارشی برای یاسین ثبت نمی‌شود.')],
[t('Can I ask for help choosing?','برای انتخاب می‌توانم کمک بگیرم؟'),t('Open the companion in the corner for a guided local demo, or use the contact page to prepare a project inquiry.','دستیار گوشه صفحه را برای راهنمای نمونه باز کنید، یا در صفحه تماس متن درخواست پروژه را آماده کنید.')]
];
function faqMarkup() {
  const tabs = ['General', ...(standalone ? collectionTopicsInOrder : ['Framer','Webflow','Figma'])];
  const intro = standalone
    ? t('Questions to ask when choosing a storefront, service website or SaaS template.','پرسش‌هایی برای انتخاب قالب فروشگاهی، خدماتی یا نرم‌افزار.')
    : t('A little clarity before you start.','قبل از شروع، کمی شفاف‌تر ببینید.');
  const buttons = tabs.map((key,i) => {
    const label = key === 'General' ? t('General','عمومی') : standalone ? t(...collectionTopics[key].label) : key;
    return `<button type="button" role="tab" id="faq-tab-${i}" aria-controls="market-faq-panel" aria-selected="${faq===key}" tabindex="${faq===key?0:-1}" data-faq-tab="${key}">${label}</button>`;
  }).join('');
  return `<section class="market-faq ys-reveal"><header><h2>${t('Frequently Asked Questions','پرسش‌های متداول')}</h2><p>${intro}</p></header><div><div class="${standalone ? 'market-faq-switch connect-switch' : 'faq-tabs'}" role="tablist" aria-label="${t('Question category','دسته پرسش‌ها')}">${standalone ? '<span class="connect-lens" aria-hidden="true"></span>' : ''}${buttons}</div><div id="market-faq-panel" role="tabpanel" aria-labelledby="faq-tab-${tabs.indexOf(faq)}">${standalone ? '' : faqRows(faqEntries())}</div></div></section>`;
}
function faqEntries() {
  const items = faqItems();
  if (standalone) {
    const topic = collectionTopics[faq];
    if (topic) return topic.questions.map(([question, answer]) => [t(...question), t(...answer)]);
    return [[t('Which template category should I start with?','از کدام دستهٔ قالب شروع کنم؟'),t('Start with what a visitor needs to do. Choose E-Commerce to browse or select products, Service to understand an offer and get in touch, or SaaS to explore software and take the next step. Then use the platform filter if you already know which tool you want to use.','از کار اصلی بازدیدکننده شروع کنید. برای دیدن و انتخاب محصول، دستهٔ فروشگاهی، برای فهمیدن خدمت و تماس، دستهٔ خدماتی و برای شناخت نرم‌افزار و شروع استفاده، دستهٔ نرم‌افزار را انتخاب کنید. اگر ابزار دلخواهتان را می‌دانید، بعد فیلتر پلتفرم را هم به کار ببرید.')], ...items.slice(1).map(([q,a],i)=>[q,i<4?referenceLabel(['faqIncluded','faqClient','faqCustomize','faqOrder'][i]):a])];
  }
  if (faq === 'General') return items;
  return [[t(`Why choose ${faq}?`,`چرا ${faq}؟`),t(`${faq} products have their platform clearly listed on the product page. Filter the catalog to see this collection, and check the editable files before ordering.`,`پلتفرم ${faq} در صفحه محصول مشخص شده است. برای دیدن این مجموعه، از فیلتر پلتفرم استفاده کنید و قبل از سفارش فایل قابل ویرایش را بررسی کنید.`)],...items.slice(1,5)];
}
function faqRows(items){return items.map(([q,a],i)=>`<details class="market-question" name="market-questions" ${i===0?'open':''}><summary><span class="market-question-number">${i+1}.</span>${q}<b aria-hidden="true">+</b></summary><div><p>${a}</p></div></details>`).join('');}
function spotlightRow({label, icon, product}) {
  return `<span class="market-spotlight-row"><svg viewBox="0 0 24 24">${icon}</svg><span>${t(...label)} · <strong><bdi>${esc(product.name)}</bdi></strong></span></span>`;
}
function publishedSpotlight(items = displayedCatalog) {
  return (items.some(item=>item.external)?spotlightPicks:legacySpotlightPicks).flatMap(pick => {
    const product = items.find(item => item.id === pick.id);
    return product ? [{...pick, product}] : [];
  });
}
function spotlightMarkup(pick) {
  if (!pick) return '';
  const { id, product } = pick;
  return `<a class="market-spotlight" href="${esc(productLink(product))}" aria-label="${esc(t('View product: {product}', 'مشاهدهٔ محصول: {product}').replace('{product}', product.name))}">
    <span class="market-spotlight-glass" aria-hidden="true"></span>
    <span class="market-spotlight-window" aria-hidden="true">${spotlightRow(pick)}</span>
    <span class="market-spotlight-action" aria-hidden="true">${t('View product', 'مشاهدهٔ محصول')}</span>
    <svg class="market-spotlight-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg>
  </a>`;
}
function spotlightWallpaper(index) {
  const [light, dark] = spotlightWallpapers[index];
  return `<span ${index === 0 ? 'data-current' : ''} style="--spotlight-light-image:url('${wallpaperUrl(light)}');--spotlight-dark-image:url('${wallpaperUrl(dark)}');--spotlight-mobile-light-image:url('${wallpaperUrl(light, true)}');--spotlight-mobile-dark-image:url('${wallpaperUrl(dark, true)}')"></span>`;
}
function mountSpotlightOptics(link, options) {
  const glass = link.querySelector('.market-spotlight-glass');
  const hero = link.parentElement;
  const padding = 12;
  const sample = document.createElement('span');
  sample.className = 'market-spotlight-sample';
  sample.style.setProperty('--sample-padding', `${padding}px`);
  const art = hero.querySelector('.market-hero-art').cloneNode(true);
  sample.append(art);
  glass.innerHTML = `<svg class="market-spotlight-optics" aria-hidden="true" width="0" height="0">
    <defs><filter id="market-spotlight-refraction" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage preserveAspectRatio="none" result="capsule-map"/>
      <feDisplacementMap in="SourceGraphic" in2="capsule-map" scale="16" xChannelSelector="R" yChannelSelector="G"/>
    </filter></defs>
  </svg>`;
  glass.prepend(sample);
  const map = glass.querySelector('feImage');
  let previousSize;

  function alignSample() {
    sample.style.setProperty('--sample-left', `${padding - link.offsetLeft}px`);
    sample.style.setProperty('--sample-top', `${padding - link.offsetTop}px`);
    sample.style.setProperty('--sample-width', `${hero.clientWidth}px`);
    sample.style.setProperty('--sample-height', `${hero.clientHeight}px`);
    const {offsetWidth: width, offsetHeight: height} = link;
    if (!width || !height || previousSize === `${width}x${height}`) return;
    previousSize = `${width}x${height}`;

    // Encode the capsule's edge normals as horizontal and vertical displacement.
    const canvas = document.createElement('canvas');
    canvas.width = width + padding * 2;
    canvas.height = height + padding * 2;
    const context = canvas.getContext('2d');
    if (!context) return;
    const pixels = context.createImageData(canvas.width, canvas.height);
    const radius = height / 2;
    const bevel = 11;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const localX = x + .5 - padding;
        const dx = localX - Math.max(radius, Math.min(width - radius, localX));
        const dy = y + .5 - padding - radius;
        const length = Math.hypot(dx, dy);
        const depth = radius - length;
        const bevelProgress = Math.max(0, Math.min(1, depth / bevel));
        // Ease the displacement to zero at the inner face so image contours join smoothly.
        const bend = 1 - bevelProgress ** 2 * (3 - 2 * bevelProgress);
        const pixel = (y * canvas.width + x) * 4;
        pixels.data[pixel] = 128 + 88 * bend * dx / (length || 1);
        pixels.data[pixel + 1] = 128 + 88 * bend * dy / (length || 1);
        pixels.data[pixel + 3] = 255;
      }
    }
    context.putImageData(pixels, 0, 0);
    map.setAttribute('href', canvas.toDataURL());
    glass.dataset.refracting = '';
  }

  const resize = new ResizeObserver(alignSample);
  resize.observe(hero);
  resize.observe(link);
  alignSample();
  options.signal.addEventListener('abort', () => resize.disconnect(), {once: true});
  return art.children;
}

function startSpotlight(link, picks) {
  if (!link) return;
  const viewport = link.querySelector('.market-spotlight-window');
  const wallpapers = link.parentElement.querySelector('.market-hero-art').children;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 599px)');
  const events = new AbortController();
  const options = {signal: events.signal};
  const connection = navigator.connection;
  const limitedMotion = () => reducedMotion.matches || connection?.saveData || /2g/.test(connection?.effectiveType || '');
  const sampledWallpapers = matchMedia('(pointer: coarse), (max-width: 599px)').matches || limitedMotion()
    ? null : mountSpotlightOptics(link, options);
  let index = 0;
  let visible = true;
  let sequence = 0;
  let timer;
  let outgoing;
  let animations = [];
  let backgroundFade;
  let sampleFade;
  const warmed = new Map();
  function loadWallpaper(url) {
    if (!warmed.has(url)) {
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = url;
      warmed.set(url, image.decode().then(() => true, () => {
        warmed.delete(url);
        return false;
      }));
    }
    return warmed.get(url);
  }
  const settle = () => {
    animations.forEach(animation => animation.cancel());
    animations = [];
    outgoing?.remove();
    outgoing = null;
  };
  const restart = () => {
    clearTimeout(timer);
    if (picks.length < 2 || !link.isConnected || link.dataset.hovered || link.hasAttribute('data-pressed') || link === document.activeElement ||
        document.hidden || !visible || limitedMotion()) return;
    timer = setTimeout(advance, 5200);
  };
  async function advance() {
    const currentSequence = ++sequence;
    const next = (index + 1) % picks.length;
    const dark = document.documentElement.dataset.theme === 'dark' || document.body.classList.contains('dark');
    const mobile = compact.matches;
    const loaded = await loadWallpaper(wallpaperUrl(spotlightWallpapers[next][Number(dark)], mobile));
    if (currentSequence !== sequence || events.signal.aborted) return;
    const currentTheme = document.documentElement.dataset.theme === 'dark' || document.body.classList.contains('dark');
    if (!loaded || currentTheme !== dark || compact.matches !== mobile || limitedMotion() || !visible || document.hidden) { restart(); return; }
    settle();
    const previous = wallpapers[index];
    const samplePrevious = sampledWallpapers?.[index];
    index = next;
    const pick = picks[index];
    const incoming = wallpapers[index];
    const sampleIncoming = sampledWallpapers?.[index];
    incoming.dataset.incoming = '';
    if (sampleIncoming) sampleIncoming.dataset.incoming = '';
    const timing = {duration: 220, easing: 'cubic-bezier(.22,.68,.32,1)'};
    backgroundFade = incoming.animate([{opacity: 0}, {opacity: 1}], {...timing, fill: 'both'});
    sampleFade = sampleIncoming?.animate([{opacity: 0}, {opacity: 1}], {...timing, fill: 'both'});
    backgroundFade.onfinish = () => {
      incoming.dataset.current = '';
      if (sampleIncoming) {
        sampleIncoming.dataset.current = '';
        delete samplePrevious.dataset.current;
        delete sampleIncoming.dataset.incoming;
      }
      sampleFade?.cancel();
      delete previous.dataset.current;
      delete incoming.dataset.incoming;
      backgroundFade.cancel();
      backgroundFade = null;
    };
    outgoing = viewport.firstElementChild;
    viewport.insertAdjacentHTML('beforeend', spotlightRow(pick));
    link.href = productLink(pick.product);
    link.setAttribute('aria-label', t('View product: {product}', 'مشاهدهٔ محصول: {product}').replace('{product}', pick.product.name));
    const exit = outgoing.animate([{transform:'translateY(0)', opacity:1}, {transform:'translateY(-62%)', opacity:0}], timing);
    const enter = viewport.lastElementChild.animate([{transform:'translateY(62%)', opacity:0}, {transform:'translateY(0)', opacity:1}], timing);
    const startTime = document.timeline.currentTime;
    if (startTime !== null) {
      backgroundFade.startTime = exit.startTime = enter.startTime = startTime;
      if (sampleFade) sampleFade.startTime = startTime;
    }
    animations = [exit, enter];
    exit.onfinish = () => {
      outgoing?.remove();
      outgoing = null;
      animations = [];
    };
    restart();
  }
  const pause = () => {
    clearTimeout(timer);
    sequence++;
  };
  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    link.dataset.hovered = 'true';
    pause();
  }, options);
  link.addEventListener('pointerleave', () => {
    delete link.dataset.hovered;
    restart();
  }, options);
  link.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    link.dataset.pressed = '';
    pause();
  }, options);
  const release = () => {
    if (!('pressed' in link.dataset)) return;
    delete link.dataset.pressed;
    restart();
  };
  for (const type of ['pointerup', 'pointercancel', 'blur']) {
    window.addEventListener(type, release, options);
  }
  link.addEventListener('focus', pause, options);
  link.addEventListener('blur', restart, options);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else restart();
  }, options);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) restart();
    else pause();
  });
  visibility.observe(link.closest('.market-hero'));
  reducedMotion.addEventListener('change', () => {
    pause();
    if (reducedMotion.matches) {
      settle();
      backgroundFade?.finish();
    }
    restart();
  }, options);
  restart();
  return () => { pause(); settle(); backgroundFade?.cancel(); sampleFade?.cancel(); visibility.disconnect(); events.abort(); };
}
function refreshSpotlight(previous) {
  const picks = publishedSpotlight();
  const prior = publishedSpotlight(previous);
  if (picks.length === prior.length && picks.every((pick,index) =>
    pick.id === prior[index].id && pick.product.name === prior[index].product.name)) return;
  const hero = host.querySelector('.market-hero');
  if (!hero) return;
  const link = hero.querySelector('.market-spotlight');
  const focused = link && document.activeElement === link;
  stopSpotlight?.();
  link?.remove();
  hero.querySelectorAll('.market-hero-art > span').forEach((wallpaper,index) => {
    wallpaper.toggleAttribute('data-current', index === 0);
    delete wallpaper.dataset.incoming;
  });
  hero.insertAdjacentHTML('beforeend', spotlightMarkup(picks[0]));
  const replacement = hero.querySelector('.market-spotlight');
  stopSpotlight = startSpotlight(replacement, picks);
  if (focused) (replacement || host.querySelector('#market-catalog'))?.focus({preventScroll:true});
}
const projectCategories = [
  {
    key: 'website',
    target: 'market-catalog',
    label: ['Website templates', 'قالب‌های وب‌سایت'],
    description: ['Design references for storefronts, service sites, and software launches. YS builds each website with custom code.', 'مرجع طراحی فروشگاه‌ها، سایت‌های خدماتی و معرفی نرم‌افزار؛ ساخت وب‌سایت اختصاصی با کدنویسی YS.'],
    advice: ['Choose a style reference and tell us what your website needs. We will scope a separate coded implementation.', 'سبک مرجع را انتخاب کن و نیازهای سایتت را بگو؛ یک پیاده‌سازی مستقل و کدنویسی‌شده طراحی می‌کنیم.'],
    next: ['Are you building a storefront, a service site, or a software landing page? Which platform do you prefer?', 'فروشگاه می‌سازی، سایت خدماتی یا صفحهٔ معرفی نرم‌افزار؟ پلتفرم دلخواهت چیه؟'],
  },
  {
    key: 'agent',
    target: 'products-ai-agents',
    label: ['AI agents', 'ایجنت‌های هوش مصنوعی'],
    description: ['Assistants that answer from your own knowledge, guide customers, or help your team complete tasks inside tools you already use.', 'دستیارهایی که از اطلاعات خودت جواب می‌دن، مشتری‌ها رو راهنمایی می‌کنن یا به تیم کمک می‌کنن کارها رو در ابزارهای فعلی انجام بده.'],
    advice: ['For repeated questions, start with a knowledge-based assistant. If it needs to change records or contact customers, start with human approval for those actions.', 'برای سؤال‌های تکراری، با دستیاری متصل به منابع دانشت شروع کن. اگر باید رکوردی را تغییر بده یا به مشتری پیام بده، اول تأیید انسانی برای این کارها در نظر بگیر.'],
    next: ['What is the first task the assistant should handle, and where will people use it?', 'اولین کاری که دستیار باید انجام بده چیه و مخاطب کجا ازش استفاده می‌کنه؟'],
  },
  {
    key: 'automation',
    target: 'products-automation',
    label: ['Workflow automation', 'اتوماسیون گردش‌کار'],
    description: ['Connect forms, CRMs, and other tools so repeatable work moves from its trigger to the right outcome, with clear handling for exceptions.', 'فرم‌ها، CRM و ابزارهای دیگه رو به هم وصل کن تا کارهای تکراری از نقطهٔ شروع تا نتیجه پیش برن و موارد استثنا مسیر مشخصی داشته باشن.'],
    advice: ['Begin with fixed rules in a tool such as n8n for repeatable steps. Add AI only where a step genuinely needs to interpret or classify information.', 'برای کارهای قابل‌پیش‌بینی با قواعد ثابت در ابزاری مثل n8n شروع کن. هوش مصنوعی رو برای مرحله‌ای اضافه کن که واقعاً به تفسیر یا دسته‌بندی نیاز داره.'],
    next: ['What starts the process today, which tools does it touch, and what should be ready at the end?', 'چه چیزی فرایند رو شروع می‌کنه، کدوم ابزارها درگیرن و آخرش چه خروجی‌ای باید آماده باشه؟'],
  },
  {
    key: 'platform',
    target: 'products-platforms',
    label: ['Platforms & web apps', 'پلتفرم و وب‌اپلیکیشن'],
    description: ['Design a digital product or build a web app around its core workflow, from a prototype to a working first release.', 'یک محصول دیجیتال طراحی کن یا وب‌اپت رو حول مسیر اصلی کاربر بساز، از نمونهٔ تعاملی تا اولین نسخهٔ قابل‌استفاده.'],
    advice: ['Choose an interactive prototype if you still need to test the workflow. Choose an MVP when the main task is clear and users need to do it with real data.', 'اگه هنوز باید مسیر کاربر رو امتحان کنی، نمونهٔ تعاملی انتخاب کن. اگه کار اصلی مشخصه و کاربران باید با دادهٔ واقعی انجامش بدن، نسخهٔ اولیهٔ قابل‌استفاده انتخاب بهتریه.'],
    next: ['Who is the main user, and what is the one task the first version must support?', 'کاربر اصلی کیه و مهم‌ترین کاری که نسخهٔ اول باید ممکن کنه چیه؟'],
  },
];
const cloudImage = key => `<img src="${root}store-assets/category-cloud-${key}.webp" alt="" width="600" height="440" loading="lazy" decoding="async">`;

function projectPathsMarkup() {
  return `<nav class="market-project-paths" id="project-categories" aria-labelledby="market-paths-title">
    <h2 id="market-paths-title">${t('Product categories','دسته‌بندی محصولات')}</h2>
    <div class="market-project-paths-grid">
      ${projectCategories.map(({key,target,label}) => `<a class="market-project-path" data-product-category="${key}" href="#${target}">
        <span class="market-category-mascot">${cloudImage(key)}</span>
        <span class="market-category-label">${t(...label)}</span>
      </a>`).join('')}
    </div>
  </nav>`;
}

function categoryCardMarkup({key, target, label, description}) {
  const id = key === 'website' ? 'products-website-intro' : target;
  return `<section class="market-category-destination" id="${id}" data-category-card="${key}" aria-labelledby="${id}-title" tabindex="-1" hidden>
      <div>
        <h2 id="${id}-title">${t(...label)}</h2>
        <p>${key==='website'?esc(referenceLabel('hero')):t(...description)}</p>
        <button type="button" class="entry-store market-glass-surface market-category-kai" data-ask-kai-category="${key}" aria-haspopup="dialog">${t('Ask Kai for advice','مشاوره از کای')}</button>
      </div>
      ${cloudImage(key)}
    </section>`;
}

function mountProjectCategories(store) {
  const nav = store.querySelector('.market-project-paths');
  const links = [...nav.querySelectorAll('[data-product-category]')];
  const panels = [...store.querySelectorAll('.market-category-destination')];
  const events = new AbortController();
  const options = {signal: events.signal};
  let activatedLink;
  let moveFrame;

  function stopMove() { cancelAnimationFrame(moveFrame); }
  function moveTo(destination) {
    stopMove();
    destination.focus({preventScroll:true});
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      destination.scrollIntoView({behavior:'instant'});
      return;
    }
    const from = window.scrollY;
    const offset = parseFloat(getComputedStyle(destination).scrollMarginTop) || 0;
    const to = from + destination.getBoundingClientRect().top - offset;
    const started = performance.now();
    function step(now) {
      const progress = Math.min((now - started) / 300, 1);
      window.scrollTo({top:from + (to - from) * (1 - (1 - progress) ** 3), behavior:'instant'});
      if (progress < 1) moveFrame = requestAnimationFrame(step);
    }
    moveFrame = requestAnimationFrame(step);
  }

  function syncSelection() {
    const current = links.find(link => link.hash === location.hash);
    if (activatedLink !== current) activatedLink = undefined;
    for (const link of links) {
      if (link === current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
      link.toggleAttribute('data-activated', link === activatedLink);
    }
    for (const panel of panels) panel.hidden = current?.dataset.productCategory !== panel.dataset.categoryCard;
    return current && store.querySelector(current.hash);
  }

  nav.addEventListener('click', event => {
    const link = event.target.closest('[data-product-category]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    activatedLink = link;
    moveTo(syncSelection());
  }, options);
  store.addEventListener('click', event => {
    const button = event.target.closest('[data-ask-kai-category]');
    if (!button) return;
    const {key,label,description,advice,next} = projectCategories.find(item => item.key === button.dataset.askKaiCategory);
    window.YasinCompanion?.openCategory({key,name:t(...label),description:key==='website'?referenceLabel('hero'):t(...description),advice:key==='website'?referenceLabel('note'):t(...advice),next:t(...next)}, button);
  }, options);
  window.addEventListener('wheel', stopMove, {passive:true, ...options});
  window.addEventListener('touchstart', stopMove, {passive:true, ...options});
  window.addEventListener('hashchange', () => {
    stopMove();
    syncSelection()?.scrollIntoView({behavior:'instant'});
  }, options);
  const initial = syncSelection();
  const frame = initial && requestAnimationFrame(() => {
    if (initial.isConnected && location.hash === '#' + initial.id) initial.scrollIntoView({behavior:'instant'});
  });
  return () => {
    events.abort();
    stopMove();
    if (frame) cancelAnimationFrame(frame);
  };
}

function catalogMarkup() {
  return `<div class="ys-market" dir="${rtl() ? 'rtl' : 'ltr'}">
    <section class="market-hero" aria-labelledby="market-hero-title">
      <span class="market-hero-art" aria-hidden="true">${spotlightWallpapers.map((_, index) => spotlightWallpaper(index)).join('')}</span>
      <h1 id="market-hero-title">${t('Yasin’s Template Store', 'فروشگاه قالب‌های یاسین')}</h1>
      <p>${esc(referenceLabel('hero'))}</p>
      ${spotlightMarkup(publishedSpotlight()[0])}
    </section>
    ${standalone ? projectPathsMarkup() + projectCategories.slice(1).map(categoryCardMarkup).join('') : ''}
    <section class="market-catalog" id="market-catalog"${standalone ? ' tabindex="-1" aria-labelledby="market-catalog-title"' : ''}>
      ${standalone ? categoryCardMarkup(projectCategories[0]) + `<h2 id="market-catalog-title">${t('Website templates','قالب‌های وب‌سایت')}</h2>` : ''}
      <div class="market-filters">
        ${search()}
        ${select(referenceLabel('platform'), 'platform', ['Framer'])}
        ${select(t('Category', 'دسته‌بندی'), 'category', categoryChoices())}
        ${select(t('Type', 'نوع'), 'type', typeChoices())}
      </div>
      <div class="market-results-bar">
        <span role="status" id="market-count"></span>
        <button type="button" data-market-reset>${t('Reset filters', 'پاک‌کردن فیلترها')}</button>
      </div>
      <div class="market-grid" id="market-grid">
        ${displayedCatalog.map((item, index) => card(item, index, true)).join('')}
        <div class="market-empty" hidden>
          <h2>${t('No matching templates', 'قالبی پیدا نشد')}</h2>
          <p>${t('Try a different search or clear the filters.', 'عبارت دیگری را امتحان کنید یا فیلترها را پاک کنید.')}</p>
          ${action(t('Clear filters', 'پاک‌کردن فیلترها'), 'data-market-reset', true)}
        </div>
      </div>
      <div class="market-catalog-action" hidden>${standalone ? `<div class="minimal-work-contact"><button class="entry-contact market-load-more" type="button" data-market-more aria-controls="market-grid"><span>${t('Load more','نمایش قالب‌های بیشتر')}</span></button></div>`
        : action(t('Load more','نمایش قالب‌های بیشتر'),'type="button" data-market-more aria-controls="market-grid"')}</div>
    </section>
    ${collections()}${faqMarkup()}
  </div>`;
}
const detailAssets = ['gallery-1', 'gallery-2', 'gallery-3', 'study-1', 'study-2']
  .map(name => root + 'store-assets/detail-' + name + '.webp');

const productContent = {
  'E-Commerce': {
    intro: ['A storefront design for showing what you sell, grouping products into collections, and giving shoppers a clear route from discovery to the product page.', 'طرحی فروشگاهی برای معرفی محصولات، دسته‌بندی آن‌ها در مجموعه‌ها و هدایت بازدیدکننده از مرور فروشگاه تا صفحهٔ محصول.'],
    pages: [['Storefront homepage', 'صفحهٔ اصلی فروشگاه'], ['Collection and catalog', 'مجموعه‌ها و کاتالوگ'], ['Product detail', 'جزئیات محصول']],
    audience: [['Independent brands', 'برندهای مستقل', 'Give products a visual identity across the storefront.', 'برای محصولات در سراسر فروشگاه هویت بصری یکپارچه بسازید.'], ['Digital sellers', 'فروشندگان محصولات دیجیتال', 'Show product details and guide shoppers toward a decision.', 'جزئیات محصول را نشان دهید و انتخاب را آسان‌تر کنید.']],
  },
  Service: {
    intro: ['A service website design for explaining your offer, presenting selected work, and making the next step clear to a potential client.', 'طرح وب‌سایت خدماتی برای توضیح پیشنهاد شما، نمایش نمونه‌کارها و روشن کردن قدم بعدی برای مشتری.'],
    pages: [['Service homepage', 'صفحهٔ اصلی خدمات'], ['Service presentation', 'معرفی خدمات'], ['Work and contact', 'نمونه‌کار و تماس']],
    audience: [['Independent professionals', 'متخصصان مستقل', 'Explain what you do and show examples of your work.', 'تخصص و نمونه‌کارهای خود را معرفی کنید.'], ['Studios and consultancies', 'استودیوها و مشاوران', 'Help prospective clients understand the offer before they get in touch.', 'پیشنهاد خود را پیش از تماس مشتری روشن کنید.']],
  },
  SaaS: {
    intro: ['A software website design for explaining a product, showing how it works, and introducing the next step to new visitors.', 'طرح وب‌سایت نرم‌افزار برای معرفی محصول، نمایش نحوهٔ کار و روشن کردن قدم بعدی برای بازدیدکنندهٔ تازه.'],
    pages: [['Product introduction', 'معرفی محصول'], ['Feature sections', 'بخش‌های امکانات'], ['Calls to action and contact', 'دعوت به اقدام و تماس']],
    audience: [['Early-stage teams', 'تیم‌های نوپا', 'Explain the product and the problem it addresses.', 'محصول و مسئله‌ای را که حل می‌کند توضیح دهید.'], ['Software makers', 'سازندگان نرم‌افزار', 'Give demos and core features a consistent structure.', 'دمو و قابلیت‌های اصلی را در ساختاری یکپارچه نمایش دهید.']],
  },
};

function productFrames(p) {
  const cover={src:p.image,alt:p.alt || ''};
  const studies=(p.gallery ?? []).map((src,index)=>({src,alt:p.galleryAlt?.[index] ?? artworkAlt(src)}));
  const sources = [
    ...(p.external && studies.length ? [studies[0],cover,...studies.slice(1)] : [cover,...studies]),
    ...(p.inquiry ? [] : detailAssets.map(src => ({src, alt:artworkAlt(src)}))),
  ];
  const unique = new Map();
  for (const frame of sources) {
    if (frame.src && !unique.has(frame.src)) unique.set(frame.src, frame);
  }
  return [...unique.values()].map(({src,alt}, index) => {
    const number = p.image ? index : index + 1;
    const preview = src === p.image ? t('Design preview','پیش‌نمایش طراحی') :
      t('Visual study {number}', 'مطالعهٔ تصویری {number}').replace('{number}', formatNumber(number));
    return {src,alt,label:alt || `${preview} · ${p.name}`};
  });
}
function stockContent(item) {
  const base = productContent[item.category];
  const intro = item.body || item.summary;
  return {
    ...base,
    intro: intro ? [intro, intro] : base.intro,
    pages: item.includes?.length ? item.includes.map(value => [value, value]) : base.pages,
  };
}
function productMetadata(item) {
  const title = item.seoTitle || item.name + ' · ' + t('Yasin Store', 'فروشگاه یاسین');
  const description = item.seoDescription || item.summary;
  document.title = title;
  if (regional) regional.title = title;
  if (description) {
    document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]')
      .forEach(tag => { tag.content = description; });
  }
  document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(tag => { tag.content = title; });
}
function referenceDetailMarkup(item) {
  const images=productFrames(item);
  const label=key=>esc(referenceLabel(key));
  const href=(mode)=>marketLink('contact',{service:'websites',reference:item.preview,design:item.name,referenceMode:mode});
  const photo=(frame,i)=>`<button class="ap-photo" type="button" data-gallery="${item.id}" data-frame="${i}" aria-haspopup="dialog" aria-label="${esc(t('Enlarge {name}','بزرگ‌نمایی {name}').replace('{name}',frame.label))}"><img src="${esc(frame.src)}" alt="${esc(frame.alt)}" decoding="async" ${i?'loading="lazy"':'fetchpriority="high"'}></button>`;
  const choice=(id,name,hint,checked)=>`<label class="ap-choice"><input type="radio" name="reference-path" value="${id}" data-reference-path ${checked?'checked':''}><span class="ap-option-lens" aria-hidden="true"></span><span><strong>${label(name)}</strong><small>${label(hint)}</small></span></label>`;
  const details=(title,body)=>`<details class="ap-reference-faq"><summary>${label(title)}<span aria-hidden="true">+</span></summary><div>${body}</div></details>`;
  const rows=[['category',label('category'),esc(item.categoryLabel || filterLabel(item.category))],['type',label('layout'),esc(item.type?filterLabel(item.type):referenceLabel('notSpecified'))],['platform',label('platform'),esc(item.platform)],['niche',label('market'),esc(referenceText(item.niche))],['creator',label('creator'),esc(item.creator)]];
  const scope=esc(referenceLabel('websiteScope'));
  const pathOptions=`<section class="ap-card ap-buy" id="choose-project-path"><fieldset><legend>${label('projectPath')}</legend>${choice('reference','chooseDirection','directionHint',true)}${choice('brand','chooseBrand','brandHint',false)}</fieldset><p class="ap-muted">${label('quote')}</p><a class="ap-primary ap-start" data-reference-enquiry="${item.id}" data-reference-url="${esc(href('reference'))}" data-brand-url="${esc(href('brand'))}" href="${esc(href('reference'))}">${label('service')}</a><a class="ap-quiet ap-reference-link" href="${esc(item.preview)}" target="_blank" rel="noopener noreferrer">${label('previewAction')}</a></section>`;
  return `<article class="ys-market ap-product market-published-product market-reference-product" dir="${rtl()?'rtl':'ltr'}"><header class="ap-product-head"><div><a href="${esc(marketLink('templates'))}">${t('Store','فروشگاه')}</a><h1>${esc(item.name)}</h1><p data-ap-product-subtitle>${esc(item.summary)}</p></div><button class="ap-quiet ap-ask" type="button" aria-haspopup="dialog" data-reference-kai><img src="/design-system/cloud-companions/assets/kai.webp" alt="" width="30" height="30"><span>${label('askKai')}</span></button></header><div class="ap-grid"><div class="ap-gallery">${images[0]?photo(images[0],0):''}<div class="ap-thumbnails">${images.slice(1,4).map((frame,i)=>photo(frame,i+1)).join('')}</div></div><aside class="ap-rail">${pathOptions}<section class="ap-card ap-info"><h2>${label('productInfo')}</h2><dl>${rows.map(([key,title,value])=>`<div><dt>${title}</dt><dd ${key==='category'?'data-product-category-label':key==='type'?'data-product-type-label':''}>${value}</dd></div>`).join('')}</dl></section></aside><section class="ap-accordions" aria-labelledby="ap-description"><h2 id="ap-description">${label('overview')}</h2><p class="market-published-copy">${esc(item.summary)}</p><p class="market-published-copy">${label(item.visualKind==='live-pair'?'livePair':item.visualKind==='creator'?'creatorPreview':'previewUnavailable')}</p><div class="ap-reference-faqs">${details('about',`<p>${esc(item.summary)}</p>`)}${details('audience',`<p>${esc(referenceText(item.niche))}</p>`)}${details('scope',`<p>${esc(item.summary)} ${scope}</p>`)}${details('deliverables',`<p>${label('delivery')} ${label('note')}</p>`)}${details('faqSource',`<p>${label('creator')}: <bdi>${esc(item.creator)}</bdi></p><p><a href="${esc(item.marketplace)}" target="_blank" rel="noopener noreferrer">${label('open')}</a> · <a href="${esc(item.preview)}" target="_blank" rel="noopener noreferrer">${label('preview')}</a></p>`)}</div></section></div></article>`;
}
function inquiryMarkup(item) {
  if (item?.external) return referenceDetailMarkup(item);
  const back = marketLink('templates');
  if (!item) return `<section class="market-product-heading market-notfound"><h1>${t('That template is not here.', 'این قالب پیدا نشد.')}</h1>
    <a href="${esc(back)}">${t('Back to the collection', 'بازگشت به فروشگاه')} ↗</a></section>`;
  const inquiry = item.external ? marketLink('contact',{service:'websites',reference:item.preview,design:item.name}) : marketLink('contact',{product:item.id,intent:'collaboration'});
  const images = productFrames(item);
  const externalInfo = item.external ? `<p>${esc(referenceLabel('reference'))}</p><p>${esc(referenceLabel('creator'))}: <bdi>${esc(item.creator)}</bdi></p><p>${esc(referenceLabel('delivery'))}</p><p>${esc(referenceLabel(item.visualKind==='live-pair'?'livePair':item.visualKind==='creator'?'creatorPreview':'previewUnavailable'))}</p><p><bdi>${esc(referenceLabel('quote'))}</bdi></p><a class="ap-quiet ap-reference-link" href="${esc(item.preview)}" target="_blank" rel="noopener noreferrer">${esc(referenceLabel('preview'))}</a><a class="ap-quiet ap-reference-link" href="${esc(item.marketplace)}" target="_blank" rel="noopener noreferrer">${esc(referenceLabel('open'))}</a>` : '';
  const photo = (frame, i) => `<button class="ap-photo" type="button" data-gallery="${item.id}" data-frame="${i}" aria-haspopup="dialog" aria-label="${esc(t('Enlarge {name}','بزرگ‌نمایی {name}').replace('{name}', frame.label))}">
      <img src="${esc(frame.src)}" alt="${esc(frame.alt)}" width="800" height="1200" decoding="async" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></button>`;
  return `<article class="ys-market ap-product market-published-product${item.external?' market-reference-product':''}" dir="${rtl() ? 'rtl' : 'ltr'}">
    <header class="ap-product-head"><div><a href="${esc(back)}">${t('Store','فروشگاه')}</a>
      <h1>${esc(item.name)}</h1>${item.summary ? `<p>${esc(item.summary)}</p>` : ''}</div></header>
    <div class="ap-grid">${images.length ? `<div class="ap-gallery">${photo(images[0], 0)}<div class="ap-thumbnails">${images.slice(1).map((frame, i) => photo(frame, i + 1)).join('')}</div></div>` : ''}
      <section class="ap-accordions" aria-label="${t('Product overview','معرفی محصول')}">
        ${item.body ? `<div class="market-published-copy">${esc(item.body)}</div>` : ''}
        ${item.includes.length ? `<h2>${t('What’s included','محتویات قالب')}</h2><ul>${item.includes.map(value => `<li>${esc(value)}</li>`).join('')}</ul>` : ''}
      </section>
      <aside class="ap-rail"><section class="ap-card">
        <h2>${t('Product information','اطلاعات محصول')}</h2>
        <p data-product-category-label${item.categoryLabel || item.category ? '' : ' hidden'}>${esc(item.categoryLabel || filterLabel(item.category))}</p>
        <p data-product-type-label${item.type ? '' : ' hidden'}>${item.type ? esc(filterLabel(item.type)) : ''}</p>
        ${item.platform ? `<p>${esc(filterLabel(item.platform))}</p>` : ''}
        ${item.external ? externalInfo : `<p><bdi>${esc(price(item))}</bdi></p>`}
        ${item.planNotes ? `<p class="market-published-copy">${esc(item.planNotes)}</p>` : ''}
        <a class="ap-primary ap-start" href="${esc(inquiry)}" ${item.external?'data-reference-enquiry':'data-product-enquiry'}="${item.id}">${item.external ? esc(referenceLabel('service')) : t('Discuss your project','دربارهٔ پروژه صحبت کنیم')}</a>
      </section></aside>
    </div>
  </article>`;
}

function productMarkup(id) {
  const present = displayedProduct(id);
  const p = standalone ? present : present && stockProduct(id);
  if (!p || p.inquiry) return `<section class="market-notfound"><h1>${t('That template is not here.', 'این قالب پیدا نشد.')}</h1><a href="${storeUrl()}">${t('Back to the collection', 'بازگشت به فروشگاه')} ↗</a></section>`;

  if (standalone && window.AspectlyCheckout) {
    return window.AspectlyCheckout.product(p, productFrames(p), stockContent(p));
  }

  const content = productContent[p.category];
  const format = p.type === 'Single page' ? t('Single page', 'تک‌صفحه‌ای') : t('Multipage', 'چندصفحه‌ای');
  const features = [
    [t('Visual hierarchy', 'سلسله‌مراتب بصری'), t('Clear emphasis on the content visitors need first.', 'محتوای مهم برای بازدیدکننده اول دیده می‌شود.')],
    [t('Responsive layout', 'چیدمان واکنش‌گرا'), t('A composition planned for desktop, tablet, and phone.', 'چیدمانی برای دسکتاپ، تبلت و موبایل.')],
    [t('Adaptable styling', 'استایل قابل تنظیم'), t('A visual starting point for your own typography, colors, and images.', 'نقطهٔ شروعی برای تایپوگرافی، رنگ و تصاویر برند شما.')],
    [t('Content structure', 'ساختار محتوا'), t(...categoryDescriptions[p.category])],
    [t('Interaction details', 'جزئیات تعامل'), t('Hover states and transitions give visitors feedback as they browse.', 'هاور و گذارها هنگام مرور به کاربر بازخورد می‌دهند.')],
    [t('Clear next steps', 'قدم بعدی روشن'), t('Action areas are easy to find within the layout.', 'محل اقدام بعدی به‌راحتی پیدا می‌شود.')],
  ];
  const pageExamples = [
    ...content.pages,
    ['Navigation and footer', 'ناوبری و فوتر'],
    ['Call-to-action blocks', 'بلوک‌های دعوت به اقدام'],
    ['About and contact sections', 'بخش‌های درباره و تماس'],
    ['Frequently asked questions', 'پرسش‌های متداول'],
    ['Responsive variations', 'چیدمان برای اندازه‌های مختلف'],
  ];
  const audience = [
    ...content.audience,
    ['Design teams', 'تیم‌های طراحی', 'Compare composition and typography before adapting the design.', 'پیش از تطبیق طرح، ترکیب‌بندی و تایپوگرافی را مقایسه کنید.'],
    ['Client projects', 'پروژه‌های مشتری', 'Use the preview to discuss visual direction and page structure.', 'از پیش‌نمایش برای گفت‌وگو دربارهٔ سبک بصری و ساختار صفحه استفاده کنید.'],
  ];
  const info = [
    ['platform', t('Platform', 'پلتفرم'), p.platform],
    ['category', t('Category', 'دسته‌بندی'), t(...categoryDescriptions[p.category])],
    ['type', t('Layout', 'چیدمان'), format],
    ['platform', t('Screen sizes', 'اندازه‌های صفحه'), t('Responsive', 'واکنش‌گرا')],
    ['category', t('Design preview', 'پیش‌نمایش طراحی'), t('Gallery', 'گالری')],
    ['type', t('License options', 'گزینه‌های مجوز'), t('Personal / Studio', 'شخصی / استودیو')],
    ['type', t('Checkout', 'پرداخت'), t('Order preview', 'پیش‌نمایش سفارش')],
  ];
  const frames = productFrames(p);
  const photo = i => `<button class="market-detail-photo${i ? ' ys-reveal' : ''}" type="button" data-gallery="${p.id}" data-frame="${i}"
      aria-haspopup="dialog" aria-label="${esc(t('Enlarge {name}', 'بزرگ‌نمایی {name}').replace('{name}', frames[i].label))}">
      <img src="${esc(frames[i].src)}" alt="${esc(frames[i].alt)}" width="800" height="1200" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">
      <span class="market-detail-photo-icon" aria-hidden="true">↗</span>
    </button>`;
  const offer = (license, label, hint) => `<button class="market-offer" type="button" data-order="${p.id}" data-license="${license}" aria-haspopup="dialog">
    <span class="market-offer-icon" aria-hidden="true">${icon(license === 'studio' ? 'category' : 'type')}</span>
    <span><strong>${label}</strong><small>${hint}</small></span>
    <bdi>${license === 'studio' ? formatPrice(licenseAmount(p, license)) : price(p)}</bdi>
  </button>`;
  const related = catalog.filter(item => item !== p).slice(0, 4);

  return `<div class="ys-market market-detail" dir="${rtl() ? 'rtl' : 'ltr'}">
    <div class="market-detail-layout">
      <article class="market-description" aria-labelledby="market-product-name">
        <p class="market-detail-intro">${t(...content.intro)}</p>
        ${photo(0)}
        <section class="market-detail-section">
          <h2><bdi>${p.name}</bdi> ${t('— Design overview', '— معرفی طراحی')}</h2>
          <p>${t('Explore the visual direction and the layout patterns shown in the preview.', 'فضای بصری و الگوهای چیدمان را در پیش‌نمایش بررسی کنید.')}</p>
          <ul class="market-feature-list">${features.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ul>
        </section>
        <div class="market-detail-gallery">${[1, 2, 3].map(photo).join('')}</div>
        <section class="market-detail-section">
          <h2>${t('What’s included', 'محتویات قالب')}</h2>
          <h3>${t('Layout examples', 'نمونه‌های چیدمان')}</h3>
          <ul class="market-detail-list">${pageExamples.map(([en, fa]) => `<li>${t(en, fa)}</li>`).join('')}</ul>
          <p>${t('The gallery shows visual examples. Downloadable files are not part of this preview.', 'گالری نمونه‌های تصویری را نشان می‌دهد. فایل قابل دانلود در این پیش‌نمایش ارائه نمی‌شود.')}</p>
        </section>
        <section class="market-detail-section">
          <h2>${t('Perfect for', 'مناسب برای')}</h2>
          <ul class="market-feature-list">${audience.map(([en, fa, copy, copyFa]) => `<li><h3>${t(en, fa)}</h3><p>${t(copy, copyFa)}</p></li>`).join('')}</ul>
        </section>
        <div class="market-detail-gallery market-detail-gallery-pair">${[4, 5].map(photo).join('')}</div>
        <section class="market-detail-section">
          <h2>${t(`Why ${p.name}?`, `چرا ${p.name}؟`)}</h2>
          <p>${t('Use the design preview to see how your own content might fit the layout before preparing an order draft.', 'پیش از آماده‌کردن پیش‌نویس سفارش، در گالری ببینید محتوای شما چگونه در این چیدمان قرار می‌گیرد.')}</p>
        </section>
      </article>
      <aside class="market-purchase" aria-label="${t('Product and order information', 'اطلاعات محصول و سفارش')}">
        <section class="purchase-card">
          <h1 id="market-product-name"><bdi>${p.name}</bdi></h1>
          <p>${t(...categoryDescriptions[p.category])} · <bdi>${p.platform}</bdi></p>
          <button class="market-preview-button" type="button" data-gallery="${p.id}" aria-haspopup="dialog">${t('Live Preview', 'پیش‌نمایش طراحی')}</button>
          <div class="market-offers">
            ${offer('personal', t('Personal', 'شخصی'), t('One project', 'یک پروژه'))}
            ${offer('studio', t('Studio', 'استودیو'), t('Multiple projects', 'چند پروژه'))}
          </div>
          <small class="market-preview-note">${t('Sample licenses · Order draft only', 'مجوزهای نمونه · پیش‌نویس سفارش')}</small>
        </section>
        <section class="market-information">
          <h2>${t('Additional Information', 'اطلاعات تکمیلی')}</h2>
          <dl>${info.map(([symbol, label, value]) => `<div><dt>${icon(symbol)}${label}</dt><dd><bdi>${value}</bdi></dd></div>`).join('')}</dl>
        </section>
        <section class="market-help">
          <h2>${t('Find your next template.', 'قالب بعدی‌تان را پیدا کنید.')}</h2>
          <p>${t('Explore more layouts for storefronts, services, and software.', 'چیدمان‌های بیشتری برای فروشگاه، خدمات و محصولات نرم‌افزاری ببینید.')}</p>
          <a class="market-browse-action" href="${storeUrl()}">${t('Explore templates', 'مشاهدهٔ قالب‌ها')}${arrow}</a>
        </section>
      </aside>
    </div>
    <section class="market-related">
      <div><h2>${t('Relevant Templates', 'قالب‌های مرتبط')}</h2><a href="${storeUrl()}">${t('View All+', 'مشاهدهٔ همه +')}</a></div>
      <div class="market-grid">${related.map(card).join('')}</div>
    </section>
    ${standalone ? '' : footer()}
  </div>`;
}
function observe() {
  observer?.disconnect();
  observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (target.hasAttribute('data-market-reel')) target.toggleAttribute('data-market-reel-playing', isIntersecting);
      else if (isIntersecting) observer.unobserve(target);
      if (isIntersecting) target.classList.add('is-visible');
    }
  }, {threshold:.04});
  host.querySelectorAll('.ys-reveal:not(.is-visible), [data-market-reel]').forEach(element => observer.observe(element));
}
function catalogSearchIndex() {
  return new Map(displayedCatalog.map(item => {
    const {name, category, platform, type} = item;
    const descriptions = Object.hasOwn(categoryDescriptions, category) ? categoryDescriptions[category] : [];
    return [item.id,searchKey([name, category, platform, type, ...descriptions,
      item.categoryLabel || filterLabel(category), filterLabel(type || ''), productSummary(item), item.creator || '', item.external ? referenceText(item.niche) : ''].join(' '))];
  }));
}
function results(resetLimit = true) {
  if (resetLimit) catalogLimit = catalogPageSize;
  const grid = host?.querySelector('#market-grid');
  if (!grid) return;
  const values = {platform, category, type};
  host.querySelectorAll('[data-glass-filter]').forEach(filter => {
    const value = values[filter.dataset.glassFilter];
    filter.querySelectorAll('[data-filter-option]').forEach(option => {
      const selected = option.dataset.filterOption === value;
      option.setAttribute('aria-pressed', selected);
      if (selected) filter.querySelector('[data-filter-label]').textContent = option.firstElementChild.textContent;
    });
  });
  const term = searchKey(query.trim());
  let count = 0;
  let firstNewCard;
  grid.querySelectorAll('.market-card').forEach(card => {
    const item = displayedProduct(card.dataset.storeProduct);
    if (!item) {card.hidden=true;return;}
    const matches = (!platform || item.platform === platform)
      && (!category || (item.categoryId || item.category) === category || category === 'Free' && item.price === 0)
      && (!type || item.type === type) && (searchIndex.get(item.id)||'').includes(term);
    if (matches) count++;
    const visible = matches && count <= catalogLimit;
    if (visible && card.hidden && !firstNewCard) firstNewCard = card;
    card.hidden = !visible;
  });
  grid.querySelector('.market-empty').hidden = count !== 0;
  const visibleCount = Math.min(count, catalogLimit);
  const countLabel = visibleCount < count
    ? t('{visible} of {count} templates', '{visible} از {count} قالب')
    : count === 1 ? t('{count} template','{count} قالب') : t('{count} templates', '{count} قالب');
  host.querySelector('#market-count').textContent = countLabel.replace('{visible}', formatNumber(visibleCount)).replace('{count}', formatNumber(count));
  host.querySelector('.market-catalog-action').hidden = visibleCount >= count;
  host.querySelector('.market-results-bar [data-market-reset]').hidden = !(term || platform || category || type);
  return firstNewCard;
}
function reset(){query=platform=category=type=requestedCategory='';host.querySelectorAll('[data-market-search]').forEach(x=>x.value='');host.querySelectorAll('[data-market-filter]').forEach(x=>x.value='');results();}
let modal,returnFocus;
function closeModal(){if(modal?.open)modal.close();}
function ensureModal(){if(modal)return;modal=document.createElement('dialog');modal.className='market-modal';modal.setAttribute('aria-label',t('Product and order preview','پیش‌نمایش محصول و سفارش'));document.body.append(modal);modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-market-close]'))closeModal();
  const step=e.target.closest('[data-gallery-step]');
  if(step)moveGallery(Number(step.dataset.galleryStep));});modal.addEventListener('keydown',e=>{
  if(!modal.querySelector('.market-detail-lightbox')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  moveGallery(e.key==='ArrowRight'?(rtl()?-1:1):(rtl()?1:-1));
});modal.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});});modal.addEventListener('submit',e=>{if(!e.target.matches('.market-order-form'))return;e.preventDefault();const form=e.target;const draft={product:form.dataset.product,license:form.dataset.license,name:form.elements.namedItem('orderName').value.trim(),email:form.elements.namedItem('orderEmail').value.trim(),note:form.elements.namedItem('orderNote').value.trim(),createdAt:new Date().toISOString()};try{localStorage.setItem('yasin-order-draft',JSON.stringify(draft));modal.innerHTML=`<button class="market-modal-close" data-market-close aria-label="${t('Close','بستن')}">×</button><div class="order-success"><span>✓</span><h2>${t('Draft saved.','پیش‌نویس ذخیره شد.')}</h2><p>${t('Your order draft is saved in this browser. It has not been sent to Yasin. No payment was taken.','پیش‌نویس در همین مرورگر ذخیره شد. برای یاسین ارسال نشده و پرداختی انجام نشده است.')}</p>${action(t('Continue exploring','ادامه مشاهده'),'data-market-close',true)}</div>`;modal.querySelector('button').focus()}catch{form.querySelector('[role="status"]').textContent=t('Browser storage is unavailable. Your draft was not saved.','ذخیره‌سازی مرورگر در دسترس نیست. پیش‌نویس ذخیره نشد.')}});}
function showModal(html,trigger){ensureModal();returnFocus=trigger;modal.innerHTML=`<button class="market-modal-close" data-market-close aria-label="${t('Close','بستن')}">×</button>`+html;modal.showModal();}
function order(id,trigger){const p=catalog.find(x=>x.id===id);if(!p)return;const license=trigger.dataset.license==='studio'?'studio':'personal';const amount=licenseAmount(p,license);showModal(`<form class="market-order-form" data-product="${p.id}" data-license="${license}" dir="${rtl()?'rtl':'ltr'}"><span class="market-kicker">${t('ORDER PREVIEW','پیش‌نمایش سفارش')}</span><h2>${t('Make it yours.','برای شما.')}</h2><div class="order-product"><img src="${p.image}" alt="" width="800" height="1200"><div><strong>${p.name}</strong><small>${p.platform} · ${license==='studio'?t('Studio','استودیو'):t('Personal','شخصی')}</small></div><b>${amount?formatPrice(amount):t('Free','رایگان')}</b></div><p class="order-disclosure">${t('Demo only. Save a draft on this device. Nothing is sent and no payment is processed.','نسخه نمونه؛ پیش‌نویس فقط در این دستگاه ذخیره می‌شود. اطلاعات ارسال و پرداخت پردازش نمی‌شود.')}</p><label>${t('Your name','نام شما')}<input name="orderName" autocomplete="name" required maxlength="100"></label><label>${t('Email address','ایمیل')}<input name="orderEmail" type="email" autocomplete="email" required maxlength="180" dir="ltr"></label><label>${t('A note, if you like','توضیحات، در صورت نیاز')}<textarea name="orderNote" rows="3" maxlength="1200"></textarea></label>${action(t('Save order draft','ذخیره پیش‌نویس'),'type="submit"')}<p role="status"></p></form>`,trigger);try{const draft=JSON.parse(localStorage.getItem('yasin-order-draft')||'null');if(draft?.product===id){modal.querySelector('[name="orderName"]').value=draft.name||'';modal.querySelector('[name="orderEmail"]').value=draft.email||'';modal.querySelector('[name="orderNote"]').value=draft.note||'';}}catch{}}
function closeGlassFilters(event) {
  const active = event.target.closest('.market-filter');
  host?.querySelectorAll('.market-filter[open]').forEach(filter => {
    if (filter !== active) filter.open = false;
  });
}
function renderFaqPanel() {
  const panel = host.querySelector('#market-faq-panel');
  if (!panel) return;
  const entries = faqEntries();
  if (standalone && window.ConceptFAQ) {
    panel.replaceChildren(window.ConceptFAQ.create(entries, {
      id: 'market-faq',
      firstOpen: true,
      exclusive: true,
    }));
  } else {
    panel.innerHTML = faqRows(entries);
  }
}
function handleClick(e){
const enquiry=e.target.closest('[data-product-enquiry]');
if (enquiry && e.isTrusted) {
  const slug=enquiry.dataset.productEnquiry;
  void storeGrowth().then(tracking => {
    tracking?.recordProductGrowth('view',slug);
    tracking?.recordProductGrowth('start',slug);
  });
}
const b=e.target.closest('button');if(!b)return;
if (b.hasAttribute('data-reference-kai')) {
  if(window.YasinCompanion) window.YasinCompanion.open(b);
  else import('/concept-02/companion.js?v=media-alt-1').then(()=>window.YasinCompanion?.open(b)).catch(()=>{});
  return;
}
if (b.hasAttribute('data-filter-option')) {
  const filter = b.closest('[data-glass-filter]');
  updateFilter(filter.dataset.glassFilter, b.dataset.filterOption);
  filter.open = false;
  filter.querySelector('summary').focus({preventScroll: true});
  return;
}
if (b.hasAttribute('data-market-more')) {
  if (b.hasAttribute('aria-busy')) return;
  const reveal = () => {
    b.removeAttribute('aria-busy');
    const restoreFocus = document.activeElement === b;
    catalogLimit += catalogPageSize;
    const firstNewCard = results(false);
    if (restoreFocus) firstNewCard?.querySelector('a').focus({preventScroll:true});
  };
  if (!standalone || matchMedia('(prefers-reduced-motion: reduce)').matches) reveal();
  else {
    b.setAttribute('aria-busy','true');
    loadMoreTimer = setTimeout(reveal,240);
  }
  return;
}
if (b.hasAttribute('data-market-reset')) {
  reset();
  host.querySelector('.filter-search input').focus({ preventScroll: true });
  return;
}
if (b.dataset.collection) {
  query = type = '';
  category = standalone ? b.dataset.collection : '';
  platform = standalone ? '' : b.dataset.collection;
  host.querySelectorAll('[data-market-search]').forEach(input => input.value = '');
  const filters = {platform, category, type};
  host.querySelectorAll('[data-market-filter]').forEach(input => input.value = filters[input.dataset.marketFilter]);
  results();
  const destination = host.querySelector('#market-catalog');
  if (standalone) destination.focus({preventScroll:true});
  destination.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  return;
}
if (b.dataset.faqTab && faq !== b.dataset.faqTab) {
  const previous = faqLens?.bounds();
  faq = b.dataset.faqTab;
  host.querySelectorAll('[data-faq-tab]').forEach(tab => {
    const active = tab === b;
    tab.setAttribute('aria-selected',active);
    tab.tabIndex = active ? 0 : -1;
    if (active) host.querySelector('#market-faq-panel').setAttribute('aria-labelledby',tab.id);
  });
  renderFaqPanel();
  faqLens?.position(previous);
  return;
}
  if (b.dataset.gallery) openGallery(b);
  if (b.dataset.order) order(b.dataset.order, b);
}

let galleryFrames = [], galleryIndex = 0;
function openGallery(trigger) {
  const product = standalone ? displayedProduct(trigger.dataset.gallery) : stockProduct(trigger.dataset.gallery);
  if (!product) return;
  galleryFrames = productFrames(product);
  if (!galleryFrames.length) return;
  galleryIndex = Number(trigger.dataset.frame ?? 0) % galleryFrames.length;
  showModal(`<div class="market-lightbox market-detail-lightbox" dir="${rtl() ? 'rtl' : 'ltr'}">
    <h2><bdi>${esc(product.name)}</bdi></h2>
    <img width="800" height="1200" alt="">
    <div class="market-gallery-controls">
      <button type="button" data-gallery-step="-1" aria-label="${t('Previous image', 'تصویر قبلی')}">‹</button>
      <span role="status"></span>
      <button type="button" data-gallery-step="1" aria-label="${t('Next image', 'تصویر بعدی')}">›</button>
    </div>
  </div>`, trigger);
  moveGallery(0);
}

function moveGallery(step) {
  const gallery = modal.querySelector('.market-detail-lightbox');
  if (!gallery) return;
  galleryIndex = (galleryIndex + step + galleryFrames.length) % galleryFrames.length;
  const frame = galleryFrames[galleryIndex];
  const image = gallery.querySelector('img');
  image.src = frame.src;
  image.alt = frame.alt;
  gallery.querySelector('[role="status"]').textContent = `${formatNumber(galleryIndex + 1)} / ${formatNumber(galleryFrames.length)} · ${frame.label}`;
}

let clearStoreLenses = [];
let stopProjectCategories;
let faqLens;
function recordVisibleProduct(slug) {
  if (displayedProduct(slug)?.external) return; // Only published/stock products are accepted by the product growth API.
  const mountedHost = host;
  const record = () => {
    void Promise.all([storeGrowth(), window.YasinCMS?.ready]).then(([tracking]) => {
      if (host === mountedHost && host?.isConnected && activeItem === slug && displayedProduct(slug)) {
        tracking?.recordProductGrowth('view', slug);
      }
    });
  };
  if (document.hidden) document.addEventListener('visibilitychange', record, {once:true});
  else record();
}
function renderPublishedDetail() {
  const item = displayedProduct(activeItem);
  host.innerHTML = inquiryMarkup(item?.inquiry ? item : undefined);
  if (item?.inquiry) {
    productMetadata(item);
    recordVisibleProduct(item.id);
  }
}
function refreshCatalogFilters() {
  const categories = categoryChoices(), types = typeChoices();
  if (requestedCategory && categories.includes(requestedCategory)) {
    category = requestedCategory;
    requestedCategory = '';
  }
  if (category && !categories.includes(category) && !stockCategoryChoices.includes(category)) category = '';
  if (type && !types.includes(type)) type = '';
  for (const [key, label, options, value] of [
    ['category', t('Category','دسته‌بندی'), categories, category],
    ['type', t('Type','نوع'), types, type],
  ]) {
    const select = host.querySelector(`select[data-market-filter="${key}"]`);
    if (select) {
      select.innerHTML = nativeOptions(label, options);
      select.value = value;
    }
    const filter = host.querySelector(`[data-glass-filter="${key}"]`);
    if (!filter) continue;
    const panel = filter.querySelector('.market-filter-panel');
    const focused = panel.contains(document.activeElement) ? document.activeElement.dataset.filterOption : undefined;
    panel.innerHTML = glassOptions(label, options);
    if (focused !== undefined) {
      const button = [...panel.querySelectorAll('[data-filter-option]')].find(item => item.dataset.filterOption === focused);
      (button || filter.querySelector('summary')).focus({preventScroll:true});
    }
  }
}
function refreshPublished() {
  const previous = displayedCatalog;
  displayedCatalog = visibleCatalog(configuredCatalog());
  if (!host?.isConnected) return;
  if (cmsDetail) {
    const detail = host.querySelector('.market-published-product');
    const item = displayedProduct(activeItem);
    if (!detail || !item) renderPublishedDetail();
    else if (item?.inquiry) {
      const category = detail.querySelector('[data-product-category-label]');
      const type = detail.querySelector('[data-product-type-label]');
      const categoryLabel = item.categoryLabel || item.category;
      category.textContent = categoryLabel ? item.categoryLabel || filterLabel(item.category) : '';
      category.hidden = !categoryLabel;
      type.textContent = item.type ? filterLabel(item.type) : '';
      type.hidden = !item.type;
    }
    return;
  }
  if (activeItem) {
    const item = displayedProduct(activeItem);
    const previousItem = previous.find(entry => entry.id === activeItem);
    if (!item || !previousItem) {
      if (item !== previousItem) {
        host.innerHTML = productMarkup(activeItem);
        if (item) {
          if (standalone) window.AspectlyCheckout?.mountFAQ(host, stockContent(item));
          recordVisibleProduct(item.id);
        }
      }
    } else if (standalone && item !== previousItem) {
      window.AspectlyCheckout?.updateProduct(item, productFrames(item), stockContent(item));
      if (item.seoTitle || item.summary || item.body) productMetadata(item);
    }
    return;
  }
  const grid = host.querySelector('#market-grid');
  if (!grid) return;
  refreshSpotlight(previous);
  refreshCatalogFilters();
  if (previous === displayedCatalog) {
    results(false);
    return;
  }
  const previousProducts = new Map(previous.map(item => [item.id, item]));
  const cards = new Map([...grid.querySelectorAll('[data-store-product]')].map(entry => [entry.dataset.storeProduct, entry]));
  const empty = grid.querySelector('.market-empty');
  displayedCatalog.forEach((item, index) => {
    const current = cards.get(item.id);
    cards.delete(item.id);
    if (current && previousProducts.get(item.id) === item) return;
    const template = document.createElement('template');
    template.innerHTML = card(item, index, current?.hidden ?? true);
    const next = template.content.firstElementChild;
    if (!current) {
      empty.before(next);
      return;
    }
    if (current.classList.contains('is-visible')) next.classList.add('is-visible');
    const focused = document.activeElement;
    const focusIndex = [...current.querySelectorAll('a')].indexOf(focused);
    current.replaceWith(next);
    if (focusIndex >= 0) next.querySelectorAll('a')[focusIndex]?.focus({preventScroll:true});
  });
  cards.forEach(entry => entry.remove());
  searchIndex = catalogSearchIndex();
  results(false);
  observe();
}
function mount(el,id,initialCategory='',inquiry=false){
  unmount();
  host=el;
  activeItem=id;
  cmsDetail=inquiry;
  displayedCatalog=visibleCatalog(configuredCatalog());
  requestedCategory=initialCategory;
  if (initialCategory && (categoryChoices().includes(initialCategory) || stockCategoryChoices.includes(initialCategory))) {
    category = initialCategory;
    requestedCategory = '';
  }
  if (inquiry) renderPublishedDetail();
  else {
    host.innerHTML=id?productMarkup(id):catalogMarkup();
    if (id && displayedProduct(id)) recordVisibleProduct(id);
    if (!id) void storeGrowth().then(tracking => tracking?.rememberStoreArrival());
  }
  searchIndex = id || inquiry ? new Map() : catalogSearchIndex();
  categoryIntake ??= import('/concept-02/intake.mjs?v=4').then(({ready, configuration}) => {
    intakeConfiguration = configuration;
    return ready;
  }).then(refreshPublished).catch(() => {});
  if (standalone) {
    if (!id && !inquiry) stopProjectCategories = mountProjectCategories(el);
    const controls = [...el.querySelectorAll('.market-card-glass, .market-glass-surface')];
    import('/concept-02/glass-action.mjs?v=1').then(({glassActionContent}) => {
      if (host !== el) return;
      el.querySelectorAll('.market-collection-action').forEach(button => {
        const icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${collectionTopics[button.dataset.collection].icon}</svg>`;
        button.innerHTML = glassActionContent(button.textContent,icon);
      });
      const kaiIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.2-3.6A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8 11.5h.01m4 0h.01m4 0h.01" stroke-width="2.25"/></svg>';
      el.querySelectorAll('[data-ask-kai-category]').forEach(button => {
        button.innerHTML = glassActionContent(button.textContent,kaiIcon);
      });
    }).catch(() => {});
    const tabs = el.querySelector('.market-faq-switch');
    if (tabs) {
      renderFaqPanel();
      if (!window.ConceptFAQ) {
        import('/kaviyan-concept/faq.js?revision=store-accordion').then(() => {
          if (host === el && tabs.isConnected) renderFaqPanel();
        }).catch(() => {});
      }
      import('/concept-02/connect-switch.mjs?v=stable-tabs').then(({mountConnectSwitchLens}) => {
        if (host !== el || !tabs.isConnected) return;
        faqLens = mountConnectSwitchLens(tabs, () => tabs.querySelector('[aria-selected="true"]'));
        faqLens.position();
      }).catch(() => {});
      document.addEventListener('click', closeGlassFilters);
    }
    import('/concept-02/clear-glass.mjs?v=4').then(({mountClearGlass}) => {
      clearStoreLenses.push(...controls.filter(control => control.isConnected).map(mountClearGlass));
    }).catch(() => {});
  }
  if (id && !inquiry && window.AspectlyCheckout) {
    const item = displayedProduct(id);
    if (item) {
      window.AspectlyCheckout.mountFAQ(host, stockContent(item));
      if (item.seoTitle || item.summary || item.body) productMetadata(item);
    }
  }
  host.addEventListener('click',handleClick);host.addEventListener('input',handleInput);host.addEventListener('compositionend',handleInput);host.addEventListener('change',handleChange);host.addEventListener('keydown',handleKey);if(!id&&!inquiry){stopSpotlight=startSpotlight(host.querySelector('.market-spotlight'),publishedSpotlight());host.querySelectorAll('[data-market-filter]').forEach(x=>x.value=({platform,category,type})[x.dataset.marketFilter]);results()}observe();}
function handleInput(e) {
  if (!e.target.matches('[data-market-search]') || e.isComposing) return;
  query = e.target.value;
  results();
  clearTimeout(settledSearchTimer);
  const term = query.trim();
  if (!e.isTrusted || term.length < 3 || !/\p{L}/u.test(term)) return;
  const mountedHost = host;
  settledSearchTimer = setTimeout(async () => {
    const [tracking] = await Promise.all([storeGrowth(), window.YasinCMS?.ready, categoryIntake]);
    if (host === mountedHost && host?.isConnected && query.trim() === term
      && host.querySelector('.market-empty:not([hidden])')) tracking?.recordZeroSearch(term);
  }, 900);
}
function updateFilter(key, value) {
  if (key === 'platform') platform = value;
  if (key === 'category') {
    category = value;
    requestedCategory = '';
  }
  if (key === 'type') type = value;
  results();
}
function handleChange(e) {
  if (e.target.matches('[data-reference-path]')) {
    const link=host.querySelector('[data-reference-enquiry]');
    if (link) link.href=e.target.value==='brand'?link.dataset.brandUrl:link.dataset.referenceUrl;
    return;
  }
  if (e.target.matches('[data-market-filter]')) updateFilter(e.target.dataset.marketFilter, e.target.value);
}
function handleKey(e){
  const filter = e.target.closest('.market-filter');
  if (filter?.open && e.key === 'Escape') {
    e.preventDefault();
    filter.open = false;
    filter.querySelector('summary').focus({preventScroll: true});
    return;
  }
  if(!e.target.matches('[data-faq-tab]')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=[...host.querySelectorAll('[data-faq-tab]')],i=tabs.indexOf(e.target);const delta=(e.key==='ArrowRight'?1:-1)*(getComputedStyle(e.target.parentElement).direction==='rtl'?-1:1);const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+delta+tabs.length)%tabs.length;tabs[n].click();tabs[n].focus()}
function unmount(){stopProjectCategories?.();stopProjectCategories=undefined;clearTimeout(loadMoreTimer);clearTimeout(settledSearchTimer);clearStoreLenses.forEach(cleanup => cleanup?.());clearStoreLenses = [];faqLens?.destroy();faqLens = undefined;document.removeEventListener('click', closeGlassFilters);stopSpotlight?.();stopSpotlight=null;observer?.disconnect();if(host){host.removeEventListener('click',handleClick);host.removeEventListener('input',handleInput);host.removeEventListener('compositionend',handleInput);host.removeEventListener('change',handleChange);host.removeEventListener('keydown',handleKey)}host=undefined;if(modal?.open)modal.close();}
window.addEventListener?.('yasin-cms-ready', refreshPublished);
window.addEventListener?.('yasin-intake-config-change', refreshPublished);
window.PortfolioStore=Object.freeze({mount,unmount,catalog,productFrames,product:displayedProduct,refreshPublished});
})();

