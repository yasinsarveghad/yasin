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

const referenceRecords = [{"id":"framer-nouva","name":"Nouva","category":"SaaS","platform":"Framer","creator":"Kadir Calik","marketplace":"https://www.framer.com/marketplace/templates/nouva/","preview":"https://nouva-template.framer.website","niche":{"en":"AI SaaS","fa":"نوشتن و بهره‌وری","es":"Producto de escritura y productividad con IA","de":"KI-Produkt für Schreiben und Produktivität","ar":"منتج للكتابة والإنتاجية بالذكاء الاصطناعي","zh":"AI 写作和效率工具","zh-TW":"AI 寫作和效率工具"},"summary":{"en":"Launch an AI writing or productivity product with a cinematic product-led presentation and feature blocks.","fa":"قالب مناسب نوشتن و بهره‌وری؛ معرفی ابزار AI، کارت قابلیت‌ها و بلوک‌های نمایشی UI.","es":"Presentación de producto y bloques de funciones para herramientas de escritura o productividad con IA.","de":"Produktpräsentation und Funktionsblöcke für KI-Schreib- und Produktivitätstools.","ar":"عرض المنتج وميزاته لأدوات الكتابة والإنتاجية بالذكاء الاصطناعي.","zh":"用产品展示与功能模块介绍 AI 写作或效率工具。","zh-TW":"以產品展示與功能區塊介紹 AI 寫作或效率工具。"},"image":"/concept-02/store-assets/reference/framer-nouva.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-nouva-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/771c68e5-95fd-4ffd-9875-dc3422984931/019fc8eb-862c-73e7-9509-31c5fa2621d2.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-nouva-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/62914/nouva-OeQiWCl6fGvtG5ac1pzJBfQMpdSDCV","crop":false},{"path":"/concept-02/store-assets/reference/framer-nouva-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/771c68e5-95fd-4ffd-9875-dc3422984931/019fc8eb-862c-73e7-9509-31c5fa2621d2.png","crop":true}]},{"id":"framer-manufact","name":"Manufact","category":"Service","platform":"Framer","creator":"Salim from Webestica","marketplace":"https://www.framer.com/marketplace/templates/manufact/","preview":"https://manufact-wbs.framer.website","niche":{"en":"Industrial B2B","fa":"صنعت و تولید","es":"Fabricación industrial y negocios B2B","de":"Industriefertigung und B2B","ar":"التصنيع الصناعي والأعمال بين الشركات","zh":"工业制造与 B2B","zh-TW":"工業製造與 B2B"},"summary":{"en":"Showcase manufacturing services, capabilities and industrial projects through a professional B2B website.","fa":"قالب مناسب صنعت و تولید؛ نمایش تجهیزات و خدمات صنعتی، پروژه و تماس.","es":"Servicios industriales, capacidades de fabricación, proyectos y contacto comercial B2B.","de":"Industrieleistungen, Fertigungskapazitäten, Projekte und B2B-Anfragen.","ar":"الخدمات الصناعية وقدرات التصنيع والمشاريع وطلبات التواصل بين الشركات.","zh":"工业服务、制造能力、项目与 B2B 商务询价。","zh-TW":"工業服務、製造能力、專案與 B2B 商務詢價。"},"image":"/concept-02/store-assets/reference/framer-manufact.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-manufact-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58918/manufact-0hE4uHomrJ3LHKXiacAonblfPbCvm8","crop":false},{"path":"/concept-02/store-assets/reference/framer-manufact-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58918/manufact-YBgZeYiCA3lmavKh1ykSy58BJ7TFYM","crop":false},{"path":"/concept-02/store-assets/reference/framer-manufact-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58918/manufact-hQ1zLl5tJ469xzFZnmDlXEA8kwEeBu","crop":false}]},{"id":"framer-carina","name":"Carina","category":"E-Commerce","platform":"Framer","creator":"Oleksii Sandul","marketplace":"https://www.framer.com/marketplace/templates/carina/","preview":"https://carina-studio.framer.website","niche":{"en":"Furniture","fa":"فروشگاه دکور و مبلمان","es":"Mobiliario y decoración de interiores","de":"Möbel und Inneneinrichtung","ar":"الأثاث والديكور الداخلي","zh":"家具与室内装饰","zh-TW":"家具與室內裝飾"},"summary":{"en":"Display premium furniture and lifestyle products with a Shopify-connected storefront using Frameship; subscriptions and plugin are separate.","fa":"قالب مناسب فروشگاه دکور و مبلمان؛ کاتالوگ محصول و Shopify از طریق پلاگین Frameship؛ اشتراک‌ها جدا.","es":"Catálogo visual de mobiliario y productos de estilo de vida con navegación de tienda.","de":"Visueller Möbel- und Lifestyle-Katalog mit Shop-Navigation.","ar":"كتالوج بصري للأثاث ومنتجات نمط الحياة مع تصفح المتجر.","zh":"家具与生活用品的视觉目录和商店导航。","zh-TW":"家具與生活用品的視覺目錄和商店導覽。"},"image":"/concept-02/store-assets/reference/framer-carina.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-carina-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/57687/carina-D0pYJJbvDafGNArcTLNm7N0ZTVV4ku","crop":false},{"path":"/concept-02/store-assets/reference/framer-carina-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/57687/carina-LTCJYjXIAt4bk2pneDXTAgxzPLdEPD","crop":false},{"path":"/concept-02/store-assets/reference/framer-carina-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/57687/carina-tPvTxV5o1EkYnJB8usIQbe8YMUXQGN","crop":false}]},{"id":"framer-pilates","name":"Pilates","category":"Service","platform":"Framer","creator":"Wellness Studio","marketplace":"https://www.framer.com/marketplace/templates/pilates/","preview":"https://pilate.framer.website","niche":{"en":"Fitness","fa":"استودیو پیلاتس","es":"Estudio de pilates y fitness","de":"Pilates- und Fitnessstudio","ar":"استوديو بيلاتس ولياقة بدنية","zh":"普拉提与健身工作室","zh-TW":"皮拉提斯與健身工作室"},"summary":{"en":"Introduce a Pilates studio, classes and instructors, with clear booking and inquiry pathways.","fa":"قالب مناسب استودیو پیلاتس؛ معرفی کلاس‌ها و مربیان و درخواست رزرو.","es":"Clases, instructores y solicitudes de reserva para un estudio de pilates.","de":"Kurse, Trainer und Buchungsanfragen für ein Pilates-Studio.","ar":"حصص ومدربون وطلبات الحجز لاستوديو بيلاتس.","zh":"普拉提课程、教练与预约入口。","zh-TW":"皮拉提斯課程、教練與預約入口。"},"image":"/concept-02/store-assets/reference/framer-pilates.webp","visualKind":"live-pair","type":"Single page","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-pilates-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f48d4eaa-e5f6-4916-9db6-16f725b7addb/01a18c7c-da5e-753b-bde5-bd05455fa1d8.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-pilates-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/64821/pilates-ApYky9wHpjV3UYNvsiSFwXGNZE4jJM","crop":false},{"path":"/concept-02/store-assets/reference/framer-pilates-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f48d4eaa-e5f6-4916-9db6-16f725b7addb/01a18c7c-da5e-753b-bde5-bd05455fa1d8.jpg","crop":true}]},{"id":"framer-developer-template","name":"Developer Template","category":"Service","platform":"Framer","creator":"PRODIGI Studios","marketplace":"https://www.framer.com/marketplace/templates/developer-template/","preview":"https://haris-dev.framer.website","niche":{"en":"Developer","fa":"برنامه‌نویس","es":"Portafolio de desarrollador","de":"Entwicklerportfolio","ar":"معرض أعمال مطور برمجيات","zh":"开发者作品集","zh-TW":"開發者作品集"},"summary":{"en":"Present a software developer's skills, work and contact pathways with dedicated project pages.","fa":"قالب مناسب برنامه‌نویس؛ معرفی تخصص، صفحه Works و جزئیات پروژه.","es":"Habilidades de desarrollo, proyectos de software y contacto profesional.","de":"Entwicklerfähigkeiten, Softwareprojekte und beruflicher Kontakt.","ar":"مهارات التطوير ومشاريع البرمجيات والتواصل المهني.","zh":"开发技能、软件项目与专业联系。","zh-TW":"開發技能、軟體專案與專業聯絡。"},"image":"/concept-02/store-assets/reference/framer-developer-template.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-developer-template-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/cb110d9e-7a85-4ebb-b2c4-d8f2486d2e23/01a11afe-26be-7769-b165-bfda523f3e97.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-developer-template-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/cb110d9e-7a85-4ebb-b2c4-d8f2486d2e23/01a11afe-2e5f-7183-ac8f-2ed3e7e58be4.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-developer-template-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/cb110d9e-7a85-4ebb-b2c4-d8f2486d2e23/01a11afe-3798-72ee-ad29-0ea67db9e767.png","crop":false}]},{"id":"framer-clearpath","name":"ClearPath","category":"Service","platform":"Framer","creator":"Anton Drukarov","marketplace":"https://www.framer.com/marketplace/templates/clearpath/","preview":"https://clearpath-template.framer.website","niche":{"en":"Mental health","fa":"درمانگر و روان‌شناس","es":"Psicología y salud mental","de":"Psychologie und psychische Gesundheit","ar":"علم النفس والصحة النفسية","zh":"心理咨询与心理健康","zh-TW":"心理諮詢與心理健康"},"summary":{"en":"Present a therapy or mental-wellness practice with a calm, trustworthy layout and content management.","fa":"قالب مناسب درمانگر و روان‌شناس؛ خدمات درمانی، CMS داستان و بلاگ.","es":"Servicios de terapia y bienestar mental en una presentación tranquila y profesional.","de":"Therapie- und Mental-Wellness-Leistungen in einer ruhigen, professionellen Darstellung.","ar":"خدمات العلاج النفسي والعافية النفسية بتصميم هادئ ومهني.","zh":"以平静专业的设计展示心理治疗与健康服务。","zh-TW":"以平靜專業的設計展示心理治療與健康服務。"},"image":"/concept-02/store-assets/reference/framer-clearpath.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-clearpath-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/53653/clearpath-as0qTkX51A233O09b7U5ZHJTq3YgkI","crop":false},{"path":"/concept-02/store-assets/reference/framer-clearpath-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/53653/clearpath-YcqSC76Z3CbmcBi6UdGrAbMY6rfqLb","crop":false},{"path":"/concept-02/store-assets/reference/framer-clearpath-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/53653/clearpath-ERCAYFdRNnE7GaAtzZ5uHLq087IZjG","crop":false}]},{"id":"framer-oberon","name":"Oberon®","category":"SaaS","platform":"Framer","creator":"Tymofii Bak","marketplace":"https://www.framer.com/marketplace/templates/oberon/","preview":"https://oberon.framer.website","niche":{"en":"AI automation","fa":"خدمات فناوری","es":"Servicios de automatización e IA","de":"KI- und Automatisierungsdienste","ar":"خدمات الذكاء الاصطناعي والأتمتة","zh":"AI 与自动化服务","zh-TW":"AI 與自動化服務"},"summary":{"en":"Present an AI automation consultancy with service and industry pages, solutions and case studies.","fa":"قالب مناسب خدمات فناوری؛ راهکارها، صنایع، CMS کیس‌استادی.","es":"Páginas de servicios, sectores, soluciones y casos de estudio para consultoría de automatización.","de":"Service-, Branchen-, Lösungs- und Referenzseiten für KI-Automatisierungsberatung.","ar":"صفحات الخدمات والقطاعات والحلول ودراسات الحالة لاستشارات الأتمتة.","zh":"展示自动化咨询的服务、行业、解决方案和案例研究。","zh-TW":"展示自動化顧問的服務、產業、解決方案和案例研究。"},"image":"/concept-02/store-assets/reference/framer-oberon.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-oberon-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/ebaf78c9-2512-46d7-b33f-5cd3e97a4ed5/i81pndo8","crop":false},{"path":"/concept-02/store-assets/reference/framer-oberon-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/ebaf78c9-2512-46d7-b33f-5cd3e97a4ed5/01a2a450-5155-7179-bdc6-ab1d9a95d903.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-oberon-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/ebaf78c9-2512-46d7-b33f-5cd3e97a4ed5/3xcqvzcg","crop":false}]},{"id":"framer-fuse","name":"Fuse","category":"SaaS","platform":"Framer","creator":"Imran Khan","marketplace":"https://www.framer.com/marketplace/templates/fuse/","preview":"https://fuse-fintech.framer.website","niche":{"en":"Fintech","fa":"خدمات مالی","es":"Producto fintech y servicios financieros","de":"Fintech-Produkt und Finanzdienstleistungen","ar":"منتج تقني مالي وخدمات مالية","zh":"金融科技产品与金融服务","zh-TW":"金融科技產品與金融服務"},"summary":{"en":"Introduce a fintech product or financial platform with a structured, responsive product presentation.","fa":"قالب مناسب خدمات مالی؛ معرفی محصول مالی، بخش‌های محصول و سایت ریسپانسیو.","es":"Presentación estructurada de un producto fintech y sus funciones financieras.","de":"Strukturierte Präsentation eines Fintech-Produkts und seiner Finanzfunktionen.","ar":"عرض منظم لمنتج التقنية المالية وميزاته.","zh":"结构化展示金融科技产品与金融功能。","zh-TW":"結構化展示金融科技產品與金融功能。"},"image":"/concept-02/store-assets/reference/framer-fuse.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-fuse-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/bfaa0dfb-3797-4487-8c7e-4462418c03cf/01a01ffc-0df9-747f-a5e0-c1772bb912df.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-fuse-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/bfaa0dfb-3797-4487-8c7e-4462418c03cf/01a01ffc-268a-773c-9568-cf99878c7d4a.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-fuse-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/bfaa0dfb-3797-4487-8c7e-4462418c03cf/01a01ffc-0df9-747f-a5e0-c1772bb912df.png","crop":true}]},{"id":"framer-neurflo","name":"NeurFlo","category":"SaaS","platform":"Framer","creator":"Pixsellz","marketplace":"https://www.framer.com/marketplace/templates/neurflo/","preview":"https://neurflo.framer.ai","niche":{"en":"AI analytics","fa":"تحلیل داده","es":"Análisis de datos con IA","de":"KI-gestützte Datenanalyse","ar":"تحليل البيانات بالذكاء الاصطناعي","zh":"AI 数据分析","zh-TW":"AI 資料分析"},"summary":{"en":"Showcase an AI analytics or workflow tool through dashboard-style feature blocks and product storytelling.","fa":"قالب مناسب تحلیل داده؛ کارت داشبورد، نمایش workflow و قابلیت‌های محصول.","es":"Bloques de funciones inspirados en paneles de datos para presentar una herramienta de análisis o automatización.","de":"Dashboard-inspirierte Funktionsblöcke für Analyse- oder Automatisierungstools.","ar":"أقسام وظائف مستوحاة من لوحات البيانات لأدوات التحليل والأتمتة.","zh":"以仪表盘式功能模块展示分析或自动化工具。","zh-TW":"以儀表板式功能區塊展示分析或自動化工具。"},"image":"/concept-02/store-assets/reference/framer-neurflo.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-neurflo-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e84c38af-d724-45da-ab04-9b8dbd63d3ef/5iqnkynr","crop":false},{"path":"/concept-02/store-assets/reference/framer-neurflo-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e84c38af-d724-45da-ab04-9b8dbd63d3ef/x7h0tg0d","crop":false},{"path":"/concept-02/store-assets/reference/framer-neurflo-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e84c38af-d724-45da-ab04-9b8dbd63d3ef/dfkmla9o","crop":false}]},{"id":"framer-appdrop","name":"AppDrop","category":"SaaS","platform":"Framer","creator":"Zain Malik","marketplace":"https://www.framer.com/marketplace/templates/appdrop/","preview":"https://appdrop.framer.website","niche":{"en":"Mobile App","fa":"اپلیکیشن","es":"Presentación de una aplicación móvil","de":"Mobil-App präsentieren","ar":"عرض تطبيق للهواتف المحمولة","zh":"移动应用展示","zh-TW":"行動應用展示"},"summary":{"en":"Promote a mobile app through a dedicated landing page, feature highlights and download calls to action.","fa":"قالب مناسب اپلیکیشن؛ صفحه معرفی اپ، ویژگی‌ها و CTA دانلود.","es":"Página de presentación de la app, ventajas y llamadas a la descarga.","de":"App-Landingpage mit Funktionen, Vorteilen und Download-Aufrufen.","ar":"صفحة تقديم التطبيق مع الميزات وفوائد الاستخدام وروابط التنزيل.","zh":"应用落地页、功能优势与下载入口。","zh-TW":"應用程式登陸頁、功能優勢與下載入口。"},"image":"/concept-02/store-assets/reference/framer-appdrop.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-appdrop-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60661/appdrop-KRDI3IDgzGLdy4oeqVnSiLjiBpgf5p","crop":false},{"path":"/concept-02/store-assets/reference/framer-appdrop-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60661/appdrop-sxui2l78i0IhfcAgCirzB489qdlwSP","crop":false},{"path":"/concept-02/store-assets/reference/framer-appdrop-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60661/appdrop-qgoMbhtKf2oO1PYvCeo61K4ic4r8mi","crop":false}]},{"id":"framer-consulta","name":"Consulta","category":"Service","platform":"Framer","creator":"Sam Hills","marketplace":"https://www.framer.com/marketplace/templates/consulta/","preview":"https://consulta-template.framer.website","niche":{"en":"Consulting","fa":"مشاوره کسب‌وکار","es":"Consultoría empresarial","de":"Unternehmensberatung","ar":"استشارات الأعمال","zh":"企业咨询","zh-TW":"企業顧問"},"summary":{"en":"Present consulting services, expertise, client work and articles with a clear inquiry path.","fa":"قالب مناسب مشاوره کسب‌وکار؛ خدمات، کیس‌استادی، Journal و درخواست همکاری.","es":"Servicios de consultoría, experiencia, proyectos, artículos y contacto.","de":"Beratungsleistungen, Expertise, Projekte, Artikel und Kontakt.","ar":"خدمات الاستشارات والخبرة والمشاريع والمقالات والتواصل.","zh":"咨询服务、专业经验、项目、文章与联系入口。","zh-TW":"顧問服務、專業經驗、專案、文章與聯絡入口。"},"image":"/concept-02/store-assets/reference/framer-consulta.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-consulta-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/fa2369bc-0502-46e7-9ab7-39a14e15b764/dhwuh0sx","crop":false},{"path":"/concept-02/store-assets/reference/framer-consulta-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/fa2369bc-0502-46e7-9ab7-39a14e15b764/nhjf8gvj","crop":false},{"path":"/concept-02/store-assets/reference/framer-consulta-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/fa2369bc-0502-46e7-9ab7-39a14e15b764/a4b6kmsz","crop":false}]},{"id":"framer-lexexge","name":"LexExge","category":"Service","platform":"Framer","creator":"Artificer Design Agency LLC","marketplace":"https://www.framer.com/marketplace/templates/lexexge/","preview":"https://lexedge.framer.website","niche":{"en":"Legal","fa":"وکیل و دفتر حقوقی","es":"Bufete de abogados y servicios jurídicos","de":"Anwaltskanzlei und Rechtsdienstleistungen","ar":"مكتب محاماة وخدمات قانونية","zh":"律师事务所与法律服务","zh-TW":"律師事務所與法律服務"},"summary":{"en":"Introduce a legal practice, its services, team and contact pathways with a professional presentation.","fa":"قالب مناسب وکیل و دفتر حقوقی؛ صفحات خدمات حقوقی، معرفی تیم و تماس.","es":"Presentación del bufete, áreas de práctica, equipo y solicitud de consulta.","de":"Kanzleiprofil, Rechtsgebiete, Team und Beratungsanfrage.","ar":"التعريف بمكتب المحاماة ومجالات العمل والفريق وطلب الاستشارة.","zh":"律所介绍、业务领域、团队与咨询预约。","zh-TW":"律所介紹、業務領域、團隊與諮詢預約。"},"image":"/concept-02/store-assets/reference/framer-lexexge.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-lexexge-detail-1.webp","source":"https://image.mux.com/Z28U3w00vM6MdP1hkMiMETCKcIaUr01TLES8iYXd2MKVU/thumbnail.webp?time=77.55","crop":false},{"path":"/concept-02/store-assets/reference/framer-lexexge-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/efdb59bf-1cf5-40ab-aa7a-6ef399df96c6/01a0faed-64c5-73c9-a19f-2d12a9b344cb.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-lexexge-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/efdb59bf-1cf5-40ab-aa7a-6ef399df96c6/01a0faed-64da-7548-b72e-60b7efde0ed7.png","crop":false}]},{"id":"framer-clenybuz","name":"Clenybuz","category":"Service","platform":"Framer","creator":"R.k Abir","marketplace":"https://www.framer.com/marketplace/templates/clenybuz/","preview":"https://clenybuz.framer.website","niche":{"en":"Home services","fa":"نظافت","es":"Servicios de limpieza y mantenimiento","de":"Reinigungs- und Haushaltsdienste","ar":"خدمات التنظيف والصيانة المنزلية","zh":"清洁与家居服务","zh-TW":"清潔與居家服務"},"summary":{"en":"Present cleaning and home-service offerings with a clear path to request a quote or service.","fa":"قالب مناسب نظافت؛ خدمات نظافت و مسیر ثبت درخواست.","es":"Servicios de limpieza, información de confianza y solicitudes de presupuesto.","de":"Reinigungsleistungen, Vertrauensinformationen und Angebotsanfragen.","ar":"خدمات التنظيف ومعلومات الثقة وطلبات عروض الأسعار.","zh":"清洁服务、信任信息与报价申请。","zh-TW":"清潔服務、信任資訊與報價申請。"},"image":"/concept-02/store-assets/reference/framer-clenybuz.webp","visualKind":"creator","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-clenybuz-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/d82bbad9-24f2-4b22-8848-30322b938a14/01a0a603-1a6d-769c-8828-a870279b4ce7.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-clenybuz-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/d82bbad9-24f2-4b22-8848-30322b938a14/01a0a602-e65a-714c-98f4-db4527b93650.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-clenybuz-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/d82bbad9-24f2-4b22-8848-30322b938a14/01a0a602-e65a-714c-98f4-db4527b93650.png","crop":true}]},{"id":"framer-scissor","name":"Scissor","category":"Service","platform":"Framer","creator":"TechUptodate","marketplace":"https://www.framer.com/marketplace/templates/scissor/","preview":"https://scissor.framer.website","niche":{"en":"Salon","fa":"سالن زیبایی","es":"Salón de belleza y peluquería","de":"Friseur- und Schönheitssalon","ar":"صالون تجميل وتصفيف الشعر","zh":"美容美发沙龙","zh-TW":"美容美髮沙龍"},"summary":{"en":"Show salon services, stylist profiles and pricing, then guide visitors to a booking request.","fa":"قالب مناسب سالن زیبایی؛ قیمت خدمات، صفحه آرایشگر و فرم رزرو.","es":"Servicios del salón, estilistas, precios y solicitud de cita.","de":"Salonleistungen, Stylisten, Preise und Terminanfragen.","ar":"خدمات الصالون والمصففون والأسعار وطلبات الحجز.","zh":"沙龙服务、造型师、价格与预约。","zh-TW":"沙龍服務、造型師、價格與預約。"},"image":"/concept-02/store-assets/reference/framer-scissor.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-scissor-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9c150c6e-be19-4cfe-a82c-d6aea23c13c9/01a15e58-eb67-7170-9b32-2d0cb7a0704f.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-scissor-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9c150c6e-be19-4cfe-a82c-d6aea23c13c9/01a15e58-ea4f-70cc-b7ab-f45eab1464d9.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-scissor-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9c150c6e-be19-4cfe-a82c-d6aea23c13c9/01a15e58-ea7b-7569-acc2-ae4bc45dc9ce.jpg","crop":false}]},{"id":"framer-onething","name":"OneThing","category":"E-Commerce","platform":"Framer","creator":"Adheeb Hameed","marketplace":"https://www.framer.com/marketplace/templates/onething/","preview":"https://onething.framer.ai","niche":{"en":"Single product","fa":"فروش تک‌محصول","es":"Tienda de un solo producto","de":"Einzelprodukt-Shop","ar":"متجر لمنتج واحد","zh":"单品商店","zh-TW":"單品商店"},"summary":{"en":"Launch a focused single-product storefront with a product story and purchase call to action.","fa":"قالب مناسب فروش تک‌محصول؛ صفحه فروش متمرکز بر یک کالا و CTA خرید.","es":"Tienda de un producto centrada en su historia, ventajas y conversión.","de":"Einzelprodukt-Shop mit Produktgeschichte, Vorteilen und Kaufaufruf.","ar":"متجر منتج واحد يركز على قصته وفوائده ودعوة الشراء.","zh":"聚焦单品故事、优势与转化。","zh-TW":"聚焦單品故事、優勢與轉換。"},"image":"/concept-02/store-assets/reference/framer-onething.webp","visualKind":"live-pair","type":"Single page","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-onething-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/62140/onething-41ahmUXT4kFhKA8dYCJIdYbjiBj6vG","crop":false},{"path":"/concept-02/store-assets/reference/framer-onething-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/62140/onething-zZfzMxTv1W12UdmUUELQEYpONB1IYx","crop":false},{"path":"/concept-02/store-assets/reference/framer-onething-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/62140/onething-ntPzQTo42PQc15CI7zsxhxdNvOTSWF","crop":false}]},{"id":"framer-luts-lab","name":"LUTs Lab","category":"E-Commerce","platform":"Framer","creator":"Thanh Tran","marketplace":"https://www.framer.com/marketplace/templates/luts-lab/","preview":"https://luts-lab.framer.website","niche":{"en":"Digital goods","fa":"فروش فایل دیجیتال","es":"Tienda de recursos digitales","de":"Shop für digitale Ressourcen","ar":"متجر للموارد الرقمية","zh":"数字资源商店","zh-TW":"數位資源商店"},"summary":{"en":"Showcase and sell digital presets or LUTs through a visual gallery and product-focused pages.","fa":"قالب مناسب فروش فایل دیجیتال؛ پیش‌نمایش LUTها، گالری و عرضه محصولات دیجیتال.","es":"Galería de presets y LUT, detalles de producto y presentación de recursos digitales.","de":"Galerie für Presets und LUTs, Produktdetails und digitale Ressourcen.","ar":"معرض الإعدادات المسبقة وLUT وتفاصيل المنتجات والموارد الرقمية.","zh":"预设与 LUT 画廊、产品详情和数字资源。","zh-TW":"預設與 LUT 圖庫、產品詳情和數位資源。"},"image":"/concept-02/store-assets/reference/framer-luts-lab.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-luts-lab-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/64497/luts-lab-x77w4yRbDEL772PBM6ohMbrMBI7MqG","crop":false},{"path":"/concept-02/store-assets/reference/framer-luts-lab-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/64497/luts-lab-CeVFnipblgNYjt0Xn3asgAlnBmwjEs","crop":false},{"path":"/concept-02/store-assets/reference/framer-luts-lab-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/64497/luts-lab-14R2AwyE1btuGD46FBRuDjCesvzbYX","crop":false}]},{"id":"framer-ondine","name":"Ondine","category":"E-Commerce","platform":"Framer","creator":"Mirjalol Tilavov","marketplace":"https://www.framer.com/marketplace/templates/ondine/","preview":"https://ondine.framer.website","niche":{"en":"Skincare","fa":"فروشگاه محصولات زیبایی","es":"Marca de cosmética y cuidado de la piel","de":"Kosmetik- und Hautpflegemarke","ar":"علامة تجارية لمستحضرات التجميل والعناية بالبشرة","zh":"护肤与美容品牌","zh-TW":"護膚與美容品牌"},"summary":{"en":"Present a skincare or cosmetics catalog with CMS-driven product pages, filters and before/after visuals.","fa":"قالب مناسب فروشگاه محصولات زیبایی؛ CMS محصول، جستجو، فیلتر و نمایش قبل/بعد.","es":"Catálogo de cosmética con páginas de producto, filtros y comparación visual.","de":"Kosmetikkatalog mit Produktseiten, Filtern und visuellen Vergleichen.","ar":"كتالوج مستحضرات التجميل مع صفحات المنتجات والفلاتر والمقارنات البصرية.","zh":"护肤目录、产品页、筛选和视觉对比。","zh-TW":"護膚目錄、產品頁、篩選和視覺對比。"},"image":"/concept-02/store-assets/reference/framer-ondine.webp","visualKind":"creator","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-ondine-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/555621ea-5ed8-4c46-8a27-0c8ee0895e5e/01a21778-3ea5-744c-8053-71b5011df5dd.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-ondine-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/555621ea-5ed8-4c46-8a27-0c8ee0895e5e/01a21778-3eb4-729c-9c03-126327b693b9.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-ondine-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/555621ea-5ed8-4c46-8a27-0c8ee0895e5e/01a21778-3ec7-70a3-a43c-86419f64122a.png","crop":false}]},{"id":"framer-studio222","name":"Studio222","category":"E-Commerce","platform":"Framer","creator":"Mainnet Design","marketplace":"https://www.framer.com/marketplace/templates/studio222/","preview":"https://s222.framer.ai","niche":{"en":"Fashion","fa":"برند پوشاک","es":"Marca de moda y ropa","de":"Mode- und Bekleidungsmarke","ar":"علامة تجارية للأزياء والملابس","zh":"时装与服饰品牌","zh-TW":"時裝與服飾品牌"},"summary":{"en":"Show fashion collections and product imagery with an editorial storefront layout.","fa":"قالب مناسب برند پوشاک؛ نمایش مجموعه‌های مد و محصولات؛ اتصال خرید نیازمند بررسی.","es":"Colecciones de moda e imágenes de producto con un estilo editorial.","de":"Modekollektionen und Produktbilder mit redaktionellem Layout.","ar":"مجموعات الأزياء وصور المنتجات بتصميم تحريري.","zh":"以编辑风格展示时装系列和产品图片。","zh-TW":"以編輯風格展示時裝系列和產品圖片。"},"image":"/concept-02/store-assets/reference/framer-studio222.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-studio222-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/46580/th-min-kFxpzeWcCjLz5Q7G7RyA5SlF11vKiB.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-studio222-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/46580/s2-min-OjWApS0qzvf8EtShowVwmjrR3LW6BB.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-studio222-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/46580/s1-min-VzA2o0ju9oy91zOHUZIViIKRCloJ0H.jpg","crop":false}]},{"id":"framer-holistic","name":"Holistic","category":"Service","platform":"Framer","creator":"Hamza Ehsan","marketplace":"https://www.framer.com/marketplace/templates/holistic/","preview":"https://holistic.framer.media","niche":{"en":"Wellness","fa":"کوچ سلامت","es":"Bienestar y asesoramiento de salud","de":"Wellness und Gesundheitscoaching","ar":"العافية والإرشاد الصحي","zh":"健康与生活方式指导","zh-TW":"健康與生活方式指導"},"summary":{"en":"Present wellness services and expertise in an eight-page responsive website.","fa":"قالب مناسب کوچ سلامت؛ ساختار هشت صفحه برای معرفی خدمات و محتوا.","es":"Servicios de bienestar, experiencia profesional y contenido de salud.","de":"Wellness-Angebote, berufliche Expertise und Gesundheitsinhalte.","ar":"خدمات العافية والخبرة المهنية ومحتوى الصحة.","zh":"健康服务、专业经验与健康内容。","zh-TW":"健康服務、專業經驗與健康內容。"},"image":"/concept-02/store-assets/reference/framer-holistic.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-holistic-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58974/holistic-ibtQFQVymBa3yNoRrO3IwkKJRHSxCT","crop":false},{"path":"/concept-02/store-assets/reference/framer-holistic-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58974/holistic-l4txAdvZldiOGBVjCKI473jG93ZPIG","crop":false},{"path":"/concept-02/store-assets/reference/framer-holistic-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/58974/holistic-Tfz3aPWz3cBCSy4I8KxeinaASO6Z8I","crop":false}]},{"id":"framer-vitala-clinic","name":"Vitala Clinic","category":"Service","platform":"Framer","creator":"Andrei Alba","marketplace":"https://www.framer.com/marketplace/templates/vitala-clinic/","preview":"https://vitala-clinic.framer.website","niche":{"en":"Medical","fa":"درمانگاه و کلینیک","es":"Clínica y servicios médicos","de":"Klinik und medizinische Dienstleistungen","ar":"عيادة وخدمات طبية","zh":"诊所与医疗服务","zh-TW":"診所與醫療服務"},"summary":{"en":"Build a clinic showcase with specialties, physician profiles, locations, journal and appointment-request forms.","fa":"قالب مناسب درمانگاه و کلینیک؛ پزشکان، تخصص، مکان، فرم‌های رزرو نمایشی و ۹ CMS.","es":"Especialidades, médicos, sedes, artículos y solicitud de cita.","de":"Fachgebiete, Ärzte, Standorte, Artikel und Terminanfragen.","ar":"التخصصات والأطباء والفروع والمقالات وطلبات المواعيد.","zh":"专科、医生、院区、文章与预约申请。","zh-TW":"專科、醫師、院區、文章與預約申請。"},"image":"/concept-02/store-assets/reference/framer-vitala-clinic.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-vitala-clinic-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/1f9a2130-1718-490a-97cb-bf94c3897a39/01a24b7f-20aa-71df-b2e6-280c7aecde83.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-vitala-clinic-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/1f9a2130-1718-490a-97cb-bf94c3897a39/01a24b7f-3cbb-7405-9b3e-c014437d18b4.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-vitala-clinic-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/1f9a2130-1718-490a-97cb-bf94c3897a39/01a24b7f-5856-72c9-aabc-dac7fd353a20.png","crop":false}]},{"id":"framer-ambience","name":"Ambience","category":"Service","platform":"Framer","creator":"Dario Volkmann","marketplace":"https://www.framer.com/marketplace/templates/ambience/","preview":"https://ambience.framer.website","niche":{"en":"Real estate","fa":"مشاور املاک","es":"Agencia inmobiliaria","de":"Immobilienmakler","ar":"وكالة عقارية","zh":"房地产中介","zh-TW":"房地產仲介"},"summary":{"en":"Present a real-estate business and property projects in a polished visual portfolio.","fa":"قالب مناسب مشاور املاک؛ نمایش پروژه‌ها و ملک‌ها، طرح قابل شخصی‌سازی.","es":"Portafolio visual de negocios inmobiliarios y proyectos de propiedades.","de":"Visuelles Portfolio für Immobilienunternehmen und Immobilienprojekte.","ar":"معرض أعمال بصري للشركات العقارية ومشاريع العقارات.","zh":"房地产企业和物业项目视觉作品集。","zh-TW":"房地產企業和物業專案視覺作品集。"},"image":"/concept-02/store-assets/reference/framer-ambience.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-ambience-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9520ee2b-28d9-40b4-912d-3fcb20b3c954/01a06ce3-898f-7559-a38a-b82699228cfe.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-ambience-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/50693/ambience-vhSAqmYKsU1rseb0mz9cL1sHGQPgMY","crop":false},{"path":"/concept-02/store-assets/reference/framer-ambience-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/50693/ambience-0rAdu1ZWrENYoGn0NIrwteEwWCvA8x","crop":false}]},{"id":"framer-solenne","name":"Solenne","category":"Service","platform":"Framer","creator":"Salahudeen Ahmad Idowu","marketplace":"https://www.framer.com/marketplace/templates/solenne/","preview":"https://solenne.framer.website","niche":{"en":"Property listings","fa":"املاک لوکس","es":"Inmuebles de lujo y propiedades","de":"Luxusimmobilien und Angebote","ar":"العقارات الفاخرة وعروضها","zh":"高端房地产与物业","zh-TW":"高端房地產與物業"},"summary":{"en":"Showcase premium properties with listing and detail pages, galleries and lead forms.","fa":"قالب مناسب املاک لوکس؛ فهرست و جزئیات ملک، گالری و فرم لید.","es":"Listados de propiedades premium, fichas, galerías y formularios de contacto.","de":"Premium-Immobilienangebote, Detailseiten, Galerien und Kontaktformulare.","ar":"عروض العقارات الفاخرة وصفحات التفاصيل والمعارض ونماذج التواصل.","zh":"高端房产列表、详情、图库和咨询表单。","zh-TW":"高端房產列表、詳情、圖庫和諮詢表單。"},"image":"/concept-02/store-assets/reference/framer-solenne.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-solenne-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e3c3fb71-b51f-4b9a-b2eb-a6bc9b05faf5/01a1880b-669b-705f-8c9b-b4d22215d4d4.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-solenne-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e3c3fb71-b51f-4b9a-b2eb-a6bc9b05faf5/01a1880b-6699-769b-880e-70d5b25b3dc5.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-solenne-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/e3c3fb71-b51f-4b9a-b2eb-a6bc9b05faf5/01a1880b-66d9-7023-8572-0e0f406c1be1.png","crop":false}]},{"id":"framer-resido","name":"Resido","category":"Service","platform":"Framer","creator":"Aureus.Design","marketplace":"https://www.framer.com/marketplace/templates/resido/","preview":"https://resido.framer.website","niche":{"en":"Property developer","fa":"توسعه‌دهنده ملک","es":"Promoción inmobiliaria","de":"Immobilienentwicklung","ar":"التطوير العقاري","zh":"房地产开发","zh-TW":"房地產開發"},"summary":{"en":"Present property-development or renovation projects with integrated project and blog CMS.","fa":"قالب مناسب توسعه‌دهنده ملک؛ CMS پروژه‌ها و بلاگ؛ معرفی ساخت/نوسازی.","es":"Proyectos de promoción o renovación de inmuebles con contenido de proyectos y blog.","de":"Immobilienentwicklungs- oder Renovierungsprojekte mit Projekt- und Blog-Inhalten.","ar":"مشاريع التطوير أو التجديد العقاري مع محتوى المشاريع والمدونة.","zh":"房地产开发或改造项目与项目内容和博客。","zh-TW":"房地產開發或改造專案與專案內容和部落格。"},"image":"/concept-02/store-assets/reference/framer-resido.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-resido-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60248/resido-PFHKkGiTMBlLu0FzHjaAXiQqXulW1E","crop":false},{"path":"/concept-02/store-assets/reference/framer-resido-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60248/resido-NbCAZrVa9rd49hWgwumTFmUzg2vuIf","crop":false},{"path":"/concept-02/store-assets/reference/framer-resido-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/60248/resido-SO5CRPVy9WbH0oF8DNW7d0Pt67PG0C","crop":false}]},{"id":"framer-strukt","name":"STRUKT","category":"Service","platform":"Framer","creator":"Flowmance","marketplace":"https://www.framer.com/marketplace/templates/strukt/","preview":"https://strukt-template.framer.website","niche":{"en":"Construction","fa":"پیمانکار","es":"Construcción y contratistas","de":"Bauunternehmen und Bauleistungen","ar":"شركات البناء والمقاولات","zh":"建筑与承包服务","zh-TW":"建築與承包服務"},"summary":{"en":"Showcase contractor services, projects and updates and guide visitors to estimate requests.","fa":"قالب مناسب پیمانکار؛ خدمات، پروژه‌ها، نیوز CMS و درخواست برآورد.","es":"Servicios de construcción, proyectos, novedades y solicitudes de presupuesto.","de":"Bauleistungen, Projekte, Neuigkeiten und Angebotsanfragen.","ar":"خدمات البناء والمشاريع والأخبار وطلبات عروض الأسعار.","zh":"建筑服务、项目、动态与估价申请。","zh-TW":"建築服務、專案、動態與估價申請。"},"image":"/concept-02/store-assets/reference/framer-strukt.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-strukt-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/5a8fe6df-024d-4c89-8b1a-570e37bcbe89/01a174a8-d63d-7121-a838-f01a4e487d56.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-strukt-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/5a8fe6df-024d-4c89-8b1a-570e37bcbe89/01a174a8-d64e-749b-a22f-960995a06677.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-strukt-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/5a8fe6df-024d-4c89-8b1a-570e37bcbe89/01a174a8-d65c-7732-ada7-40350c28153f.jpg","crop":false}]},{"id":"framer-asterre","name":"Asterre","category":"Service","platform":"Framer","creator":"NutsDev","marketplace":"https://www.framer.com/marketplace/templates/asterre/","preview":"https://asterre.framer.website","niche":{"en":"Boutique hotel","fa":"هتل و اقامتگاه","es":"Hotel boutique y alojamiento","de":"Boutiquehotel und Unterkunft","ar":"فندق بوتيك وإقامة","zh":"精品酒店与住宿","zh-TW":"精品飯店與住宿"},"summary":{"en":"Present a boutique hotel or retreat with property imagery and a clear reservation inquiry path.","fa":"قالب مناسب هتل و اقامتگاه؛ معرفی اقامتگاه، تجربه و CTA درخواست رزرو.","es":"Imágenes del alojamiento, experiencia del huésped y consulta de reserva.","de":"Unterkunftsbilder, Gästeerlebnis und Reservierungsanfrage.","ar":"صور الإقامة وتجربة النزيل وطلبات الحجز.","zh":"住宿图片、宾客体验与预订咨询。","zh-TW":"住宿圖片、賓客體驗與預訂諮詢。"},"image":"/concept-02/store-assets/reference/framer-asterre.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-asterre-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/4b25900a-f920-4deb-8c53-760a3b72d42c/01a05d15-0f00-766c-b572-0eb8aca463bd.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-asterre-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/4b25900a-f920-4deb-8c53-760a3b72d42c/01a05d15-0ed3-72c0-9f4b-8a7f3a7f44f8.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-asterre-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/4b25900a-f920-4deb-8c53-760a3b72d42c/01a05d15-0eb0-7545-bca9-5904d543a7dc.jpg","crop":false}]},{"id":"framer-bramble","name":"BRAMBLE","category":"Service","platform":"Framer","creator":"Dan Marek","marketplace":"https://www.framer.com/marketplace/templates/bramble/","preview":"https://bramble.framer.website","niche":{"en":"Restaurant","fa":"رستوران","es":"Restaurante y gastronomía","de":"Restaurant und Gastronomie","ar":"مطعم ومأكولات","zh":"餐厅与餐饮","zh-TW":"餐廳與餐飲"},"summary":{"en":"Present a restaurant menu, ambience, events and reservation calls to action.","fa":"قالب مناسب رستوران؛ منو، رویدادها، تصاویر فضا و رزرو.","es":"Menú, ambiente del restaurante, eventos y reserva.","de":"Speisekarte, Restaurantambiente, Veranstaltungen und Reservierung.","ar":"قائمة الطعام والأجواء والفعاليات والحجز.","zh":"餐厅菜单、氛围、活动与预订。","zh-TW":"餐廳菜單、氛圍、活動與預訂。"},"image":"/concept-02/store-assets/reference/framer-bramble.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-bramble-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/45494/bramble-qSA8ofCjpta9RB93zlgio3PHr0SJb5","crop":false},{"path":"/concept-02/store-assets/reference/framer-bramble-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/45494/bramble-dXBr2if1sODe8B2GyHD8la7LqIvjWo","crop":false},{"path":"/concept-02/store-assets/reference/framer-bramble-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/45494/bramble-0KRTvaoNShGCE6tSlR6t7KuQKUjXXJ","crop":false}]},{"id":"framer-moka-cafe","name":"MOKA Cafe","category":"Service","platform":"Framer","creator":"Ambie","marketplace":"https://www.framer.com/marketplace/templates/moka-cafe/","preview":"https://cafe-moka.framer.website","niche":{"en":"Cafe","fa":"کافی‌شاپ و رستری","es":"Cafetería y tostadora de café","de":"Café und Kaffeerösterei","ar":"مقهى ومحمصة قهوة","zh":"咖啡馆与烘焙坊","zh-TW":"咖啡館與烘焙坊"},"summary":{"en":"Showcase a café or roastery with a CMS menu, brand story, space and table-booking section.","fa":"قالب مناسب کافی‌شاپ و رستری؛ منو CMS، فضای کافه، Merch و Book a Table.","es":"Menú de cafetería, historia de marca, espacio y reservas de mesa.","de":"Café-Speisekarte, Markengeschichte, Raum und Tischreservierung.","ar":"قائمة المقهى وقصة العلامة والمساحة وحجز الطاولات.","zh":"咖啡馆菜单、品牌故事、空间与订台。","zh-TW":"咖啡館菜單、品牌故事、空間與訂位。"},"image":"/concept-02/store-assets/reference/framer-moka-cafe.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-moka-cafe-detail-1.webp","source":"https://image.mux.com/UzO02xeGqd7ds1MLWxuaMl3r18401z1s8cqk24VgfpfUE/thumbnail.webp?time=30.333","crop":false},{"path":"/concept-02/store-assets/reference/framer-moka-cafe-detail-2.webp","source":"https://image.mux.com/PQEuYZFB6GhiIRdtLEVkRPK3Mkgeyhk3KKDVP6pb01Nk/thumbnail.webp?time=2.917","crop":false},{"path":"/concept-02/store-assets/reference/framer-moka-cafe-detail-3.webp","source":"https://image.mux.com/gaS62p9O246fsSD7MOgmEOAWkrd00b2vdz02opmwSd7PE/thumbnail.webp?time=3.85","crop":false}]},{"id":"framer-wayfare","name":"Wayfare","category":"Service","platform":"Framer","creator":"Khushal Dewra (KDX Studios)","marketplace":"https://www.framer.com/marketplace/templates/wayfare/","preview":"https://touroperator.framer.website","niche":{"en":"Travel","fa":"تورگردان و آژانس","es":"Agencia de viajes y operador turístico","de":"Reiseagentur und Reiseveranstalter","ar":"وكالة سفر ومنظم رحلات","zh":"旅行社与旅游服务","zh-TW":"旅行社與旅遊服務"},"summary":{"en":"Present travel experiences and tour offerings with focused inquiry pathways.","fa":"قالب مناسب تورگردان و آژانس؛ سفرها، تجربه‌ها و بخش‌های تور قابل انتخاب.","es":"Experiencias de viaje, circuitos, destinos y solicitudes de información.","de":"Reiseerlebnisse, Touren, Reiseziele und Reiseanfragen.","ar":"تجارب السفر والجولات والوجهات وطلبات الاستفسار.","zh":"旅行体验、线路、目的地与咨询入口。","zh-TW":"旅遊體驗、路線、目的地與諮詢入口。"},"image":"/concept-02/store-assets/reference/framer-wayfare.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-wayfare-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9bdea070-ea37-40d2-9943-455415b514f5/01a0c301-3295-748d-9028-948b2f6127bb.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-wayfare-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9bdea070-ea37-40d2-9943-455415b514f5/01a0c302-10fe-73e8-876e-67254287346b.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-wayfare-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/9bdea070-ea37-40d2-9943-455415b514f5/01a0c302-10ed-713e-8151-48869541d49e.jpg","crop":false}]},{"id":"framer-kanso","name":"Kanso","category":"Service","platform":"Framer","creator":"Thaer Swailem","marketplace":"https://www.framer.com/marketplace/templates/kanso/","preview":"https://kanso.framer.media","niche":{"en":"Creative studio","fa":"استودیو طراحی","es":"Estudio creativo y de diseño","de":"Kreativ- und Designstudio","ar":"استوديو إبداعي وتصميم","zh":"创意设计工作室","zh-TW":"創意設計工作室"},"summary":{"en":"Introduce a creative studio and highlight client projects and design expertise with an editorial portfolio.","fa":"قالب مناسب استودیو طراحی؛ صفحات کیس‌استادی و نمایش تخصص طراحی.","es":"Proyectos de clientes y experiencia de diseño en un portafolio editorial.","de":"Kundenprojekte und Designexpertise in einem redaktionellen Portfolio.","ar":"مشاريع العملاء وخبرة التصميم في معرض أعمال تحريري.","zh":"以编辑式作品集展示客户项目与设计经验。","zh-TW":"以編輯式作品集展示客戶專案與設計經驗。"},"image":"/concept-02/store-assets/reference/framer-kanso.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-kanso-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c311fc9b-5855-4020-b9a2-8710155f6d86/ip3ubyx5","crop":false},{"path":"/concept-02/store-assets/reference/framer-kanso-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c311fc9b-5855-4020-b9a2-8710155f6d86/jy26hmiv","crop":false},{"path":"/concept-02/store-assets/reference/framer-kanso-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/52723/kanso-kK7bpM28iO3wzcGuRq01R6oRTEXNif","crop":false}]},{"id":"framer-adscale","name":"AdScale","category":"Service","platform":"Framer","creator":"ismail @PrimeUI","marketplace":"https://www.framer.com/marketplace/templates/adscale/","preview":"https://adscale.framer.website","niche":{"en":"Performance marketing","fa":"آژانس تبلیغات","es":"Agencia de publicidad y marketing","de":"Werbe- und Marketingagentur","ar":"وكالة إعلانات وتسويق","zh":"广告与营销机构","zh-TW":"廣告與行銷機構"},"summary":{"en":"Present a performance-marketing agency's services and lead inquiry path.","fa":"قالب مناسب آژانس تبلیغات؛ خدمات تبلیغاتی و جذب درخواست همکاری.","es":"Presentación de servicios de marketing de rendimiento y captación de clientes.","de":"Performance-Marketing-Leistungen und Lead-Anfragen.","ar":"عرض خدمات التسويق القائم على الأداء واستقطاب العملاء.","zh":"效果营销服务展示与潜在客户咨询。","zh-TW":"成效行銷服務展示與潛在客戶諮詢。"},"image":"/concept-02/store-assets/reference/framer-adscale.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-adscale-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/666b5808-f730-4d41-b5a2-c9972bd1cffd/be07qhj6","crop":false},{"path":"/concept-02/store-assets/reference/framer-adscale-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/666b5808-f730-4d41-b5a2-c9972bd1cffd/zg6os7ir","crop":false},{"path":"/concept-02/store-assets/reference/framer-adscale-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/666b5808-f730-4d41-b5a2-c9972bd1cffd/wlwuxtzf","crop":false}]},{"id":"framer-operatorx","name":"OperatorX","category":"Service","platform":"Framer","creator":"UX Ridham","marketplace":"https://www.framer.com/marketplace/templates/operatorx/","preview":"https://operatorx.framer.website","niche":{"en":"Web studio","fa":"آژانس طراحی وب","es":"Estudio de diseño web","de":"Webdesign-Studio","ar":"استوديو تصميم مواقع الويب","zh":"网页设计工作室","zh-TW":"網頁設計工作室"},"summary":{"en":"Present a web design studio's capabilities, projects and methods with clearly structured pages.","fa":"قالب مناسب آژانس طراحی وب؛ صفحات خدمات و نمونه‌کار طراحی وب.","es":"Capacidades de diseño web, proyectos y metodología del estudio.","de":"Webdesign-Kompetenzen, Projekte und Methoden des Studios.","ar":"قدرات تصميم الويب ومشاريع الاستوديو ومنهجيته.","zh":"网页设计能力、项目与工作室方法。","zh-TW":"網頁設計能力、專案與工作室方法。"},"image":"/concept-02/store-assets/reference/framer-operatorx.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-operatorx-detail-1.webp","source":"https://image.mux.com/01A9Rj902CyjJZqD6ScEkv5UNZvX8uSFG3YuY2bZh00bXo/thumbnail.webp?time=2.967","crop":false},{"path":"/concept-02/store-assets/reference/framer-operatorx-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/48231163-6b2a-4966-a42b-c7d4d2d5ea47/1hzp5ri2","crop":false},{"path":"/concept-02/store-assets/reference/framer-operatorx-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/48231163-6b2a-4966-a42b-c7d4d2d5ea47/px9a8oi7","crop":false}]},{"id":"framer-neue-grafik-arch","name":"Neue Grafik Arch","category":"Service","platform":"Framer","creator":"Stevie LeValley","marketplace":"https://www.framer.com/marketplace/templates/neue-grafik-arch/","preview":"https://neuegrafikarchitecture.framer.website","niche":{"en":"Architecture","fa":"استودیو معماری","es":"Estudio de arquitectura","de":"Architekturstudio","ar":"استوديو معماري","zh":"建筑设计工作室","zh-TW":"建築設計工作室"},"summary":{"en":"Showcase architecture projects through a disciplined, minimalist visual grid.","fa":"قالب مناسب استودیو معماری؛ گرید معماری و نمایش پروژه‌ها.","es":"Proyectos de arquitectura en una cuadrícula visual minimalista.","de":"Architekturprojekte in einem minimalistischen visuellen Raster.","ar":"مشاريع معمارية ضمن شبكة بصرية بسيطة.","zh":"以极简视觉网格展示建筑项目。","zh-TW":"以極簡視覺網格展示建築專案。"},"image":"/concept-02/store-assets/reference/framer-neue-grafik-arch.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-neue-grafik-arch-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/51717460-47e1-4f35-a97c-92db6cd6026b/019f5c86-86fc-772e-a01b-3eae9e3faf7b.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-neue-grafik-arch-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/51717460-47e1-4f35-a97c-92db6cd6026b/019f5c86-ad9b-76a3-8788-67ec4d543fef.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-neue-grafik-arch-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/51717460-47e1-4f35-a97c-92db6cd6026b/019f5c86-bb7a-7551-88d3-1fad2d838806.jpg","crop":false}]},{"id":"framer-amber","name":"Amber","category":"Service","platform":"Framer","creator":"Thaer Swailem","marketplace":"https://www.framer.com/marketplace/templates/amber/","preview":"https://amber.framer.media","niche":{"en":"Filmmaking","fa":"فیلم‌سازی","es":"Portafolio de cine y vídeo","de":"Film- und Videoportfolio","ar":"معرض أعمال السينما والفيديو","zh":"影视作品集","zh-TW":"影視作品集"},"summary":{"en":"Present film and motion projects with a refined portfolio for producers and filmmakers.","fa":"قالب مناسب فیلم‌سازی؛ نمونه‌کارهای ویدیو و استودیو خلاق.","es":"Proyectos de cine y vídeo en un portafolio para productores y realizadores.","de":"Film- und Videoprojekte in einem Portfolio für Filmschaffende.","ar":"مشاريع السينما والفيديو في معرض أعمال للمنتجين وصناع الأفلام.","zh":"面向制片人与电影创作者的影视项目作品集。","zh-TW":"面向製片人與電影創作者的影視專案作品集。"},"image":"/concept-02/store-assets/reference/framer-amber.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-amber-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c311fc9b-5855-4020-b9a2-8710155f6d86/azlmv148","crop":false},{"path":"/concept-02/store-assets/reference/framer-amber-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/51704/amber-V5Bg4A09EphURtq7J1tnaA36gkhHOf","crop":false},{"path":"/concept-02/store-assets/reference/framer-amber-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/51704/amber-X8t1EN6LRXB2YZAr0LRFzq9afF11Rd","crop":false}]},{"id":"framer-rec","name":"Rec","category":"Service","platform":"Framer","creator":"Mickael zimmer","marketplace":"https://www.framer.com/marketplace/templates/rec/","preview":"https://rec.framer.photos","niche":{"en":"Photography","fa":"عکاسی","es":"Portafolio de fotografía","de":"Fotografieportfolio","ar":"معرض أعمال التصوير الفوتوغرافي","zh":"摄影作品集","zh-TW":"攝影作品集"},"summary":{"en":"Show photography projects in an editorial grid with dedicated project detail and personal profile pages.","fa":"قالب مناسب عکاسی؛ گرید پروژه، جزئیات عکس و معرفی شخصی.","es":"Proyectos fotográficos, detalles de cada proyecto y perfil del fotógrafo.","de":"Fotoprojekte, Projektdetails und Fotografenprofil.","ar":"مشاريع التصوير وتفاصيلها وملف المصور.","zh":"摄影项目、项目详情与摄影师简介。","zh-TW":"攝影專案、專案詳情與攝影師簡介。"},"image":"/concept-02/store-assets/reference/framer-rec.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-rec-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f262e31d-c4ea-42ed-b7b3-de6184206e4d/ecx6anh5","crop":false},{"path":"/concept-02/store-assets/reference/framer-rec-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f262e31d-c4ea-42ed-b7b3-de6184206e4d/cg4txh7x","crop":false},{"path":"/concept-02/store-assets/reference/framer-rec-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/f262e31d-c4ea-42ed-b7b3-de6184206e4d/80u7hri6","crop":false}]},{"id":"framer-neue-journal","name":"Neue Journal","category":"Service","platform":"Framer","creator":"Crafted","marketplace":"https://www.framer.com/marketplace/templates/neue-journal/","preview":"https://neuejournal.framer.website","niche":{"en":"Editorial journal","fa":"ژورنال حرفه‌ای","es":"Revista editorial y publicaciones","de":"Redaktionelles Journal und Publikationen","ar":"مجلة تحريرية ومنشورات","zh":"编辑型期刊与出版","zh-TW":"編輯型期刊與出版"},"summary":{"en":"Publish a professional editorial journal using nine designed page layouts.","fa":"قالب مناسب ژورنال حرفه‌ای؛ ۹ صفحه مجزا برای انتشار محتوای ادیتوریال.","es":"Revista editorial con diseños diferenciados para páginas de publicación.","de":"Redaktionelles Journal mit unterschiedlichen Publikationsseiten.","ar":"مجلة تحريرية بتصاميم متنوعة لصفحات النشر.","zh":"具有多种发布页面布局的编辑型期刊。","zh-TW":"具有多種發布頁面配置的編輯型期刊。"},"image":"/concept-02/store-assets/reference/framer-neue-journal.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-neue-journal-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/63132/neue-journal-d4FnRFeWpbu1cOpzeRt9Ireagl2LAH","crop":false},{"path":"/concept-02/store-assets/reference/framer-neue-journal-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/63132/neue-journal-xOSwvsRVoejhV5XoJM5OeejzVMITRA","crop":false},{"path":"/concept-02/store-assets/reference/framer-neue-journal-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/63132/neue-journal-Rob9HPGoZwrfAS9R4ceImhhSMDpj8m","crop":false}]},{"id":"framer-magazin","name":"MAGAZIN®","category":"Service","platform":"Framer","creator":"Marsform Studio","marketplace":"https://www.framer.com/marketplace/templates/magazin/","preview":"https://magazin.framer.wiki","niche":{"en":"News magazine","fa":"مجله و پادکست","es":"Revista de noticias y pódcast","de":"Nachrichtenmagazin und Podcast","ar":"مجلة أخبار وبودكاست","zh":"新闻杂志与播客","zh-TW":"新聞雜誌與 Podcast"},"summary":{"en":"Publish a digital magazine with CMS-managed topics, articles, authors and audio/podcast content.","fa":"قالب مناسب مجله و پادکست؛ CMS موضوعات، نویسندگان، مقاله و بخش صوت.","es":"Temas, artículos, autores y contenido de audio o pódcast.","de":"Themen, Artikel, Autoren und Audio- oder Podcastinhalte.","ar":"موضوعات ومقالات ومؤلفون ومحتوى صوتي أو بودكاست.","zh":"专题、文章、作者与音频或播客内容。","zh-TW":"專題、文章、作者與音訊或 Podcast 內容。"},"image":"/concept-02/store-assets/reference/framer-magazin.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-magazin-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/225d8f05-9bc6-4b1d-bbcb-a67d3b601b48/01a08fda-95d0-769a-8dd2-96789ee59a9c.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-magazin-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/225d8f05-9bc6-4b1d-bbcb-a67d3b601b48/01a08fda-a824-745c-bbe5-18b3e533ff5b.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-magazin-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/225d8f05-9bc6-4b1d-bbcb-a67d3b601b48/01a08fda-b87f-7599-bce8-e662d0bbb56f.png","crop":false}]},{"id":"framer-write","name":"Write","category":"Service","platform":"Framer","creator":"Charu Consul","marketplace":"https://www.framer.com/marketplace/templates/write/","preview":"https://write-blog.framer.website","niche":{"en":"Personal blog","fa":"نویسنده و بلاگر","es":"Blog personal y escritura","de":"Persönlicher Blog und Schreiben","ar":"مدونة شخصية وكتابة","zh":"个人博客与写作","zh-TW":"個人部落格與寫作"},"summary":{"en":"Create a personal writing site with articles, topic navigation and a Now page.","fa":"قالب مناسب نویسنده و بلاگر؛ صفحات Home، Now، دسته‌بندی CMS و مقاله.","es":"Artículos personales, navegación por temas y página de actualidad.","de":"Persönliche Artikel, Themennavigation und aktuelle Informationen.","ar":"مقالات شخصية وتصفح الموضوعات وصفحة المستجدات.","zh":"个人文章、主题导航和近况页面。","zh-TW":"個人文章、主題導覽和近況頁面。"},"image":"/concept-02/store-assets/reference/framer-write.webp","visualKind":"live-pair","type":"Multipage","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-write-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/a7f83637-aa70-440e-827a-92484b0a3755/01a1863d-0236-777c-9cde-6b98236eb210.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-write-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/a7f83637-aa70-440e-827a-92484b0a3755/01a1863d-27ac-7007-8afd-cdb821d62b08.png","crop":false},{"path":"/concept-02/store-assets/reference/framer-write-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/a7f83637-aa70-440e-827a-92484b0a3755/01a1863d-5997-7548-9c9d-e681ef13e005.png","crop":false}]},{"id":"framer-kidora","name":"Kidora","category":"Service","platform":"Framer","creator":"RedDevs","marketplace":"https://www.framer.com/marketplace/templates/kidora/","preview":"https://kidora.framer.website","niche":{"en":"School","fa":"مدرسه و مهدکودک","es":"Escuela y centro infantil","de":"Schule und Kinderbetreuung","ar":"مدرسة ومركز للأطفال","zh":"学校与幼儿教育","zh-TW":"學校與幼兒教育"},"summary":{"en":"Introduce a school or kindergarten with admissions, learning programs and teacher profiles.","fa":"قالب مناسب مدرسه و مهدکودک؛ پذیرش، برنامه‌های آموزشی، معلم‌ها و نظرات نمونه.","es":"Admisiones escolares, programas de aprendizaje y perfiles de docentes.","de":"Schulaufnahme, Lernprogramme und Lehrerprofile.","ar":"القبول المدرسي وبرامج التعلم وملفات المعلمين.","zh":"学校招生、学习项目与教师简介。","zh-TW":"學校招生、學習項目與教師簡介。"},"image":"/concept-02/store-assets/reference/framer-kidora.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-kidora-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/830039ba-56b1-42fc-a371-361e8f7a1e4c/9lkjtgbn","crop":false},{"path":"/concept-02/store-assets/reference/framer-kidora-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/830039ba-56b1-42fc-a371-361e8f7a1e4c/jgbge5xn","crop":false},{"path":"/concept-02/store-assets/reference/framer-kidora-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/830039ba-56b1-42fc-a371-361e8f7a1e4c/k2w99487","crop":false}]},{"id":"framer-kiln-academy","name":"Kiln Academy","category":"Service","platform":"Framer","creator":"Shubhang Chouhan","marketplace":"https://www.framer.com/marketplace/templates/kiln-academy/","preview":"https://kiln-academy.framer.website","niche":{"en":"Online course","fa":"آکادمی و دوره","es":"Academia y cursos en línea","de":"Akademie und Onlinekurse","ar":"أكاديمية ودورات عبر الإنترنت","zh":"学院与在线课程","zh-TW":"學院與線上課程"},"summary":{"en":"Promote an educational cohort or course with curriculum timeline, mentors and enrollment calls to action.","fa":"قالب مناسب آکادمی و دوره؛ تایم‌لاین سرفصل، مربیان، قیمت و دعوت به ثبت‌نام.","es":"Currículo, calendario del curso, mentores e inscripción.","de":"Lehrplan, Kurszeitplan, Mentoren und Anmeldung.","ar":"المنهج وجدول الدورة والمرشدون والتسجيل.","zh":"课程大纲、时间表、导师与报名入口。","zh-TW":"課程大綱、時間表、導師與報名入口。"},"image":"/concept-02/store-assets/reference/framer-kiln-academy.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-kiln-academy-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c6f53443-cee5-4e78-bc12-743a77582626/01a19ded-062c-753b-ba40-798d40a4328a.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-kiln-academy-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c6f53443-cee5-4e78-bc12-743a77582626/01a19def-504f-710c-ae29-00d1d26b60f8.jpg","crop":false},{"path":"/concept-02/store-assets/reference/framer-kiln-academy-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/media/c6f53443-cee5-4e78-bc12-743a77582626/01a19def-6275-7703-afa4-949dd0fd6b08.jpg","crop":false}]},{"id":"framer-conclave","name":"Conclave","category":"Service","platform":"Framer","creator":"Adheeb Hameed","marketplace":"https://www.framer.com/marketplace/templates/conclave/","preview":"https://conclave26.framer.ai","niche":{"en":"Conference","fa":"کنفرانس و رویداد","es":"Conferencia y eventos","de":"Konferenz und Veranstaltungen","ar":"مؤتمر وفعاليات","zh":"会议与活动","zh-TW":"會議與活動"},"summary":{"en":"Present a conference with a schedule, speaker cards, agenda and registration calls to action.","fa":"قالب مناسب کنفرانس و رویداد؛ زمان‌بندی، سخنران، قیمت بلیت و CTA.","es":"Programa de conferencia, ponentes, agenda y registro.","de":"Konferenzprogramm, Referenten, Agenda und Registrierung.","ar":"برنامج المؤتمر والمتحدثون وجدول الأعمال والتسجيل.","zh":"会议日程、演讲嘉宾、议程与注册。","zh-TW":"會議日程、演講嘉賓、議程與註冊。"},"image":"/concept-02/store-assets/reference/framer-conclave.webp","visualKind":"live-pair","type":"","detailGallery":[{"path":"/concept-02/store-assets/reference/framer-conclave-detail-1.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/61621/conclave-Itih6zwNYRZjF97buu7MA95BqmULgB","crop":false},{"path":"/concept-02/store-assets/reference/framer-conclave-detail-2.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/61621/conclave-KH0loPZlqhnJtsB5UjqL1qcyjYCdYx","crop":false},{"path":"/concept-02/store-assets/reference/framer-conclave-detail-3.webp","source":"https://y4pdgnepgswqffpt.public.blob.vercel-storage.com/templates/61621/conclave-aITFdDN6vTAfyFsEnHXwrSCHEZFlyM","crop":false}]}];
const referenceLabels = {"creator":{"en":"Reference designer","fa":"طراح مرجع","es":"Diseñador de referencia","de":"Referenzdesigner","ar":"مصمم المرجع","zh":"参考设计作者","zh-TW":"參考設計作者"},"open":{"en":"View reference source","fa":"مشاهده منبع طرح","es":"Ver fuente de referencia","de":"Referenzquelle ansehen","ar":"عرض مصدر التصميم","zh":"查看参考来源","zh-TW":"查看參考來源"},"preview":{"en":"Open reference demo","fa":"مشاهده دموی مرجع","es":"Abrir demo de referencia","de":"Referenzdemo öffnen","ar":"فتح العرض المرجعي","zh":"打开参考演示","zh-TW":"開啟參考示範"},"service":{"en":"Request a custom-coded website","fa":"درخواست وب‌سایت اختصاصی با کدنویسی","es":"Solicitar un sitio web a medida","de":"Individuell programmierten Website-Auftrag anfragen","ar":"طلب موقع ويب مبرمج خصيصًا","zh":"申请定制代码网站","zh-TW":"申請客製化程式網站"},"note":{"en":"Design inspiration only. The preview belongs to its original designer and is not a YS-built website or a template for sale. YS designs and develops a separate, custom-coded website for your project.","fa":"این تصویر فقط مرجع الهام طراحی است و به طراح اصلی تعلق دارد. نه پروژه ساخته‌شده توسط YS است و نه قالب قابل فروش. YS وب‌سایت مستقل و اختصاصی پروژه شما را با کدنویسی طراحی و توسعه می‌دهد.","es":"Solo inspiración de diseño. La vista pertenece a su diseñador original, no es un sitio desarrollado por YS ni una plantilla en venta. YS diseña y programa un sitio independiente a medida para tu proyecto.","de":"Nur als Designinspiration. Die Vorschau gehört dem ursprünglichen Designer und ist weder eine von YS erstellte Website noch eine käufliche Vorlage. YS gestaltet und programmiert eine eigenständige Website für Ihr Projekt.","ar":"للاستلهام التصميمي فقط. المعاينة من عمل المصمم الأصلي وليست موقعًا أنشأته YS أو قالبًا للبيع. تصمم YS وتبرمج موقعًا مستقلًا ومخصصًا لمشروعك.","zh":"仅供设计灵感参考。演示属于原设计者，并非 YS 开发的网站，也不出售该模板。YS 为您的项目单独设计和开发定制代码网站。","zh-TW":"僅供設計靈感參考。示範屬於原設計者，並非 YS 開發的網站，也不出售該範本。YS 為您的專案獨立設計與開發客製化程式網站。"},"hero":{"en":"Explore design references for your next website. Built separately with custom code by YS.","fa":"سبک طراحی وب‌سایت بعدی‌ات را انتخاب کن؛ پیاده‌سازی مستقل و اختصاصی با کدنویسی YS.","es":"Explora referencias de diseño para tu próximo sitio. YS desarrolla un sitio independiente a medida.","de":"Entdecken Sie Designreferenzen für Ihre nächste Website. YS programmiert Ihre Website individuell.","ar":"استكشف مراجع تصميم موقعك القادم. تطور YS موقعك بشكل مستقل ببرمجة مخصصة.","zh":"探索下一站网站的设计参考。由 YS 独立定制开发。","zh-TW":"探索下一個網站的設計參考。由 YS 獨立客製化開發。"},"quote":{"en":"By quote","fa":"براساس برآورد","es":"Presupuesto","de":"Auf Anfrage","ar":"حسب عرض السعر","zh":"按需报价","zh-TW":"按需報價"},"reference":{"en":"Design reference","fa":"مرجع طراحی","es":"Referencia de diseño","de":"Designreferenz","ar":"مرجع تصميم","zh":"设计参考","zh-TW":"設計參考"},"platform":{"en":"Reference platform","fa":"پلتفرم مرجع","es":"Plataforma de referencia","de":"Referenzplattform","ar":"منصة المرجع","zh":"参考平台","zh-TW":"參考平台"},"delivery":{"en":"Custom-coded website","fa":"وب‌سایت کدنویسی اختصاصی","es":"Sitio programado a medida","de":"Individuell programmierte Website","ar":"موقع مبرمج خصيصًا","zh":"定制代码网站","zh-TW":"客製化程式網站"},"previewUnavailable":{"en":"Open the original demo","fa":"دموی اصلی را ببینید","es":"Abrir demo original","de":"Originaldemo öffnen","ar":"افتح العرض الأصلي","zh":"打开原始演示","zh-TW":"開啟原始示範"},"previewAlt":{"en":"Desktop and mobile reference preview by","fa":"پیش‌نمایش دسکتاپ و موبایل اثر","es":"Vista de escritorio y móvil de","de":"Desktop- und Mobilvorschau von","ar":"معاينة سطح المكتب والهاتف من","zh":"桌面与移动端参考预览，作者","zh-TW":"桌面與行動端參考預覽，作者"},"creatorPreview":{"en":"Original creator preview","fa":"پیش‌نمایش رسمی طراح","es":"Vista original del diseñador","de":"Originalvorschau des Designers","ar":"معاينة المصمم الأصلية","zh":"原创作者预览","zh-TW":"原創作者預覽"},"livePair":{"en":"Live demo screenshots · desktop and mobile","fa":"اسکرین دموی واقعی · دسکتاپ و موبایل","es":"Capturas del demo · escritorio y móvil","de":"Live-Demo-Screenshots · Desktop und Mobil","ar":"لقطات العرض الفعلي · الكمبيوتر والهاتف","zh":"实时演示截图 · 桌面与移动端","zh-TW":"即時示範截圖 · 桌面與行動端"},"quoteShort":{"en":"Quote","fa":"توافقی","es":"Cotizar","de":"Anfrage","ar":"عرض سعر","zh":"询价","zh-TW":"詢價"},"faqIncluded":{"en":"You see a design reference, original creator, live demo link and suggested use. A custom-coded website is scoped separately; no Framer template file is sold.","fa":"مرجع طراحی، طراح اصلی، لینک دمو و کاربرد پیشنهادی را می‌بینید. وب‌سایت اختصاصی جداگانه برآورد می‌شود؛ فایل قالب Framer فروخته نمی‌شود.","es":"Verás una referencia, su creador, el demo y el uso sugerido. El sitio a medida se presupuesta por separado; no se vende el archivo Framer.","de":"Sie sehen die Designreferenz, den Ersteller, die Demo und den Einsatzbereich. Die individuelle Website wird separat kalkuliert; keine Framer-Datei wird verkauft.","ar":"ترى مرجع التصميم والمصمم والعرض واستخدامه المقترح. يُسعّر الموقع المخصص بشكل منفصل ولا يُباع ملف Framer.","zh":"您可查看设计参考、原创作者、演示与建议用途。定制网站另行报价，不销售 Framer 模板文件。","zh-TW":"您可查看設計參考、原創作者、示範與建議用途。客製網站另行報價，不銷售 Framer 範本檔案。"},"faqClient":{"en":"Yes, request an independently designed and coded website for your client. The original reference is not transferred or resold.","fa":"بله، می‌توانید طراحی و کدنویسی مستقل وب‌سایت مشتری را درخواست کنید. مرجع اصلی منتقل یا بازفروش نمی‌شود.","es":"Sí, solicita un sitio diseñado y programado de forma independiente para tu cliente. La referencia original no se transfiere ni revende.","de":"Ja, fragen Sie eine eigenständig gestaltete und programmierte Kundenwebsite an. Die Originalreferenz wird weder übertragen noch weiterverkauft.","ar":"نعم، اطلب تصميم وبرمجة موقع مستقل لعميلك. لا يتم نقل المرجع الأصلي أو إعادة بيعه.","zh":"可以，为客户申请独立设计和开发的网站。原参考不转让、不转售。","zh-TW":"可以，為客戶申請獨立設計與開發的網站。原參考不移轉、不轉售。"},"faqCustomize":{"en":"Absolutely. We design a separate website for your brand, content, functionality and technical requirements rather than editing the original Framer template.","fa":"حتماً. بر اساس برند، محتوا، قابلیت‌ها و نیاز فنی شما یک وب‌سایت مستقل طراحی می‌کنیم، نه ویرایش قالب Framer.","es":"Por supuesto. Diseñamos un sitio independiente para tu marca, contenido, funciones y requisitos técnicos, sin editar la plantilla original.","de":"Natürlich. Wir entwickeln eine eigenständige Website für Ihre Marke, Inhalte, Funktionen und Technik statt die Framer-Vorlage zu bearbeiten.","ar":"بالتأكيد. نصمم موقعًا مستقلًا لعلامتك ومحتواك ووظائفك ومتطلباتك التقنية بدل تعديل القالب الأصلي.","zh":"当然。我们根据品牌、内容、功能和技术需求独立设计网站，而非修改原 Framer 模板。","zh-TW":"當然。我們依品牌、內容、功能和技術需求獨立設計網站，而非修改原 Framer 範本。"},"faqOrder":{"en":"Choose a reference, open its custom website request, and describe your project. We agree on scope, price and delivery before work begins.","fa":"مرجع را انتخاب کنید، درخواست ساخت وب‌سایت را باز کنید و نیاز پروژه را بنویسید. پیش از اجرا، محدوده، قیمت و زمان تحویل توافق می‌شود.","es":"Elige una referencia, abre la solicitud de sitio a medida y describe el proyecto. Acordamos alcance, precio y entrega antes de comenzar.","de":"Wählen Sie eine Referenz, öffnen Sie die Website-Anfrage und beschreiben Sie Ihr Projekt. Umfang, Preis und Lieferung werden vorab vereinbart.","ar":"اختر مرجعًا وافتح طلب الموقع المخصص وصف مشروعك. نتفق على النطاق والسعر والتسليم قبل البدء.","zh":"选择参考，打开定制网站申请并描述项目。开工前确认范围、价格与交付。","zh-TW":"選擇參考，開啟客製網站申請並描述專案。開工前確認範圍、價格與交付。"}};
Object.assign(referenceLabels, {"projectPath":{"en":"Project path","fa":"مسیر پروژه","es":"Ruta del proyecto","de":"Projektweg","ar":"مسار المشروع","zh":"项目路径","zh-TW":"專案路徑"},"chooseDirection":{"en":"Follow this design direction","fa":"ساخت اختصاصی با همین مسیر طراحی","es":"Seguir esta dirección de diseño","de":"Dieser Designrichtung folgen","ar":"اتباع هذا التوجه التصميمي","zh":"沿用此设计方向","zh-TW":"沿用此設計方向"},"directionHint":{"en":"A separately coded site inspired by this visual reference.","fa":"وب‌سایتی مستقل و کدنویسی‌شده با الهام از این مرجع بصری.","es":"Sitio independiente desarrollado a partir de esta referencia visual.","de":"Eine eigenständig entwickelte Website, inspiriert von dieser visuellen Referenz.","ar":"موقع مستقل مبرمج خصيصًا مستوحى من هذا المرجع البصري.","zh":"参考此视觉方向，独立编写网站。","zh-TW":"參考此視覺方向，獨立編寫網站。"},"chooseBrand":{"en":"Custom brand adaptation","fa":"طراحی اختصاصی متناسب با برند","es":"Adaptación a tu marca","de":"Individuelle Markenanpassung","ar":"تصميم مخصص للعلامة التجارية","zh":"定制品牌设计","zh-TW":"客製品牌設計"},"brandHint":{"en":"Adapt layout, content, interactions and visual identity to your business.","fa":"چیدمان، محتوا، تعاملات و هویت بصری را متناسب با کسب‌وکار شما طراحی می‌کنیم.","es":"Adaptar estructura, contenido, interacciones e identidad a tu negocio.","de":"Layout, Inhalte, Interaktionen und Identität an Ihr Unternehmen anpassen.","ar":"تكييف التخطيط والمحتوى والتفاعلات والهوية مع نشاطك.","zh":"根据业务调整布局、内容、交互与视觉识别。","zh-TW":"依業務調整版面、內容、互動與視覺識別。"},"overview":{"en":"Product overview","fa":"معرفی محصول","es":"Descripción del producto","de":"Produktübersicht","ar":"نظرة عامة","zh":"产品概览","zh-TW":"產品概覽"},"about":{"en":"About the design","fa":"درباره طراحی","es":"Sobre el diseño","de":"Über das Design","ar":"عن التصميم","zh":"关于设计","zh-TW":"關於設計"},"audience":{"en":"Who it is for","fa":"مناسب برای چه کسانی","es":"Para quién es","de":"Für wen geeignet","ar":"لمن يناسب","zh":"适用对象","zh-TW":"適用對象"},"scope":{"en":"Suggested project scope","fa":"محدوده پیشنهادی پروژه","es":"Alcance recomendado","de":"Empfohlener Projektumfang","ar":"نطاق المشروع المقترح","zh":"建议项目范围","zh-TW":"建議專案範圍"},"deliverables":{"en":"Delivery and ownership","fa":"تحویل و مالکیت","es":"Entrega y propiedad","de":"Lieferung und Eigentum","ar":"التسليم والملكية","zh":"交付与所有权","zh-TW":"交付與所有權"},"productInfo":{"en":"Product information","fa":"اطلاعات محصول","es":"Información del producto","de":"Produktinformationen","ar":"معلومات المنتج","zh":"产品信息","zh-TW":"產品資訊"},"market":{"en":"Business fit","fa":"کاربرد کسب‌وکار","es":"Tipo de negocio","de":"Geschäftsbereich","ar":"مجال النشاط","zh":"业务类型","zh-TW":"業務類型"},"category":{"en":"Category","fa":"دسته‌بندی","es":"Categoría","de":"Kategorie","ar":"الفئة","zh":"类别","zh-TW":"類別"},"layout":{"en":"Layout","fa":"چیدمان","es":"Estructura","de":"Layout","ar":"التخطيط","zh":"布局","zh-TW":"版面"},"platform":{"en":"Reference platform","fa":"پلتفرم مرجع","es":"Plataforma de referencia","de":"Referenzplattform","ar":"منصة المرجع","zh":"参考平台","zh-TW":"參考平台"},"notSpecified":{"en":"Confirm during scoping","fa":"در تعیین محدوده مشخص می‌شود","es":"Confirmar al definir el alcance","de":"Im Projektumfang klären","ar":"يحدد عند تحديد النطاق","zh":"项目规划时确认","zh-TW":"專案規劃時確認"},"galleryStudy":{"en":"Official design preview","fa":"پیش‌نمایش رسمی طراحی","es":"Vista previa oficial","de":"Offizielle Designvorschau","ar":"معاينة التصميم الرسمية","zh":"官方设计预览","zh-TW":"官方設計預覽"},"galleryCrop":{"en":"Detail crop of official preview","fa":"برش جزئیات پیش‌نمایش رسمی","es":"Recorte de la vista oficial","de":"Ausschnitt der offiziellen Vorschau","ar":"تفصيل من المعاينة الرسمية","zh":"官方预览的局部细节","zh-TW":"官方預覽的局部細節"},"websiteScope":{"en":"Responsive design, original implementation, content architecture and deployment. Final pages and integrations are agreed during scoping.","fa":"طراحی واکنش‌گرا، پیاده‌سازی مستقل، معماری محتوا و انتشار؛ صفحات و اتصال‌ها پس از تعیین محدوده نهایی می‌شوند.","es":"Diseño adaptable, implementación original, arquitectura de contenido y publicación. Las páginas e integraciones se acuerdan al definir el proyecto.","de":"Responsives Design, eigenständige Implementierung, Inhaltsarchitektur und Veröffentlichung. Seiten und Integrationen werden bei der Planung vereinbart.","ar":"تصميم متجاوب وتنفيذ مستقل وبنية المحتوى والنشر؛ يتم الاتفاق على الصفحات والتكاملات أثناء تحديد النطاق.","zh":"响应式设计、独立开发、内容架构与发布；具体页面和集成在规划时确认。","zh-TW":"響應式設計、獨立開發、內容架構與發布；具體頁面和整合在規劃時確認。"},"faqSource":{"en":"Reference and original creator","fa":"مرجع و سازنده اصلی","es":"Referencia y creador original","de":"Referenz und ursprünglicher Designer","ar":"المرجع والمصمم الأصلي","zh":"参考与原作者","zh-TW":"參考與原作者"},"askKai":{"en":"Ask Kai","fa":"از کای بپرسید","es":"Pregunta a Kai","de":"Kai fragen","ar":"اسأل كاي","zh":"询问 Kai","zh-TW":"詢問 Kai"},"previewAction":{"en":"Live preview","fa":"پیش‌نمایش زنده","es":"Vista previa en vivo","de":"Live-Vorschau","ar":"معاينة مباشرة","zh":"实时预览","zh-TW":"即時預覽"}});
const referenceLanguage = () => {
  const code=(regional?.code || document.documentElement.lang || 'en').toLowerCase();
  return /^zh-(tw|hk|hant)(-|$)/.test(code) ? 'zh-TW' : code.split('-')[0];
};
const referenceText = values => values[referenceLanguage()] ?? values.en;
const referenceLabel = key => referenceText(referenceLabels[key]);
const productPricing = id => window.YasinStorePrices?.[id] || null;
const pricingData = id => { const data=productPricing(id);return data?{startingPrice:data.priceUsd,purchaseService:data.service,purchaseTier:data.tier}:{}; };
const fromPrice = p => ({en:"From",fa:"از",es:"Desde",de:"Ab",ar:"من",zh:"起价","zh-TW":"起價"}[referenceLanguage()]||"From")+" "+formatPrice(p.startingPrice);
function referenceCatalog() {
  return referenceRecords.map(item=>({...item, ...pricingData(item.id), external:true,inquiry:true,summary:referenceText(item.summary),body:referenceText(item.summary),includes:[],gallery:(item.detailGallery || []).map(frame=>frame.path),galleryAlt:(item.detailGallery || []).map((frame,index)=>referenceLabel(frame.crop?'galleryCrop':'galleryStudy')+' · '+item.name+' · '+(index+1)),price:null,alt:item.image?(item.visualKind==='live-pair'?referenceLabel('previewAlt'):referenceLabel('creatorPreview'))+' — '+item.creator:'',planNotes:referenceLabel('note')}));
}
const offeringRecords = [{"id":"workflow-inbox-classifier","name":"Inbox Classifier","category":"automation","niche":{"en":"Email operations","fa":"مدیریت ایمیل","es":"Gestión de correo","de":"E-Mail-Management","ar":"إدارة البريد","zh":"邮件管理","zh-TW":"郵件管理"},"summary":{"en":"Automatically categorize new Gmail messages with AI and apply the appropriate labels.","fa":"ایمیل‌های جدید Gmail را با هوش مصنوعی دسته‌بندی کنید و برچسب مناسب را اعمال کنید.","es":"Clasifica mensajes nuevos de Gmail con IA y aplica las etiquetas adecuadas.","de":"Neue Gmail-Nachrichten per KI einordnen und passende Labels zuweisen.","ar":"صنّف رسائل Gmail الجديدة بالذكاء الاصطناعي وأضف التصنيفات المناسبة.","zh":"使用 AI 对新 Gmail 邮件分类并添加适当标签。","zh-TW":"使用 AI 將新 Gmail 郵件分類並加上適當標籤。"},"body":{"en":"Automatically categorize new Gmail messages with AI and apply the appropriate labels. Proposed integrations: Gmail, OpenAI. YS designs the workflow around your business data, access rules and review steps.","fa":"ایمیل‌های جدید Gmail را با هوش مصنوعی دسته‌بندی کنید و برچسب مناسب را اعمال کنید. اتصال‌های پیشنهادی: Gmail, OpenAI. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Clasifica mensajes nuevos de Gmail con IA y aplica las etiquetas adecuadas. Integraciones propuestas: Gmail, OpenAI. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Neue Gmail-Nachrichten per KI einordnen und passende Labels zuweisen. Vorgeschlagene Integrationen: Gmail, OpenAI. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"صنّف رسائل Gmail الجديدة بالذكاء الاصطناعي وأضف التصنيفات المناسبة. عمليات التكامل المقترحة: Gmail, OpenAI. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"使用 AI 对新 Gmail 邮件分类并添加适当标签。 建议集成：Gmail, OpenAI。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"使用 AI 將新 Gmail 郵件分類並加上適當標籤。 建議整合：Gmail, OpenAI。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["New email","Classify intent","Apply Gmail label"],"fa":["ایمیل جدید","تشخیص موضوع","اعمال برچسب Gmail"],"es":["Correo nuevo","Clasificar intención","Aplicar etiqueta Gmail"],"de":["Neue E-Mail","Anliegen erkennen","Gmail-Label setzen"],"ar":["رسالة جديدة","تصنيف الغرض","إضافة تصنيف Gmail"],"zh":["新邮件","识别意图","添加 Gmail 标签"],"zh-TW":["新郵件","辨識意圖","加上 Gmail 標籤"]},"audience":{"en":"Support teams, founders and busy inbox owners","fa":"تیم‌های پشتیبانی، مدیران و صاحبان صندوق‌های شلوغ","es":"Equipos de soporte y gestión","de":"Supportteams und vielbeschäftigte Nutzer","ar":"فرق الدعم وأصحاب صناديق البريد المزدحمة","zh":"客服团队和繁忙的邮件用户","zh-TW":"客服團隊和忙碌的郵件使用者"},"scope":{"en":"Design and configure: New email; Classify intent; Apply Gmail label. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: ایمیل جدید؛ تشخیص موضوع؛ اعمال برچسب Gmail. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Correo nuevo; Clasificar intención; Aplicar etiqueta Gmail. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Neue E-Mail; Anliegen erkennen; Gmail-Label setzen. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: رسالة جديدة؛ تصنيف الغرض؛ إضافة تصنيف Gmail. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：新邮件；识别意图；添加 Gmail 标签。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：新郵件；辨識意圖；加上 Gmail 標籤。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/2740-basic-automatic-gmail-email-labelling-with-openai-and-gmail-api/","sourceName":"Basic automatic Gmail email labelling with OpenAI and Gmail API","sourceEvidence":"n8n official workflows homepage, Trending AI templates, displayed item #5 (checked 2026-12-27). Placement is a discovery signal, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/","priceUsd":null,"images":["workflow-inbox-classifier.webp","workflow-inbox-classifier-detail-1.webp","workflow-inbox-classifier-detail-2.webp","workflow-inbox-classifier-detail-3.webp"],"integrations":["Gmail","OpenAI"],"workflow":{"en":{"input":"New email","process":"Classify intent","output":"Apply Gmail label"},"fa":{"input":"ایمیل جدید","process":"تشخیص موضوع","output":"اعمال برچسب Gmail"},"es":{"input":"Correo nuevo","process":"Clasificar intención","output":"Aplicar etiqueta Gmail"},"de":{"input":"Neue E-Mail","process":"Anliegen erkennen","output":"Gmail-Label setzen"},"ar":{"input":"رسالة جديدة","process":"تصنيف الغرض","output":"إضافة تصنيف Gmail"},"zh":{"input":"新邮件","process":"识别意图","output":"添加 Gmail 标签"},"zh-TW":{"input":"新郵件","process":"辨識意圖","output":"加上 Gmail 標籤"}},"sourceTemplateId":"2740"},{"id":"workflow-landing-page-audit","name":"Landing Page Audit","category":"automation","niche":{"en":"Conversion optimization","fa":"بهینه‌سازی تبدیل","es":"Optimización de conversión","de":"Conversion-Optimierung","ar":"تحسين التحويل","zh":"转化优化","zh-TW":"轉換最佳化"},"summary":{"en":"Analyze a public landing page and generate actionable AI recommendations for its messaging and layout.","fa":"صفحه فرود عمومی را تحلیل کنید و پیشنهادهای اجرایی برای پیام و چیدمان آن دریافت کنید.","es":"Analiza una página de destino pública y genera recomendaciones de IA para su mensaje y estructura.","de":"Eine öffentliche Landingpage analysieren und KI-Empfehlungen für Botschaft und Aufbau erhalten.","ar":"حلّل صفحة هبوط عامة واحصل على توصيات لتحسين الرسالة والتصميم باستخدام الذكاء الاصطناعي.","zh":"分析公开落地页并生成有关文案和布局的 AI 改进建议。","zh-TW":"分析公開登陸頁並產生文案及版面配置的 AI 改善建議。"},"body":{"en":"Analyze a public landing page and generate actionable AI recommendations for its messaging and layout. Proposed integrations: Public webpages, OpenAI. YS designs the workflow around your business data, access rules and review steps.","fa":"صفحه فرود عمومی را تحلیل کنید و پیشنهادهای اجرایی برای پیام و چیدمان آن دریافت کنید. اتصال‌های پیشنهادی: Public webpages, OpenAI. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Analiza una página de destino pública y genera recomendaciones de IA para su mensaje y estructura. Integraciones propuestas: Public webpages, OpenAI. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Eine öffentliche Landingpage analysieren und KI-Empfehlungen für Botschaft und Aufbau erhalten. Vorgeschlagene Integrationen: Public webpages, OpenAI. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"حلّل صفحة هبوط عامة واحصل على توصيات لتحسين الرسالة والتصميم باستخدام الذكاء الاصطناعي. عمليات التكامل المقترحة: Public webpages, OpenAI. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"分析公开落地页并生成有关文案和布局的 AI 改进建议。 建议集成：Public webpages, OpenAI。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"分析公開登陸頁並產生文案及版面配置的 AI 改善建議。 建議整合：Public webpages, OpenAI。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Page URL","Review page content","Optimization brief"],"fa":["آدرس صفحه","تحلیل محتوای صفحه","گزارش بهینه‌سازی"],"es":["URL de página","Analizar contenido","Informe de mejoras"],"de":["Seiten-URL","Inhalt prüfen","Optimierungsbericht"],"ar":["رابط الصفحة","تحليل المحتوى","تقرير التحسين"],"zh":["页面网址","分析页面内容","优化建议"],"zh-TW":["頁面網址","分析頁面內容","最佳化建議"]},"audience":{"en":"Marketing teams, agencies and product owners","fa":"تیم‌های مارکتینگ، آژانس‌ها و صاحبان محصول","es":"Equipos de marketing y producto","de":"Marketing- und Produktteams","ar":"فرق التسويق والمنتج","zh":"营销团队及产品负责人","zh-TW":"行銷團隊及產品負責人"},"scope":{"en":"Design and configure: Page URL; Review page content; Optimization brief. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: آدرس صفحه؛ تحلیل محتوای صفحه؛ گزارش بهینه‌سازی. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: URL de página; Analizar contenido; Informe de mejoras. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Seiten-URL; Inhalt prüfen; Optimierungsbericht. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: رابط الصفحة؛ تحليل المحتوى؛ تقرير التحسين. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：页面网址；分析页面内容；优化建议。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：頁面網址；分析頁面內容；最佳化建議。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/3100-analyze-landing-page-with-openai-and-get-optimization-tips/","sourceName":"Analyze Landing Page with OpenAI and Get Optimization Tips","sourceEvidence":"n8n official workflows homepage, Trending AI templates, displayed item #6 (checked 2026-12-27). Placement is a discovery signal, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/","priceUsd":null,"images":["workflow-landing-page-audit.webp","workflow-landing-page-audit-detail-1.webp","workflow-landing-page-audit-detail-2.webp","workflow-landing-page-audit-detail-3.webp"],"integrations":["Public webpages","OpenAI"],"workflow":{"en":{"input":"Page URL","process":"Review page content","output":"Optimization brief"},"fa":{"input":"آدرس صفحه","process":"تحلیل محتوای صفحه","output":"گزارش بهینه‌سازی"},"es":{"input":"URL de página","process":"Analizar contenido","output":"Informe de mejoras"},"de":{"input":"Seiten-URL","process":"Inhalt prüfen","output":"Optimierungsbericht"},"ar":{"input":"رابط الصفحة","process":"تحليل المحتوى","output":"تقرير التحسين"},"zh":{"input":"页面网址","process":"分析页面内容","output":"优化建议"},"zh-TW":{"input":"頁面網址","process":"分析頁面內容","output":"最佳化建議"}},"sourceTemplateId":"3100"},{"id":"workflow-seo-rank-monitor","name":"SEO Rank Monitor","category":"automation","niche":{"en":"Search visibility","fa":"پایش سئو","es":"Visibilidad SEO","de":"Suchsichtbarkeit","ar":"الظهور في البحث","zh":"搜索可见度","zh-TW":"搜尋能見度"},"summary":{"en":"Track target keyword rankings on a schedule, compare observed movements and summarize search performance.","fa":"رتبه کلمات کلیدی هدف را دوره‌ای بررسی کنید، تغییرات مشاهده‌شده را مقایسه کنید و خلاصه عملکرد جستجو را بگیرید.","es":"Sigue posiciones de palabras clave, compara cambios observados y resume el rendimiento de búsqueda.","de":"Keyword-Rankings regelmäßig prüfen, Veränderungen vergleichen und Suchleistung zusammenfassen.","ar":"تابع ترتيب الكلمات المفتاحية دوريًا وقارن التغيرات المرصودة ولخّص أداء البحث.","zh":"定期跟踪目标关键词排名，比较实际变化并汇总搜索表现。","zh-TW":"定期追蹤目標關鍵字排名，比較觀察到的變化並彙整搜尋表現。"},"body":{"en":"Track target keyword rankings on a schedule, compare observed movements and summarize search performance. Proposed integrations: Bright Data MCP, OpenAI, n8n self-hosted. YS designs the workflow around your business data, access rules and review steps.","fa":"رتبه کلمات کلیدی هدف را دوره‌ای بررسی کنید، تغییرات مشاهده‌شده را مقایسه کنید و خلاصه عملکرد جستجو را بگیرید. اتصال‌های پیشنهادی: Bright Data MCP, OpenAI, n8n self-hosted. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Sigue posiciones de palabras clave, compara cambios observados y resume el rendimiento de búsqueda. Integraciones propuestas: Bright Data MCP, OpenAI, n8n self-hosted. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Keyword-Rankings regelmäßig prüfen, Veränderungen vergleichen und Suchleistung zusammenfassen. Vorgeschlagene Integrationen: Bright Data MCP, OpenAI, n8n self-hosted. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"تابع ترتيب الكلمات المفتاحية دوريًا وقارن التغيرات المرصودة ولخّص أداء البحث. عمليات التكامل المقترحة: Bright Data MCP, OpenAI, n8n self-hosted. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"定期跟踪目标关键词排名，比较实际变化并汇总搜索表现。 建议集成：Bright Data MCP, OpenAI, n8n self-hosted。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"定期追蹤目標關鍵字排名，比較觀察到的變化並彙整搜尋表現。 建議整合：Bright Data MCP, OpenAI, n8n self-hosted。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Keyword list","Check search ranks","Ranking report"],"fa":["فهرست کلمات کلیدی","بررسی رتبه جستجو","گزارش رتبه‌ها"],"es":["Lista de palabras clave","Consultar posiciones","Informe de ranking"],"de":["Keyword-Liste","Positionen prüfen","Ranking-Bericht"],"ar":["قائمة الكلمات","فحص الترتيب","تقرير النتائج"],"zh":["关键词列表","查询排名","排名报告"],"zh-TW":["關鍵字清單","查詢排名","排名報告"]},"audience":{"en":"SEO teams and site owners","fa":"تیم‌های سئو و صاحبان وب‌سایت","es":"Equipos SEO y propietarios web","de":"SEO-Teams und Websitebetreiber","ar":"فرق تحسين محركات البحث وأصحاب المواقع","zh":"SEO 团队与网站负责人","zh-TW":"SEO 團隊與網站負責人"},"scope":{"en":"Design and configure: Keyword list; Check search ranks; Ranking report. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: فهرست کلمات کلیدی؛ بررسی رتبه جستجو؛ گزارش رتبه‌ها. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Lista de palabras clave; Consultar posiciones; Informe de ranking. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Keyword-Liste; Positionen prüfen; Ranking-Bericht. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: قائمة الكلمات؛ فحص الترتيب؛ تقرير النتائج. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：关键词列表；查询排名；排名报告。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：關鍵字清單；查詢排名；排名報告。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/5962-track-seo-keyword-rankings-with-bright-data-mcp-and-gpt-52-ai-analysis/","sourceName":"Track SEO keyword rankings with Bright Data MCP and GPT-5.2 AI analysis","sourceEvidence":"n8n official workflows homepage, Trending AI templates, displayed item #1 (checked 2026-12-27). Placement is a discovery signal, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/","priceUsd":null,"images":["workflow-seo-rank-monitor.webp","workflow-seo-rank-monitor-detail-1.webp","workflow-seo-rank-monitor-detail-2.webp","workflow-seo-rank-monitor-detail-3.webp"],"integrations":["Bright Data MCP","OpenAI","n8n self-hosted"],"workflow":{"en":{"input":"Keyword list","process":"Check search ranks","output":"Ranking report"},"fa":{"input":"فهرست کلمات کلیدی","process":"بررسی رتبه جستجو","output":"گزارش رتبه‌ها"},"es":{"input":"Lista de palabras clave","process":"Consultar posiciones","output":"Informe de ranking"},"de":{"input":"Keyword-Liste","process":"Positionen prüfen","output":"Ranking-Bericht"},"ar":{"input":"قائمة الكلمات","process":"فحص الترتيب","output":"تقرير النتائج"},"zh":{"input":"关键词列表","process":"查询排名","output":"排名报告"},"zh-TW":{"input":"關鍵字清單","process":"查詢排名","output":"排名報告"}},"sourceTemplateId":"5962"},{"id":"workflow-review-monitor","name":"Review Monitor","category":"automation","niche":{"en":"Customer insights","fa":"تحلیل مشتری","es":"Opiniones de clientes","de":"Kundenfeedback","ar":"رؤى العملاء","zh":"客户洞察","zh-TW":"客戶洞察"},"summary":{"en":"Collect product reviews, assess sentiment and surface relevant feedback to the team through Telegram.","fa":"نظرات محصول را گردآوری کنید، احساسات را تحلیل کنید و بازخوردهای مهم را در تلگرام به تیم برسانید.","es":"Recopila reseñas, analiza el sentimiento y comparte comentarios relevantes por Telegram.","de":"Produktbewertungen erfassen, Stimmung analysieren und wichtige Rückmeldungen per Telegram teilen.","ar":"اجمع مراجعات المنتجات وحلّل مشاعرها وأرسل الملاحظات المهمة للفريق عبر Telegram.","zh":"收集商品评论、分析情感倾向，并通过 Telegram 向团队推送重要反馈。","zh-TW":"蒐集商品評論、分析情緒傾向，並透過 Telegram 通知團隊重要回饋。"},"body":{"en":"Collect product reviews, assess sentiment and surface relevant feedback to the team through Telegram. Proposed integrations: Decodo, Gemini, Google Sheets, Telegram. YS designs the workflow around your business data, access rules and review steps.","fa":"نظرات محصول را گردآوری کنید، احساسات را تحلیل کنید و بازخوردهای مهم را در تلگرام به تیم برسانید. اتصال‌های پیشنهادی: Decodo, Gemini, Google Sheets, Telegram. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Recopila reseñas, analiza el sentimiento y comparte comentarios relevantes por Telegram. Integraciones propuestas: Decodo, Gemini, Google Sheets, Telegram. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Produktbewertungen erfassen, Stimmung analysieren und wichtige Rückmeldungen per Telegram teilen. Vorgeschlagene Integrationen: Decodo, Gemini, Google Sheets, Telegram. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"اجمع مراجعات المنتجات وحلّل مشاعرها وأرسل الملاحظات المهمة للفريق عبر Telegram. عمليات التكامل المقترحة: Decodo, Gemini, Google Sheets, Telegram. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"收集商品评论、分析情感倾向，并通过 Telegram 向团队推送重要反馈。 建议集成：Decodo, Gemini, Google Sheets, Telegram。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"蒐集商品評論、分析情緒傾向，並透過 Telegram 通知團隊重要回饋。 建議整合：Decodo, Gemini, Google Sheets, Telegram。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Product reviews","Analyze sentiment","Telegram insight"],"fa":["نظرات محصول","تحلیل احساسات","گزارش تلگرام"],"es":["Reseñas de productos","Analizar sentimiento","Aviso Telegram"],"de":["Produktbewertungen","Stimmung analysieren","Telegram-Hinweis"],"ar":["مراجعات المنتجات","تحليل المشاعر","إشعار Telegram"],"zh":["商品评论","情感分析","Telegram 通知"],"zh-TW":["商品評論","情緒分析","Telegram 通知"]},"audience":{"en":"E-commerce brands and customer experience teams","fa":"برندهای فروشگاهی و تیم‌های تجربه مشتری","es":"Marcas de comercio electrónico y equipos de experiencia","de":"Onlineshops und CX-Teams","ar":"متاجر التجارة الإلكترونية وفرق تجربة العميل","zh":"电商品牌与客户体验团队","zh-TW":"電商品牌與客戶體驗團隊"},"scope":{"en":"Design and configure: Product reviews; Analyze sentiment; Telegram insight. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: نظرات محصول؛ تحلیل احساسات؛ گزارش تلگرام. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Reseñas de productos; Analizar sentimiento; Aviso Telegram. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Produktbewertungen; Stimmung analysieren; Telegram-Hinweis. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: مراجعات المنتجات؛ تحليل المشاعر؛ إشعار Telegram. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：商品评论；情感分析；Telegram 通知。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：商品評論；情緒分析；Telegram 通知。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/11632-automated-product-review-monitoring-with-sentiment-analysis-via-decodo-gemini-and-telegram/","sourceName":"Automated product review monitoring with sentiment analysis via Decodo, Gemini & Telegram","sourceEvidence":"n8n official workflows homepage, Featured templates, displayed item #5 (checked 2026-12-27). Placement is a discovery signal, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/","priceUsd":null,"images":["workflow-review-monitor.webp","workflow-review-monitor-detail-1.webp","workflow-review-monitor-detail-2.webp","workflow-review-monitor-detail-3.webp"],"integrations":["Decodo","Gemini","Google Sheets","Telegram"],"workflow":{"en":{"input":"Product reviews","process":"Analyze sentiment","output":"Telegram insight"},"fa":{"input":"نظرات محصول","process":"تحلیل احساسات","output":"گزارش تلگرام"},"es":{"input":"Reseñas de productos","process":"Analizar sentimiento","output":"Aviso Telegram"},"de":{"input":"Produktbewertungen","process":"Stimmung analysieren","output":"Telegram-Hinweis"},"ar":{"input":"مراجعات المنتجات","process":"تحليل المشاعر","output":"إشعار Telegram"},"zh":{"input":"商品评论","process":"情感分析","output":"Telegram 通知"},"zh-TW":{"input":"商品評論","process":"情緒分析","output":"Telegram 通知"}},"sourceTemplateId":"11632"},{"id":"workflow-marketing-reports","name":"Unified Marketing Reports","category":"automation","niche":{"en":"Marketing analytics","fa":"تحلیل بازاریابی","es":"Analítica de marketing","de":"Marketing-Analytik","ar":"تحليلات التسويق","zh":"营销分析","zh-TW":"行銷分析"},"summary":{"en":"Combine weekly or monthly analytics, advertising and CRM metrics into a unified performance report.","fa":"شاخص‌های تحلیل وب، تبلیغات و CRM را در گزارش واحد هفتگی یا ماهانه جمع کنید.","es":"Combina métricas semanales o mensuales de analítica, publicidad y CRM en un informe unificado.","de":"Wöchentliche oder monatliche Web-, Werbe- und CRM-Kennzahlen zu einem Bericht vereinen.","ar":"اجمع مؤشرات التحليلات والإعلانات وCRM أسبوعيًا أو شهريًا في تقرير أداء موحد.","zh":"将网站分析、广告与 CRM 的每周或每月指标整理为统一绩效报告。","zh-TW":"將網站分析、廣告與 CRM 的每週或每月指標彙整為統一成效報告。"},"body":{"en":"Combine weekly or monthly analytics, advertising and CRM metrics into a unified performance report. Proposed integrations: Google Analytics, Google Ads, Meta Ads, HubSpot. YS designs the workflow around your business data, access rules and review steps.","fa":"شاخص‌های تحلیل وب، تبلیغات و CRM را در گزارش واحد هفتگی یا ماهانه جمع کنید. اتصال‌های پیشنهادی: Google Analytics, Google Ads, Meta Ads, HubSpot. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Combina métricas semanales o mensuales de analítica, publicidad y CRM en un informe unificado. Integraciones propuestas: Google Analytics, Google Ads, Meta Ads, HubSpot. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Wöchentliche oder monatliche Web-, Werbe- und CRM-Kennzahlen zu einem Bericht vereinen. Vorgeschlagene Integrationen: Google Analytics, Google Ads, Meta Ads, HubSpot. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"اجمع مؤشرات التحليلات والإعلانات وCRM أسبوعيًا أو شهريًا في تقرير أداء موحد. عمليات التكامل المقترحة: Google Analytics, Google Ads, Meta Ads, HubSpot. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"将网站分析、广告与 CRM 的每周或每月指标整理为统一绩效报告。 建议集成：Google Analytics, Google Ads, Meta Ads, HubSpot。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"將網站分析、廣告與 CRM 的每週或每月指標彙整為統一成效報告。 建議整合：Google Analytics, Google Ads, Meta Ads, HubSpot。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Campaign metrics","Combine sources","Unified report"],"fa":["شاخص‌های کمپین","ادغام منابع","گزارش یکپارچه"],"es":["Métricas de campaña","Unificar fuentes","Informe integrado"],"de":["Kampagnenkennzahlen","Quellen kombinieren","Gesamtbericht"],"ar":["مؤشرات الحملات","دمج المصادر","تقرير موحد"],"zh":["营销指标","合并来源","统一报告"],"zh-TW":["行銷指標","合併來源","統一報告"]},"audience":{"en":"Marketing leaders, performance teams and agencies","fa":"مدیران بازاریابی، تیم‌های پرفورمنس و آژانس‌ها","es":"Líderes de marketing y agencias","de":"Marketingleitung und Agenturen","ar":"قادة التسويق والوكالات","zh":"营销负责人、绩效团队及代理商","zh-TW":"行銷主管、成效團隊及代理商"},"scope":{"en":"Design and configure: Campaign metrics; Combine sources; Unified report. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: شاخص‌های کمپین؛ ادغام منابع؛ گزارش یکپارچه. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Métricas de campaña; Unificar fuentes; Informe integrado. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Kampagnenkennzahlen; Quellen kombinieren; Gesamtbericht. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: مؤشرات الحملات؛ دمج المصادر؛ تقرير موحد. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：营销指标；合并来源；统一报告。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：行銷指標；合併來源；統一報告。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/12124-automate-unified-marketing-reports-with-google-analytics-google-ads-meta-ads-and-hubspot/","sourceName":"Automate unified marketing reports with Google Analytics, Google Ads, Meta Ads & HubSpot","sourceEvidence":"n8n official workflows homepage, Featured templates, displayed item #6 (checked 2026-12-27). Placement is a discovery signal, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/","priceUsd":null,"images":["workflow-marketing-reports.webp","workflow-marketing-reports-detail-1.webp","workflow-marketing-reports-detail-2.webp","workflow-marketing-reports-detail-3.webp"],"integrations":["Google Analytics","Google Ads","Meta Ads","HubSpot"],"workflow":{"en":{"input":"Campaign metrics","process":"Combine sources","output":"Unified report"},"fa":{"input":"شاخص‌های کمپین","process":"ادغام منابع","output":"گزارش یکپارچه"},"es":{"input":"Métricas de campaña","process":"Unificar fuentes","output":"Informe integrado"},"de":{"input":"Kampagnenkennzahlen","process":"Quellen kombinieren","output":"Gesamtbericht"},"ar":{"input":"مؤشرات الحملات","process":"دمج المصادر","output":"تقرير موحد"},"zh":{"input":"营销指标","process":"合并来源","output":"统一报告"},"zh-TW":{"input":"行銷指標","process":"合併來源","output":"統一報告"}},"sourceTemplateId":"12124"},{"id":"workflow-expense-capture","name":"Expense Capture","category":"automation","niche":{"en":"Expense management","fa":"مدیریت هزینه","es":"Gestión de gastos","de":"Ausgabenverwaltung","ar":"إدارة المصروفات","zh":"费用管理","zh-TW":"費用管理"},"summary":{"en":"Send expense details by Telegram voice, photo or text and structure them into a Google Sheets ledger.","fa":"جزئیات هزینه را با صوت، عکس یا متن تلگرام وارد کنید تا به ردیف‌های منظم در Google Sheets تبدیل شوند.","es":"Envía gastos por voz, foto o texto en Telegram y conviértelos en registros estructurados de Google Sheets.","de":"Ausgaben per Telegram-Sprachnachricht, Foto oder Text erfassen und strukturiert in Google Sheets ablegen.","ar":"أرسل تفاصيل المصروفات صوتًا أو صورة أو نصًا عبر Telegram وسجّلها في Google Sheets.","zh":"通过 Telegram 发送语音、照片或文字费用信息，并将其整理到 Google Sheets 台账。","zh-TW":"透過 Telegram 傳送語音、照片或文字費用資訊，並整理到 Google Sheets 帳冊。"},"body":{"en":"Send expense details by Telegram voice, photo or text and structure them into a Google Sheets ledger. Proposed integrations: Telegram, Google Sheets, AI extraction. YS designs the workflow around your business data, access rules and review steps.","fa":"جزئیات هزینه را با صوت، عکس یا متن تلگرام وارد کنید تا به ردیف‌های منظم در Google Sheets تبدیل شوند. اتصال‌های پیشنهادی: Telegram, Google Sheets, AI extraction. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Envía gastos por voz, foto o texto en Telegram y conviértelos en registros estructurados de Google Sheets. Integraciones propuestas: Telegram, Google Sheets, AI extraction. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Ausgaben per Telegram-Sprachnachricht, Foto oder Text erfassen und strukturiert in Google Sheets ablegen. Vorgeschlagene Integrationen: Telegram, Google Sheets, AI extraction. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"أرسل تفاصيل المصروفات صوتًا أو صورة أو نصًا عبر Telegram وسجّلها في Google Sheets. عمليات التكامل المقترحة: Telegram, Google Sheets, AI extraction. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"通过 Telegram 发送语音、照片或文字费用信息，并将其整理到 Google Sheets 台账。 建议集成：Telegram, Google Sheets, AI extraction。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"透過 Telegram 傳送語音、照片或文字費用資訊，並整理到 Google Sheets 帳冊。 建議整合：Telegram, Google Sheets, AI extraction。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Receipt or message","Extract expense fields","Record in Sheets"],"fa":["رسید یا پیام","استخراج داده هزینه","ثبت در Sheets"],"es":["Recibo o mensaje","Extraer datos","Guardar en Sheets"],"de":["Beleg oder Nachricht","Felder extrahieren","In Sheets speichern"],"ar":["إيصال أو رسالة","استخراج البيانات","حفظ في Sheets"],"zh":["收据或消息","提取费用字段","记录到表格"],"zh-TW":["收據或訊息","擷取費用欄位","記錄到試算表"]},"audience":{"en":"Small businesses, finance teams and independent professionals","fa":"کسب‌وکارهای کوچک، تیم‌های مالی و فریلنسرها","es":"Pymes, equipos financieros y profesionales","de":"Kleine Unternehmen und Finanzteams","ar":"الشركات الصغيرة وفرق المالية","zh":"小企业、财务团队和自由职业者","zh-TW":"小型企業、財務團隊及自由工作者"},"scope":{"en":"Design and configure: Receipt or message; Extract expense fields; Record in Sheets. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: رسید یا پیام؛ استخراج داده هزینه؛ ثبت در Sheets. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Recibo o mensaje; Extraer datos; Guardar en Sheets. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Beleg oder Nachricht; Felder extrahieren; In Sheets speichern. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: إيصال أو رسالة؛ استخراج البيانات؛ حفظ في Sheets. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：收据或消息；提取费用字段；记录到表格。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：收據或訊息；擷取費用欄位；記錄到試算表。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/12006-ai-expense-tracker-telegram-voicephototext-to-sheets/","sourceName":"AI expense tracker: Telegram voice/photo/text to sheets","sourceEvidence":"n8n official workflows homepage, Featured templates, displayed item #7 (checked 2026-12-27). Placement is a discovery signal, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/","priceUsd":null,"images":["workflow-expense-capture.webp","workflow-expense-capture-detail-1.webp","workflow-expense-capture-detail-2.webp","workflow-expense-capture-detail-3.webp"],"integrations":["Telegram","Google Sheets","AI extraction"],"workflow":{"en":{"input":"Receipt or message","process":"Extract expense fields","output":"Record in Sheets"},"fa":{"input":"رسید یا پیام","process":"استخراج داده هزینه","output":"ثبت در Sheets"},"es":{"input":"Recibo o mensaje","process":"Extraer datos","output":"Guardar en Sheets"},"de":{"input":"Beleg oder Nachricht","process":"Felder extrahieren","output":"In Sheets speichern"},"ar":{"input":"إيصال أو رسالة","process":"استخراج البيانات","output":"حفظ في Sheets"},"zh":{"input":"收据或消息","process":"提取费用字段","output":"记录到表格"},"zh-TW":{"input":"收據或訊息","process":"擷取費用欄位","output":"記錄到試算表"}},"sourceTemplateId":"12006"},{"id":"workflow-invoice-intake","name":"Invoice Intake","category":"automation","niche":{"en":"Accounts payable","fa":"حساب‌های پرداختنی","es":"Cuentas por pagar","de":"Kreditorenbuchhaltung","ar":"الحسابات الدائنة","zh":"应付账款","zh-TW":"應付帳款"},"summary":{"en":"Receive invoice documents from Telegram, extract key fields with OCR and route them to Sheets and SAP.","fa":"فاکتور دریافتی از تلگرام را با OCR پردازش کنید و اطلاعات کلیدی را به Sheets و SAP منتقل کنید.","es":"Recibe facturas por Telegram, extrae campos con OCR y envíalos a Sheets y SAP.","de":"Rechnungen über Telegram empfangen, Felder per OCR extrahieren und an Sheets und SAP übergeben.","ar":"استقبل الفواتير عبر Telegram واستخرج الحقول باستخدام OCR ومررها إلى Sheets وSAP.","zh":"从 Telegram 接收发票，使用 OCR 提取主要字段并传送至 Sheets 和 SAP。","zh-TW":"從 Telegram 接收發票，使用 OCR 擷取主要欄位並傳送至 Sheets 和 SAP。"},"body":{"en":"Receive invoice documents from Telegram, extract key fields with OCR and route them to Sheets and SAP. Proposed integrations: Telegram, LlamaIndex OCR, OpenAI, Google Sheets, SAP. YS designs the workflow around your business data, access rules and review steps.","fa":"فاکتور دریافتی از تلگرام را با OCR پردازش کنید و اطلاعات کلیدی را به Sheets و SAP منتقل کنید. اتصال‌های پیشنهادی: Telegram, LlamaIndex OCR, OpenAI, Google Sheets, SAP. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Recibe facturas por Telegram, extrae campos con OCR y envíalos a Sheets y SAP. Integraciones propuestas: Telegram, LlamaIndex OCR, OpenAI, Google Sheets, SAP. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Rechnungen über Telegram empfangen, Felder per OCR extrahieren und an Sheets und SAP übergeben. Vorgeschlagene Integrationen: Telegram, LlamaIndex OCR, OpenAI, Google Sheets, SAP. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"استقبل الفواتير عبر Telegram واستخرج الحقول باستخدام OCR ومررها إلى Sheets وSAP. عمليات التكامل المقترحة: Telegram, LlamaIndex OCR, OpenAI, Google Sheets, SAP. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"从 Telegram 接收发票，使用 OCR 提取主要字段并传送至 Sheets 和 SAP。 建议集成：Telegram, LlamaIndex OCR, OpenAI, Google Sheets, SAP。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"從 Telegram 接收發票，使用 OCR 擷取主要欄位並傳送至 Sheets 和 SAP。 建議整合：Telegram, LlamaIndex OCR, OpenAI, Google Sheets, SAP。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Invoice received","OCR extraction","ERP intake"],"fa":["دریافت فاکتور","استخراج OCR","ورود به ERP"],"es":["Factura recibida","Extracción OCR","Entrada ERP"],"de":["Rechnung erhalten","OCR-Extraktion","ERP-Eingang"],"ar":["فاتورة واردة","استخراج OCR","إدخال ERP"],"zh":["收到发票","OCR 提取","ERP 录入"],"zh-TW":["收到發票","OCR 擷取","ERP 匯入"]},"audience":{"en":"Accounting and accounts payable teams","fa":"تیم‌های حسابداری و حساب‌های پرداختنی","es":"Equipos contables y de cuentas por pagar","de":"Buchhaltung und Kreditorenteams","ar":"فرق المحاسبة والحسابات الدائنة","zh":"会计和应付账款团队","zh-TW":"會計及應付帳款團隊"},"scope":{"en":"Design and configure: Invoice received; OCR extraction; ERP intake. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: دریافت فاکتور؛ استخراج OCR؛ ورود به ERP. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Factura recibida; Extracción OCR; Entrada ERP. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Rechnung erhalten; OCR-Extraktion; ERP-Eingang. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: فاتورة واردة؛ استخراج OCR؛ إدخال ERP. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：收到发票；OCR 提取；ERP 录入。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：收到發票；OCR 擷取；ERP 匯入。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/4849-automated-invoice-processing-with-telegram-gpt-4o-ocr-and-sap-integration/","sourceName":"Automated invoice processing with Telegram, GPT-4o, OCR and SAP integration","sourceEvidence":"n8n official category: Top 485 Invoice Processing workflow automation templates; first-page displayed item #1 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/invoice-processing/","priceUsd":null,"images":["workflow-invoice-intake.webp","workflow-invoice-intake-detail-1.webp","workflow-invoice-intake-detail-2.webp","workflow-invoice-intake-detail-3.webp"],"integrations":["Telegram","LlamaIndex OCR","OpenAI","Google Sheets","SAP"],"workflow":{"en":{"input":"Invoice received","process":"OCR extraction","output":"ERP intake"},"fa":{"input":"دریافت فاکتور","process":"استخراج OCR","output":"ورود به ERP"},"es":{"input":"Factura recibida","process":"Extracción OCR","output":"Entrada ERP"},"de":{"input":"Rechnung erhalten","process":"OCR-Extraktion","output":"ERP-Eingang"},"ar":{"input":"فاتورة واردة","process":"استخراج OCR","output":"إدخال ERP"},"zh":{"input":"收到发票","process":"OCR 提取","output":"ERP 录入"},"zh-TW":{"input":"收到發票","process":"OCR 擷取","output":"ERP 匯入"}},"sourceTemplateId":"4849"},{"id":"workflow-invoice-recovery","name":"Invoice Recovery","category":"automation","niche":{"en":"Receivables management","fa":"حساب‌های دریافتنی","es":"Cuentas por cobrar","de":"Debitorenmanagement","ar":"الحسابات المدينة","zh":"应收账款","zh-TW":"應收帳款"},"summary":{"en":"Identify overdue invoices from a ledger, prepare personalized reminders and route follow-ups for review.","fa":"فاکتورهای معوق را از دفتر مالی تشخیص دهید، یادآوری شخصی‌سازی‌شده بسازید و پیگیری را برای تأیید ارسال کنید.","es":"Identifica facturas vencidas, prepara recordatorios personalizados y encamina el seguimiento para revisión.","de":"Überfällige Rechnungen erkennen, personalisierte Erinnerungen entwerfen und zur Prüfung weiterleiten.","ar":"حدّد الفواتير المتأخرة وأعد رسائل تذكير مخصصة ووجّه المتابعة للمراجعة.","zh":"识别逾期发票，生成个性化提醒草稿并将后续跟进交由审核。","zh-TW":"辨識逾期發票，產生個人化提醒草稿並將後續追蹤交由審核。"},"body":{"en":"Identify overdue invoices from a ledger, prepare personalized reminders and route follow-ups for review. Proposed integrations: Google Sheets, OpenAI, Gmail, Slack. YS designs the workflow around your business data, access rules and review steps.","fa":"فاکتورهای معوق را از دفتر مالی تشخیص دهید، یادآوری شخصی‌سازی‌شده بسازید و پیگیری را برای تأیید ارسال کنید. اتصال‌های پیشنهادی: Google Sheets, OpenAI, Gmail, Slack. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Identifica facturas vencidas, prepara recordatorios personalizados y encamina el seguimiento para revisión. Integraciones propuestas: Google Sheets, OpenAI, Gmail, Slack. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Überfällige Rechnungen erkennen, personalisierte Erinnerungen entwerfen und zur Prüfung weiterleiten. Vorgeschlagene Integrationen: Google Sheets, OpenAI, Gmail, Slack. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"حدّد الفواتير المتأخرة وأعد رسائل تذكير مخصصة ووجّه المتابعة للمراجعة. عمليات التكامل المقترحة: Google Sheets, OpenAI, Gmail, Slack. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"识别逾期发票，生成个性化提醒草稿并将后续跟进交由审核。 建议集成：Google Sheets, OpenAI, Gmail, Slack。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"辨識逾期發票，產生個人化提醒草稿並將後續追蹤交由審核。 建議整合：Google Sheets, OpenAI, Gmail, Slack。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Overdue ledger","Draft reminder","Review and route"],"fa":["فهرست بدهی معوق","پیش‌نویس یادآوری","تأیید و ارجاع"],"es":["Facturas vencidas","Redactar aviso","Revisar y dirigir"],"de":["Überfällige Posten","Erinnerung entwerfen","Prüfen und weiterleiten"],"ar":["فواتير متأخرة","صياغة تذكير","مراجعة وتوجيه"],"zh":["逾期账单","提醒草稿","审核与转发"],"zh-TW":["逾期帳單","提醒草稿","審核與轉送"]},"audience":{"en":"Finance, collections and operations teams","fa":"تیم‌های مالی، وصول مطالبات و عملیات","es":"Finanzas y cobros","de":"Finanz- und Forderungsteams","ar":"فرق المالية والتحصيل","zh":"财务及催收团队","zh-TW":"財務及催收團隊"},"scope":{"en":"Design and configure: Overdue ledger; Draft reminder; Review and route. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: فهرست بدهی معوق؛ پیش‌نویس یادآوری؛ تأیید و ارجاع. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Facturas vencidas; Redactar aviso; Revisar y dirigir. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Überfällige Posten; Erinnerung entwerfen; Prüfen und weiterleiten. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: فواتير متأخرة؛ صياغة تذكير؛ مراجعة وتوجيه. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：逾期账单；提醒草稿；审核与转发。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：逾期帳單；提醒草稿；審核與轉送。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/16602-recover-overdue-invoices-with-gpt-4o-mini-gmail-google-sheets-and-slack/","sourceName":"Recover overdue invoices with GPT-4o-mini, Gmail, Google Sheets and Slack","sourceEvidence":"n8n official category: Top 485 Invoice Processing workflow automation templates; first-page displayed item #2 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/invoice-processing/","priceUsd":null,"images":["workflow-invoice-recovery.webp","workflow-invoice-recovery-detail-1.webp","workflow-invoice-recovery-detail-2.webp","workflow-invoice-recovery-detail-3.webp"],"integrations":["Google Sheets","OpenAI","Gmail","Slack"],"workflow":{"en":{"input":"Overdue ledger","process":"Draft reminder","output":"Review and route"},"fa":{"input":"فهرست بدهی معوق","process":"پیش‌نویس یادآوری","output":"تأیید و ارجاع"},"es":{"input":"Facturas vencidas","process":"Redactar aviso","output":"Revisar y dirigir"},"de":{"input":"Überfällige Posten","process":"Erinnerung entwerfen","output":"Prüfen und weiterleiten"},"ar":{"input":"فواتير متأخرة","process":"صياغة تذكير","output":"مراجعة وتوجيه"},"zh":{"input":"逾期账单","process":"提醒草稿","output":"审核与转发"},"zh-TW":{"input":"逾期帳單","process":"提醒草稿","output":"審核與轉送"}},"sourceTemplateId":"16602"},{"id":"workflow-three-way-invoice-match","name":"Three-Way Invoice Match","category":"automation","niche":{"en":"Procurement control","fa":"کنترل خرید","es":"Control de compras","de":"Einkaufskontrolle","ar":"رقابة المشتريات","zh":"采购控制","zh-TW":"採購控制"},"summary":{"en":"Extract vendor invoice fields and match them against purchase orders and goods received notes; flag discrepancies for review.","fa":"اطلاعات فاکتور تأمین‌کننده را استخراج و با سفارش خرید و رسید ورود کالا تطبیق دهید؛ اختلاف‌ها را برای بررسی مشخص کنید.","es":"Extrae campos de facturas y compáralos con pedidos de compra y recepciones; marca discrepancias para revisión.","de":"Rechnungsfelder mit Bestellungen und Wareneingangsbelegen abgleichen und Abweichungen zur Prüfung markieren.","ar":"استخرج حقول فاتورة المورد وقارنها بأوامر الشراء وإشعارات استلام البضائع وحدد الاختلافات للمراجعة.","zh":"提取供应商发票字段，与采购订单和收货单比对，将差异交由人工审核。","zh-TW":"擷取供應商發票欄位，與採購單及收貨單比對，將差異交由人工審核。"},"body":{"en":"Extract vendor invoice fields and match them against purchase orders and goods received notes; flag discrepancies for review. Proposed integrations: Gmail, OpenAI, Google Sheets, Slack. YS designs the workflow around your business data, access rules and review steps.","fa":"اطلاعات فاکتور تأمین‌کننده را استخراج و با سفارش خرید و رسید ورود کالا تطبیق دهید؛ اختلاف‌ها را برای بررسی مشخص کنید. اتصال‌های پیشنهادی: Gmail, OpenAI, Google Sheets, Slack. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Extrae campos de facturas y compáralos con pedidos de compra y recepciones; marca discrepancias para revisión. Integraciones propuestas: Gmail, OpenAI, Google Sheets, Slack. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Rechnungsfelder mit Bestellungen und Wareneingangsbelegen abgleichen und Abweichungen zur Prüfung markieren. Vorgeschlagene Integrationen: Gmail, OpenAI, Google Sheets, Slack. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"استخرج حقول فاتورة المورد وقارنها بأوامر الشراء وإشعارات استلام البضائع وحدد الاختلافات للمراجعة. عمليات التكامل المقترحة: Gmail, OpenAI, Google Sheets, Slack. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"提取供应商发票字段，与采购订单和收货单比对，将差异交由人工审核。 建议集成：Gmail, OpenAI, Google Sheets, Slack。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"擷取供應商發票欄位，與採購單及收貨單比對，將差異交由人工審核。 建議整合：Gmail, OpenAI, Google Sheets, Slack。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Vendor invoice","Match PO and GRN","Discrepancy review"],"fa":["فاکتور تأمین‌کننده","تطبیق PO و GRN","بررسی مغایرت"],"es":["Factura de proveedor","Comparar PO y GRN","Revisar diferencias"],"de":["Lieferantenrechnung","Bestellung und Wareneingang","Abweichungen prüfen"],"ar":["فاتورة المورد","مطابقة PO وGRN","مراجعة الاختلافات"],"zh":["供应商发票","匹配 PO 与 GRN","差异审核"],"zh-TW":["供應商發票","比對 PO 與 GRN","差異審核"]},"audience":{"en":"Accounts payable and purchasing teams","fa":"تیم‌های خرید و حساب‌های پرداختنی","es":"Equipos de compras y cuentas por pagar","de":"Einkauf und Kreditorenbuchhaltung","ar":"فرق المشتريات والحسابات الدائنة","zh":"采购及应付账款团队","zh-TW":"採購及應付帳款團隊"},"scope":{"en":"Design and configure: Vendor invoice; Match PO and GRN; Discrepancy review. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: فاکتور تأمین‌کننده؛ تطبیق PO و GRN؛ بررسی مغایرت. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Factura de proveedor; Comparar PO y GRN; Revisar diferencias. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Lieferantenrechnung; Bestellung und Wareneingang; Abweichungen prüfen. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: فاتورة المورد؛ مطابقة PO وGRN؛ مراجعة الاختلافات. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：供应商发票；匹配 PO 与 GRN；差异审核。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：供應商發票；比對 PO 與 GRN；差異審核。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/21074-match-vendor-invoices-to-po-and-grn-with-openai-gmail-sheets-and-slack/","sourceName":"Match vendor invoices to PO and GRN with OpenAI, Gmail, Sheets and Slack","sourceEvidence":"n8n official category: Top 485 Invoice Processing workflow automation templates; first-page displayed item #4 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/invoice-processing/","priceUsd":null,"images":["workflow-three-way-invoice-match.webp","workflow-three-way-invoice-match-detail-1.webp","workflow-three-way-invoice-match-detail-2.webp","workflow-three-way-invoice-match-detail-3.webp"],"integrations":["Gmail","OpenAI","Google Sheets","Slack"],"workflow":{"en":{"input":"Vendor invoice","process":"Match PO and GRN","output":"Discrepancy review"},"fa":{"input":"فاکتور تأمین‌کننده","process":"تطبیق PO و GRN","output":"بررسی مغایرت"},"es":{"input":"Factura de proveedor","process":"Comparar PO y GRN","output":"Revisar diferencias"},"de":{"input":"Lieferantenrechnung","process":"Bestellung und Wareneingang","output":"Abweichungen prüfen"},"ar":{"input":"فاتورة المورد","process":"مطابقة PO وGRN","output":"مراجعة الاختلافات"},"zh":{"input":"供应商发票","process":"匹配 PO 与 GRN","output":"差异审核"},"zh-TW":{"input":"供應商發票","process":"比對 PO 與 GRN","output":"差異審核"}},"sourceTemplateId":"21074"},{"id":"workflow-inbound-lead-qualifier","name":"Inbound Lead Qualifier","category":"automation","niche":{"en":"Inbound sales","fa":"فروش ورودی","es":"Ventas entrantes","de":"Inbound-Vertrieb","ar":"المبيعات الواردة","zh":"入站销售","zh-TW":"入站銷售"},"summary":{"en":"Qualify website form submissions, check existing contacts and enrich company context before updating HubSpot.","fa":"درخواست‌های فرم سایت را ارزیابی کنید، مخاطبان تکراری را بررسی کنید و اطلاعات شرکت را پیش از ثبت در HubSpot تکمیل کنید.","es":"Califica formularios web, comprueba contactos existentes y amplía datos de empresa antes de actualizar HubSpot.","de":"Website-Anfragen qualifizieren, vorhandene Kontakte prüfen und Unternehmensdaten vor der HubSpot-Aktualisierung ergänzen.","ar":"قيّم نماذج الموقع وتحقق من جهات الاتصال الموجودة وأضف سياق الشركة قبل تحديث HubSpot.","zh":"评估网站表单线索，检查现有联系人，补充企业信息后更新 HubSpot。","zh-TW":"評估網站表單潛在客戶，檢查既有聯絡人，補充企業資訊後更新 HubSpot。"},"body":{"en":"Qualify website form submissions, check existing contacts and enrich company context before updating HubSpot. Proposed integrations: n8n Forms, Gaffa, HubSpot. YS designs the workflow around your business data, access rules and review steps.","fa":"درخواست‌های فرم سایت را ارزیابی کنید، مخاطبان تکراری را بررسی کنید و اطلاعات شرکت را پیش از ثبت در HubSpot تکمیل کنید. اتصال‌های پیشنهادی: n8n Forms, Gaffa, HubSpot. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Califica formularios web, comprueba contactos existentes y amplía datos de empresa antes de actualizar HubSpot. Integraciones propuestas: n8n Forms, Gaffa, HubSpot. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Website-Anfragen qualifizieren, vorhandene Kontakte prüfen und Unternehmensdaten vor der HubSpot-Aktualisierung ergänzen. Vorgeschlagene Integrationen: n8n Forms, Gaffa, HubSpot. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"قيّم نماذج الموقع وتحقق من جهات الاتصال الموجودة وأضف سياق الشركة قبل تحديث HubSpot. عمليات التكامل المقترحة: n8n Forms, Gaffa, HubSpot. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"评估网站表单线索，检查现有联系人，补充企业信息后更新 HubSpot。 建议集成：n8n Forms, Gaffa, HubSpot。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"評估網站表單潛在客戶，檢查既有聯絡人，補充企業資訊後更新 HubSpot。 建議整合：n8n Forms, Gaffa, HubSpot。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Website enquiry","Check fit and duplicates","Update HubSpot"],"fa":["درخواست وب‌سایت","ارزیابی و حذف تکراری","به‌روزرسانی HubSpot"],"es":["Consulta web","Evaluar y deduplicar","Actualizar HubSpot"],"de":["Website-Anfrage","Eignung und Dubletten prüfen","HubSpot aktualisieren"],"ar":["طلب من الموقع","تقييم ومنع التكرار","تحديث HubSpot"],"zh":["网站咨询","评估及去重","更新 HubSpot"],"zh-TW":["網站詢問","評估及去重","更新 HubSpot"]},"audience":{"en":"B2B sales and revenue operations teams","fa":"تیم‌های فروش B2B و عملیات درآمد","es":"Equipos de ventas B2B","de":"B2B-Vertrieb und Revenue Operations","ar":"فرق مبيعات B2B وعمليات الإيرادات","zh":"B2B 销售与营收运营团队","zh-TW":"B2B 銷售與營收營運團隊"},"scope":{"en":"Design and configure: Website enquiry; Check fit and duplicates; Update HubSpot. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: درخواست وب‌سایت؛ ارزیابی و حذف تکراری؛ به‌روزرسانی HubSpot. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Consulta web; Evaluar y deduplicar; Actualizar HubSpot. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Website-Anfrage; Eignung und Dubletten prüfen; HubSpot aktualisieren. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: طلب من الموقع؛ تقييم ومنع التكرار؛ تحديث HubSpot. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：网站咨询；评估及去重；更新 HubSpot。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：網站詢問；評估及去重；更新 HubSpot。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/20831-qualify-inbound-website-leads-from-forms-using-gaffa-and-hubspot/","sourceName":"Qualify inbound website leads from forms using Gaffa and HubSpot","sourceEvidence":"n8n official category: Top 1,076 Lead Generation workflow automation templates; first-page displayed item #9 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/lead-generation/","priceUsd":null,"images":["workflow-inbound-lead-qualifier.webp","workflow-inbound-lead-qualifier-detail-1.webp","workflow-inbound-lead-qualifier-detail-2.webp","workflow-inbound-lead-qualifier-detail-3.webp"],"integrations":["n8n Forms","Gaffa","HubSpot"],"workflow":{"en":{"input":"Website enquiry","process":"Check fit and duplicates","output":"Update HubSpot"},"fa":{"input":"درخواست وب‌سایت","process":"ارزیابی و حذف تکراری","output":"به‌روزرسانی HubSpot"},"es":{"input":"Consulta web","process":"Evaluar y deduplicar","output":"Actualizar HubSpot"},"de":{"input":"Website-Anfrage","process":"Eignung und Dubletten prüfen","output":"HubSpot aktualisieren"},"ar":{"input":"طلب من الموقع","process":"تقييم ومنع التكرار","output":"تحديث HubSpot"},"zh":{"input":"网站咨询","process":"评估及去重","output":"更新 HubSpot"},"zh-TW":{"input":"網站詢問","process":"評估及去重","output":"更新 HubSpot"}},"sourceTemplateId":"20831"},{"id":"workflow-proposal-generator","name":"Proposal Generator","category":"automation","niche":{"en":"Sales proposals","fa":"پیشنهاد فروش","es":"Propuestas comerciales","de":"Vertriebsangebote","ar":"عروض المبيعات","zh":"销售提案","zh-TW":"銷售提案"},"summary":{"en":"Turn a structured post-call brief into a personalized proposal draft using an AI-assisted PandaDoc process.","fa":"خلاصه ساختاریافته جلسه را به پیش‌نویس پیشنهادی شخصی‌سازی‌شده در جریان کاری مبتنی بر هوش مصنوعی و PandaDoc تبدیل کنید.","es":"Convierte un resumen de reunión en un borrador personalizado de propuesta con IA y PandaDoc.","de":"Eine Gesprächszusammenfassung mit KI-Unterstützung in einen personalisierten PandaDoc-Angebotsentwurf umwandeln.","ar":"حوّل ملخص الاجتماع إلى مسودة عرض مخصصة باستخدام الذكاء الاصطناعي وPandaDoc.","zh":"将结构化的会谈纪要转换为 AI 辅助生成的个性化 PandaDoc 提案草稿。","zh-TW":"將結構化的會談紀要轉為 AI 輔助產生的個人化 PandaDoc 提案草稿。"},"body":{"en":"Turn a structured post-call brief into a personalized proposal draft using an AI-assisted PandaDoc process. Proposed integrations: Form, AI, PandaDoc. YS designs the workflow around your business data, access rules and review steps.","fa":"خلاصه ساختاریافته جلسه را به پیش‌نویس پیشنهادی شخصی‌سازی‌شده در جریان کاری مبتنی بر هوش مصنوعی و PandaDoc تبدیل کنید. اتصال‌های پیشنهادی: Form, AI, PandaDoc. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Convierte un resumen de reunión en un borrador personalizado de propuesta con IA y PandaDoc. Integraciones propuestas: Form, AI, PandaDoc. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Eine Gesprächszusammenfassung mit KI-Unterstützung in einen personalisierten PandaDoc-Angebotsentwurf umwandeln. Vorgeschlagene Integrationen: Form, AI, PandaDoc. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"حوّل ملخص الاجتماع إلى مسودة عرض مخصصة باستخدام الذكاء الاصطناعي وPandaDoc. عمليات التكامل المقترحة: Form, AI, PandaDoc. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"将结构化的会谈纪要转换为 AI 辅助生成的个性化 PandaDoc 提案草稿。 建议集成：Form, AI, PandaDoc。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"將結構化的會談紀要轉為 AI 輔助產生的個人化 PandaDoc 提案草稿。 建議整合：Form, AI, PandaDoc。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Discovery brief","Generate proposal","Review PandaDoc draft"],"fa":["خلاصه جلسه","تولید پیشنهاد","بازبینی سند PandaDoc"],"es":["Resumen de reunión","Generar propuesta","Revisar PandaDoc"],"de":["Gesprächsbriefing","Angebot erstellen","PandaDoc-Entwurf prüfen"],"ar":["ملخص الاجتماع","إنشاء العرض","مراجعة PandaDoc"],"zh":["会谈摘要","生成提案","审核草稿"],"zh-TW":["會談摘要","產生提案","審核草稿"]},"audience":{"en":"Agencies, consultancies and sales teams","fa":"آژانس‌ها، مشاوران و تیم‌های فروش","es":"Agencias, consultoras y ventas","de":"Agenturen, Beratungen und Vertrieb","ar":"الوكالات والاستشارات وفرق المبيعات","zh":"代理商、咨询公司及销售团队","zh-TW":"代理商、顧問公司及銷售團隊"},"scope":{"en":"Design and configure: Discovery brief; Generate proposal; Review PandaDoc draft. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: خلاصه جلسه؛ تولید پیشنهاد؛ بازبینی سند PandaDoc. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Resumen de reunión; Generar propuesta; Revisar PandaDoc. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Gesprächsbriefing; Angebot erstellen; PandaDoc-Entwurf prüfen. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: ملخص الاجتماع؛ إنشاء العرض؛ مراجعة PandaDoc. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：会谈摘要；生成提案；审核草稿。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：會談摘要；產生提案；審核草稿。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/6534-ai-proposal-generator/","sourceName":"AI proposal generator","sourceEvidence":"n8n official category: Top 659 CRM workflow automation templates; first-page displayed item #2 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/crm/","priceUsd":null,"images":["workflow-proposal-generator.webp","workflow-proposal-generator-detail-1.webp","workflow-proposal-generator-detail-2.webp","workflow-proposal-generator-detail-3.webp"],"integrations":["Form","AI","PandaDoc"],"workflow":{"en":{"input":"Discovery brief","process":"Generate proposal","output":"Review PandaDoc draft"},"fa":{"input":"خلاصه جلسه","process":"تولید پیشنهاد","output":"بازبینی سند PandaDoc"},"es":{"input":"Resumen de reunión","process":"Generar propuesta","output":"Revisar PandaDoc"},"de":{"input":"Gesprächsbriefing","process":"Angebot erstellen","output":"PandaDoc-Entwurf prüfen"},"ar":{"input":"ملخص الاجتماع","process":"إنشاء العرض","output":"مراجعة PandaDoc"},"zh":{"input":"会谈摘要","process":"生成提案","output":"审核草稿"},"zh-TW":{"input":"會談摘要","process":"產生提案","output":"審核草稿"}},"sourceTemplateId":"6534"},{"id":"workflow-crm-lead-sync","name":"CRM Lead Sync","category":"automation","niche":{"en":"CRM synchronization","fa":"همگام‌سازی CRM","es":"Sincronización CRM","de":"CRM-Synchronisierung","ar":"مزامنة CRM","zh":"CRM 同步","zh-TW":"CRM 同步"},"summary":{"en":"Synchronize new and updated Beex leads with HubSpot in real time and keep mapped contact fields consistent.","fa":"لیدهای جدید و به‌روزشده Beex را هم‌زمان به HubSpot منتقل کنید و فیلدهای مخاطبان را یکپارچه نگه دارید.","es":"Sincroniza altas y cambios de leads Beex con HubSpot y conserva los campos de contacto coherentes.","de":"Neue und aktualisierte Beex-Leads in Echtzeit mit HubSpot synchronisieren und Kontaktfelder abgleichen.","ar":"زامن العملاء المحتملين الجدد والمحدثين من Beex مع HubSpot وحافظ على اتساق حقول الاتصال.","zh":"实时将 Beex 新增及变更的线索同步至 HubSpot，保持联系人字段一致。","zh-TW":"即時將 Beex 新增及變更的潛在客戶同步至 HubSpot，保持聯絡人欄位一致。"},"body":{"en":"Synchronize new and updated Beex leads with HubSpot in real time and keep mapped contact fields consistent. Proposed integrations: Beex, HubSpot. YS designs the workflow around your business data, access rules and review steps.","fa":"لیدهای جدید و به‌روزشده Beex را هم‌زمان به HubSpot منتقل کنید و فیلدهای مخاطبان را یکپارچه نگه دارید. اتصال‌های پیشنهادی: Beex, HubSpot. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Sincroniza altas y cambios de leads Beex con HubSpot y conserva los campos de contacto coherentes. Integraciones propuestas: Beex, HubSpot. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Neue und aktualisierte Beex-Leads in Echtzeit mit HubSpot synchronisieren und Kontaktfelder abgleichen. Vorgeschlagene Integrationen: Beex, HubSpot. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"زامن العملاء المحتملين الجدد والمحدثين من Beex مع HubSpot وحافظ على اتساق حقول الاتصال. عمليات التكامل المقترحة: Beex, HubSpot. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"实时将 Beex 新增及变更的线索同步至 HubSpot，保持联系人字段一致。 建议集成：Beex, HubSpot。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"即時將 Beex 新增及變更的潛在客戶同步至 HubSpot，保持聯絡人欄位一致。 建議整合：Beex, HubSpot。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Beex lead event","Map contact fields","Create or update CRM"],"fa":["رویداد لید Beex","نگاشت فیلدهای مخاطب","ثبت یا به‌روزرسانی CRM"],"es":["Evento Beex","Mapear campos","Crear o actualizar CRM"],"de":["Beex-Lead-Ereignis","Felder zuordnen","CRM erstellen oder aktualisieren"],"ar":["حدث عميل Beex","ربط الحقول","إنشاء أو تحديث CRM"],"zh":["Beex 线索事件","映射字段","创建或更新 CRM"],"zh-TW":["Beex 潛在客戶事件","對應欄位","建立或更新 CRM"]},"audience":{"en":"Sales and CRM operations teams","fa":"تیم‌های فروش و عملیات CRM","es":"Equipos comerciales y de CRM","de":"Vertriebs- und CRM-Teams","ar":"فرق المبيعات وعمليات CRM","zh":"销售及 CRM 运营团队","zh-TW":"銷售及 CRM 營運團隊"},"scope":{"en":"Design and configure: Beex lead event; Map contact fields; Create or update CRM. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: رویداد لید Beex؛ نگاشت فیلدهای مخاطب؛ ثبت یا به‌روزرسانی CRM. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Evento Beex; Mapear campos; Crear o actualizar CRM. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Beex-Lead-Ereignis; Felder zuordnen; CRM erstellen oder aktualisieren. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: حدث عميل Beex؛ ربط الحقول؛ إنشاء أو تحديث CRM. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：Beex 线索事件；映射字段；创建或更新 CRM。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：Beex 潛在客戶事件；對應欄位；建立或更新 CRM。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/11122-automatically-sync-beex-leads-to-hubspot-create-and-update/","sourceName":"Automatically sync Beex leads to HubSpot (Create & Update)","sourceEvidence":"n8n official category: Top 659 CRM workflow automation templates; first-page displayed item #5 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/crm/","priceUsd":null,"images":["workflow-crm-lead-sync.webp","workflow-crm-lead-sync-detail-1.webp","workflow-crm-lead-sync-detail-2.webp","workflow-crm-lead-sync-detail-3.webp"],"integrations":["Beex","HubSpot"],"workflow":{"en":{"input":"Beex lead event","process":"Map contact fields","output":"Create or update CRM"},"fa":{"input":"رویداد لید Beex","process":"نگاشت فیلدهای مخاطب","output":"ثبت یا به‌روزرسانی CRM"},"es":{"input":"Evento Beex","process":"Mapear campos","output":"Crear o actualizar CRM"},"de":{"input":"Beex-Lead-Ereignis","process":"Felder zuordnen","output":"CRM erstellen oder aktualisieren"},"ar":{"input":"حدث عميل Beex","process":"ربط الحقول","output":"إنشاء أو تحديث CRM"},"zh":{"input":"Beex 线索事件","process":"映射字段","output":"创建或更新 CRM"},"zh-TW":{"input":"Beex 潛在客戶事件","process":"對應欄位","output":"建立或更新 CRM"}},"sourceTemplateId":"11122"},{"id":"workflow-churn-risk-monitor","name":"Churn Risk Monitor","category":"automation","niche":{"en":"Customer retention","fa":"حفظ مشتری","es":"Retención de clientes","de":"Kundenbindung","ar":"الاحتفاظ بالعملاء","zh":"客户留存","zh-TW":"客戶留存"},"summary":{"en":"Analyze HubSpot and spreadsheet customer signals to identify possible churn risks and prioritize account review.","fa":"نشانه‌های مشتری در HubSpot و جداول را تحلیل کنید تا ریسک احتمالی ریزش و حساب‌های نیازمند بررسی را تشخیص دهید.","es":"Analiza señales de HubSpot y hojas de cálculo para detectar posibles bajas y priorizar revisiones de cuentas.","de":"HubSpot- und Tabellensignale auswerten, mögliche Abwanderungsrisiken erkennen und Account-Prüfungen priorisieren.","ar":"حلّل إشارات العملاء من HubSpot والجداول لتحديد مخاطر المغادرة المحتملة وترتيب الحسابات للمراجعة.","zh":"分析 HubSpot 与表格中的客户信号，识别潜在流失风险并安排客户审核优先级。","zh-TW":"分析 HubSpot 與試算表的客戶訊號，辨識可能流失的風險並安排客戶審核優先順序。"},"body":{"en":"Analyze HubSpot and spreadsheet customer signals to identify possible churn risks and prioritize account review. Proposed integrations: HubSpot, Google Sheets, AI analysis. YS designs the workflow around your business data, access rules and review steps.","fa":"نشانه‌های مشتری در HubSpot و جداول را تحلیل کنید تا ریسک احتمالی ریزش و حساب‌های نیازمند بررسی را تشخیص دهید. اتصال‌های پیشنهادی: HubSpot, Google Sheets, AI analysis. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Analiza señales de HubSpot y hojas de cálculo para detectar posibles bajas y priorizar revisiones de cuentas. Integraciones propuestas: HubSpot, Google Sheets, AI analysis. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"HubSpot- und Tabellensignale auswerten, mögliche Abwanderungsrisiken erkennen und Account-Prüfungen priorisieren. Vorgeschlagene Integrationen: HubSpot, Google Sheets, AI analysis. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"حلّل إشارات العملاء من HubSpot والجداول لتحديد مخاطر المغادرة المحتملة وترتيب الحسابات للمراجعة. عمليات التكامل المقترحة: HubSpot, Google Sheets, AI analysis. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"分析 HubSpot 与表格中的客户信号，识别潜在流失风险并安排客户审核优先级。 建议集成：HubSpot, Google Sheets, AI analysis。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"分析 HubSpot 與試算表的客戶訊號，辨識可能流失的風險並安排客戶審核優先順序。 建議整合：HubSpot, Google Sheets, AI analysis。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Customer signals","Assess retention risk","Risk review list"],"fa":["نشانه‌های مشتری","ارزیابی ریسک ریزش","فهرست بررسی ریسک"],"es":["Señales de clientes","Evaluar riesgo","Lista de revisión"],"de":["Kundensignale","Abwanderungsrisiko bewerten","Prüfliste"],"ar":["إشارات العملاء","تقييم خطر المغادرة","قائمة المراجعة"],"zh":["客户信号","评估流失风险","风险审核列表"],"zh-TW":["客戶訊號","評估流失風險","風險審核清單"]},"audience":{"en":"Customer success and account management teams","fa":"تیم‌های موفقیت مشتری و مدیریت حساب","es":"Equipos de éxito del cliente","de":"Customer-Success- und Account-Teams","ar":"فرق نجاح العملاء وإدارة الحسابات","zh":"客户成功及客户管理团队","zh-TW":"客戶成功及客戶管理團隊"},"scope":{"en":"Design and configure: Customer signals; Assess retention risk; Risk review list. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: نشانه‌های مشتری؛ ارزیابی ریسک ریزش؛ فهرست بررسی ریسک. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Señales de clientes; Evaluar riesgo; Lista de revisión. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Kundensignale; Abwanderungsrisiko bewerten; Prüfliste. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: إشارات العملاء؛ تقييم خطر المغادرة؛ قائمة المراجعة. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：客户信号；评估流失风险；风险审核列表。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：客戶訊號；評估流失風險；風險審核清單。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/10199-predict-customer-churn-with-ai-analysis-of-hubspot-and-google-sheets-data/","sourceName":"Predict customer churn with AI analysis of HubSpot and Google Sheets data","sourceEvidence":"n8n official category: Top 659 CRM workflow automation templates; first-page displayed item #7 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/crm/","priceUsd":null,"images":["workflow-churn-risk-monitor.webp","workflow-churn-risk-monitor-detail-1.webp","workflow-churn-risk-monitor-detail-2.webp","workflow-churn-risk-monitor-detail-3.webp"],"integrations":["HubSpot","Google Sheets","AI analysis"],"workflow":{"en":{"input":"Customer signals","process":"Assess retention risk","output":"Risk review list"},"fa":{"input":"نشانه‌های مشتری","process":"ارزیابی ریسک ریزش","output":"فهرست بررسی ریسک"},"es":{"input":"Señales de clientes","process":"Evaluar riesgo","output":"Lista de revisión"},"de":{"input":"Kundensignale","process":"Abwanderungsrisiko bewerten","output":"Prüfliste"},"ar":{"input":"إشارات العملاء","process":"تقييم خطر المغادرة","output":"قائمة المراجعة"},"zh":{"input":"客户信号","process":"评估流失风险","output":"风险审核列表"},"zh-TW":{"input":"客戶訊號","process":"評估流失風險","output":"風險審核清單"}},"sourceTemplateId":"10199"},{"id":"workflow-appointment-followup","name":"Appointment Follow-up","category":"automation","niche":{"en":"Appointment operations","fa":"مدیریت نوبت","es":"Gestión de citas","de":"Terminmanagement","ar":"إدارة المواعيد","zh":"预约管理","zh-TW":"預約管理"},"summary":{"en":"Capture appointment submissions from Typeform, log details and schedule permitted SMS follow-ups through Twilio.","fa":"درخواست نوبت از Typeform را ثبت کنید، اطلاعات را نگه دارید و پیامک‌های پیگیری مجاز را با Twilio زمان‌بندی کنید.","es":"Registra solicitudes de Typeform y programa recordatorios SMS autorizados mediante Twilio.","de":"Typeform-Terminanfragen erfassen und zulässige SMS-Erinnerungen über Twilio planen.","ar":"سجّل طلبات المواعيد من Typeform وجدول رسائل المتابعة المسموح بها باستخدام Twilio.","zh":"接收 Typeform 预约申请，记录详细信息，并通过 Twilio 安排获准的短信提醒。","zh-TW":"接收 Typeform 預約申請，記錄詳細資訊，並透過 Twilio 安排獲准的簡訊提醒。"},"body":{"en":"Capture appointment submissions from Typeform, log details and schedule permitted SMS follow-ups through Twilio. Proposed integrations: Typeform, Twilio, Google Sheets. YS designs the workflow around your business data, access rules and review steps.","fa":"درخواست نوبت از Typeform را ثبت کنید، اطلاعات را نگه دارید و پیامک‌های پیگیری مجاز را با Twilio زمان‌بندی کنید. اتصال‌های پیشنهادی: Typeform, Twilio, Google Sheets. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Registra solicitudes de Typeform y programa recordatorios SMS autorizados mediante Twilio. Integraciones propuestas: Typeform, Twilio, Google Sheets. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Typeform-Terminanfragen erfassen und zulässige SMS-Erinnerungen über Twilio planen. Vorgeschlagene Integrationen: Typeform, Twilio, Google Sheets. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"سجّل طلبات المواعيد من Typeform وجدول رسائل المتابعة المسموح بها باستخدام Twilio. عمليات التكامل المقترحة: Typeform, Twilio, Google Sheets. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"接收 Typeform 预约申请，记录详细信息，并通过 Twilio 安排获准的短信提醒。 建议集成：Typeform, Twilio, Google Sheets。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"接收 Typeform 預約申請，記錄詳細資訊，並透過 Twilio 安排獲准的簡訊提醒。 建議整合：Typeform, Twilio, Google Sheets。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Appointment form","Schedule follow-up","SMS reminder"],"fa":["فرم نوبت","زمان‌بندی پیگیری","یادآوری پیامکی"],"es":["Formulario de citas","Programar seguimiento","Recordatorio SMS"],"de":["Terminformular","Nachfassen planen","SMS-Erinnerung"],"ar":["نموذج موعد","جدولة المتابعة","تذكير SMS"],"zh":["预约表单","安排跟进","短信提醒"],"zh-TW":["預約表單","安排追蹤","簡訊提醒"]},"audience":{"en":"Appointment-based businesses and service teams","fa":"کسب‌وکارهای نوبت‌محور و تیم‌های خدمات","es":"Negocios con citas y servicios","de":"Terminbasierte Dienstleister","ar":"الشركات المعتمدة على المواعيد","zh":"预约型企业及服务团队","zh-TW":"預約型企業及服務團隊"},"scope":{"en":"Design and configure: Appointment form; Schedule follow-up; SMS reminder. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: فرم نوبت؛ زمان‌بندی پیگیری؛ یادآوری پیامکی. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Formulario de citas; Programar seguimiento; Recordatorio SMS. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Terminformular; Nachfassen planen; SMS-Erinnerung. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: نموذج موعد؛ جدولة المتابعة؛ تذكير SMS. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：预约表单；安排跟进；短信提醒。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：預約表單；安排追蹤；簡訊提醒。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/15000-send-appointment-sms-follow-ups-with-typeform-twilio-and-google-sheets/","sourceName":"Send appointment SMS follow-ups with Typeform, Twilio, and Google Sheets","sourceEvidence":"n8n official category: Top 502 Lead Nurturing workflow automation templates; first-page displayed item #2 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/lead-nurturing/","priceUsd":null,"images":["workflow-appointment-followup.webp","workflow-appointment-followup-detail-1.webp","workflow-appointment-followup-detail-2.webp","workflow-appointment-followup-detail-3.webp"],"integrations":["Typeform","Twilio","Google Sheets"],"workflow":{"en":{"input":"Appointment form","process":"Schedule follow-up","output":"SMS reminder"},"fa":{"input":"فرم نوبت","process":"زمان‌بندی پیگیری","output":"یادآوری پیامکی"},"es":{"input":"Formulario de citas","process":"Programar seguimiento","output":"Recordatorio SMS"},"de":{"input":"Terminformular","process":"Nachfassen planen","output":"SMS-Erinnerung"},"ar":{"input":"نموذج موعد","process":"جدولة المتابعة","output":"تذكير SMS"},"zh":{"input":"预约表单","process":"安排跟进","output":"短信提醒"},"zh-TW":{"input":"預約表單","process":"安排追蹤","output":"簡訊提醒"}},"sourceTemplateId":"15000"},{"id":"workflow-supplier-rfp-review","name":"Supplier RFP Review","category":"automation","niche":{"en":"Supplier evaluation","fa":"ارزیابی تأمین‌کننده","es":"Evaluación de proveedores","de":"Lieferantenbewertung","ar":"تقييم الموردين","zh":"供应商评估","zh-TW":"供應商評估"},"summary":{"en":"Organize pending RFP responses, score them against configured ESG and supply-risk criteria and surface results for procurement review.","fa":"پاسخ‌های در انتظار RFP را ساماندهی کنید، بر اساس معیارهای ESG و ریسک تأمین امتیاز دهید و نتایج را برای بررسی خرید آماده کنید.","es":"Organiza respuestas RFP, puntúalas según criterios ESG y de riesgo de suministro y presenta resultados para revisión.","de":"RFP-Antworten nach ESG- und Lieferrisikokriterien bewerten und Ergebnisse für den Einkauf bereitstellen.","ar":"نظّم ردود RFP وقيّمها وفق معايير ESG ومخاطر التوريد واعرض النتائج للمراجعة.","zh":"整理待处理的 RFP 回复，根据配置的 ESG 与供应风险标准评分并交采购审核。","zh-TW":"整理待處理的 RFP 回覆，依設定的 ESG 與供應風險標準評分並交採購審核。"},"body":{"en":"Organize pending RFP responses, score them against configured ESG and supply-risk criteria and surface results for procurement review. Proposed integrations: Airtable, Groq, Slack. YS designs the workflow around your business data, access rules and review steps.","fa":"پاسخ‌های در انتظار RFP را ساماندهی کنید، بر اساس معیارهای ESG و ریسک تأمین امتیاز دهید و نتایج را برای بررسی خرید آماده کنید. اتصال‌های پیشنهادی: Airtable, Groq, Slack. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Organiza respuestas RFP, puntúalas según criterios ESG y de riesgo de suministro y presenta resultados para revisión. Integraciones propuestas: Airtable, Groq, Slack. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"RFP-Antworten nach ESG- und Lieferrisikokriterien bewerten und Ergebnisse für den Einkauf bereitstellen. Vorgeschlagene Integrationen: Airtable, Groq, Slack. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"نظّم ردود RFP وقيّمها وفق معايير ESG ومخاطر التوريد واعرض النتائج للمراجعة. عمليات التكامل المقترحة: Airtable, Groq, Slack. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"整理待处理的 RFP 回复，根据配置的 ESG 与供应风险标准评分并交采购审核。 建议集成：Airtable, Groq, Slack。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"整理待處理的 RFP 回覆，依設定的 ESG 與供應風險標準評分並交採購審核。 建議整合：Airtable, Groq, Slack。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Supplier proposals","Evaluate criteria","Ranked review brief"],"fa":["پیشنهادهای تأمین‌کننده","ارزیابی معیارها","گزارش رتبه‌بندی"],"es":["Propuestas proveedor","Evaluar criterios","Resumen clasificado"],"de":["Lieferantenangebote","Kriterien bewerten","Bewertungsübersicht"],"ar":["عروض الموردين","تقييم المعايير","ملخص الترتيب"],"zh":["供应商提案","评估标准","排序审核摘要"],"zh-TW":["供應商提案","評估標準","排序審核摘要"]},"audience":{"en":"Procurement and supplier management teams","fa":"تیم‌های خرید و مدیریت تأمین‌کنندگان","es":"Equipos de compras y proveedores","de":"Einkauf und Lieferantenmanagement","ar":"فرق المشتريات وإدارة الموردين","zh":"采购及供应商管理团队","zh-TW":"採購及供應商管理團隊"},"scope":{"en":"Design and configure: Supplier proposals; Evaluate criteria; Ranked review brief. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: پیشنهادهای تأمین‌کننده؛ ارزیابی معیارها؛ گزارش رتبه‌بندی. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Propuestas proveedor; Evaluar criterios; Resumen clasificado. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Lieferantenangebote; Kriterien bewerten; Bewertungsübersicht. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: عروض الموردين؛ تقييم المعايير؛ ملخص الترتيب. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：供应商提案；评估标准；排序审核摘要。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：供應商提案；評估標準；排序審核摘要。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/20000-rank-supplier-rfps-with-groq-llm-airtable-and-slack/","sourceName":"Rank supplier RFPs with Groq LLM, Airtable and Slack","sourceEvidence":"n8n official category: Top 659 CRM workflow automation templates; first-page displayed item #3 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/crm/","priceUsd":null,"images":["workflow-supplier-rfp-review.webp","workflow-supplier-rfp-review-detail-1.webp","workflow-supplier-rfp-review-detail-2.webp","workflow-supplier-rfp-review-detail-3.webp"],"integrations":["Airtable","Groq","Slack"],"workflow":{"en":{"input":"Supplier proposals","process":"Evaluate criteria","output":"Ranked review brief"},"fa":{"input":"پیشنهادهای تأمین‌کننده","process":"ارزیابی معیارها","output":"گزارش رتبه‌بندی"},"es":{"input":"Propuestas proveedor","process":"Evaluar criterios","output":"Resumen clasificado"},"de":{"input":"Lieferantenangebote","process":"Kriterien bewerten","output":"Bewertungsübersicht"},"ar":{"input":"عروض الموردين","process":"تقييم المعايير","output":"ملخص الترتيب"},"zh":{"input":"供应商提案","process":"评估标准","output":"排序审核摘要"},"zh-TW":{"input":"供應商提案","process":"評估標準","output":"排序審核摘要"}},"sourceTemplateId":"20000"},{"id":"workflow-social-content-scheduler","name":"Social Content Scheduler","category":"automation","niche":{"en":"Social publishing","fa":"انتشار شبکه‌های اجتماعی","es":"Publicación social","de":"Social-Media-Publishing","ar":"النشر الاجتماعي","zh":"社交媒体发布","zh-TW":"社群媒體發布"},"summary":{"en":"Create channel-specific daily LinkedIn and Instagram content from Airtable and schedule approved posts through Buffer.","fa":"از Airtable محتوای روزانه متناسب با لینکدین و اینستاگرام بسازید و پست‌های تأییدشده را با Buffer زمان‌بندی کنید.","es":"Crea contenido diario adaptado a LinkedIn e Instagram desde Airtable y programa publicaciones aprobadas en Buffer.","de":"Tägliche LinkedIn- und Instagram-Inhalte aus Airtable erstellen und freigegebene Beiträge über Buffer planen.","ar":"أنشئ محتوى يوميًا مناسبًا لـ LinkedIn وInstagram من Airtable وجدول المنشورات المعتمدة عبر Buffer.","zh":"根据 Airtable 生成适合 LinkedIn 与 Instagram 的每日内容，并通过 Buffer 排程获准的帖子。","zh-TW":"根據 Airtable 產生適合 LinkedIn 與 Instagram 的每日內容，並透過 Buffer 排程獲准的貼文。"},"body":{"en":"Create channel-specific daily LinkedIn and Instagram content from Airtable and schedule approved posts through Buffer. Proposed integrations: Airtable, Claude, OpenAI, Buffer. YS designs the workflow around your business data, access rules and review steps.","fa":"از Airtable محتوای روزانه متناسب با لینکدین و اینستاگرام بسازید و پست‌های تأییدشده را با Buffer زمان‌بندی کنید. اتصال‌های پیشنهادی: Airtable, Claude, OpenAI, Buffer. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Crea contenido diario adaptado a LinkedIn e Instagram desde Airtable y programa publicaciones aprobadas en Buffer. Integraciones propuestas: Airtable, Claude, OpenAI, Buffer. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Tägliche LinkedIn- und Instagram-Inhalte aus Airtable erstellen und freigegebene Beiträge über Buffer planen. Vorgeschlagene Integrationen: Airtable, Claude, OpenAI, Buffer. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"أنشئ محتوى يوميًا مناسبًا لـ LinkedIn وInstagram من Airtable وجدول المنشورات المعتمدة عبر Buffer. عمليات التكامل المقترحة: Airtable, Claude, OpenAI, Buffer. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"根据 Airtable 生成适合 LinkedIn 与 Instagram 的每日内容，并通过 Buffer 排程获准的帖子。 建议集成：Airtable, Claude, OpenAI, Buffer。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"根據 Airtable 產生適合 LinkedIn 與 Instagram 的每日內容，並透過 Buffer 排程獲准的貼文。 建議整合：Airtable, Claude, OpenAI, Buffer。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Content calendar","Create post drafts","Schedule approved post"],"fa":["تقویم محتوا","ساخت پیش‌نویس پست","زمان‌بندی پست تأییدشده"],"es":["Calendario editorial","Redactar publicaciones","Programar publicación"],"de":["Redaktionskalender","Beiträge entwerfen","Freigabe einplanen"],"ar":["تقويم المحتوى","إنشاء مسودات","جدولة المنشور المعتمد"],"zh":["内容日历","生成帖子草稿","排程获准帖子"],"zh-TW":["內容日曆","產生貼文草稿","排程獲准貼文"]},"audience":{"en":"Content teams, creators and marketing teams","fa":"تیم‌های محتوا، تولیدکنندگان و بازاریاب‌ها","es":"Equipos de contenidos y marketing","de":"Content- und Marketingteams","ar":"فرق المحتوى والتسويق","zh":"内容及营销团队","zh-TW":"內容及行銷團隊"},"scope":{"en":"Design and configure: Content calendar; Create post drafts; Schedule approved post. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: تقویم محتوا؛ ساخت پیش‌نویس پست؛ زمان‌بندی پست تأییدشده. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Calendario editorial; Redactar publicaciones; Programar publicación. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Redaktionskalender; Beiträge entwerfen; Freigabe einplanen. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: تقويم المحتوى؛ إنشاء مسودات؛ جدولة المنشور المعتمد. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：内容日历；生成帖子草稿；排程获准帖子。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：內容日曆；產生貼文草稿；排程獲准貼文。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/17103-post-daily-linkedin-and-instagram-content-with-airtable-claude-openai-and-buffer/","sourceName":"Post daily LinkedIn and Instagram content with Airtable, Claude, OpenAI and Buffer","sourceEvidence":"n8n official category: Top 750 Social Media workflow automation templates; first-page displayed item #2 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/social-media/","priceUsd":null,"images":["workflow-social-content-scheduler.webp","workflow-social-content-scheduler-detail-1.webp","workflow-social-content-scheduler-detail-2.webp","workflow-social-content-scheduler-detail-3.webp"],"integrations":["Airtable","Claude","OpenAI","Buffer"],"workflow":{"en":{"input":"Content calendar","process":"Create post drafts","output":"Schedule approved post"},"fa":{"input":"تقویم محتوا","process":"ساخت پیش‌نویس پست","output":"زمان‌بندی پست تأییدشده"},"es":{"input":"Calendario editorial","process":"Redactar publicaciones","output":"Programar publicación"},"de":{"input":"Redaktionskalender","process":"Beiträge entwerfen","output":"Freigabe einplanen"},"ar":{"input":"تقويم المحتوى","process":"إنشاء مسودات","output":"جدولة المنشور المعتمد"},"zh":{"input":"内容日历","process":"生成帖子草稿","output":"排程获准帖子"},"zh-TW":{"input":"內容日曆","process":"產生貼文草稿","output":"排程獲准貼文"}},"sourceTemplateId":"17103"},{"id":"workflow-competitor-price-monitor","name":"Competitor Price Monitor","category":"automation","niche":{"en":"Pricing intelligence","fa":"هوشمندی قیمت‌گذاری","es":"Inteligencia de precios","de":"Preisbeobachtung","ar":"ذكاء التسعير","zh":"定价洞察","zh-TW":"定價洞察"},"summary":{"en":"Collect publicly available competitor product prices and summarize observed changes for pricing decisions.","fa":"قیمت‌های عمومی محصولات رقبا را گردآوری کنید و تغییرات مشاهده‌شده را برای تصمیم‌های قیمت‌گذاری خلاصه کنید.","es":"Recopila precios públicos de competidores y resume los cambios observados para decisiones de precios.","de":"Öffentliche Wettbewerberpreise erfassen und beobachtete Änderungen für Preisentscheidungen zusammenfassen.","ar":"اجمع أسعار منتجات المنافسين المتاحة للعامة ولخّص التغيرات المرصودة لدعم قرارات التسعير.","zh":"收集公开竞争对手商品价格并汇总观察到的变化，以支持定价决策。","zh-TW":"蒐集公開競爭對手商品價格並彙整觀察到的變化，以支援定價決策。"},"body":{"en":"Collect publicly available competitor product prices and summarize observed changes for pricing decisions. Proposed integrations: Bright Data MCP, OpenAI, n8n self-hosted. YS designs the workflow around your business data, access rules and review steps.","fa":"قیمت‌های عمومی محصولات رقبا را گردآوری کنید و تغییرات مشاهده‌شده را برای تصمیم‌های قیمت‌گذاری خلاصه کنید. اتصال‌های پیشنهادی: Bright Data MCP, OpenAI, n8n self-hosted. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Recopila precios públicos de competidores y resume los cambios observados para decisiones de precios. Integraciones propuestas: Bright Data MCP, OpenAI, n8n self-hosted. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Öffentliche Wettbewerberpreise erfassen und beobachtete Änderungen für Preisentscheidungen zusammenfassen. Vorgeschlagene Integrationen: Bright Data MCP, OpenAI, n8n self-hosted. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"اجمع أسعار منتجات المنافسين المتاحة للعامة ولخّص التغيرات المرصودة لدعم قرارات التسعير. عمليات التكامل المقترحة: Bright Data MCP, OpenAI, n8n self-hosted. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"收集公开竞争对手商品价格并汇总观察到的变化，以支持定价决策。 建议集成：Bright Data MCP, OpenAI, n8n self-hosted。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"蒐集公開競爭對手商品價格並彙整觀察到的變化，以支援定價決策。 建議整合：Bright Data MCP, OpenAI, n8n self-hosted。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Public product URLs","Compare price observations","Price-change brief"],"fa":["آدرس محصولات عمومی","مقایسه قیمت‌ها","گزارش تغییر قیمت"],"es":["URLs públicas","Comparar precios","Informe de cambios"],"de":["Öffentliche Produkt-URLs","Preise vergleichen","Preisänderungsbericht"],"ar":["روابط منتجات عامة","مقارنة الأسعار","ملخص تغير الأسعار"],"zh":["公开商品网址","比较观测价格","价格变化简报"],"zh-TW":["公開商品網址","比較觀察價格","價格變化簡報"]},"audience":{"en":"Retailers, e-commerce brands and market research teams","fa":"خرده‌فروشی‌ها، برندهای فروشگاهی و تیم‌های تحقیقات بازار","es":"Minoristas y equipos de investigación","de":"Einzelhandel und Marktforschung","ar":"تجار التجزئة وفرق أبحاث السوق","zh":"零售商、电商品牌和市场研究团队","zh-TW":"零售商、電商品牌和市場研究團隊"},"scope":{"en":"Design and configure: Public product URLs; Compare price observations; Price-change brief. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: آدرس محصولات عمومی؛ مقایسه قیمت‌ها؛ گزارش تغییر قیمت. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: URLs públicas; Comparar precios; Informe de cambios. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Öffentliche Produkt-URLs; Preise vergleichen; Preisänderungsbericht. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: روابط منتجات عامة؛ مقارنة الأسعار؛ ملخص تغير الأسعار. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：公开商品网址；比较观测价格；价格变化简报。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：公開商品網址；比較觀察價格；價格變化簡報。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/5948-automated-competitor-pricing-monitor-with-bright-data-mcp-and-openai/","sourceName":"Automated competitor pricing monitor with Bright Data MCP & OpenAI","sourceEvidence":"n8n official category: Top 1,663 Market Research workflow automation templates; first-page displayed item #5 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/market-research/","priceUsd":null,"images":["workflow-competitor-price-monitor.webp","workflow-competitor-price-monitor-detail-1.webp","workflow-competitor-price-monitor-detail-2.webp","workflow-competitor-price-monitor-detail-3.webp"],"integrations":["Bright Data MCP","OpenAI","n8n self-hosted"],"workflow":{"en":{"input":"Public product URLs","process":"Compare price observations","output":"Price-change brief"},"fa":{"input":"آدرس محصولات عمومی","process":"مقایسه قیمت‌ها","output":"گزارش تغییر قیمت"},"es":{"input":"URLs públicas","process":"Comparar precios","output":"Informe de cambios"},"de":{"input":"Öffentliche Produkt-URLs","process":"Preise vergleichen","output":"Preisänderungsbericht"},"ar":{"input":"روابط منتجات عامة","process":"مقارنة الأسعار","output":"ملخص تغير الأسعار"},"zh":{"input":"公开商品网址","process":"比较观测价格","output":"价格变化简报"},"zh-TW":{"input":"公開商品網址","process":"比較觀察價格","output":"價格變化簡報"}},"sourceTemplateId":"5948"},{"id":"workflow-inventory-forecast","name":"Inventory Forecast","category":"automation","niche":{"en":"Inventory operations","fa":"مدیریت موجودی","es":"Gestión de inventario","de":"Bestandsmanagement","ar":"إدارة المخزون","zh":"库存运营","zh-TW":"庫存營運"},"summary":{"en":"Analyze inventory and demand signals, estimate potential stock requirements and share reviewable planning outputs with ERP operations.","fa":"داده‌های موجودی و تقاضا را تحلیل کنید، نیاز احتمالی کالا را برآورد کنید و خروجی قابل بررسی برای برنامه‌ریزی ERP آماده کنید.","es":"Analiza inventario y demanda, estima necesidades de stock y comparte recomendaciones revisables con operaciones ERP.","de":"Bestands- und Nachfragesignale analysieren, möglichen Bedarf schätzen und prüfbare Planungsempfehlungen bereitstellen.","ar":"حلّل بيانات المخزون والطلب وقدّر الاحتياجات المحتملة وقدّم توصيات قابلة للمراجعة لعمليات ERP.","zh":"分析库存与需求信号，估计潜在备货需求，向 ERP 运营提供可审核的规划建议。","zh-TW":"分析庫存與需求訊號，估計可能備貨需求，向 ERP 營運提供可審核的規劃建議。"},"body":{"en":"Analyze inventory and demand signals, estimate potential stock requirements and share reviewable planning outputs with ERP operations. Proposed integrations: ERP data, OpenAI, Forecasting. YS designs the workflow around your business data, access rules and review steps.","fa":"داده‌های موجودی و تقاضا را تحلیل کنید، نیاز احتمالی کالا را برآورد کنید و خروجی قابل بررسی برای برنامه‌ریزی ERP آماده کنید. اتصال‌های پیشنهادی: ERP data, OpenAI, Forecasting. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Analiza inventario y demanda, estima necesidades de stock y comparte recomendaciones revisables con operaciones ERP. Integraciones propuestas: ERP data, OpenAI, Forecasting. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Bestands- und Nachfragesignale analysieren, möglichen Bedarf schätzen und prüfbare Planungsempfehlungen bereitstellen. Vorgeschlagene Integrationen: ERP data, OpenAI, Forecasting. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"حلّل بيانات المخزون والطلب وقدّر الاحتياجات المحتملة وقدّم توصيات قابلة للمراجعة لعمليات ERP. عمليات التكامل المقترحة: ERP data, OpenAI, Forecasting. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"分析库存与需求信号，估计潜在备货需求，向 ERP 运营提供可审核的规划建议。 建议集成：ERP data, OpenAI, Forecasting。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"分析庫存與需求訊號，估計可能備貨需求，向 ERP 營運提供可審核的規劃建議。 建議整合：ERP data, OpenAI, Forecasting。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Inventory signals","Forecast demand","Planning recommendation"],"fa":["داده‌های موجودی","پیش‌بینی تقاضا","پیشنهاد برنامه‌ریزی"],"es":["Datos de inventario","Prever demanda","Recomendación de planificación"],"de":["Bestandsdaten","Nachfrage prognostizieren","Planungsempfehlung"],"ar":["بيانات المخزون","توقع الطلب","توصية التخطيط"],"zh":["库存信号","需求预测","规划建议"],"zh-TW":["庫存訊號","需求預測","規劃建議"]},"audience":{"en":"Retail, manufacturing and supply chain teams","fa":"تیم‌های خرده‌فروشی، تولید و زنجیره تأمین","es":"Retail, fabricación y logística","de":"Handel, Produktion und Lieferkette","ar":"فرق التجزئة والتصنيع وسلاسل التوريد","zh":"零售、制造和供应链团队","zh-TW":"零售、製造及供應鏈團隊"},"scope":{"en":"Design and configure: Inventory signals; Forecast demand; Planning recommendation. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: داده‌های موجودی؛ پیش‌بینی تقاضا؛ پیشنهاد برنامه‌ریزی. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Datos de inventario; Prever demanda; Recomendación de planificación. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Bestandsdaten; Nachfrage prognostizieren; Planungsempfehlung. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: بيانات المخزون؛ توقع الطلب؛ توصية التخطيط. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：库存信号；需求预测；规划建议。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：庫存訊號；需求預測；規劃建議。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/10531-ai-driven-inventory-management-with-openai-forecasting-and-erp-integration/","sourceName":"AI-driven inventory management with OpenAI forecasting & ERP integration","sourceEvidence":"n8n official category: Top 1,404 Document Extraction workflow automation templates; first-page displayed item #7 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/document-extraction/","priceUsd":null,"images":["workflow-inventory-forecast.webp","workflow-inventory-forecast-detail-1.webp","workflow-inventory-forecast-detail-2.webp","workflow-inventory-forecast-detail-3.webp"],"integrations":["ERP data","OpenAI","Forecasting"],"workflow":{"en":{"input":"Inventory signals","process":"Forecast demand","output":"Planning recommendation"},"fa":{"input":"داده‌های موجودی","process":"پیش‌بینی تقاضا","output":"پیشنهاد برنامه‌ریزی"},"es":{"input":"Datos de inventario","process":"Prever demanda","output":"Recomendación de planificación"},"de":{"input":"Bestandsdaten","process":"Nachfrage prognostizieren","output":"Planungsempfehlung"},"ar":{"input":"بيانات المخزون","process":"توقع الطلب","output":"توصية التخطيط"},"zh":{"input":"库存信号","process":"需求预测","output":"规划建议"},"zh-TW":{"input":"庫存訊號","process":"需求預測","output":"規劃建議"}},"sourceTemplateId":"10531"},{"id":"workflow-support-enquiry-triage","name":"Support Enquiry Triage","category":"automation","niche":{"en":"Support operations","fa":"عملیات پشتیبانی","es":"Operaciones de soporte","de":"Supportbetrieb","ar":"عمليات الدعم","zh":"客服运营","zh-TW":"客服營運"},"summary":{"en":"Classify website enquiries by intent and urgency, then organize their next-step information in a support queue.","fa":"درخواست‌های وب‌سایت را بر اساس موضوع و فوریت دسته‌بندی کنید و اطلاعات مرحله بعد را در صف پشتیبانی قرار دهید.","es":"Clasifica consultas web por intención y urgencia y organiza los siguientes pasos en una cola de soporte.","de":"Website-Anfragen nach Anliegen und Dringlichkeit einordnen und nächste Schritte in einer Support-Warteschlange organisieren.","ar":"صنّف طلبات الموقع حسب الغرض والأولوية ونظّم معلومات الخطوة التالية في قائمة الدعم.","zh":"按照意图与紧急程度分类网站咨询，在客服队列中整理下一步信息。","zh-TW":"依意圖與緊急程度分類網站詢問，並在客服佇列整理下一步資訊。"},"body":{"en":"Classify website enquiries by intent and urgency, then organize their next-step information in a support queue. Proposed integrations: Website form, OpenAI, Google Sheets. YS designs the workflow around your business data, access rules and review steps.","fa":"درخواست‌های وب‌سایت را بر اساس موضوع و فوریت دسته‌بندی کنید و اطلاعات مرحله بعد را در صف پشتیبانی قرار دهید. اتصال‌های پیشنهادی: Website form, OpenAI, Google Sheets. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Clasifica consultas web por intención y urgencia y organiza los siguientes pasos en una cola de soporte. Integraciones propuestas: Website form, OpenAI, Google Sheets. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Website-Anfragen nach Anliegen und Dringlichkeit einordnen und nächste Schritte in einer Support-Warteschlange organisieren. Vorgeschlagene Integrationen: Website form, OpenAI, Google Sheets. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"صنّف طلبات الموقع حسب الغرض والأولوية ونظّم معلومات الخطوة التالية في قائمة الدعم. عمليات التكامل المقترحة: Website form, OpenAI, Google Sheets. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"按照意图与紧急程度分类网站咨询，在客服队列中整理下一步信息。 建议集成：Website form, OpenAI, Google Sheets。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"依意圖與緊急程度分類網站詢問，並在客服佇列整理下一步資訊。 建議整合：Website form, OpenAI, Google Sheets。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Website enquiry","Classify and prioritize","Support queue"],"fa":["درخواست وب‌سایت","دسته‌بندی و اولویت‌بندی","صف پشتیبانی"],"es":["Consulta web","Clasificar y priorizar","Cola de soporte"],"de":["Website-Anfrage","Einordnen und priorisieren","Support-Warteschlange"],"ar":["طلب الموقع","تصنيف وترتيب الأولوية","قائمة الدعم"],"zh":["网站咨询","分类与确定优先级","客服队列"],"zh-TW":["網站詢問","分類及排序","客服佇列"]},"audience":{"en":"Support teams and service-based businesses","fa":"تیم‌های پشتیبانی و کسب‌وکارهای خدماتی","es":"Equipos de soporte y servicios","de":"Supportteams und Dienstleister","ar":"فرق الدعم وشركات الخدمات","zh":"客服团队及服务型企业","zh-TW":"客服團隊及服務型企業"},"scope":{"en":"Design and configure: Website enquiry; Classify and prioritize; Support queue. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: درخواست وب‌سایت؛ دسته‌بندی و اولویت‌بندی؛ صف پشتیبانی. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Consulta web; Clasificar y priorizar; Cola de soporte. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Website-Anfrage; Einordnen und priorisieren; Support-Warteschlange. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: طلب الموقع؛ تصنيف وترتيب الأولوية؛ قائمة الدعم. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：网站咨询；分类与确定优先级；客服队列。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：網站詢問；分類及排序；客服佇列。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/21826-triage-website-form-enquiries-with-openai-and-google-sheets/","sourceName":"Triage website form enquiries with OpenAI and Google Sheets","sourceEvidence":"n8n official category: Top 575 Ticket Management workflow automation templates; first-page displayed item #1 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/ticket-management/","priceUsd":null,"images":["workflow-support-enquiry-triage.webp","workflow-support-enquiry-triage-detail-1.webp","workflow-support-enquiry-triage-detail-2.webp","workflow-support-enquiry-triage-detail-3.webp"],"integrations":["Website form","OpenAI","Google Sheets"],"workflow":{"en":{"input":"Website enquiry","process":"Classify and prioritize","output":"Support queue"},"fa":{"input":"درخواست وب‌سایت","process":"دسته‌بندی و اولویت‌بندی","output":"صف پشتیبانی"},"es":{"input":"Consulta web","process":"Clasificar y priorizar","output":"Cola de soporte"},"de":{"input":"Website-Anfrage","process":"Einordnen und priorisieren","output":"Support-Warteschlange"},"ar":{"input":"طلب الموقع","process":"تصنيف وترتيب الأولوية","output":"قائمة الدعم"},"zh":{"input":"网站咨询","process":"分类与确定优先级","output":"客服队列"},"zh-TW":{"input":"網站詢問","process":"分類及排序","output":"客服佇列"}},"sourceTemplateId":"21826"},{"id":"workflow-event-ticket-delivery","name":"Event Ticket Delivery","category":"automation","niche":{"en":"Event operations","fa":"عملیات رویداد","es":"Operaciones de eventos","de":"Veranstaltungsbetrieb","ar":"عمليات الفعاليات","zh":"活动运营","zh-TW":"活動營運"},"summary":{"en":"Generate a personalized PDF e-ticket with a QR code from registration data and deliver it by email.","fa":"از اطلاعات ثبت‌نام، بلیت الکترونیکی PDF شخصی‌سازی‌شده با کد QR بسازید و آن را با ایمیل تحویل دهید.","es":"Genera una entrada PDF personalizada con código QR a partir del registro y envíala por correo.","de":"Aus Registrierungsdaten ein personalisiertes PDF-Ticket mit QR-Code erzeugen und per E-Mail zustellen.","ar":"أنشئ تذكرة PDF مخصصة برمز QR من بيانات التسجيل وأرسلها بالبريد الإلكتروني.","zh":"根据登记信息生成带二维码的个性化 PDF 电子票并通过邮件发送。","zh-TW":"根據登記資訊產生帶 QR Code 的個人化 PDF 電子票，並透過郵件寄送。"},"body":{"en":"Generate a personalized PDF e-ticket with a QR code from registration data and deliver it by email. Proposed integrations: Google Sheets, Google Docs, Google Drive, Gmail. YS designs the workflow around your business data, access rules and review steps.","fa":"از اطلاعات ثبت‌نام، بلیت الکترونیکی PDF شخصی‌سازی‌شده با کد QR بسازید و آن را با ایمیل تحویل دهید. اتصال‌های پیشنهادی: Google Sheets, Google Docs, Google Drive, Gmail. YS گردش کار را بر اساس داده‌های کسب‌وکار، سطح دسترسی و مرحله‌های بررسی شما طراحی می‌کند.","es":"Genera una entrada PDF personalizada con código QR a partir del registro y envíala por correo. Integraciones propuestas: Google Sheets, Google Docs, Google Drive, Gmail. YS diseña el flujo según tus datos, reglas de acceso y pasos de revisión.","de":"Aus Registrierungsdaten ein personalisiertes PDF-Ticket mit QR-Code erzeugen und per E-Mail zustellen. Vorgeschlagene Integrationen: Google Sheets, Google Docs, Google Drive, Gmail. YS entwirft den Workflow passend zu Ihren Daten, Zugriffsregeln und Prüfschritten.","ar":"أنشئ تذكرة PDF مخصصة برمز QR من بيانات التسجيل وأرسلها بالبريد الإلكتروني. عمليات التكامل المقترحة: Google Sheets, Google Docs, Google Drive, Gmail. تصمم YS سير العمل وفق بيانات شركتك وقواعد الوصول وخطوات المراجعة.","zh":"根据登记信息生成带二维码的个性化 PDF 电子票并通过邮件发送。 建议集成：Google Sheets, Google Docs, Google Drive, Gmail。YS 根据您的业务数据、访问规则和审核步骤设计工作流程。","zh-TW":"根據登記資訊產生帶 QR Code 的個人化 PDF 電子票，並透過郵件寄送。 建議整合：Google Sheets, Google Docs, Google Drive, Gmail。YS 依您的業務資料、存取規則及審核步驟設計工作流程。"},"features":{"en":["Event registration","Generate QR ticket","Deliver PDF email"],"fa":["ثبت‌نام رویداد","تولید بلیت QR","ارسال PDF با ایمیل"],"es":["Registro del evento","Generar entrada QR","Enviar PDF por correo"],"de":["Event-Anmeldung","QR-Ticket erzeugen","PDF per E-Mail zustellen"],"ar":["تسجيل الفعالية","إنشاء تذكرة QR","إرسال PDF بالبريد"],"zh":["活动登记","生成二维码门票","邮件发送 PDF"],"zh-TW":["活動登記","產生 QR 門票","郵件寄送 PDF"]},"audience":{"en":"Event organizers, venues and conference teams","fa":"برگزارکنندگان رویداد، سالن‌ها و تیم‌های کنفرانس","es":"Organizadores, sedes y conferencias","de":"Veranstalter und Konferenzteams","ar":"منظمو الفعاليات والقاعات والمؤتمرات","zh":"活动主办方、场馆及会议团队","zh-TW":"活動主辦方、場館及會議團隊"},"scope":{"en":"Design and configure: Event registration; Generate QR ticket; Deliver PDF email. Custom scope includes mapping, integration setup, testing and documentation. Credentials, service costs, hosting, permissions and delivery details are confirmed before implementation. This is a design concept, not a deployed or licensed workflow.","fa":"طراحی و پیکربندی: ثبت‌نام رویداد؛ تولید بلیت QR؛ ارسال PDF با ایمیل. محدوده اختصاصی شامل نگاشت داده، اتصال ابزارها، تست و مستندسازی است. هزینه سرویس‌ها، اعتبارنامه‌ها، میزبانی، مجوزها و جزئیات تحویل پیش از پیاده‌سازی مشخص می‌شوند. این یک طرح اجرایی پیشنهادی است، نه ورک‌فلوی نصب‌شده یا دارای مجوز فروش.","es":"Diseñar y configurar: Registro del evento; Generar entrada QR; Enviar PDF por correo. El alcance personalizado incluye mapeo, configuración de integraciones, pruebas y documentación. Las credenciales, costes, alojamiento, permisos y entrega se confirman antes de implementar. Es un concepto de diseño, no un flujo desplegado ni con licencia de reventa.","de":"Entwerfen und konfigurieren: Event-Anmeldung; QR-Ticket erzeugen; PDF per E-Mail zustellen. Der individuelle Umfang umfasst Datenzuordnung, Integrationseinrichtung, Tests und Dokumentation. Zugangsdaten, Kosten, Hosting, Berechtigungen und Lieferung werden vor der Umsetzung bestätigt. Dies ist ein Entwurf, kein bereitgestellter oder zum Weiterverkauf lizenzierter Workflow.","ar":"تصميم وإعداد: تسجيل الفعالية؛ إنشاء تذكرة QR؛ إرسال PDF بالبريد. يشمل النطاق المخصص إعداد الربط والتكامل والاختبار والتوثيق. يتم تأكيد بيانات الاعتماد وتكاليف الخدمات والاستضافة والصلاحيات والتسليم قبل التنفيذ. هذا تصور تصميمي وليس سير عمل منشورًا أو مرخصًا لإعادة البيع.","zh":"设计与配置：活动登记；生成二维码门票；邮件发送 PDF。 定制范围包括字段映射、集成配置、测试和文档。实施前确认凭据、服务费用、托管、权限和交付细节。本方案是设计概念，不是已部署或获得转售授权的工作流程。","zh-TW":"設計與配置：活動登記；產生 QR 門票；郵件寄送 PDF。 客製範圍包括欄位對應、整合配置、測試及文件。實作前確認憑證、服務費用、主機、權限及交付細節。本方案為設計概念，不是已部署或獲得轉售授權的工作流程。"},"sourceUrl":"https://n8n.io/workflows/14500-generate-and-email-event-e-tickets-with-qr-codes-using-google-workspace/","sourceName":"Generate and email event e-tickets with QR codes using Google Workspace","sourceEvidence":"n8n official category: Top 1,404 Document Extraction workflow automation templates; first-page displayed item #2 (checked 2026-12-27). This is visible listing placement, not a verified sales rank.","sourceListingUrl":"https://n8n.io/workflows/categories/document-extraction/","priceUsd":null,"images":["workflow-event-ticket-delivery.webp","workflow-event-ticket-delivery-detail-1.webp","workflow-event-ticket-delivery-detail-2.webp","workflow-event-ticket-delivery-detail-3.webp"],"integrations":["Google Sheets","Google Docs","Google Drive","Gmail"],"workflow":{"en":{"input":"Event registration","process":"Generate QR ticket","output":"Deliver PDF email"},"fa":{"input":"ثبت‌نام رویداد","process":"تولید بلیت QR","output":"ارسال PDF با ایمیل"},"es":{"input":"Registro del evento","process":"Generar entrada QR","output":"Enviar PDF por correo"},"de":{"input":"Event-Anmeldung","process":"QR-Ticket erzeugen","output":"PDF per E-Mail zustellen"},"ar":{"input":"تسجيل الفعالية","process":"إنشاء تذكرة QR","output":"إرسال PDF بالبريد"},"zh":{"input":"活动登记","process":"生成二维码门票","output":"邮件发送 PDF"},"zh-TW":{"input":"活動登記","process":"產生 QR 門票","output":"郵件寄送 PDF"}},"sourceTemplateId":"14500"},{"id":"agent-sales-qualification","name":"Sales Qualification Agent","category":"agent","niche":{"en":"Lead qualification","fa":"ارزیابی سرنخ فروش","es":"Cualificación comercial","de":"Lead-Qualifizierung","ar":"تأهيل العملاء المحتملين","zh":"销售线索筛选","zh-TW":"銷售線索篩選"},"summary":{"en":"Turn incoming sales enquiries into structured, review-ready lead records.","fa":"درخواست‌های فروش را به سرنخ‌های ساختاریافته و آماده بررسی تبدیل کنید.","es":"Convierte las consultas de venta en registros estructurados listos para revisión.","de":"Erstellt strukturierte, prüfbare Leads aus eingehenden Vertriebsanfragen.","ar":"حوّل استفسارات المبيعات إلى سجلات منظمة جاهزة للمراجعة.","zh":"将销售咨询整理成可供团队审核的结构化线索。","zh-TW":"將銷售諮詢整理成可供團隊審核的結構化商機。"},"body":{"en":"Reads permitted enquiry channels, checks each lead against your qualification rules, asks for missing information when approved, and prepares a CRM record with a reasoned next step. Your sales team approves the handoff; no lead is contacted automatically unless configured.","fa":"این ایجنت درخواست‌های کانال‌های مجاز را می‌خواند، معیارهای ارزیابی شما را اعمال می‌کند، در صورت تأیید اطلاعات ناقص را تکمیل می‌کند و رکوردی برای CRM همراه با دلیل پیشنهاد گام بعدی آماده می‌سازد. تحویل به تیم فروش با تأیید انسانی انجام می‌شود.","es":"Lee los canales autorizados, aplica tus criterios de cualificación, solicita datos faltantes cuando está aprobado y prepara un registro para el CRM con un siguiente paso razonado. El equipo comercial valida la entrega.","de":"Liest freigegebene Eingangskanäle, prüft Anfragen anhand Ihrer Kriterien und bereitet bei Bedarf Rückfragen sowie einen CRM-Datensatz mit begründetem nächsten Schritt vor. Die Übergabe bestätigt das Vertriebsteam.","ar":"يقرأ القنوات المصرح بها ويطبق معايير التأهيل ويجهز أسئلة البيانات الناقصة عند الموافقة وسجلًا لنظام إدارة العملاء مع خطوة تالية مبررة. يعتمد فريق المبيعات التسليم.","zh":"读取获准的咨询渠道，按您的规则筛选线索，经批准后补充缺失信息，并准备包含下一步建议的 CRM 记录。由销售团队确认交接。","zh-TW":"讀取獲准的諮詢管道，按您的規則篩選線索，經批准後補充缺漏資訊，並準備含下一步建議的 CRM 紀錄。由業務團隊確認交接。"},"features":{"en":["Enquiry parsing","Rule-based qualification","CRM-ready record","Human handoff"],"fa":["استخراج اطلاعات درخواست","ارزیابی براساس قواعد","رکورد آماده CRM","ارجاع به تیم فروش"],"es":["Lectura de consultas","Cualificación por reglas","Registro listo para CRM","Revisión humana"],"de":["Anfragen erfassen","Regelbasierte Qualifizierung","CRM-Datensatz","Menschliche Freigabe"],"ar":["قراءة الاستفسارات","تأهيل وفق القواعد","سجل جاهز لإدارة العملاء","مراجعة بشرية"],"zh":["咨询解析","规则筛选","CRM 记录","人工交接"],"zh-TW":["諮詢解析","規則篩選","CRM 紀錄","人工交接"]},"audience":{"en":"Sales teams, agencies and B2B service providers","fa":"تیم‌های فروش، آژانس‌ها و کسب‌وکارهای B2B","es":"Equipos comerciales, agencias y servicios B2B","de":"Vertriebsteams, Agenturen und B2B-Dienstleister","ar":"فرق المبيعات والوكالات ومقدمو خدمات الشركات","zh":"销售团队、代理机构及 B2B 服务商","zh-TW":"業務團隊、代理商及 B2B 服務商"},"scope":{"en":"Configure intake channels, scoring rules, CRM mapping and approval boundaries with the client.","fa":"کانال دریافت، معیارهای ارزیابی، نگاشت CRM و حدود تأیید با مشتری تعیین می‌شود.","es":"Se acuerdan canales, criterios, mapeo del CRM y límites de aprobación.","de":"Kanäle, Kriterien, CRM-Zuordnung und Freigaben werden gemeinsam festgelegt.","ar":"يُتفق على القنوات والمعايير وربط نظام إدارة العملاء وحدود الموافقة.","zh":"与客户确定输入渠道、筛选规则、CRM 字段及审批边界。","zh-TW":"與客戶確定輸入管道、篩選規則、CRM 欄位及審批界線。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-sales-qualification.webp","agent-sales-qualification-detail-1.webp","agent-sales-qualification-detail-2.webp","agent-sales-qualification-detail-3.webp"]},{"id":"agent-customer-support","name":"Customer Support Agent","category":"agent","niche":{"en":"Customer support","fa":"پشتیبانی مشتری","es":"Atención al cliente","de":"Kundensupport","ar":"دعم العملاء","zh":"客户支持","zh-TW":"客戶支援"},"summary":{"en":"Organize support requests and draft answers grounded in your help center.","fa":"درخواست‌های پشتیبانی را دسته‌بندی کنید و پاسخ را براساس مرکز راهنما آماده کنید.","es":"Organiza solicitudes y redacta respuestas basadas en tu centro de ayuda.","de":"Ordnet Supportanfragen und entwirft Antworten anhand Ihrer Wissensbasis.","ar":"نظّم طلبات الدعم وأعد إجابات بالاستناد إلى مركز المساعدة.","zh":"整理客户请求并基于帮助中心拟定答复。","zh-TW":"整理客戶請求並根據說明中心擬定回覆。"},"body":{"en":"Classifies tickets by topic, retrieves relevant approved knowledge, drafts a reply with references, and escalates uncertain or sensitive questions to an operator. The client controls whether routine answers may be sent automatically.","fa":"تیکت‌ها را براساس موضوع دسته‌بندی می‌کند، دانش تأییدشده مرتبط را بازیابی کرده و پیش‌نویس پاسخ همراه منبع آماده می‌کند. پرسش‌های نامطمئن یا حساس به اپراتور ارجاع می‌شوند و ارسال خودکار فقط طبق سیاست مشتری فعال خواهد شد.","es":"Clasifica tickets, recupera conocimiento autorizado, prepara respuestas con referencias y escala las dudas sensibles o inciertas a un operador. El cliente decide si las respuestas rutinarias pueden enviarse automáticamente.","de":"Klassifiziert Tickets, ruft freigegebenes Wissen ab, erstellt Antwortentwürfe mit Quellen und leitet unsichere oder sensible Fragen an Mitarbeitende weiter. Automatischer Versand folgt Ihrer Richtlinie.","ar":"يصنف التذاكر ويسترجع المعرفة المعتمدة ويعد مسودة رد مع المراجع ويصعد الأسئلة الحساسة أو غير المؤكدة إلى الموظف. يحدد العميل سياسة إرسال الردود الروتينية.","zh":"将工单按主题分类，检索获准知识，生成含参考来源的答复草稿，并将不确定或敏感问题升级给工作人员。自动发送须遵循客户设定的政策。","zh-TW":"將工單按主題分類，檢索核准知識，生成含參考來源的回覆草稿，並將不確定或敏感問題轉交工作人員。自動傳送須遵循客戶設定的政策。"},"features":{"en":["Ticket classification","Knowledge-grounded replies","Confidence thresholds","Escalation queue"],"fa":["دسته‌بندی تیکت","پاسخ مبتنی بر دانش","آستانه اطمینان","صف ارجاع"],"es":["Clasificación de tickets","Respuestas fundamentadas","Umbrales de confianza","Cola de escalado"],"de":["Ticket-Klassifizierung","Wissensbasierte Antworten","Konfidenzgrenzen","Eskalationswarteschlange"],"ar":["تصنيف التذاكر","ردود مستندة للمعرفة","حدود الثقة","قائمة التصعيد"],"zh":["工单分类","知识支持的答复","置信阈值","升级队列"],"zh-TW":["工單分類","知識支援的回覆","信心門檻","升級佇列"]},"audience":{"en":"Support teams, SaaS businesses and online stores","fa":"تیم‌های پشتیبانی، SaaS و فروشگاه‌های آنلاین","es":"Equipos de soporte, SaaS y tiendas en línea","de":"Supportteams, SaaS-Anbieter und Onlineshops","ar":"فرق الدعم وشركات البرمجيات والمتاجر الإلكترونية","zh":"支持团队、SaaS 企业和在线商店","zh-TW":"支援團隊、SaaS 企業及網路商店"},"scope":{"en":"Connect supported help desk and approved articles; define permissions, reply policy and escalation rules.","fa":"اتصال ابزار پشتیبانی و مقالات مجاز، تعیین دسترسی، سیاست پاسخ و قواعد ارجاع.","es":"Conectar herramientas y artículos autorizados; definir permisos, políticas de respuesta y escalado.","de":"Helpdesk und freigegebene Artikel anbinden; Berechtigungen, Antworten und Eskalation definieren.","ar":"ربط نظام الدعم والمقالات المعتمدة وتحديد الصلاحيات وسياسة الرد والتصعيد.","zh":"连接客服系统和获准文章，定义权限、回复政策及升级规则。","zh-TW":"串接客服系統及核准文章，定義權限、回覆政策與升級規則。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-customer-support.webp","agent-customer-support-detail-1.webp","agent-customer-support-detail-2.webp","agent-customer-support-detail-3.webp"]},{"id":"agent-invoice-processing","name":"Invoice Processing Agent","category":"agent","niche":{"en":"Invoice extraction","fa":"استخراج فاکتور","es":"Extracción de facturas","de":"Rechnungsextraktion","ar":"استخراج الفواتير","zh":"发票信息提取","zh-TW":"發票資訊擷取"},"summary":{"en":"Extract invoice fields into a validated draft ready for finance review.","fa":"اطلاعات فاکتور را استخراج و به رکورد آماده بررسی مالی تبدیل کنید.","es":"Extrae campos de facturas en un borrador validado para revisión financiera.","de":"Extrahiert Rechnungsdaten in einen validierten Entwurf für die Finanzprüfung.","ar":"استخرج حقول الفاتورة إلى مسودة مدققة جاهزة للمراجعة المالية.","zh":"将发票字段提取为经过校验、可供财务审核的草稿。","zh-TW":"將發票欄位擷取為經過驗證、可供財務審核的草稿。"},"body":{"en":"Reads supplied invoice PDFs or images, extracts vendor, date, line items and totals, checks required fields and flags inconsistencies or possible duplicates. Staff review the resulting record before it is written to accounting software; it does not initiate payments.","fa":"فایل PDF یا تصویر فاکتور ارائه‌شده را می‌خواند، فروشنده، تاریخ، ردیف‌ها و مجموع را استخراج می‌کند و ناسازگاری یا احتمال تکرار را علامت می‌زند. ثبت در نرم‌افزار مالی پس از بررسی کارشناس انجام می‌شود؛ پرداخت انجام نمی‌دهد.","es":"Lee PDF o imágenes recibidos, extrae proveedor, fecha, líneas y totales, comprueba campos y marca incoherencias o duplicados. El personal valida antes de registrar en contabilidad; no inicia pagos.","de":"Liest bereitgestellte PDFs oder Bilder, extrahiert Lieferant, Datum, Positionen und Summen, prüft Pflichtfelder und markiert Unstimmigkeiten oder mögliche Dubletten. Mitarbeitende prüfen vor der Buchung; keine Zahlungen werden ausgelöst.","ar":"يقرأ ملفات PDF أو الصور المقدمة ويستخرج المورد والتاريخ والبنود والمجاميع ويفحص الحقول المطلوبة ويشير إلى التعارضات أو التكرار المحتمل. يراجع الموظف السجل قبل إدخاله للمحاسبة ولا ينفذ المدفوعات.","zh":"读取提供的 PDF 或图像，提取供应商、日期、明细和合计，检查必填字段并标注不一致或潜在重复。由员工确认后写入会计系统，不发起付款。","zh-TW":"讀取提供的 PDF 或影像，擷取供應商、日期、明細和合計，檢查必填欄位並標示不一致或潛在重複。由員工確認後寫入會計系統，不發起付款。"},"features":{"en":["Document extraction","Total validation","Duplicate flags","Accounting draft"],"fa":["استخراج سند","اعتبارسنجی مجموع","پرچم تکرار","پیش‌نویس حسابداری"],"es":["Extracción documental","Validación de totales","Detección de posibles duplicados","Borrador contable"],"de":["Dokumentenextraktion","Summenprüfung","Dublettenhinweise","Buchungsentwurf"],"ar":["استخراج الوثائق","فحص المجاميع","تنبيه التكرار","مسودة محاسبية"],"zh":["文档提取","金额校验","重复预警","会计草稿"],"zh-TW":["文件擷取","金額驗證","重複預警","會計草稿"]},"audience":{"en":"Finance, accounts payable and operations teams","fa":"تیم مالی، حساب‌های پرداختنی و عملیات","es":"Finanzas, cuentas por pagar y operaciones","de":"Finanzen, Kreditorenbuchhaltung und Betrieb","ar":"المالية والحسابات الدائنة والعمليات","zh":"财务、应付账款及运营团队","zh-TW":"財務、應付帳款及營運團隊"},"scope":{"en":"Define document formats, accounting mapping, duplicate criteria, retention and reviewer access.","fa":"فرمت سند، نگاشت مالی، قواعد تکرار، نگهداری و دسترسی بازبین تعیین می‌شود.","es":"Definir formatos, mapeo contable, criterios de duplicado, retención y acceso del revisor.","de":"Formate, Kontierungszuordnung, Dublettenregeln, Aufbewahrung und Prüfrechte definieren.","ar":"تحديد صيغ المستندات وربط الحسابات ومعايير التكرار والاحتفاظ وصلاحيات المراجع.","zh":"确定文档格式、会计字段、重复判定、保留期限及审核权限。","zh-TW":"確定文件格式、會計欄位、重複判斷、保留期限及審核權限。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-invoice-processing.webp","agent-invoice-processing-detail-1.webp","agent-invoice-processing-detail-2.webp","agent-invoice-processing-detail-3.webp"]},{"id":"agent-knowledge-assistant","name":"Knowledge Assistant","category":"agent","niche":{"en":"Internal knowledge","fa":"دانش سازمانی","es":"Conocimiento interno","de":"Internes Wissen","ar":"المعرفة الداخلية","zh":"内部知识库","zh-TW":"內部知識庫"},"summary":{"en":"Make approved internal documents searchable through grounded answers.","fa":"اسناد داخلی مجاز را با پاسخ‌های مستند و قابل جست‌وجو در دسترس قرار دهید.","es":"Consulta documentos internos autorizados con respuestas fundamentadas.","de":"Macht freigegebene interne Dokumente über fundierte Antworten zugänglich.","ar":"أتح البحث في المستندات الداخلية المعتمدة عبر إجابات موثقة.","zh":"通过有依据的答案查询获准的内部文档。","zh-TW":"透過有依據的答案查詢核准的內部文件。"},"body":{"en":"Indexes authorized documents and answers employee questions using relevant passages with source references. It respects configured access, marks gaps and stale information, and lets administrators refine the knowledge base before answers are relied upon.","fa":"اسناد مورد تأیید را نمایه می‌کند و براساس بخش‌های مرتبط، پاسخ همراه ارجاع به منبع می‌دهد. به دسترسی تعیین‌شده پایبند است، اطلاعات ناقص یا قدیمی را مشخص می‌کند و به مدیران امکان اصلاح پایگاه دانش را می‌دهد.","es":"Indexa documentos autorizados, responde con pasajes relevantes y referencias, respeta el acceso configurado e identifica carencias o información desactualizada para que los administradores las revisen.","de":"Indexiert zugelassene Dokumente, beantwortet Fragen anhand relevanter Passagen mit Quellen, berücksichtigt Zugriffsrechte und kennzeichnet Wissenslücken oder veraltete Inhalte zur Überprüfung.","ar":"يفهرس المستندات المصرح بها ويجيب بمقاطع ذات صلة ومراجع ويحترم صلاحيات الوصول ويحدد الفجوات أو المعلومات القديمة حتى يراجعها المسؤول.","zh":"索引授权文档，使用相关段落和来源回答员工问题，遵照配置的访问权限，标注信息缺口或过期内容供管理员审核。","zh-TW":"索引授權文件，使用相關段落及來源回覆員工問題，遵照配置的存取權限，標示資訊缺口或過期內容供管理員審核。"},"features":{"en":["Document retrieval","Source citations","Access controls","Feedback and updates"],"fa":["بازیابی اسناد","ارجاع به منبع","کنترل دسترسی","بازخورد و به‌روزرسانی"],"es":["Recuperación documental","Referencias a fuentes","Control de acceso","Comentarios y actualizaciones"],"de":["Dokumentenabruf","Quellenangaben","Zugriffskontrolle","Feedback und Updates"],"ar":["استرجاع المستندات","الإشارة للمصادر","التحكم في الوصول","التغذية الراجعة والتحديث"],"zh":["文档检索","来源引用","访问控制","反馈更新"],"zh-TW":["文件檢索","來源引用","存取控制","回饋更新"]},"audience":{"en":"Teams with SOPs, product documentation or internal policies","fa":"تیم‌های دارای دستورالعمل، مستندات محصول یا سیاست‌های داخلی","es":"Equipos con procedimientos, documentación de producto o políticas internas","de":"Teams mit SOPs, Produktdokumentation oder internen Richtlinien","ar":"الفرق ذات الإجراءات والوثائق والسياسات الداخلية","zh":"拥有流程文档、产品文档或内部政策的团队","zh-TW":"擁有流程文件、產品文件或內部政策的團隊"},"scope":{"en":"Select permitted repositories, answer scope, update schedule and role-based access.","fa":"مخازن مجاز، دامنه پاسخ، زمان به‌روزرسانی و دسترسی براساس نقش تعیین می‌شود.","es":"Elegir fuentes autorizadas, alcance de respuestas, actualizaciones y acceso por rol.","de":"Freigegebene Datenquellen, Antwortumfang, Aktualisierung und Rollenrechte bestimmen.","ar":"اختيار المصادر المصرح بها ونطاق الإجابات وجدول التحديث والوصول حسب الدور.","zh":"确定获准资料库、答复范围、更新周期及角色访问权限。","zh-TW":"確定核准資料庫、回覆範圍、更新週期及角色存取權限。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-knowledge-assistant.webp","agent-knowledge-assistant-detail-1.webp","agent-knowledge-assistant-detail-2.webp","agent-knowledge-assistant-detail-3.webp"]},{"id":"agent-scheduling-coordinator","name":"Scheduling Coordinator","category":"agent","niche":{"en":"Appointment coordination","fa":"هماهنگی قرار ملاقات","es":"Coordinación de citas","de":"Termin-Koordination","ar":"تنسيق المواعيد","zh":"预约协调","zh-TW":"預約協調"},"summary":{"en":"Offer available meeting times and coordinate appointments with approval.","fa":"زمان‌های آزاد را پیشنهاد دهید و قرارها را با تأیید هماهنگ کنید.","es":"Propone horarios disponibles y coordina citas con aprobación.","de":"Schlägt freie Termine vor und koordiniert Buchungen mit Freigabe.","ar":"اقترح أوقاتًا متاحة ونسق المواعيد بعد الاعتماد.","zh":"推荐空闲时段并按审批规则协调预约。","zh-TW":"推薦空閒時段並依審批規則協調預約。"},"body":{"en":"Checks connected calendars, meeting duration and attendee preferences, suggests suitable slots and prepares invitations or rescheduling requests. The owner sets which bookings require confirmation, including timezone and notification rules.","fa":"تقویم‌های متصل، مدت جلسه و ترجیحات شرکت‌کنندگان را بررسی می‌کند، زمان مناسب پیشنهاد می‌دهد و دعوت یا درخواست تغییر موعد را آماده می‌کند. مالک تعیین می‌کند کدام رزروها به تأیید نیاز دارند و قواعد منطقه زمانی و اطلاع‌رسانی چیست.","es":"Consulta calendarios conectados, duración y preferencias, propone horas adecuadas y prepara invitaciones o cambios. El titular define qué reservas requieren confirmación y las reglas de zona horaria y avisos.","de":"Prüft verbundene Kalender, Dauer und Teilnehmerpräferenzen, schlägt passende Zeiten vor und erstellt Einladungs- oder Umbuchungsentwürfe. Der Auftraggeber bestimmt Freigaben, Zeitzonen und Benachrichtigungen.","ar":"يتحقق من التقويمات المتصلة ومدة الاجتماع وتفضيلات المشاركين ويقترح أوقاتًا مناسبة ويجهز الدعوات أو طلبات إعادة الجدولة. يحدد المالك قواعد الاعتماد والمناطق الزمنية والإشعارات.","zh":"检查已连接的日历、会议时长和参与者偏好，建议合适时段并准备邀请或改期请求。由所有者设置需要确认的预约、时区及通知规则。","zh-TW":"檢查已串接的行事曆、會議時長及參與者偏好，建議合適時段並準備邀請或改期請求。由擁有者設定需要確認的預約、時區及通知規則。"},"features":{"en":["Availability checks","Timezone-aware suggestions","Invitation drafts","Rescheduling and reminders"],"fa":["بررسی زمان آزاد","پیشنهاد با منطقه زمانی","پیش‌نویس دعوت","تغییر زمان و یادآوری"],"es":["Consulta de disponibilidad","Sugerencias por zona horaria","Borradores de invitación","Cambios y recordatorios"],"de":["Verfügbarkeitsprüfung","Zeitzonen beachten","Einladungsentwürfe","Umbuchungen und Erinnerungen"],"ar":["فحص التوفر","اقتراح حسب المنطقة الزمنية","مسودات الدعوات","إعادة الجدولة والتذكير"],"zh":["空闲检查","时区感知建议","邀请草稿","改期及提醒"],"zh-TW":["空閒檢查","時區感知建議","邀請草稿","改期及提醒"]},"audience":{"en":"Service teams, consultants, clinics and distributed teams","fa":"تیم‌های خدماتی، مشاوران، کلینیک‌ها و تیم‌های دورکار","es":"Servicios, consultores, clínicas y equipos distribuidos","de":"Serviceteams, Beratungen, Praxen und verteilte Teams","ar":"فرق الخدمات والاستشاريون والعيادات والفرق الموزعة","zh":"服务团队、顾问、诊所及分布式团队","zh-TW":"服務團隊、顧問、診所及分散式團隊"},"scope":{"en":"Connect authorized calendars, configure resource constraints, timezone policy and booking approvals.","fa":"اتصال تقویم‌های مجاز، محدودیت منابع، سیاست منطقه زمانی و تأیید رزرو تنظیم می‌شود.","es":"Conectar calendarios autorizados y configurar restricciones, zonas horarias y aprobación de reservas.","de":"Kalender anbinden, Ressourcenbegrenzung, Zeitzonen und Buchungsfreigaben konfigurieren.","ar":"ربط التقويمات المصرح بها وتحديد قيود الموارد وسياسة الوقت واعتماد الحجز.","zh":"连接获准日历，配置资源限制、时区政策及预约审批。","zh-TW":"串接核准行事曆，配置資源限制、時區政策及預約審批。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-scheduling-coordinator.webp","agent-scheduling-coordinator-detail-1.webp","agent-scheduling-coordinator-detail-2.webp","agent-scheduling-coordinator-detail-3.webp"]},{"id":"agent-content-studio","name":"Content Studio Agent","category":"agent","niche":{"en":"Content production","fa":"تولید محتوا","es":"Producción de contenido","de":"Content-Produktion","ar":"إنتاج المحتوى","zh":"内容制作","zh-TW":"內容製作"},"summary":{"en":"Turn approved briefs into cohesive draft content for review.","fa":"بریف‌های تأییدشده را به پیش‌نویس یکپارچه محتوا تبدیل کنید.","es":"Convierte briefs aprobados en borradores coherentes para revisión.","de":"Verwandelt freigegebene Briefings in konsistente Entwürfe zur Prüfung.","ar":"حوّل الموجز المعتمد إلى مسودات متسقة جاهزة للمراجعة.","zh":"将获准的内容简报转化为一致、可审核的草稿。","zh-TW":"將核准的內容簡報轉化為一致、可審核的草稿。"},"body":{"en":"Transforms a brief and approved brand guidance into drafts for selected channels, suggests alternative headlines, checks tone and flags factual claims needing verification. Editors approve the copy before publication; it does not publish automatically.","fa":"بریف و راهنمای برند را به پیش‌نویس برای کانال‌های منتخب تبدیل می‌کند، تیترهای جایگزین پیشنهاد می‌دهد، لحن را می‌سنجد و ادعاهای نیازمند اعتبارسنجی را مشخص می‌کند. انتشار فقط پس از تأیید ویراستار انجام می‌شود.","es":"Transforma el brief y las pautas de marca en borradores por canal, propone titulares, revisa el tono y marca afirmaciones que necesitan verificación. El editor aprueba antes de publicar.","de":"Erstellt aus Briefing und Markenvorgaben Entwürfe je Kanal, schlägt Überschriften vor, prüft Tonalität und markiert Aussagen mit Prüfbedarf. Redakteure genehmigen vor der Veröffentlichung.","ar":"يحول الموجز وإرشادات العلامة إلى مسودات حسب القنوات ويقترح عناوين بديلة ويتحقق من النبرة وينبه إلى الادعاءات التي تحتاج تحققًا. يعتمد المحرر النص قبل النشر.","zh":"依据简报和品牌指南，为所选渠道起草内容，提出备选标题，检查品牌语气并标记需要事实核验的声明。由编辑批准后发布，不自动发布。","zh-TW":"依據簡報及品牌指南，為選定管道起草內容，提出備選標題，檢查品牌語氣並標記需事實查證的說法。由編輯批准後發佈，不自動發佈。"},"features":{"en":["Brief interpretation","Channel-specific drafts","Brand tone checks","Editorial review"],"fa":["تحلیل بریف","پیش‌نویس متناسب با کانال","کنترل لحن برند","بازبینی تحریریه"],"es":["Interpretación del brief","Borradores por canal","Coherencia de tono","Revisión editorial"],"de":["Briefing verstehen","Kanalspezifische Entwürfe","Tonalitätsprüfung","Redaktionelle Freigabe"],"ar":["فهم الموجز","مسودات حسب القناة","فحص نبرة العلامة","مراجعة تحريرية"],"zh":["简报解读","分渠道草稿","品牌语气检查","编辑审核"],"zh-TW":["簡報解讀","分管道草稿","品牌語氣檢查","編輯審核"]},"audience":{"en":"Marketing teams, independent brands and content studios","fa":"تیم بازاریابی، برندهای مستقل و استودیوهای محتوا","es":"Equipos de marketing, marcas y estudios de contenido","de":"Marketingteams, Marken und Content-Studios","ar":"فرق التسويق والعلامات واستوديوهات المحتوى","zh":"营销团队、独立品牌及内容工作室","zh-TW":"行銷團隊、獨立品牌及內容工作室"},"scope":{"en":"Agree on brand voice, channels, source materials, claims policy and publishing approval.","fa":"لحن برند، کانال‌ها، منابع، سیاست ادعا و تأیید انتشار تعیین می‌شود.","es":"Acordar voz de marca, canales, materiales, política de afirmaciones y aprobación editorial.","de":"Markenstimme, Kanäle, Quellen, Aussagenrichtlinien und Veröffentlichung definieren.","ar":"الاتفاق على صوت العلامة والقنوات والمصادر وسياسة الادعاءات واعتماد النشر.","zh":"确定品牌语气、渠道、来源材料、声明政策及发布审批。","zh-TW":"確定品牌語氣、管道、來源材料、說法政策及發佈審批。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-content-studio.webp","agent-content-studio-detail-1.webp","agent-content-studio-detail-2.webp","agent-content-studio-detail-3.webp"]},{"id":"agent-research-assistant","name":"Research Assistant","category":"agent","niche":{"en":"Structured research","fa":"پژوهش ساختاریافته","es":"Investigación estructurada","de":"Strukturierte Recherche","ar":"بحث منظم","zh":"结构化研究","zh-TW":"結構化研究"},"summary":{"en":"Collect relevant evidence and deliver a sourced research brief.","fa":"شواهد مرتبط را جمع‌آوری کنید و خلاصه پژوهشی مستند تحویل بگیرید.","es":"Reúne evidencia relevante y prepara un informe con fuentes.","de":"Sammelt relevante Belege und liefert ein Quellen-Briefing.","ar":"اجمع الأدلة ذات الصلة وأعد موجزًا موثقًا بالمصادر.","zh":"收集相关证据并生成带来源的研究简报。","zh-TW":"收集相關證據並生成附來源的研究簡報。"},"body":{"en":"Uses permitted research sources to organize findings by topic, compare alternatives, keep references attached to claims, and identify open questions. Research scope, freshness requirements and source quality are agreed before delivery.","fa":"با منابع مجاز، یافته‌ها را موضوع‌بندی می‌کند، گزینه‌ها را مقایسه کرده، منابع را به ادعاها متصل نگه می‌دارد و پرسش‌های باز را مشخص می‌کند. دامنه، تازگی و کیفیت منابع پیش از اجرا توافق می‌شود.","es":"Usa fuentes permitidas para ordenar hallazgos por tema, comparar alternativas, vincular referencias a afirmaciones y detectar preguntas pendientes. Se acuerdan alcance, actualidad y calidad de fuentes.","de":"Ordnet Erkenntnisse aus zugelassenen Quellen, vergleicht Optionen, verknüpft Aussagen mit Referenzen und identifiziert offene Fragen. Umfang, Aktualität und Quellenqualität werden vorher vereinbart.","ar":"يستخدم مصادر البحث المصرح بها لتنظيم النتائج ومقارنة الخيارات وربط الادعاءات بالمراجع وتحديد الأسئلة المفتوحة. يُتفق على النطاق وحداثة المعلومات وجودة المصادر مقدمًا.","zh":"利用获准的研究来源按主题整理发现，对比方案，将引用与信息主张关联，标出未解决的问题。交付前约定范围、时效和来源质量。","zh-TW":"利用核准的研究來源按主題整理發現，比較方案，將引用與資訊說法關聯，標示未解決的問題。交付前約定範圍、時效及來源品質。"},"features":{"en":["Source discovery","Evidence organization","Comparison criteria","Cited research brief"],"fa":["کشف منابع","سازمان‌دهی شواهد","معیار مقایسه","خلاصه مستند"],"es":["Descubrimiento de fuentes","Organización de evidencia","Criterios comparativos","Informe citado"],"de":["Quellensuche","Belege organisieren","Vergleichskriterien","Briefing mit Quellen"],"ar":["اكتشاف المصادر","تنظيم الأدلة","معايير المقارنة","موجز موثق"],"zh":["来源发现","证据整理","比较标准","引用研究简报"],"zh-TW":["來源探索","證據整理","比較標準","引用研究簡報"]},"audience":{"en":"Strategy, procurement, product and market research teams","fa":"تیم‌های استراتژی، تدارکات، محصول و تحقیقات بازار","es":"Equipos de estrategia, compras, producto e investigación de mercado","de":"Strategie-, Beschaffungs-, Produkt- und Marktforschungsteams","ar":"فرق الاستراتيجية والمشتريات والمنتجات وأبحاث السوق","zh":"战略、采购、产品和市场研究团队","zh-TW":"策略、採購、產品及市場研究團隊"},"scope":{"en":"Specify research scope, approved sources, evidence standards and review cadence.","fa":"دامنه پژوهش، منابع مجاز، معیار شواهد و دوره بازبینی مشخص می‌شود.","es":"Precisar alcance, fuentes autorizadas, estándares de evidencia y revisión.","de":"Rechercheumfang, Quellen, Evidenzstandards und Prüfrhythmus festlegen.","ar":"تحديد نطاق البحث والمصادر المعتمدة ومعايير الأدلة ودورة المراجعة.","zh":"确定研究范围、获准来源、证据标准及审核周期。","zh-TW":"確定研究範圍、核准來源、證據標準及審核週期。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-research-assistant.webp","agent-research-assistant-detail-1.webp","agent-research-assistant-detail-2.webp","agent-research-assistant-detail-3.webp"]},{"id":"agent-client-onboarding","name":"Client Onboarding Agent","category":"agent","niche":{"en":"Client onboarding","fa":"آنبوردینگ مشتری","es":"Incorporación de clientes","de":"Kunden-Onboarding","ar":"تهيئة العملاء","zh":"客户入驻","zh-TW":"客戶導入"},"summary":{"en":"Guide new clients through a clear intake and handoff process.","fa":"مشتری جدید را از مسیر شفاف ورود تا تحویل پروژه راهنمایی کنید.","es":"Guía a nuevos clientes por un proceso claro de recepción y entrega.","de":"Führt neue Kunden durch einen klaren Aufnahme- und Übergabeprozess.","ar":"وجّه العملاء الجدد خلال عملية استقبال وتسليم واضحة.","zh":"引导新客户完成清晰的资料收集和交接流程。","zh-TW":"引導新客戶完成清楚的資料收集和交接流程。"},"body":{"en":"Collects approved onboarding information, identifies missing assets or answers, organizes the project checklist and prepares a handoff summary with agreed owners and next steps. Sensitive documents follow the client’s access and retention rules.","fa":"اطلاعات مجاز را جمع می‌کند، فایل‌ها یا پاسخ‌های ناقص را مشخص می‌کند، چک‌لیست پروژه را مرتب می‌سازد و خلاصه تحویل با مسئولان و گام بعدی آماده می‌کند. اسناد حساس تابع قواعد دسترسی و نگهداری مشتری هستند.","es":"Recoge información autorizada, detecta archivos o respuestas faltantes, organiza la lista del proyecto y prepara un resumen de entrega con responsables y próximos pasos. Los documentos sensibles siguen las reglas del cliente.","de":"Sammelt freigegebene Angaben, erkennt fehlende Dateien oder Antworten, organisiert die Projektcheckliste und bereitet eine Übergabe mit Verantwortlichen und nächsten Schritten vor. Sensible Dokumente folgen den Zugriffs- und Aufbewahrungsregeln.","ar":"يجمع المعلومات المعتمدة ويحدد الملفات أو الإجابات الناقصة وينظم قائمة المشروع ويعد ملخص تسليم بالمسؤولين والخطوات التالية. تتبع المستندات الحساسة قواعد الوصول والاحتفاظ للعميل.","zh":"收集获准的入驻信息，识别缺失文件或答案，整理项目清单，并准备包含负责人和后续步骤的交接摘要。敏感文档遵循客户访问及保留规则。","zh-TW":"收集獲准的導入資訊，辨識缺漏檔案或答案，整理專案清單，並準備包含負責人及後續步驟的交接摘要。敏感文件遵循客戶存取及保留規則。"},"features":{"en":["Structured intake","Missing-item follow-up","Project checklist","Handoff summary"],"fa":["دریافت ساختاریافته","پیگیری موارد ناقص","چک‌لیست پروژه","خلاصه تحویل"],"es":["Recepción estructurada","Seguimiento de faltantes","Lista de proyecto","Resumen de entrega"],"de":["Strukturierte Aufnahme","Fehlende Punkte","Projektcheckliste","Übergabeübersicht"],"ar":["استقبال منظم","متابعة النواقص","قائمة المشروع","ملخص التسليم"],"zh":["结构化收集","缺件跟进","项目清单","交接摘要"],"zh-TW":["結構化收集","缺件跟進","專案清單","交接摘要"]},"audience":{"en":"Agencies, professional services and customer success teams","fa":"آژانس‌ها، خدمات حرفه‌ای و تیم موفقیت مشتری","es":"Agencias, servicios profesionales y equipos de éxito del cliente","de":"Agenturen, professionelle Dienstleistungen und Customer Success","ar":"الوكالات والخدمات المهنية وفرق نجاح العملاء","zh":"代理机构、专业服务及客户成功团队","zh-TW":"代理商、專業服務及客戶成功團隊"},"scope":{"en":"Configure intake questions, approved channels, project milestones, access and escalation.","fa":"سؤال‌های ورود، کانال‌های مجاز، مراحل پروژه، دسترسی و ارجاع تنظیم می‌شود.","es":"Configurar preguntas, canales, hitos, accesos y escalado.","de":"Aufnahmefragen, Kanäle, Meilensteine, Zugriff und Eskalation konfigurieren.","ar":"تحديد أسئلة الاستقبال والقنوات المعتمدة ومراحل المشروع والوصول والتصعيد.","zh":"配置收集问题、获准渠道、项目阶段、访问及升级规则。","zh-TW":"配置收集問題、核准管道、專案階段、存取及升級規則。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-client-onboarding.webp","agent-client-onboarding-detail-1.webp","agent-client-onboarding-detail-2.webp","agent-client-onboarding-detail-3.webp"]},{"id":"agent-inventory-assistant","name":"Inventory Assistant","category":"agent","niche":{"en":"Inventory monitoring","fa":"پایش موجودی","es":"Control de inventario","de":"Bestandsüberwachung","ar":"مراقبة المخزون","zh":"库存监控","zh-TW":"庫存監控"},"summary":{"en":"Turn stock data into prioritized exception and restock suggestions.","fa":"داده موجودی را به هشدار و پیشنهاد تأمین اولویت‌دار تبدیل کنید.","es":"Convierte datos de existencias en excepciones y propuestas de reposición priorizadas.","de":"Erstellt priorisierte Bestandsausnahmen und Nachbestellvorschläge.","ar":"حوّل بيانات المخزون إلى استثناءات واقتراحات إعادة توريد مرتبة.","zh":"将库存数据转为优先级排序的异常和补货建议。","zh-TW":"將庫存資料轉為優先順序排列的異常和補貨建議。"},"body":{"en":"Reads authorized inventory and sales data, identifies low or inconsistent stock, groups exceptions by SKU and suggests replenishment based on agreed rules. Staff validate quantities and suppliers before purchase orders or stock records are changed.","fa":"داده مجاز موجودی و فروش را می‌خواند، کمبود یا ناسازگاری را تشخیص می‌دهد، موارد را براساس SKU دسته‌بندی می‌کند و با قواعد توافق‌شده پیشنهاد تأمین می‌دهد. مقدار و تأمین‌کننده پیش از سفارش خرید یا تغییر رکورد با تأیید کارشناس بررسی می‌شود.","es":"Lee inventario y ventas autorizados, detecta niveles bajos o incoherentes, agrupa por SKU y propone reposición según reglas acordadas. El personal valida cantidades y proveedores antes de modificar pedidos o registros.","de":"Liest freigegebene Bestands- und Verkaufsdaten, erkennt geringe oder widersprüchliche Bestände, gruppiert pro SKU und schlägt Nachschub nach Regeln vor. Mitarbeitende prüfen Mengen und Lieferanten vor Änderungen.","ar":"يقرأ بيانات المخزون والمبيعات المصرح بها ويحدد النقص أو التعارض ويجمع الحالات حسب رمز الصنف ويقترح التوريد وفق القواعد. يراجع الموظف الكميات والموردين قبل تغيير السجلات أو أوامر الشراء.","zh":"读取获准的库存和销售数据，识别低库存或不一致，按 SKU 汇总异常，并依据约定规则建议补货。由工作人员验证数量与供应商后再修改采购单或库存记录。","zh-TW":"讀取獲准的庫存及銷售資料，識別低庫存或不一致，按 SKU 彙整異常，並依約定規則建議補貨。由員工驗證數量及供應商後再修改採購單或庫存紀錄。"},"features":{"en":["Stock exception detection","SKU grouping","Rule-based restock suggestions","Approval queue"],"fa":["تشخیص استثنای موجودی","دسته‌بندی SKU","پیشنهاد تأمین مبتنی بر قواعد","صف تأیید"],"es":["Detección de excepciones","Agrupación por SKU","Sugerencias de reposición","Cola de aprobación"],"de":["Bestandsabweichungen","SKU-Gruppierung","Regelbasierte Nachbestellung","Freigabewarteschlange"],"ar":["كشف استثناءات المخزون","تجميع الأصناف","اقتراح إعادة التوريد","قائمة الموافقة"],"zh":["库存异常检测","SKU 汇总","规则补货建议","审批队列"],"zh-TW":["庫存異常偵測","SKU 彙整","規則補貨建議","審批佇列"]},"audience":{"en":"Retail, ecommerce, distribution and warehouse teams","fa":"خرده‌فروشی، تجارت الکترونیک، توزیع و انبار","es":"Comercio, ecommerce, distribución y almacenes","de":"Einzelhandel, E-Commerce, Vertrieb und Lager","ar":"التجزئة والتجارة الإلكترونية والتوزيع والمستودعات","zh":"零售、电商、分销及仓储团队","zh-TW":"零售、電商、分銷及倉儲團隊"},"scope":{"en":"Connect approved inventory sources; configure thresholds, lead times, supplier mapping and approvals.","fa":"منابع مجاز موجودی، آستانه‌ها، زمان تأمین، نگاشت تأمین‌کننده و تأیید تنظیم می‌شود.","es":"Conectar fuentes y configurar umbrales, plazos, proveedores y aprobaciones.","de":"Datenquellen, Grenzwerte, Lieferzeiten, Lieferanten und Freigaben festlegen.","ar":"ربط المصادر المعتمدة وضبط الحدود ومهل التوريد والموردين والموافقات.","zh":"连接获准库存来源，配置阈值、交付周期、供应商映射及审批。","zh-TW":"串接核准庫存來源，配置門檻、交付週期、供應商對應及審批。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-inventory-assistant.webp","agent-inventory-assistant-detail-1.webp","agent-inventory-assistant-detail-2.webp","agent-inventory-assistant-detail-3.webp"]},{"id":"agent-reporting-insights","name":"Reporting & Insights Agent","category":"agent","niche":{"en":"Business reporting","fa":"گزارش و تحلیل کسب‌وکار","es":"Informes de negocio","de":"Geschäftsberichte","ar":"تقارير الأعمال","zh":"业务报告","zh-TW":"業務報告"},"summary":{"en":"Summarize approved metrics and surface changes worth reviewing.","fa":"شاخص‌های مجاز را خلاصه کنید و تغییرات نیازمند بررسی را ببینید.","es":"Resume métricas autorizadas y destaca cambios que merecen revisión.","de":"Fasst freigegebene Kennzahlen zusammen und hebt relevante Veränderungen hervor.","ar":"لخّص المؤشرات المعتمدة وأبرز التغيرات التي تستحق المراجعة.","zh":"汇总获准的指标并突出值得审核的变化。","zh-TW":"彙總核准的指標並突出值得審核的變化。"},"body":{"en":"Pulls selected data from authorized systems, checks period boundaries and data completeness, produces a digest of key measures and highlights noteworthy changes with context. It states uncertainty and links back to the source rather than treating generated interpretations as fact.","fa":"داده منتخب را از سیستم‌های مجاز جمع‌آوری می‌کند، بازه زمانی و کامل بودن داده را بررسی می‌کند، خلاصه شاخص‌های مهم و تغییرات قابل توجه تهیه می‌کند. عدم قطعیت را بیان می‌کند و به منبع ارجاع می‌دهد، نه اینکه تفسیر تولیدشده را واقعیت قطعی بداند.","es":"Recopila datos seleccionados, comprueba periodos e integridad, genera un resumen de indicadores y destaca variaciones con contexto. Expresa incertidumbre y vincula cada observación a su fuente.","de":"Ruft ausgewählte Daten ab, prüft Zeiträume und Vollständigkeit, erstellt eine Kennzahlenübersicht und erläutert auffällige Änderungen. Unsicherheit und Quellen bleiben sichtbar.","ar":"يجمع البيانات المختارة من الأنظمة المصرح بها ويحقق الفترات واكتمال البيانات ويعد ملخص المؤشرات والتغيرات مع السياق. يوضح عدم اليقين ويربط الملاحظات بالمصدر.","zh":"从授权系统提取选定数据，检查报告周期和完整性，生成关键指标摘要并突出有上下文的变化。明确不确定性并链接来源，不将生成的解释视为确定事实。","zh-TW":"從授權系統擷取選定資料，檢查報告週期及完整性，生成關鍵指標摘要並突出有脈絡的變化。說明不確定性並連結來源，不將生成的解讀視為確定事實。"},"features":{"en":["Metric consolidation","Period comparison","Exception highlights","Source-linked digest"],"fa":["تجمیع شاخص‌ها","مقایسه دوره","تغییرات مهم","خلاصه همراه منبع"],"es":["Consolidación de métricas","Comparación de periodos","Excepciones destacadas","Informe con fuentes"],"de":["Kennzahlen konsolidieren","Periodenvergleich","Abweichungen markieren","Quellenbezogener Bericht"],"ar":["تجميع المؤشرات","مقارنة الفترات","إبراز الاستثناءات","ملخص مرتبط بالمصادر"],"zh":["指标整合","周期对比","异常突出","带来源摘要"],"zh-TW":["指標整合","週期比較","異常標示","附來源摘要"]},"audience":{"en":"Operations, marketing and management teams","fa":"تیم‌های عملیات، بازاریابی و مدیریت","es":"Operaciones, marketing y dirección","de":"Betriebs-, Marketing- und Managementteams","ar":"فرق العمليات والتسويق والإدارة","zh":"运营、营销及管理团队","zh-TW":"營運、行銷及管理團隊"},"scope":{"en":"Agree on metric definitions, source systems, reporting cadence and recipients.","fa":"تعریف شاخص، سیستم منبع، زمان گزارش و گیرندگان توافق می‌شود.","es":"Acordar definiciones, sistemas fuente, frecuencia y destinatarios.","de":"Kennzahlendefinitionen, Quellsysteme, Berichtsrhythmus und Empfänger abstimmen.","ar":"الاتفاق على تعريف المؤشرات والأنظمة ودورية التقارير والمستلمين.","zh":"约定指标定义、数据系统、报告频率及接收者。","zh-TW":"約定指標定義、資料系統、報告頻率及接收者。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-reporting-insights.webp","agent-reporting-insights-detail-1.webp","agent-reporting-insights-detail-2.webp","agent-reporting-insights-detail-3.webp"]},{"id":"agent-inbox-assistant","name":"Inbox Assistant","category":"agent","niche":{"en":"Inbox triage","fa":"مدیریت صندوق پیام","es":"Clasificación de correo","de":"Posteingang-Triage","ar":"فرز البريد الوارد","zh":"收件箱分流","zh-TW":"收件匣分類"},"summary":{"en":"Organize approved inbox messages into priorities and reply drafts.","fa":"پیام‌های صندوق مجاز را دسته‌بندی و پیش‌نویس پاسخ آماده کنید.","es":"Organiza mensajes autorizados por prioridad y prepara borradores de respuesta.","de":"Ordnet freigegebene Nachrichten nach Priorität und erstellt Antwortentwürfe.","ar":"نظّم الرسائل المصرح بها حسب الأولوية وجهّز مسودات الردود.","zh":"将获准的邮件按优先级整理并准备回复草稿。","zh-TW":"將核准的郵件按優先順序整理並準備回覆草稿。"},"body":{"en":"Reviews selected messages, labels them by your categories, extracts action items and deadlines, and prepares suggested replies in the appropriate tone. You choose permissions for moving messages, marking status and sending replies.","fa":"پیام‌های انتخابی را بررسی می‌کند، برچسب دسته‌بندی می‌زند، اقدامات و مهلت‌ها را استخراج کرده و پاسخ پیشنهادی با لحن مناسب آماده می‌کند. مجوز جابه‌جایی، تغییر وضعیت و ارسال پیام را شما تعیین می‌کنید.","es":"Revisa mensajes seleccionados, aplica categorías, extrae acciones y fechas límite, y prepara respuestas sugeridas con el tono adecuado. El usuario decide qué permisos dar para mover, marcar y enviar.","de":"Prüft ausgewählte Nachrichten, kategorisiert sie, extrahiert Aufgaben und Fristen und entwirft passende Antworten. Sie bestimmen die Berechtigungen für Verschieben, Markieren und Versand.","ar":"يراجع الرسائل المختارة ويطبق الفئات ويستخرج الإجراءات والمواعيد النهائية ويعد ردودًا مقترحة بنبرة مناسبة. يحدد المستخدم صلاحيات النقل وتغيير الحالة والإرسال.","zh":"审核选定邮件，按您的类别标记，提取行动事项和截止日期，并按适当语气准备建议回复。由您选择移动、标记和发送权限。","zh-TW":"審核選定郵件，按您的類別標記，擷取行動事項及截止日期，並按適當語氣準備建議回覆。由您選擇移動、標記及傳送權限。"},"features":{"en":["Message categorization","Action extraction","Suggested reply drafts","Review queue"],"fa":["دسته‌بندی پیام","استخراج اقدام","پیش‌نویس پاسخ","صف بازبینی"],"es":["Clasificación de mensajes","Extracción de acciones","Borradores de respuesta","Cola de revisión"],"de":["Nachrichten kategorisieren","Aufgaben extrahieren","Antwortentwürfe","Prüfwarteschlange"],"ar":["تصنيف الرسائل","استخراج الإجراءات","مسودات الرد","قائمة المراجعة"],"zh":["邮件分类","提取行动","建议回复草稿","审核队列"],"zh-TW":["郵件分類","擷取行動","建議回覆草稿","審核佇列"]},"audience":{"en":"Busy professionals, sales operations and service teams","fa":"متخصصان پرمشغله، عملیات فروش و تیم‌های خدماتی","es":"Profesionales, operaciones comerciales y equipos de servicio","de":"Berufstätige, Vertriebsbetrieb und Serviceteams","ar":"المهنيون وعمليات المبيعات وفرق الخدمات","zh":"繁忙的专业人士、销售运营及服务团队","zh-TW":"忙碌的專業人士、業務營運及服務團隊"},"scope":{"en":"Select authorized mailboxes and folders, categories, sensitive-data policy and sending approvals.","fa":"صندوق‌ها و پوشه‌های مجاز، دسته‌ها، سیاست داده حساس و تأیید ارسال تعیین می‌شود.","es":"Elegir buzones y carpetas autorizados, categorías, política de datos y aprobación de envío.","de":"Postfächer, Ordner, Kategorien, Datenschutzrichtlinie und Versandfreigaben festlegen.","ar":"تحديد الصناديق والمجلدات المصرح بها والفئات وسياسة البيانات واعتماد الإرسال.","zh":"确定授权邮箱及文件夹、类别、敏感数据政策及发送审批。","zh-TW":"確定授權信箱及資料夾、類別、敏感資料政策及傳送審批。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-inbox-assistant.webp","agent-inbox-assistant-detail-1.webp","agent-inbox-assistant-detail-2.webp","agent-inbox-assistant-detail-3.webp"]},{"id":"agent-localization-assistant","name":"Localization Assistant","category":"agent","niche":{"en":"Multilingual localization","fa":"بومی‌سازی چندزبانه","es":"Localización multilingüe","de":"Mehrsprachige Lokalisierung","ar":"التوطين متعدد اللغات","zh":"多语言本地化","zh-TW":"多語言在地化"},"summary":{"en":"Prepare consistent multilingual content from approved source text.","fa":"از متن منبع مجاز محتوای چندزبانه یکپارچه آماده کنید.","es":"Prepara contenido multilingüe coherente a partir de texto autorizado.","de":"Erstellt konsistente mehrsprachige Entwürfe aus freigegebenem Text.","ar":"أعد محتوى متسقًا متعدد اللغات من نص المصدر المعتمد.","zh":"从获准源文本准备一致的多语言内容。","zh-TW":"從核准來源文字準備一致的多語言內容。"},"body":{"en":"Translates selected source content into target languages, checks terminology against an approved glossary and flags ambiguous phrasing, missing keys or regional differences. Native-language reviewers can approve the suggested copy before it goes live.","fa":"محتوای منتخب را به زبان‌های هدف ترجمه می‌کند، اصطلاحات را با واژه‌نامه تأییدشده می‌سنجد و عبارت مبهم، کلید ناقص یا تفاوت منطقه‌ای را علامت می‌زند. بازبین بومی پیش از انتشار متن پیشنهادی را تأیید می‌کند.","es":"Traduce contenido seleccionado, comprueba términos con un glosario aprobado y señala ambigüedades, claves faltantes o diferencias regionales. Revisores nativos pueden aprobar antes de publicar.","de":"Übersetzt ausgewählte Inhalte, prüft Begriffe anhand eines zugelassenen Glossars und markiert Mehrdeutigkeiten, fehlende Schlüssel oder regionale Unterschiede. Muttersprachliche Prüfer können vor Veröffentlichung freigeben.","ar":"يترجم المحتوى المختار إلى اللغات المستهدفة ويفحص المصطلحات وفق مسرد معتمد ويحدد العبارات الغامضة أو المفاتيح الناقصة أو الفروق الإقليمية. يراجع المتحدثون الأصليون النص قبل النشر.","zh":"将选定内容翻译成目标语言，按核准术语表检查用词，并标注歧义、缺失键或区域差异。由母语审核人员在上线前确认建议文本。","zh-TW":"將選定內容翻譯成目標語言，按核准術語表檢查用詞，並標示歧義、缺失鍵或區域差異。由母語審核人員在上線前確認建議文字。"},"features":{"en":["Context-aware translation","Glossary checks","Missing-key detection","Language review"],"fa":["ترجمه مبتنی بر زمینه","کنترل واژه‌نامه","تشخیص کلید ناقص","بازبینی زبانی"],"es":["Traducción contextual","Glosario","Detección de claves faltantes","Revisión lingüística"],"de":["Kontextbezogene Übersetzung","Glossarprüfung","Fehlende Schlüssel","Sprachprüfung"],"ar":["ترجمة حسب السياق","فحص المسرد","كشف المفاتيح الناقصة","مراجعة لغوية"],"zh":["上下文翻译","术语表检查","缺失键检测","语言审核"],"zh-TW":["脈絡翻譯","術語表檢查","缺失鍵偵測","語言審核"]},"audience":{"en":"Product teams, ecommerce and international marketing","fa":"تیم محصول، تجارت الکترونیک و بازاریابی بین‌المللی","es":"Equipos de producto, ecommerce y marketing internacional","de":"Produktteams, E-Commerce und internationales Marketing","ar":"فرق المنتجات والتجارة الإلكترونية والتسويق الدولي","zh":"产品团队、电商及国际营销","zh-TW":"產品團隊、電商及國際行銷"},"scope":{"en":"Agree on target locales, glossary, tone, sensitive terminology and reviewer workflow.","fa":"زبان‌ها و مناطق هدف، واژه‌نامه، لحن، اصطلاح حساس و مسیر بررسی تعیین می‌شود.","es":"Acordar regiones, glosario, tono, términos sensibles y revisión.","de":"Zielregionen, Glossar, Ton, sensible Begriffe und Freigabeprozess vereinbaren.","ar":"الاتفاق على اللغات والمناطق والمسرد والنبرة والمصطلحات الحساسة ومسار المراجعة.","zh":"约定目标地区、术语表、语气、敏感用词及审核流程。","zh-TW":"約定目標地區、術語表、語氣、敏感用詞及審核流程。"},"sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["agent-localization-assistant.webp","agent-localization-assistant-detail-1.webp","agent-localization-assistant-detail-2.webp","agent-localization-assistant-detail-3.webp"]},{"id":"ys-platform-sales-crm","name":"Sales CRM","category":"platform","sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["ys-platform-sales-crm.webp","ys-platform-sales-crm-detail-1.webp","ys-platform-sales-crm-detail-2.webp","ys-platform-sales-crm-detail-3.webp"],"niche":{"en":"Sales & pipeline","fa":"فروش و مدیریت فرصت‌ها","es":"Ventas y oportunidades","de":"Vertrieb & Pipeline","ar":"المبيعات وإدارة الفرص","zh":"销售与商机","zh-TW":"銷售與商機"},"summary":{"en":"Track leads, deals and follow-ups in a single sales workspace.","fa":"سرنخ‌ها، فرصت‌های فروش و پیگیری‌ها را در یک فضای کاری مدیریت کنید.","es":"Gestiona clientes potenciales, acuerdos y seguimientos en un único espacio.","de":"Leads, Verkaufschancen und Nachfassaktionen in einem Arbeitsbereich verwalten.","ar":"أدر العملاء المحتملين والصفقات والمتابعات في مساحة عمل واحدة.","zh":"在同一工作区管理线索、商机和跟进任务。","zh-TW":"在同一工作區管理潛在客戶、商機和跟進任務。"},"body":{"en":"A custom CRM built around your team’s sales process. Capture leads, qualify opportunities, track the pipeline and maintain an actionable follow-up list.","fa":"یک CRM اختصاصی متناسب با فرآیند فروش تیم شما؛ ثبت سرنخ، ارزیابی فرصت‌ها، مدیریت مراحل فروش و پیگیری‌های قابل اقدام.","es":"CRM a medida de tu proceso comercial: captura contactos, cualifica oportunidades, controla el embudo y organiza el seguimiento.","de":"Ein individuell entwickeltes CRM für Ihren Vertriebsprozess: Leads erfassen, Chancen qualifizieren, Pipeline steuern und nächste Schritte organisieren.","ar":"نظام CRM مخصص لعملية المبيعات لديكم، لتسجيل العملاء المحتملين وتأهيل الفرص ومتابعة مسار الصفقات وتنظيم إجراءات المتابعة.","zh":"围绕团队销售流程定制 CRM，记录线索、筛选商机、跟踪销售管道并安排下一步行动。","zh-TW":"按照團隊銷售流程客製 CRM，記錄潛在客戶、評估商機、追蹤銷售管道並安排下一步行動。"},"features":{"en":["Lead and company records","Custom deal stages","Activity timeline and tasks","Pipeline and forecast reports","Team roles and permissions"],"fa":["پرونده سرنخ و شرکت","مراحل سفارشی فروش","تاریخچه فعالیت و وظایف","گزارش مسیر فروش و پیش‌بینی","نقش‌ها و سطح دسترسی"],"es":["Fichas de contactos y empresas","Etapas comerciales configurables","Historial y tareas","Informes de embudo y previsión","Roles y permisos"],"de":["Kontakt- und Firmenakten","Anpassbare Deal-Phasen","Aktivitätsverlauf und Aufgaben","Pipeline- und Prognoseberichte","Rollen und Berechtigungen"],"ar":["سجلات العملاء والشركات","مراحل صفقات قابلة للتخصيص","سجل الأنشطة والمهام","تقارير المسار والتوقعات","الأدوار والصلاحيات"],"zh":["线索及企业档案","可配置商机阶段","活动与任务时间线","销售管道与预测报告","角色及权限"],"zh-TW":["潛在客戶及企業檔案","可設定商機階段","活動與任務時間軸","銷售管道與預測報表","角色及權限"]},"audience":{"en":"B2B sales teams, agencies and growing service businesses.","fa":"تیم‌های فروش B2B، آژانس‌ها و کسب‌وکارهای خدماتی در حال رشد.","es":"Equipos B2B, agencias y empresas de servicios en crecimiento.","de":"B2B-Vertriebsteams, Agenturen und wachsende Dienstleister.","ar":"فرق مبيعات الشركات والوكالات والشركات الخدمية النامية.","zh":"B2B 销售团队、代理机构及成长中的服务企业。","zh-TW":"B2B 銷售團隊、代理機構及成長中的服務企業。"},"scope":{"en":"Discovery and process mapping, custom UI, database, access control, optional CRM/email integration, deployment and testing. Integration and migration effort is quoted after discovery.","fa":"شناخت فرآیند، رابط اختصاصی، پایگاه داده، سطح دسترسی، اتصال اختیاری CRM یا ایمیل، انتشار و تست. هزینه اتصال و مهاجرت پس از بررسی تعیین می‌شود.","es":"Análisis, interfaz, base de datos, permisos, integración opcional de correo o CRM, despliegue y pruebas. Las integraciones y migraciones se cotizan tras el análisis.","de":"Prozessanalyse, individuelle UI, Datenbank, Zugriffsrechte, optionale E-Mail-/CRM-Anbindung, Bereitstellung und Tests. Integrationen und Migration werden separat kalkuliert.","ar":"تحليل العملية والواجهة وقاعدة البيانات والصلاحيات والتكامل الاختياري مع البريد أو CRM والنشر والاختبارات. يحدد سعر التكامل والترحيل بعد الدراسة.","zh":"需求梳理、定制界面、数据库、权限、可选 CRM/邮件集成、发布与测试。集成和迁移费用评估后报价。","zh-TW":"需求梳理、客製介面、資料庫、權限、選配 CRM／郵件整合、部署和測試。整合及移轉費用評估後報價。"}},{"id":"ys-platform-appointments","name":"Appointment Scheduler","category":"platform","sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["ys-platform-appointments.webp","ys-platform-appointments-detail-1.webp","ys-platform-appointments-detail-2.webp","ys-platform-appointments-detail-3.webp"],"niche":{"en":"Booking & scheduling","fa":"رزرو و زمان‌بندی","es":"Reservas y horarios","de":"Terminbuchung & Planung","ar":"الحجز والجدولة","zh":"预约与排班","zh-TW":"預約與排班"},"summary":{"en":"Let customers book available time slots and manage appointments without manual coordination.","fa":"مشتری زمان‌های آزاد را رزرو کند و نوبت‌ها بدون هماهنگی دستی مدیریت شوند.","es":"Permite a los clientes reservar horas disponibles y gestiona citas sin coordinación manual.","de":"Kunden buchen freie Zeitfenster; Termine werden ohne manuelle Abstimmung verwaltet.","ar":"يختار العملاء الأوقات المتاحة وتدار المواعيد دون تنسيق يدوي.","zh":"客户自行预约空闲时段，无需人工反复协调。","zh-TW":"客戶自行預約空閒時段，避免反覆人工協調。"},"body":{"en":"A custom booking platform for service businesses. Configure staff availability, services and booking rules; allow customers to select a slot, receive a confirmation and reschedule.","fa":"پلتفرم رزرو اختصاصی برای کسب‌وکارهای خدماتی؛ تنظیم زمان‌های آزاد کارکنان و قوانین رزرو، انتخاب زمان توسط مشتری، تایید و تغییر نوبت.","es":"Plataforma de reservas a medida: configura disponibilidad, servicios y reglas; deja que el cliente elija un horario, reciba confirmación y reprograme.","de":"Individuelle Buchungsplattform: Leistungen, Mitarbeiterverfügbarkeit und Regeln konfigurieren; Kunden wählen Termine, erhalten Bestätigungen und buchen bei Bedarf um.","ar":"منصة حجز مخصصة للأعمال الخدمية، لتحديد توافر الموظفين والخدمات وقواعد الحجز، واختيار الموعد وتأكيده وإعادة جدولته.","zh":"面向服务企业定制预约平台：配置人员、服务与预约规则，让客户选择时段、接收确认并改期。","zh-TW":"為服務企業客製預約平台：設定人員、服務和預約規則，讓客戶選擇時段、接收確認及改期。"},"features":{"en":["Service and availability configuration","Calendar with staff assignments","Public booking flow","Confirmation and reminder rules","Cancellation and rescheduling controls"],"fa":["تنظیم خدمات و زمان‌های آزاد","تقویم با تخصیص کارکنان","فرآیند رزرو عمومی","قوانین تایید و یادآوری","کنترل لغو و تغییر نوبت"],"es":["Configuración de servicios y disponibilidad","Calendario con personal asignado","Flujo público de reserva","Confirmaciones y recordatorios","Control de cancelaciones y cambios"],"de":["Leistungen und Verfügbarkeiten","Kalender mit Mitarbeiterzuordnung","Öffentliche Terminbuchung","Bestätigungen und Erinnerungen","Storno- und Umbuchungsregeln"],"ar":["إعداد الخدمات والأوقات المتاحة","تقويم وتخصيص الموظفين","مسار حجز عام","قواعد التأكيد والتذكير","ضوابط الإلغاء والتعديل"],"zh":["服务及可用时段设置","人员分配日历","公开预约流程","确认和提醒规则","取消及改期管理"],"zh-TW":["服務及可用時段設定","人員分配行事曆","公開預約流程","確認及提醒規則","取消及改期管理"]},"audience":{"en":"Clinics, salons, consultants and appointment-led service teams.","fa":"کلینیک‌ها، سالن‌ها، مشاوران و تیم‌های خدمات نوبتی.","es":"Clínicas, salones, consultores y servicios con cita previa.","de":"Praxen, Salons, Beratungen und terminbasierte Dienstleister.","ar":"العيادات والصالونات والاستشاريون وفرق الخدمات المعتمدة على المواعيد.","zh":"诊所、美容院、顾问和预约型服务团队。","zh-TW":"診所、美容院、顧問及預約型服務團隊。"},"scope":{"en":"Custom booking UI, scheduling logic, database, staff/admin roles, optional calendar and notification integrations, QA and deployment. Payment and external integrations are scoped separately.","fa":"رابط رزرو، منطق زمان‌بندی، پایگاه داده، نقش کارکنان و مدیر، اتصال اختیاری تقویم و اعلان، تست و انتشار. درگاه پرداخت و اتصال‌های بیرونی جداگانه بررسی می‌شوند.","es":"Interfaz, lógica, base de datos, roles, integraciones opcionales de calendario y avisos, pruebas y despliegue. Pagos e integraciones externas se cotizan por separado.","de":"Buchungsoberfläche, Terminlogik, Datenbank, Rollen, optionale Kalender- und Benachrichtigungsintegration, Tests und Bereitstellung. Zahlungen und externe Anbindungen werden separat geplant.","ar":"واجهة مخصصة ومنطق جدولة وقاعدة بيانات وأدوار الموظفين والإدارة وتكاملات اختيارية للتقويم والإشعارات واختبارات ونشر. يحدد نطاق الدفع والتكاملات الخارجية منفصلا.","zh":"预约界面、排班逻辑、数据库、员工及管理权限、可选日历和通知集成、测试与发布。支付和外部集成另行评估。","zh-TW":"預約介面、排班邏輯、資料庫、員工和管理權限、選配行事曆與通知整合、測試與部署。付款和外部整合另行評估。"}},{"id":"ys-platform-inventory","name":"Inventory Control","category":"platform","sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["ys-platform-inventory.webp","ys-platform-inventory-detail-1.webp","ys-platform-inventory-detail-2.webp","ys-platform-inventory-detail-3.webp"],"niche":{"en":"Inventory & supply","fa":"انبار و تامین","es":"Inventario y suministro","de":"Lager & Beschaffung","ar":"المخزون والتوريد","zh":"库存与供应","zh-TW":"庫存與供應"},"summary":{"en":"Monitor stock, movements and reorder points from a shared inventory dashboard.","fa":"موجودی، گردش کالا و نقاط سفارش مجدد را در داشبورد مشترک پایش کنید.","es":"Supervisa existencias, movimientos y puntos de reposición en un panel compartido.","de":"Bestände, Bewegungen und Meldebestände in einem gemeinsamen Dashboard überwachen.","ar":"راقب المخزون والحركات ونقاط إعادة الطلب من لوحة مشتركة.","zh":"在共享库存看板中监控库存、出入库和补货点。","zh-TW":"在共享庫存看板中監控存量、出入庫和補貨點。"},"body":{"en":"A custom inventory platform for teams that need a clear record of products, locations, stock adjustments and replenishment. Manage alerts, purchase requests and movement history.","fa":"پلتفرم اختصاصی انبار برای ثبت دقیق کالا، مکان، اصلاح موجودی و تامین مجدد؛ مدیریت هشدارها، درخواست خرید و تاریخچه گردش کالا.","es":"Plataforma de inventario a medida para registrar productos, ubicaciones, ajustes y reposición. Gestiona alertas, solicitudes de compra e historial de movimientos.","de":"Individuelle Bestandsplattform für Artikel, Standorte, Korrekturen und Nachschub. Warnungen, Bestellanforderungen und Bewegungsverlauf verwalten.","ar":"منصة مخزون مخصصة لتسجيل المنتجات والمواقع والتعديلات والتجديد، مع التنبيهات وطلبات الشراء وسجل الحركات.","zh":"定制库存平台，清晰记录商品、库位、库存调整和补货流程，管理提醒、采购申请及出入库历史。","zh-TW":"客製庫存平台，清晰記錄商品、儲位、庫存調整和補貨流程，管理提醒、採購申請及出入庫紀錄。"},"features":{"en":["Product and location catalog","Stock movements and audit history","Low-stock and reorder indicators","Purchase request workflow","Role-based reporting"],"fa":["کاتالوگ کالا و مکان","گردش موجودی و تاریخچه","هشدار کمبود و سفارش مجدد","فرآیند درخواست خرید","گزارش مبتنی بر نقش"],"es":["Catálogo de productos y ubicaciones","Movimientos de stock e historial","Indicadores de stock bajo","Flujo de solicitudes de compra","Informes por rol"],"de":["Artikel- und Standortkatalog","Bestandsbewegungen und Historie","Mindestbestandsanzeigen","Bestellanforderungsprozess","Rollenbasierte Berichte"],"ar":["كتالوج المنتجات والمواقع","حركات المخزون وسجل التدقيق","مؤشرات نقص المخزون وإعادة الطلب","مسار طلبات الشراء","تقارير حسب الأدوار"],"zh":["商品与库位目录","库存变动及审计历史","低库存补货提醒","采购申请流程","分角色报告"],"zh-TW":["商品與儲位目錄","庫存異動及稽核紀錄","低庫存補貨提醒","採購申請流程","分角色報表"]},"audience":{"en":"Retailers, distributors, manufacturers and warehouse operators.","fa":"خرده‌فروشان، توزیع‌کنندگان، تولیدکنندگان و مدیران انبار.","es":"Comercios, distribuidores, fabricantes y operadores de almacén.","de":"Einzelhandel, Distributoren, Hersteller und Lagerbetreiber.","ar":"تجار التجزئة والموزعون والمصنعون ومشغلو المستودعات.","zh":"零售商、经销商、制造商和仓储运营团队。","zh-TW":"零售商、經銷商、製造商及倉儲營運團隊。"},"scope":{"en":"Inventory process mapping, product database, movement rules, dashboards, permissions, optional ERP/barcode integration, QA and deployment. Stock data migration and hardware integrations are scoped separately.","fa":"شناخت فرآیند انبار، پایگاه کالا، قوانین گردش، داشبورد، دسترسی، اتصال اختیاری ERP یا بارکد، تست و انتشار. مهاجرت داده و سخت‌افزار جداگانه بررسی می‌شود.","es":"Mapa de procesos, base de productos, reglas, paneles, permisos, integraciones opcionales de ERP o códigos de barras, pruebas y despliegue. Migración y hardware se cotizan aparte.","de":"Prozessanalyse, Artikeldatenbank, Bewegungsregeln, Dashboards, Berechtigungen, optionale ERP-/Barcode-Anbindung, Tests und Bereitstellung. Migration und Hardware werden separat geplant.","ar":"تحليل عمليات المخزون وقاعدة المنتجات وقواعد الحركات واللوحات والصلاحيات وتكامل اختياري مع ERP أو الباركود واختبارات ونشر. يحدد نطاق ترحيل البيانات والأجهزة منفصلا.","zh":"库存业务梳理、商品数据库、变动规则、看板、权限、可选 ERP/条码集成、测试和发布。数据迁移及硬件集成单独评估。","zh-TW":"庫存業務梳理、商品資料庫、異動規則、看板、權限、選配 ERP／條碼整合、測試與部署。資料移轉和硬體整合另行評估。"}},{"id":"ys-platform-analytics","name":"Executive Analytics","category":"platform","sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["ys-platform-analytics.webp","ys-platform-analytics-detail-1.webp","ys-platform-analytics-detail-2.webp","ys-platform-analytics-detail-3.webp"],"niche":{"en":"Business intelligence","fa":"هوش تجاری و تحلیل","es":"Inteligencia empresarial","de":"Business Intelligence","ar":"ذكاء الأعمال والتحليل","zh":"商业智能与分析","zh-TW":"商業智慧與分析"},"summary":{"en":"Bring business metrics together in a decision-ready executive dashboard.","fa":"شاخص‌های کسب‌وکار را در داشبورد مدیریتی قابل تصمیم‌گیری یکپارچه کنید.","es":"Reúne métricas empresariales en un panel ejecutivo listo para decidir.","de":"Geschäftskennzahlen in einem entscheidungsorientierten Management-Dashboard bündeln.","ar":"اجمع مؤشرات الأعمال في لوحة تنفيذية تدعم اتخاذ القرار.","zh":"将业务指标汇集在便于决策的管理驾驶舱中。","zh-TW":"將業務指標整合於便於決策的管理儀表板。"},"body":{"en":"A custom analytics workspace that defines the metrics your organization actually needs. Connect approved data sources, build readable views, compare reporting periods and provide drill-downs.","fa":"فضای تحلیلی اختصاصی بر اساس شاخص‌های واقعی مورد نیاز سازمان؛ اتصال منابع مجاز، نمایش خوانا، مقایسه دوره‌ها و مشاهده جزئیات گزارش‌ها.","es":"Espacio de análisis a medida basado en los indicadores necesarios: conecta fuentes aprobadas, visualiza tendencias, compara periodos y profundiza en el detalle.","de":"Individuelle Analyseoberfläche für die wirklich benötigten Kennzahlen. Freigegebene Quellen anbinden, Trends verstehen, Zeiträume vergleichen und Details aufschlüsseln.","ar":"مساحة تحليل مخصصة للمؤشرات الفعلية التي يحتاجها فريقك، تربط المصادر المعتمدة وتعرض الاتجاهات وتقارن الفترات وتتيح التفاصيل.","zh":"按组织真实需求定制分析工作区，连接经批准的数据源，清晰展示趋势、比较报告周期并下钻明细。","zh-TW":"根據組織實際需求客製分析工作區，連接核准的資料來源、展示趨勢、比較週期及下鑽明細。"},"features":{"en":["Metric definitions and data mapping","KPI cards and trend charts","Period and segment filters","Drill-down reports","Role-based access and exports"],"fa":["تعریف شاخص و نگاشت داده","کارت KPI و نمودار روند","فیلتر دوره و بخش","گزارش جزئیات","دسترسی مبتنی بر نقش و خروجی"],"es":["Definición y mapeo de métricas","Tarjetas KPI y tendencias","Filtros de periodo y segmento","Informes detallados","Roles y exportación"],"de":["Kennzahlendefinition und Datenzuordnung","KPI-Karten und Trends","Zeitraum- und Segmentfilter","Detailberichte","Rollen und Exporte"],"ar":["تعريف المؤشرات وربط البيانات","بطاقات KPI ومخططات الاتجاه","مرشحات الفترات والشرائح","تقارير تفصيلية","صلاحيات وتصدير"],"zh":["指标定义与数据映射","KPI 卡片和趋势图","周期与分组筛选","明细报告","分角色权限与导出"],"zh-TW":["指標定義與資料對應","KPI 卡片與趨勢圖","週期及分組篩選","明細報表","角色權限和匯出"]},"audience":{"en":"Business owners, leadership teams and department managers.","fa":"مدیران کسب‌وکار، تیم‌های رهبری و مدیران واحدها.","es":"Propietarios, equipos directivos y responsables de departamentos.","de":"Unternehmensinhaber, Führungsteams und Abteilungsleiter.","ar":"أصحاب الأعمال والإدارة وقيادات الأقسام.","zh":"企业主、高管团队及部门负责人。","zh-TW":"企業主、高階管理團隊和部門主管。"},"scope":{"en":"Metric discovery, data mapping, custom front end, reporting database or connectors, access control, source validation and QA. Live data connections, refresh frequency and exports are agreed during scoping.","fa":"شناخت شاخص‌ها، نگاشت داده، رابط اختصاصی، پایگاه گزارش یا اتصال‌ها، کنترل دسترسی، اعتبارسنجی و تست. اتصال زنده، دوره به‌روزرسانی و نوع خروجی در تعیین دامنه توافق می‌شود.","es":"Descubrimiento de métricas, datos, interfaz, conectores o base analítica, permisos, validación y pruebas. Conexiones en vivo, frecuencia de actualización y exportaciones se acuerdan en el alcance.","de":"Kennzahlenanalyse, Datenmapping, individuelle Oberfläche, Berichts-Datenbank oder Konnektoren, Rechte, Quellenvalidierung und Tests. Live-Anbindungen, Aktualisierungsintervalle und Exporte werden gemeinsam festgelegt.","ar":"تحديد المؤشرات وربط البيانات وواجهة مخصصة وقاعدة تقارير أو موصلات وصلاحيات والتحقق من المصادر والاختبار. يتم الاتفاق على الاتصالات الحية والتحديث والتصدير أثناء تحديد النطاق.","zh":"梳理指标、数据映射、定制前端、报表数据库或连接器、权限、数据校验与测试。实时连接、刷新频率和导出方式按需求确定。","zh-TW":"梳理指標、資料對應、客製前端、報表資料庫或連接器、權限、資料驗證與測試。即時連接、更新頻率和匯出方式按需求確定。"}},{"id":"ys-platform-client-workspace","name":"Client Workspace","category":"platform","sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["ys-platform-client-workspace.webp","ys-platform-client-workspace-detail-1.webp","ys-platform-client-workspace-detail-2.webp","ys-platform-client-workspace-detail-3.webp"],"niche":{"en":"Client collaboration","fa":"همکاری با مشتری","es":"Colaboración con clientes","de":"Kundenzusammenarbeit","ar":"التعاون مع العملاء","zh":"客户协作","zh-TW":"客戶協作"},"summary":{"en":"Give clients one place to follow projects, files, tasks and approvals.","fa":"پروژه‌ها، فایل‌ها، وظایف و تاییدها را در یک پرتال مشترک به مشتری نشان دهید.","es":"Ofrece a tus clientes un lugar único para proyectos, archivos, tareas y aprobaciones.","de":"Kunden verfolgen Projekte, Dateien, Aufgaben und Freigaben an einem Ort.","ar":"امنح عملاءك مكانا واحدا لمتابعة المشاريع والملفات والمهام والموافقات.","zh":"让客户在一个门户查看项目、文件、任务和审批。","zh-TW":"讓客戶在同一入口查看專案、檔案、任務與核准。"},"body":{"en":"A branded client portal that keeps project communication organized. Share milestones, submit deliverables for review, collect feedback and keep the next client action visible.","fa":"پرتال اختصاصی با هویت برند برای ساماندهی ارتباط پروژه؛ اشتراک مراحل، ارسال خروجی برای بررسی، دریافت بازخورد و نمایش اقدام بعدی مشتری.","es":"Portal de cliente con tu marca para organizar comunicación: comparte hitos, envía entregables a revisión, recoge comentarios y muestra la próxima acción.","de":"Ein Kundenportal im eigenen Markenauftritt: Meilensteine teilen, Ergebnisse zur Prüfung bereitstellen, Feedback sammeln und nächste Schritte sichtbar machen.","ar":"بوابة عملاء بهوية علامتك لتنظيم التواصل في المشاريع، ومشاركة المراحل وإرسال المخرجات للمراجعة وجمع الملاحظات وإظهار الخطوة التالية.","zh":"定制品牌客户门户以组织项目沟通：共享里程碑、提交交付物供审阅、收集反馈并展示下一步客户行动。","zh-TW":"客製品牌客戶入口以整理專案溝通：分享里程碑、提交交付成果供審閱、收集回饋並顯示下一步客戶行動。"},"features":{"en":["Client login and project access","Milestones and task status","File and deliverable sharing","Review and approval workflow","Project notifications and history"],"fa":["ورود مشتری و دسترسی پروژه","مراحل و وضعیت وظایف","اشتراک فایل و خروجی","گردش بررسی و تایید","اعلان‌ها و تاریخچه پروژه"],"es":["Acceso y proyectos del cliente","Hitos y estado de tareas","Archivos y entregables","Flujo de revisión y aprobación","Notificaciones e historial"],"de":["Kundenlogin und Projektzugriff","Meilensteine und Aufgabenstatus","Datei- und Ergebnisfreigabe","Prüf- und Freigabeworkflow","Benachrichtigungen und Verlauf"],"ar":["دخول العميل والوصول للمشاريع","المراحل وحالة المهام","مشاركة الملفات والمخرجات","مسار المراجعة والموافقة","الإشعارات وسجل المشروع"],"zh":["客户登录和项目访问","里程碑及任务状态","文件与交付物共享","审阅及审批流程","项目通知与历史"],"zh-TW":["客戶登入及專案存取","里程碑與任務狀態","檔案及交付成果分享","審閱及核准流程","專案通知及紀錄"]},"audience":{"en":"Agencies, studios, consultancies and professional service firms.","fa":"آژانس‌ها، استودیوها، مشاوران و شرکت‌های خدمات حرفه‌ای.","es":"Agencias, estudios, consultorías y servicios profesionales.","de":"Agenturen, Studios, Beratungen und professionelle Dienstleister.","ar":"الوكالات والاستوديوهات والاستشاريون وشركات الخدمات المهنية.","zh":"代理机构、工作室、咨询及专业服务企业。","zh-TW":"代理機構、工作室、顧問及專業服務企業。"},"scope":{"en":"Portal UX, authentication, project database, access permissions, file sharing, approvals and notifications, testing and deployment. Storage and existing project-management integrations are agreed separately.","fa":"تجربه کاربری پرتال، احراز هویت، پایگاه پروژه، دسترسی، اشتراک فایل، تاییدها و اعلان، تست و انتشار. فضای ذخیره‌سازی و اتصال ابزارهای مدیریت پروژه جداگانه توافق می‌شود.","es":"UX, autenticación, base de proyectos, permisos, archivos, aprobaciones, avisos, pruebas y despliegue. Almacenamiento e integraciones de gestión se acuerdan aparte.","de":"Portal-UX, Authentifizierung, Projektdatenbank, Zugriffsrechte, Dateien, Freigaben, Benachrichtigungen, Tests und Bereitstellung. Speicher und Anbindungen an Projekttools werden separat vereinbart.","ar":"تجربة البوابة وتسجيل الدخول وقاعدة المشاريع والصلاحيات ومشاركة الملفات والموافقات والإشعارات والاختبار والنشر. يتم الاتفاق على التخزين والتكامل مع إدارة المشاريع بشكل منفصل.","zh":"门户体验、认证、项目数据库、权限、文件分享、审批、通知、测试与发布。存储及现有项目管理工具集成另行约定。","zh-TW":"入口體驗、身分驗證、專案資料庫、權限、檔案分享、核准、通知、測試與部署。儲存及現有專案管理工具整合另行約定。"}},{"id":"ys-platform-support-desk","name":"Support Desk","category":"platform","sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["ys-platform-support-desk.webp","ys-platform-support-desk-detail-1.webp","ys-platform-support-desk-detail-2.webp","ys-platform-support-desk-detail-3.webp"],"niche":{"en":"Customer support","fa":"پشتیبانی مشتری","es":"Atención al cliente","de":"Kundensupport","ar":"دعم العملاء","zh":"客户支持","zh-TW":"客戶支援"},"summary":{"en":"Organize customer requests, assign tickets and follow every conversation.","fa":"درخواست‌های مشتریان را ساماندهی کنید، تیکت تخصیص دهید و هر گفتگو را پیگیری کنید.","es":"Organiza solicitudes, asigna tickets y sigue cada conversación.","de":"Kundenanfragen organisieren, Tickets zuweisen und Gespräche verfolgen.","ar":"نظم طلبات العملاء ووزع التذاكر وتابع كل محادثة.","zh":"整理客户请求、分配工单并跟踪每段对话。","zh-TW":"整理客戶請求、指派工單及追蹤每段對話。"},"body":{"en":"A custom support inbox that turns incoming requests into assignable tickets. Prioritize issues, route work to the right teammate, maintain context and report resolution performance.","fa":"صندوق پشتیبانی اختصاصی که درخواست‌های ورودی را به تیکت قابل تخصیص تبدیل می‌کند؛ اولویت‌بندی، ارجاع به همکار مناسب، حفظ سوابق و گزارش عملکرد رسیدگی.","es":"Bandeja de soporte a medida que convierte solicitudes en tickets asignables, prioriza problemas, dirige el trabajo, conserva el contexto y mide la resolución.","de":"Individuelles Support-Postfach, das Anfragen in zuweisbare Tickets verwandelt, priorisiert, weiterleitet, Gesprächskontext erhält und Bearbeitungszeiten auswertet.","ar":"صندوق دعم مخصص يحول الطلبات إلى تذاكر قابلة للتوزيع، ويرتب الأولويات ويوجه العمل ويحفظ السياق ويقيس أداء الحل.","zh":"定制客服工作台，将请求转为可分配工单，设置优先级、分派人员、保存上下文并报告处理表现。","zh-TW":"客製客服工作台，將請求轉成可指派工單，設定優先序、分派人員、保存脈絡並報告處理表現。"},"features":{"en":["Ticket creation and categorization","Assignment and priority queues","Conversation and internal notes","Status and response-time rules","Support reporting and permissions"],"fa":["ثبت و دسته‌بندی تیکت","صف تخصیص و اولویت","گفتگو و یادداشت داخلی","قوانین وضعیت و زمان پاسخ","گزارش و سطح دسترسی"],"es":["Creación y clasificación de tickets","Colas y asignación","Conversaciones y notas internas","Reglas de estado y tiempos","Informes y permisos"],"de":["Ticketanlage und Kategorien","Zuweisung und Prioritäten","Gespräche und interne Notizen","Status- und Antwortzeitregeln","Berichte und Berechtigungen"],"ar":["إنشاء التذاكر وتصنيفها","قوائم التوزيع والأولوية","المحادثات والملاحظات الداخلية","قواعد الحالة ووقت الرد","تقارير وصلاحيات الدعم"],"zh":["工单创建及分类","分派及优先级队列","会话与内部备注","状态与响应时限规则","支持报表和权限"],"zh-TW":["工單建立及分類","指派及優先序佇列","對話與內部備註","狀態與回應時限規則","支援報表及權限"]},"audience":{"en":"Customer support and operations teams in service and commerce businesses.","fa":"تیم‌های پشتیبانی و عملیات کسب‌وکارهای خدماتی و تجاری.","es":"Equipos de atención y operaciones de empresas de servicios y comercio.","de":"Support- und Betriebsteams in Dienstleistungs- und Handelsunternehmen.","ar":"فرق الدعم والعمليات في شركات الخدمات والتجارة.","zh":"服务和商业企业中的客服及运营团队。","zh-TW":"服務及商業企業中的客服和營運團隊。"},"scope":{"en":"Support process mapping, inbox UI, ticket database, team roles and rules, optional email/chat channel integration, reporting, testing and deployment. Channel access and third-party costs are scoped separately.","fa":"شناخت فرآیند، رابط صندوق، پایگاه تیکت، نقش و قوانین، اتصال اختیاری ایمیل یا چت، گزارش، تست و انتشار. دسترسی کانال‌ها و هزینه سرویس‌های بیرونی جداگانه بررسی می‌شود.","es":"Análisis, interfaz de bandeja, base de tickets, roles y reglas, integración opcional de correo o chat, informes, pruebas y despliegue. Accesos y costes de canales externos se evalúan aparte.","de":"Prozessanalyse, Postfach-UI, Ticketdatenbank, Rollen und Regeln, optionale E-Mail-/Chat-Anbindung, Berichte, Tests und Bereitstellung. Kanalzugang und externe Kosten werden separat kalkuliert.","ar":"تحليل الدعم وواجهة الصندوق وقاعدة التذاكر والأدوار والقواعد والتكامل الاختياري للبريد أو الدردشة والتقارير والاختبار والنشر. يحدد نطاق القنوات والتكاليف الخارجية منفصلا.","zh":"支持流程梳理、收件箱界面、工单数据库、角色规则、可选邮件或聊天集成、报表、测试与发布。外部渠道访问和费用另行评估。","zh-TW":"支援流程梳理、收件匣介面、工單資料庫、角色規則、選配郵件或聊天整合、報表、測試與部署。外部管道存取及費用另行評估。"}},{"id":"ys-platform-local-menu","name":"Local Menu & Discovery","category":"platform","sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["ys-platform-local-menu.webp","ys-platform-local-menu-detail-1.webp","ys-platform-local-menu-detail-2.webp","ys-platform-local-menu-detail-3.webp"],"niche":{"en":"Local businesses & menus","fa":"کشف محلی و منوی دیجیتال","es":"Comercio local y menús","de":"Lokale Entdeckung & Speisekarten","ar":"الاكتشاف المحلي والقوائم","zh":"本地商户与菜单","zh-TW":"在地商戶與菜單"},"summary":{"en":"A discovery platform where nearby customers can explore restaurant and café menus.","fa":"مشتریان نزدیک بتوانند رستوران‌ها و کافه‌ها و منوهای آن‌ها را کشف کنند.","es":"Plataforma de descubrimiento para explorar restaurantes cercanos y sus menús.","de":"Eine Plattform, auf der Kunden Restaurants und Cafés in ihrer Nähe entdecken.","ar":"منصة تمكّن العملاء القريبين من اكتشاف المطاعم والمقاهي وقوائمها.","zh":"让附近顾客发现餐厅、咖啡馆并浏览数字菜单。","zh-TW":"讓附近顧客發現餐廳、咖啡館及瀏覽數位菜單。"},"body":{"en":"A custom local discovery platform. Businesses publish menus, update availability and manage location profiles; customers browse nearby venues and view the latest menus on mobile.","fa":"پلتفرم کشف محلی اختصاصی؛ کسب‌وکارها منو و موقعیت خود را ثبت و وضعیت را به‌روز می‌کنند و مشتریان مکان‌های نزدیک و منوی جدیدشان را روی موبایل می‌بینند.","es":"Plataforma local a medida: los negocios publican y actualizan menús y perfiles de ubicación; los clientes exploran establecimientos cercanos y menús en el móvil.","de":"Individuelle lokale Entdeckungsplattform: Betriebe veröffentlichen Speisekarten, Verfügbarkeit und Standortprofile; Kunden erkunden Angebote und Menüs mobil.","ar":"منصة اكتشاف محلي مخصصة، تنشر فيها الأعمال قوائمها وتحدّث توافرها وملفات مواقعها، ويتصفح العملاء الأماكن القريبة والقوائم على الهاتف.","zh":"定制本地发现平台：商户发布菜单、更新供应情况和地理位置资料，顾客在手机上浏览附近场所及最新菜单。","zh-TW":"客製在地探索平台：商戶發佈菜單、更新供應情況與地理位置資訊，顧客在手機瀏覽附近店家及最新菜單。"},"features":{"en":["Business onboarding and profiles","Location-based venue discovery","Mobile menu pages and categories","Menu and availability management","Admin review and listing controls"],"fa":["ثبت کسب‌وکار و پروفایل","کشف مکان بر اساس موقعیت","صفحات منو و دسته‌بندی موبایل","مدیریت منو و موجودی","کنترل و بررسی انتشار"],"es":["Alta y perfiles de negocios","Descubrimiento por ubicación","Páginas de menú móviles","Gestión de menú y disponibilidad","Revisión y control de publicaciones"],"de":["Registrierung und Betriebsprofile","Standortbasierte Suche","Mobile Speisekarten und Kategorien","Menü- und Verfügbarkeitsverwaltung","Prüfung und Veröffentlichungssteuerung"],"ar":["تسجيل الأعمال والملفات","اكتشاف المواقع القريبة","صفحات قوائم للهاتف","إدارة القائمة والتوافر","مراجعة الإدارة وضوابط النشر"],"zh":["商户入驻与资料","基于位置的场所发现","移动菜单页及分类","菜单与供应管理","管理员审核及发布控制"],"zh-TW":["商戶進駐與資料","基於位置的店家探索","行動菜單頁及分類","菜單與供應管理","管理員審核及發佈控制"]},"audience":{"en":"Restaurant networks, café communities, hospitality groups and local marketplace founders.","fa":"شبکه‌های رستورانی، کامیونیتی کافه، مجموعه‌های پذیرایی و بنیان‌گذاران مارکت‌پلیس محلی.","es":"Redes de restaurantes, comunidades de cafeterías, grupos hosteleros y creadores de mercados locales.","de":"Restaurantnetzwerke, Café-Communities, Gastronomiegruppen und lokale Marktplatzgründer.","ar":"شبكات المطاعم ومجتمعات المقاهي ومجموعات الضيافة ومؤسسو الأسواق المحلية.","zh":"餐厅网络、咖啡馆社群、酒店餐饮集团和本地市场创业者。","zh-TW":"餐廳網絡、咖啡館社群、餐旅集團和在地市場創業者。"},"scope":{"en":"Business and customer UX, venue/menu databases, listing approval, location search, permissions, optional map and QR integrations, QA and deployment. Ordering, payment and map fees are scoped separately.","fa":"تجربه کاربر و کسب‌وکار، پایگاه منو و مکان، تایید لیست، جستجوی موقعیت، دسترسی، اتصال اختیاری نقشه و QR، تست و انتشار. سفارش، پرداخت و هزینه نقشه جداگانه تعیین می‌شود.","es":"UX de negocio y cliente, bases de establecimientos y menús, aprobación, búsqueda geográfica, permisos, mapas y QR opcionales, pruebas y despliegue. Pedidos, pagos y costes de mapas se evalúan aparte.","de":"Nutzer- und Betriebs-UX, Standort- und Menüdatenbank, Freigaben, Ortssuche, Berechtigungen, optionale Karten-/QR-Anbindung, Tests und Bereitstellung. Bestellung, Zahlung und Kartenkosten werden separat geplant.","ar":"تجربة الأعمال والعملاء وقواعد المواقع والقوائم والموافقة والبحث بالموقع والصلاحيات وتكامل خرائط وQR اختياري واختبارات ونشر. يحدد نطاق الطلبات والدفع ورسوم الخرائط منفصلا.","zh":"商家和顾客体验、场所及菜单数据库、审核、位置搜索、权限、可选地图和二维码集成、测试与发布。下单、支付和地图费用单独评估。","zh-TW":"商家與顧客體驗、店家及菜單資料庫、審核、位置搜尋、權限、選配地圖與 QR 整合、測試和部署。點餐、付款和地圖費用另行評估。"}},{"id":"ys-platform-b2b-orders","name":"B2B Order Portal","category":"platform","sourceUrl":null,"sourceName":"YS","sourceEvidence":null,"priceUsd":null,"images":["ys-platform-b2b-orders.webp","ys-platform-b2b-orders-detail-1.webp","ys-platform-b2b-orders-detail-2.webp","ys-platform-b2b-orders-detail-3.webp"],"niche":{"en":"Wholesale & B2B commerce","fa":"تجارت عمده و B2B","es":"Comercio mayorista B2B","de":"Großhandel & B2B","ar":"الجملة والتجارة بين الشركات","zh":"批发与 B2B 商务","zh-TW":"批發與 B2B 商務"},"summary":{"en":"Give business buyers a dedicated catalog, quote request and order tracking experience.","fa":"کاتالوگ، درخواست پیش‌فاکتور و پیگیری سفارش را در اختیار خریداران سازمانی قرار دهید.","es":"Ofrece a compradores empresariales un catálogo, solicitud de presupuesto y seguimiento de pedidos.","de":"Geschäftskunden erhalten einen eigenen Katalog, Angebotsanfragen und Bestellverfolgung.","ar":"امنح المشترين التجاريين كتالوجا مخصصا وطلب عرض سعر وتتبع الطلبات.","zh":"为企业买家提供专属目录、询价和订单跟踪体验。","zh-TW":"為企業買家提供專屬目錄、詢價及訂單追蹤體驗。"},"body":{"en":"A custom wholesale portal tailored to account-based purchasing. Present product specifications and availability, collect quantity-based quote requests, manage approvals and track order status.","fa":"پرتال عمده‌فروشی اختصاصی متناسب با خرید حساب‌محور؛ نمایش مشخصات و وضعیت کالا، دریافت درخواست پیش‌فاکتور بر اساس تعداد، مدیریت تاییدها و پیگیری سفارش.","es":"Portal mayorista a medida para compras por cuenta: muestra especificaciones y disponibilidad, recoge solicitudes por cantidad, gestiona aprobaciones y sigue pedidos.","de":"Individuelles Großhandelsportal für kontobasierten Einkauf: Produktspezifikationen und Verfügbarkeit zeigen, mengenbezogene Anfragen erfassen, Freigaben und Bestellstatus verwalten.","ar":"بوابة جملة مخصصة للشراء عبر حسابات الشركات، تعرض مواصفات المنتجات وتوافرها وتجمع طلبات الأسعار حسب الكمية وتدير الموافقات وحالة الطلب.","zh":"为企业账户采购定制批发门户：展示规格及供应情况，按数量收集报价请求、管理审批及跟踪订单状态。","zh-TW":"為企業帳戶採購客製批發入口：展示規格及供應情形，按數量收集報價請求、管理核准並追蹤訂單狀態。"},"features":{"en":["Business buyer accounts","Product and specification catalog","Quantity and quote request flow","Approval and order tracking","Account-specific access and pricing rules"],"fa":["حساب خریدار سازمانی","کاتالوگ و مشخصات کالا","درخواست پیش‌فاکتور بر اساس تعداد","تایید و پیگیری سفارش","دسترسی و قواعد قیمت بر اساس حساب"],"es":["Cuentas de compradores","Catálogo y especificaciones","Solicitud de presupuesto por cantidad","Aprobaciones y seguimiento","Acceso y reglas de precio por cuenta"],"de":["Geschäftskundenkonten","Artikelkatalog und Spezifikationen","Mengenbezogene Angebotsanfragen","Freigabe und Bestellverfolgung","Kontobezogene Zugriffs- und Preisregeln"],"ar":["حسابات المشترين التجاريين","كتالوج ومواصفات المنتجات","طلب عرض سعر حسب الكمية","الموافقات وتتبع الطلبات","قواعد الوصول والتسعير حسب الحساب"],"zh":["企业买家账户","商品和规格目录","按数量提交询价","审批及订单跟踪","账户级访问及价格规则"],"zh-TW":["企業買家帳戶","商品及規格目錄","按數量提交詢價","核准及訂單追蹤","帳戶級存取與價格規則"]},"audience":{"en":"Manufacturers, wholesale distributors and industrial suppliers.","fa":"تولیدکنندگان، عمده‌فروشان، توزیع‌کنندگان و تامین‌کنندگان صنعتی.","es":"Fabricantes, distribuidores mayoristas y proveedores industriales.","de":"Hersteller, Großhändler, Distributoren und industrielle Lieferanten.","ar":"المصنعون وموزعو الجملة والموردون الصناعيون.","zh":"制造商、批发经销商及工业供应商。","zh-TW":"製造商、批發經銷商及工業供應商。"},"scope":{"en":"Buyer/admin UX, authentication, catalog database, quote and order logic, access controls, optional ERP/payment integration, QA and deployment. Existing product data, price tables and integration costs are assessed separately.","fa":"تجربه خریدار و مدیر، احراز هویت، پایگاه کاتالوگ، منطق درخواست و سفارش، دسترسی، اتصال اختیاری ERP یا پرداخت، تست و انتشار. داده کالا، قیمت‌ها و هزینه اتصال جداگانه ارزیابی می‌شوند.","es":"UX de comprador y administrador, autenticación, base de catálogo, reglas de presupuesto y pedido, permisos, integración opcional ERP/pago, pruebas y despliegue. Datos y costes de conexión se evalúan por separado.","de":"Käufer- und Admin-UX, Authentifizierung, Katalogdatenbank, Angebots- und Bestelllogik, Rechte, optionale ERP-/Zahlungsintegration, Tests und Bereitstellung. Produktdaten, Preislisten und Integrationskosten werden separat bewertet.","ar":"تجربة المشتري والإدارة وتسجيل الدخول وقاعدة الكتالوج ومنطق العروض والطلبات والصلاحيات وتكامل ERP أو الدفع اختياريا والاختبار والنشر. تقييم البيانات والأسعار وتكاليف التكامل منفصل.","zh":"买家和管理界面、认证、目录数据库、询价和订单逻辑、访问控制、可选 ERP/支付集成、测试和发布。现有商品数据、价格表和集成费用单独评估。","zh-TW":"買家及管理介面、身分驗證、目錄資料庫、詢價和訂單邏輯、存取控制、選配 ERP／付款整合、測試與部署。現有商品資料、價格表和整合費用另行評估。"}}];
const offeringLabels = {"agent":{"en":"AI agents","fa":"ایجنت‌های هوش مصنوعی","es":"Agentes de IA","de":"KI-Agenten","ar":"وكلاء الذكاء الاصطناعي","zh":"AI 智能体","zh-TW":"AI 智慧代理"},"automation":{"en":"Workflow automation","fa":"اتوماسیون گردش‌کار","es":"Automatización de flujos","de":"Workflow-Automatisierung","ar":"أتمتة سير العمل","zh":"工作流自动化","zh-TW":"工作流程自動化"},"platform":{"en":"Platforms & web apps","fa":"پلتفرم و وب‌اپلیکیشن","es":"Plataformas y aplicaciones web","de":"Plattformen und Web-Apps","ar":"المنصات وتطبيقات الويب","zh":"平台与 Web 应用","zh-TW":"平台與網路應用程式"},"agentIntro":{"en":"Purpose-built assistants for repeatable tasks, connected to your knowledge and tools.","fa":"دستیارهای اختصاصی برای کارهای تکراری، متصل به دانش و ابزارهای شما.","es":"Asistentes diseñados para tareas recurrentes, conectados a tus datos y herramientas.","de":"Spezialisierte Assistenten für wiederkehrende Aufgaben, verbunden mit Ihren Daten und Werkzeugen.","ar":"مساعدون مخصصون للمهام المتكررة ومتصلون بمعرفتك وأدواتك.","zh":"围绕重复任务设计的助手，连接您的知识与工具。","zh-TW":"針對重複工作設計的助手，連接您的知識與工具。"},"automationIntro":{"en":"Practical automation solutions for sales, operations, support and marketing. Each is implemented around your existing process.","fa":"راهکارهای اتوماسیون برای فروش، عملیات، پشتیبانی و مارکتینگ؛ هر مورد بر اساس فرایند واقعی شما پیاده‌سازی می‌شود.","es":"Soluciones de automatización para ventas, operaciones, soporte y marketing, adaptadas a tus procesos.","de":"Automatisierungslösungen für Vertrieb, Betrieb, Support und Marketing, angepasst an Ihre Prozesse.","ar":"حلول أتمتة للمبيعات والعمليات والدعم والتسويق، مصممة حول عملياتك الحالية.","zh":"面向销售、运营、支持与营销的自动化方案，根据现有流程实施。","zh-TW":"面向銷售、營運、支援與行銷的自動化方案，依既有流程實施。"},"platformIntro":{"en":"Custom digital products built around a clear business workflow, from dashboard to operational web app.","fa":"محصولات دیجیتال اختصاصی بر پایهٔ فرایند مشخص کسب‌وکار، از داشبورد تا وب‌اپ عملیاتی.","es":"Productos digitales personalizados para procesos claros, desde paneles hasta aplicaciones operativas.","de":"Individuelle digitale Produkte für klar definierte Geschäftsprozesse, vom Dashboard zur Web-App.","ar":"منتجات رقمية مخصصة لعمليات الأعمال، من لوحات المعلومات إلى تطبيقات التشغيل.","zh":"围绕明确业务流程开发的数字产品，从仪表盘到运营应用。","zh-TW":"圍繞明確業務流程開發的數位產品，從儀表板到營運應用。"},"search":{"en":"Search this collection","fa":"جستجو در این دسته","es":"Buscar en esta colección","de":"Diese Sammlung durchsuchen","ar":"البحث في هذه المجموعة","zh":"搜索此系列","zh-TW":"搜尋此系列"},"count":{"en":"{visible} of {count} products","fa":"{visible} از {count} محصول","es":"{visible} de {count} productos","de":"{visible} von {count} Produkten","ar":"{visible} من {count} منتجًا","zh":"显示 {visible} / {count} 个产品","zh-TW":"顯示 {visible} / {count} 項產品"},"more":{"en":"Load more","fa":"نمایش بیشتر","es":"Ver más","de":"Mehr anzeigen","ar":"عرض المزيد","zh":"加载更多","zh-TW":"載入更多"},"empty":{"en":"No matching products","fa":"محصولی مطابق جستجو نیست","es":"No hay productos coincidentes","de":"Keine passenden Produkte","ar":"لا توجد منتجات مطابقة","zh":"没有匹配的产品","zh-TW":"沒有相符的產品"},"reset":{"en":"Clear search","fa":"پاک کردن جستجو","es":"Borrar búsqueda","de":"Suche löschen","ar":"مسح البحث","zh":"清除搜索","zh-TW":"清除搜尋"},"view":{"en":"View","fa":"مشاهده","es":"Ver","de":"Ansehen","ar":"عرض","zh":"查看","zh-TW":"查看"},"quote":{"en":"Quote","fa":"برآورد","es":"Presupuesto","de":"Angebot","ar":"عرض سعر","zh":"报价","zh-TW":"報價"},"projectStandard":{"en":"Standard implementation","fa":"پیاده‌سازی بر اساس این طرح","es":"Implementación estándar","de":"Standardimplementierung","ar":"التنفيذ القياسي","zh":"标准实施","zh-TW":"標準實施"},"projectStandardHint":{"en":"Use this product concept as the starting scope for your business.","fa":"از این کانسپت به عنوان محدوده اولیه پروژه استفاده می‌کنیم.","es":"Usar este concepto como alcance inicial para tu negocio.","de":"Dieses Produktkonzept als Ausgangspunkt verwenden.","ar":"استخدم هذا المفهوم كنطاق أولي لمشروعك.","zh":"以此产品概念为业务实施的起点。","zh-TW":"以此產品概念為業務實施的起點。"},"projectCustom":{"en":"Tailored implementation","fa":"پیاده‌سازی سفارشی","es":"Implementación personalizada","de":"Individuelle Implementierung","ar":"تنفيذ مخصص","zh":"定制实施","zh-TW":"客製實施"},"projectCustomHint":{"en":"Adapt integrations, workflows, access and design to your requirements.","fa":"اتصال‌ها، فرایندها، سطح دسترسی و طراحی را با نیاز شما تطبیق می‌دهیم.","es":"Adaptar integraciones, flujos, accesos y diseño a tus requisitos.","de":"Integrationen, Abläufe, Zugriff und Design an Ihre Anforderungen anpassen.","ar":"تكييف التكاملات وسير العمل والصلاحيات والتصميم مع احتياجاتك.","zh":"根据需求调整集成、工作流、访问权限与设计。","zh-TW":"依需求調整整合、工作流程、存取權限與設計。"},"request":{"en":"Request implementation","fa":"درخواست پیاده‌سازی","es":"Solicitar implementación","de":"Implementierung anfragen","ar":"اطلب التنفيذ","zh":"申请实施","zh-TW":"申請實施"},"concept":{"en":"Illustrative product concept","fa":"تصویر مفهومی محصول","es":"Concepto ilustrativo del producto","de":"Illustratives Produktkonzept","ar":"تصور توضيحي للمنتج","zh":"产品概念演示","zh-TW":"產品概念示意"},"conceptNote":{"en":"Visuals explain the proposed workflow. This is a custom implementation offering, not a claim that a production system is already deployed.","fa":"تصاویر، فرایند پیشنهادی را نشان می‌دهند. این یک پیشنهاد پیاده‌سازی اختصاصی است، نه ادعای اینکه سیستم عملیاتی از قبل منتشر شده.","es":"Las imágenes explican el flujo propuesto. Es una oferta de implementación personalizada, no un sistema ya desplegado.","de":"Die Bilder erläutern den vorgeschlagenen Ablauf. Dies ist ein individuelles Implementierungsangebot, kein bereits bereitgestelltes System.","ar":"توضح الصور سير العمل المقترح. هذا عرض تنفيذ مخصص وليس ادعاءً بأن النظام منشور بالفعل.","zh":"图片展示拟议流程。这是定制实施服务，并非已部署的生产系统。","zh-TW":"圖片展示建議流程。這是客製實施服務，而非已部署的正式系統。"},"features":{"en":"Capabilities","fa":"قابلیت‌ها","es":"Funciones","de":"Funktionen","ar":"القدرات","zh":"功能","zh-TW":"功能"},"inspiration":{"en":"Official workflow reference","fa":"مرجع رسمی ورک‌فلو","es":"Referencia oficial del flujo","de":"Offizielle Workflow-Referenz","ar":"مرجع سير العمل الرسمي","zh":"官方工作流参考","zh-TW":"官方工作流程參考"},"delivery":{"en":"Delivery is scoped with your team; final cost, integrations, access, testing and acceptance are confirmed before implementation.","fa":"محدوده تحویل با تیم شما مشخص می‌شود؛ هزینه نهایی، اتصال‌ها، دسترسی، تست و پذیرش پیش از پیاده‌سازی تأیید می‌شوند.","es":"El alcance, coste, integraciones, accesos, pruebas y aceptación se acuerdan antes de implementar.","de":"Umfang, Kosten, Integrationen, Zugriff, Tests und Abnahme werden vor der Umsetzung vereinbart.","ar":"يتم الاتفاق على نطاق العمل والتكلفة والتكاملات والصلاحيات والاختبار والقبول قبل التنفيذ.","zh":"实施前与团队确认范围、费用、集成、访问权限、测试及验收。","zh-TW":"實施前與團隊確認範圍、費用、整合、存取權限、測試及驗收。"},"noResale":{"en":"The reference is credited for inspiration. YS scopes an independent implementation and does not resell the source template.","fa":"مرجع برای الهام و با ذکر منبع است؛ YS پیاده‌سازی مستقل را تعریف می‌کند و قالب اصلی را بازفروش نمی‌کند.","es":"La referencia se acredita como inspiración; YS define una implementación independiente y no revende la plantilla.","de":"Die Referenz dient als Inspiration mit Quellenangabe; YS entwickelt eine eigenständige Umsetzung und verkauft die Vorlage nicht weiter.","ar":"يُذكر المرجع للإلهام؛ تحدد YS تنفيذًا مستقلاً ولا تعيد بيع القالب الأصلي.","zh":"注明参考来源，YS 提供独立实施，不转售原模板。","zh-TW":"註明參考來源，YS 提供獨立實施，不轉售原始模板。"},"provider":{"en":"Implementation by","fa":"مجری پیاده‌سازی","es":"Implementación por","de":"Umsetzung durch","ar":"التنفيذ بواسطة","zh":"实施方","zh-TW":"實施方"},"category":{"en":"Category","fa":"دسته‌بندی","es":"Categoría","de":"Kategorie","ar":"الفئة","zh":"类别","zh-TW":"類別"},"market":{"en":"Business fit","fa":"کاربرد کسب‌وکار","es":"Tipo de negocio","de":"Geschäftsbereich","ar":"مجال النشاط","zh":"业务类型","zh-TW":"業務類型"},"custom":{"en":"Custom implementation","fa":"پیاده‌سازی اختصاصی","es":"Implementación personalizada","de":"Individuelle Implementierung","ar":"تنفيذ مخصص","zh":"定制实施","zh-TW":"客製實施"},"storeIntro":{"en":"Website references, AI agents, workflows and digital products. Custom-built by YS.","fa":"مراجع طراحی وب‌سایت، ایجنت، اتوماسیون و محصولات دیجیتال؛ ساخت اختصاصی YS.","es":"Referencias web, agentes de IA, automatizaciones y productos digitales. A medida por YS.","de":"Website-Referenzen, KI-Agenten, Workflows und digitale Produkte. Individuell von YS.","ar":"مراجع مواقع، ووكلاء ذكاء اصطناعي، وأتمتة ومنتجات رقمية. تنفيذ مخصص من YS.","zh":"网站参考、AI 智能体、工作流和数字产品，由 YS 定制开发。","zh-TW":"網站參考、AI 智慧代理、工作流程和數位產品，由 YS 客製開發。"},"storeFaqIntro":{"en":"Explore the right solution for your website, team workflow or digital product.","fa":"راهکار مناسب وب‌سایت، فرایند تیم یا محصول دیجیتال خود را پیدا کنید.","es":"Encuentra la solución para tu web, flujo de trabajo o producto digital.","de":"Finden Sie die Lösung für Website, Teamablauf oder digitales Produkt.","ar":"اختر الحل المناسب لموقعك أو سير عمل فريقك أو منتجك الرقمي.","zh":"找到适合网站、团队工作流或数字产品的方案。","zh-TW":"找到適合網站、團隊工作流程或數位產品的方案。"},"faqStart":{"en":"Which product category should I start with?","fa":"از کدام دستهٔ محصول شروع کنم؟","es":"¿Con qué categoría debería empezar?","de":"Mit welcher Produktkategorie sollte ich anfangen?","ar":"بأي فئة منتجات أبدأ؟","zh":"应该从哪个产品类别开始？","zh-TW":"應該從哪個產品類別開始？"},"faqStartAnswer":{"en":"Choose website references for design direction, AI agents for knowledge-based assistance, workflow automation for repeatable tasks, or platforms for a dedicated business application.","fa":"برای مسیر طراحی، مراجع وب‌سایت؛ برای دستیار مبتنی بر دانش، ایجنت؛ برای کارهای تکراری، اتوماسیون؛ و برای یک نرم‌افزار اختصاصی، پلتفرم را انتخاب کنید.","es":"Elige referencias web para el diseño, agentes IA para asistencia, automatización para tareas repetidas o plataformas para una aplicación dedicada.","de":"Wählen Sie Website-Referenzen für Design, KI-Agenten für Assistenz, Workflows für wiederkehrende Aufgaben oder Plattformen für eigene Anwendungen.","ar":"اختر مراجع المواقع للتصميم، ووكلاء الذكاء الاصطناعي للمساعدة، والأتمتة للمهام المتكررة، والمنصات للتطبيقات المخصصة.","zh":"选择网站参考确定设计方向、AI 智能体提供知识型帮助、工作流自动化处理重复任务，或平台开发专用业务应用。","zh-TW":"選擇網站參考確定設計方向、AI 智慧代理提供知識型協助、工作流程自動化處理重複任務，或平台開發專用業務應用。"},"faqReceive":{"en":"What will I receive?","fa":"چه چیزی تحویل می‌گیرم؟","es":"¿Qué recibiré?","de":"Was erhalte ich?","ar":"ماذا سأستلم؟","zh":"我会获得什么？","zh-TW":"我會獲得什麼？"},"faqReceiveAnswer":{"en":"Each product shows its proposed scope, capabilities and visual concept. Delivery, access and acceptance are agreed for your individual project.","fa":"هر محصول محدوده پیشنهادی، قابلیت‌ها و کانسپت بصری دارد. تحویل، دسترسی و معیار پذیرش برای پروژه اختصاصی شما توافق می‌شود.","es":"Cada producto muestra su alcance propuesto, funciones y concepto visual. La entrega y aceptación se pactan para tu proyecto.","de":"Jedes Produkt zeigt Umfang, Funktionen und visuelle Idee. Lieferung, Zugriff und Abnahme werden individuell vereinbart.","ar":"يعرض كل منتج نطاقه المقترح وقدراته وتصوره البصري. يتم الاتفاق على التسليم والوصول والقبول حسب مشروعك.","zh":"每项产品展示建议范围、功能和视觉概念；交付、访问权限与验收按项目约定。","zh-TW":"每項產品展示建議範圍、功能與視覺概念；交付、存取權限與驗收依專案約定。"},"faqOrderAll":{"en":"Choose a project path and send a request for an implementation quote. No template purchase or payment is made until scope and terms are agreed.","fa":"مسیر پروژه را انتخاب و درخواست برآورد پیاده‌سازی ارسال کنید. تا زمانی که محدوده و شرایط توافق نشود، خرید قالب یا پرداختی انجام نمی‌شود.","es":"Elige una ruta de proyecto y solicita presupuesto. No se compra ni paga una plantilla sin acordar alcance y condiciones.","de":"Wählen Sie den Projektweg und fragen Sie ein Angebot an. Vor der Vereinbarung von Umfang und Bedingungen erfolgt kein Kauf.","ar":"اختر مسار المشروع وأرسل طلب عرض سعر للتنفيذ. لا تتم عملية شراء أو دفع قبل الاتفاق على النطاق والشروط.","zh":"选择项目路径并申请实施报价；在范围和条款确认前不会购买模板或付款。","zh-TW":"選擇專案路徑並申請實施報價；在範圍與條款確認前不會購買範本或付款。"},"faqClientAll":{"en":"Yes. Request an independently scoped implementation for your business or a client project. Third-party reference designs or workflows are not resold.","fa":"بله. برای کسب‌وکار خود یا پروژه مشتری، پیاده‌سازی مستقل درخواست کنید. طرح‌ها یا ورک‌فلوهای مرجع شخص ثالث بازفروش نمی‌شوند.","es":"Sí. Solicita una implementación independiente para tu negocio o un proyecto de cliente. No se revenden referencias de terceros.","de":"Ja. Fragen Sie eine eigenständige Umsetzung für Ihr Unternehmen oder Kundenprojekt an. Drittanbieter-Referenzen werden nicht weiterverkauft.","ar":"نعم. اطلب تنفيذًا مستقلاً لنشاطك أو لمشروع عميل. لا تتم إعادة بيع المراجع الخارجية.","zh":"可以。为您的业务或客户项目申请独立实施，不转售第三方参考资料。","zh-TW":"可以。為您的業務或客戶專案申請獨立實施，不轉售第三方參考資料。"},"faqCustomizeAll":{"en":"Yes. Select the tailored project path to discuss your brand, tools, data, permissions and workflow before implementation.","fa":"بله. مسیر سفارشی را انتخاب کنید تا برند، ابزارها، داده، دسترسی‌ها و فرایندتان پیش از پیاده‌سازی بررسی شود.","es":"Sí. Elige la ruta personalizada para definir marca, herramientas, datos, permisos y flujo antes de implementar.","de":"Ja. Wählen Sie den individuellen Projektweg, um Marke, Tools, Daten, Rechte und Ablauf zu klären.","ar":"نعم. اختر المسار المخصص لمناقشة العلامة والأدوات والبيانات والصلاحيات وسير العمل قبل التنفيذ.","zh":"可以。选择定制项目路径，在实施前讨论品牌、工具、数据、权限与流程。","zh-TW":"可以。選擇客製專案路徑，在實施前討論品牌、工具、資料、權限與流程。"}};
const offeringLabel = key => referenceText(offeringLabels[key]);
// A product family is different from a website's industry or layout.
const catalogLabels = {
  website:{en:'Website templates',fa:'قالب‌های وب‌سایت',es:'Plantillas de sitios web',de:'Website-Vorlagen',ar:'قوالب مواقع الويب',zh:'网站模板','zh-TW':'網站範本'},
  all:{en:'All products',fa:'همه محصولات',es:'Todos los productos',de:'Alle Produkte',ar:'جميع المنتجات',zh:'全部产品','zh-TW':'全部產品'},
  family:{en:'Product category',fa:'دسته‌بندی محصول',es:'Categoría de producto',de:'Produktkategorie',ar:'فئة المنتج',zh:'产品类别','zh-TW':'產品類別'},
  browse:{en:'Browse by category',fa:'مرور بر اساس دسته',es:'Explorar por categoría',de:'Nach Kategorie stöbern',ar:'تصفح حسب الفئة',zh:'按类别浏览','zh-TW':'依類別瀏覽'},
  total:{en:'{count} products',fa:'{count} محصول',es:'{count} productos',de:'{count} Produkte',ar:'{count} منتج',zh:'{count} 件产品','zh-TW':'{count} 件產品'},
  websiteType:{en:'Website sector',fa:'حوزه وب‌سایت',es:'Sector del sitio web',de:'Website-Branche',ar:'قطاع الموقع',zh:'网站行业','zh-TW':'網站產業'},
  websiteTag:{en:'Website',fa:'وب‌سایت',es:'Sitio web',de:'Website',ar:'موقع ويب',zh:'网站','zh-TW':'網站'},
  agentTag:{en:'AI agent',fa:'ایجنت هوش مصنوعی',es:'Agente de IA',de:'KI-Agent',ar:'وكيل ذكاء اصطناعي',zh:'AI 智能体','zh-TW':'AI 智慧代理'},
  automationTag:{en:'Automation',fa:'اتوماسیون',es:'Automatización',de:'Automatisierung',ar:'أتمتة',zh:'自动化','zh-TW':'自動化'},
  platformTag:{en:'Platform / web app',fa:'پلتفرم / وب‌اپ',es:'Plataforma / app web',de:'Plattform / Web-App',ar:'منصة / تطبيق ويب',zh:'平台 / Web 应用','zh-TW':'平台 / Web 應用'},
};
const catalogLabel = key => referenceText(catalogLabels[key]);
const productFamily = item => item.offering ? item.category : 'website';
const familyLabel = key => key==='website' ? catalogLabel('website') : offeringLabel(key);
const catalogCounts = () => {
  const counts={website:displayedCatalog.length,agent:0,automation:0,platform:0};
  for(const item of offeringCatalog()) counts[item.category]++;
  return counts;
};
const catalogTotal = counts => Object.values(counts).reduce((sum,count)=>sum+count,0);
const countLabel = count => catalogLabel('total').replace('{count}',formatNumber(count));
const offeringServices={agent:'ai-systems',automation:'automation',platform:'software'};
function offeringCatalog() {
  const disabled=new Set((window.YasinCMS?.list?.('products')||[]).filter(x=>x?.enabled===false).map(x=>x.slug));
  return offeringRecords.filter(r=>!disabled.has(r.id)).map(r=>{
    const path=name=>root+'store-assets/offerings/'+name;
    return {...r,...pricingData(r.id),offering:true,inquiry:true,categoryLabel:offeringLabel(r.category),type:offeringLabel('custom'),platform:r.category==='automation'?'n8n / YS':'YS',price:null,image:path(r.images[0]),alt:offeringLabel('concept')+' · '+r.name,gallery:r.images.slice(1).map(path),galleryAlt:r.images.slice(1).map((_,i)=>offeringLabel('concept')+' · '+r.name+' · '+(i+1)),summary:referenceText(r.summary),body:referenceText(r.body),includes:referenceText(r.features),audienceCopy:referenceText(r.audience),scopeCopy:referenceText(r.scope)};
  });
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
const displayedProduct = id => displayedCatalog.find(item => item.id === id) || offeringCatalog().find(item=>item.id===id);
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
const price=p=>Number.isFinite(p.startingPrice)&&p.startingPrice>0?fromPrice(p):p.offering ? offeringLabel('quote') : p.external ? referenceLabel('quoteShort') : p.price === null ? t('By quote','براساس برآورد') : p.price ? formatPrice(p.price) : t('Free','رایگان');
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
  const family = productFamily(p);
  const status = storyStatus(p);
  const preview = '<svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 25 25 7M11 7h14v14"/></svg>';
  return `<article class="market-card ys-reveal" data-store-product="${p.id}"${p.inquiry ? ' data-store-inquiry' : ''}${p.external?' data-reference-card':''}${p.offering?` data-offering-card="${esc(p.category)}"`:''} data-product-family="${esc(family)}"${hidden ? ' hidden' : ''} style="--reveal-delay:${i % 4 * 50}ms">
    <a href="${esc(href)}" class="market-card-link" aria-label="${esc(t('View {product}', 'مشاهدهٔ {product}').replace('{product}', p.name))}">
      <div class="market-photo">
        ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.alt || '')}" width="800" height="1200" loading="lazy" decoding="async">` : p.external ? `<div class="market-reference-placeholder" style="display:grid;place-items:center;height:100%;padding:24px;background:#fff;color:#70757d;text-align:center"><span>${esc(referenceLabel('previewUnavailable'))}</span></div>` : ''}
        ${standalone ? '' : `<span class="market-photo-hint" aria-hidden="true">${preview}</span>`}
      </div>
      ${standalone ? `<span class="market-card-category story-card-tags"><span class="market-family-tag story-tag story-family-${family} market-glass-surface">${storyIcon(family)}${esc(catalogLabel(family+'Tag'))}</span>${status?`<span class="story-tag story-${status} market-glass-surface">${storyIcon(status)}${esc(storyWord(status))}</span>`:''}</span>` : ''}
      <div class="market-card-body">
        <div class="market-card-top"><h2><span class="market-title-motion"><bdi>${esc(p.name)}</bdi></span></h2><span class="market-price market-card-glass"><bdi>${esc(price(p))}</bdi></span></div>
        <p>${p.offering ? esc(referenceText(p.niche)) : p.external ? esc(referenceLabel('reference')+' · '+(p.categoryLabel||referenceText(p.niche))) : esc(standalone&&p.categoryLabel?p.categoryLabel+(productSummary(p)?' · '+productSummary(p):''):productSummary(p))}</p>
      </div>
    </a>
    ${standalone ? (p.inquiry
      ? `<a href="${esc(href)}" class="market-card-buy" aria-label="${esc(t('View {product}', 'مشاهدهٔ {product}').replace('{product}', p.name))}"><span class="market-buy-lens" aria-hidden="true"></span><span class="market-buy-default">${p.startingPrice?t('Buy','خرید'):t('View','مشاهده')}</span><span class="market-buy-hover">${p.startingPrice?t('Get started','شروع کار'):t('View product','مشاهدهٔ محصول')}</span></a>`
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
const storePromoCopy = {
  website:{
    heading:{en:'Find your website direction',fa:'مسیر طراحی وب‌سایت خود را پیدا کنید',es:'Encuentra el enfoque para tu sitio web',de:'Die passende Website-Richtung finden',ar:'اختر اتجاه موقعك الإلكتروني',zh:'找到适合的网站设计方向','zh-TW':'找到適合的網站設計方向'},
    description:{en:'Compare design references for storefronts, service businesses and SaaS, then define a custom-coded website for your brand.',fa:'مراجع طراحی فروشگاه، سایت خدماتی و SaaS را مقایسه کنید و وب‌سایت اختصاصی برندتان را تعریف کنید.',es:'Compara referencias para tiendas, servicios y SaaS, y define un sitio con código propio para tu marca.',de:'Vergleichen Sie Referenzen für Shops, Dienstleistungen und SaaS und definieren Sie eine individuell programmierte Website für Ihre Marke.',ar:'قارن مراجع المتاجر والخدمات وSaaS، ثم حدّد موقعًا ببرمجة مخصصة لعلامتك التجارية.',zh:'比较商城、服务企业和 SaaS 的设计参考，并定义符合品牌的定制代码网站。','zh-TW':'比較商店、服務企業和 SaaS 的設計參考，並定義符合品牌的客製程式網站。'},
    action:{en:'Explore websites',fa:'مشاهدهٔ وب‌سایت‌ها',es:'Explorar sitios web',de:'Websites entdecken',ar:'استكشف المواقع',zh:'探索网站','zh-TW':'探索網站'},
  },
  agent:{
    heading:{en:'AI agents & workflow automation',fa:'ایجنت هوش مصنوعی و اتوماسیون',es:'Agentes de IA y automatización',de:'KI-Agenten und Automatisierung',ar:'وكلاء الذكاء الاصطناعي والأتمتة',zh:'AI 智能体与工作流自动化','zh-TW':'AI 智慧代理與工作流程自動化'},
    description:{en:'Find an AI agent for a defined assistance task, or explore {automation} for repeatable operations.',fa:'برای یک وظیفه مشخص، ایجنت هوش مصنوعی پیدا کنید یا {automation} را برای عملیات تکراری بررسی کنید.',es:'Encuentra un agente de IA para una tarea definida, o explora {automation} para operaciones repetibles.',de:'Finden Sie einen KI-Agenten für eine definierte Aufgabe oder entdecken Sie {automation} für wiederkehrende Abläufe.',ar:'اعثر على وكيل ذكاء اصطناعي لمهمة محددة، أو استكشف {automation} للعمليات المتكررة.',zh:'为明确的辅助任务选择 AI 智能体，或探索 {automation} 处理重复操作。','zh-TW':'為明確的協助任務選擇 AI 智慧代理，或探索 {automation} 處理重複操作。'},
    automation:{en:'workflow automation',fa:'اتوماسیون گردش‌کار',es:'la automatización de flujos',de:'Workflow-Automatisierung',ar:'أتمتة سير العمل',zh:'工作流自动化','zh-TW':'工作流程自動化'},
    action:{en:'Explore AI agents',fa:'مشاهدهٔ ایجنت‌ها',es:'Explorar agentes de IA',de:'KI-Agenten entdecken',ar:'استكشف وكلاء الذكاء',zh:'探索 AI 智能体','zh-TW':'探索 AI 智慧代理'},
  },
  platform:{
    heading:{en:'Build a dedicated digital product',fa:'محصول دیجیتال اختصاصی بسازید',es:'Crea un producto digital propio',de:'Ein eigenes digitales Produkt entwickeln',ar:'أنشئ منتجًا رقميًا مخصصًا',zh:'构建专属数字产品','zh-TW':'打造專屬數位產品'},
    description:{en:'Explore platform and web-app concepts for dashboards, operations and customer workflows, and define the features your product needs.',fa:'کانسپت پلتفرم و وب‌اپلیکیشن برای داشبورد، عملیات و فرایند مشتری را بررسی و امکانات موردنیاز محصولتان را تعریف کنید.',es:'Explora conceptos de plataformas y apps web para paneles, operaciones y flujos de clientes, y define las funciones que necesitas.',de:'Entdecken Sie Plattform- und Web-App-Konzepte für Dashboards, Betriebsabläufe und Kundenprozesse und definieren Sie die benötigten Funktionen.',ar:'استكشف تصورات المنصات وتطبيقات الويب للوحات المعلومات والعمليات وتدفقات العملاء، وحدّد الوظائف التي يحتاجها منتجك.',zh:'探索面向仪表板、业务运营和客户流程的平台及 Web 应用概念，并定义产品所需功能。','zh-TW':'探索面向儀表板、業務營運和客戶流程的平台及 Web 應用概念，並定義產品所需功能。'},
    action:{en:'Explore platforms',fa:'مشاهدهٔ پلتفرم‌ها',es:'Explorar plataformas',de:'Plattformen entdecken',ar:'استكشف المنصات',zh:'探索平台','zh-TW':'探索平台'},
  },
};
function storePromoDescription(key) {
  const promo=storePromoCopy[key];
  const text=esc(referenceText(promo.description));
  if(key!=='agent')return text;
  return text.replace('{automation}',`<a class="market-promo-inline" data-collection-family="automation" href="#products-automation" aria-controls="products-automation">${esc(referenceText(promo.automation))}</a>`);
}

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
      const promoFamily=standalone?['website','agent','platform'][index]:null;
      const promo=promoFamily&&storePromoCopy[promoFamily];
      const images = standalone ? catalog.flatMap((item,i) => item.category === name ? [i] : []) : [];
      const sequence = images.length === 3 ? [images[0], images[1], images[2], images[1]] : images;
      const rowFor = (row,offset) => standalone ? row.map((_,i) => sequence[(i+offset)%sequence.length]) : row;
      return `<article class="collection-feature ys-reveal"${!standalone || second.length ? ' data-market-reel' : ''}>
      <div class="collection-copy">
        <h2>${promo ? esc(referenceText(promo.heading)) : topic ? t(...topic.heading) : t(`Explore ${name} Templates`, `قالب‌های ${name} را ببینید`)}</h2>
        <p>${promo ? storePromoDescription(promoFamily) : topic ? t(...topic.description) : t(`Browse the ${name} collection and find a starting point for your next website.`, `مجموعهٔ ${name} را مرور کنید و برای وب‌سایت بعدی خود قالبی پیدا کنید.`)}</p>
        ${standalone ? `<button type="button" class="entry-store market-glass-surface market-collection-action" data-collection-family="${promoFamily}" aria-controls="${storyId(promoFamily)}">${esc(referenceText(promo.action))}</button>`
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
// Store FAQs distinguish product families from website sectors. Each answer is
// written for independent project implementation, not third-party resale.
const storeFaqTabs = ['General','website','agent','automation','platform'];
const storeFaqUi = {
  title:{en:'Frequently Asked Questions',fa:'پرسش‌های متداول',es:'Preguntas frecuentes',de:'Häufig gestellte Fragen',ar:'الأسئلة الشائعة',zh:'常见问题','zh-TW':'常見問題'},
  category:{en:'Question category',fa:'دسته پرسش‌ها',es:'Categoría de preguntas',de:'Fragenkategorie',ar:'فئة الأسئلة',zh:'问题类别','zh-TW':'問題類別'},
  General:{en:'General',fa:'عمومی',es:'General',de:'Allgemein',ar:'عام',zh:'通用','zh-TW':'一般'},
};
const storeFaqShort = {
  General:{en:'General',fa:'عمومی',es:'General',de:'Allgemein',ar:'عام',zh:'通用','zh-TW':'一般'},
  website:{en:'Websites',fa:'وب‌سایت',es:'Sitios web',de:'Websites',ar:'مواقع الويب',zh:'网站','zh-TW':'網站'},
  agent:{en:'AI agents',fa:'ایجنت هوش مصنوعی',es:'Agentes IA',de:'KI-Agenten',ar:'وكلاء الذكاء',zh:'AI 智能体','zh-TW':'AI 代理'},
  automation:{en:'Automation',fa:'اتوماسیون',es:'Automatización',de:'Automatisierung',ar:'الأتمتة',zh:'自动化','zh-TW':'自動化'},
  platform:{en:'Web apps',fa:'وب‌اپلیکیشن',es:'Apps web',de:'Web-Apps',ar:'تطبيقات الويب',zh:'Web 应用','zh-TW':'Web 應用'},
};
const storeFaqCompact = {
  General:storeFaqShort.General,
  website:{en:'Web',fa:'وب‌سایت',es:'Web',de:'Web',ar:'مواقع',zh:'网站','zh-TW':'網站'},
  agent:{en:'AI agents',fa:'ایجنت',es:'IA',de:'KI',ar:'وكلاء',zh:'AI', 'zh-TW':'AI'},
  automation:{en:'Flows',fa:'اتوماسیون',es:'Flujos',de:'Abläufe',ar:'أتمتة',zh:'自动化','zh-TW':'自動化'},
  platform:{en:'Apps',fa:'وب‌اپ',es:'Apps',de:'Apps',ar:'تطبيقات',zh:'应用','zh-TW':'應用'},
};
const storeFaqCopy = {
  General:{
    en:[
      ['Which product category should I start with?','Choose a website for a public-facing presence, an AI agent for a defined assistance task, workflow automation for repeatable operations, or a platform for a dedicated business application.'],
      ['What will I receive?','Each listing describes the proposed scope, capabilities and visual concept. Your implementation, deliverables, access and acceptance criteria are agreed for your project.'],
      ['Are the displayed prices final?','The Store shows starting prices or a quote where applicable. Final cost depends on scope, integrations, data and any third-party services; the estimate and terms are confirmed before implementation.'],
      ['Can I tailor a product to my business or a client?','Yes. Choose the appropriate project path and share your brand, tools, data and requirements. Third-party reference designs and workflows are not resold.'],
      ['What happens after I submit a request?','The form sends a project request for review. It does not process a payment or confirm an order. Scope, pricing, schedule and next steps are agreed separately.'],
      ['What information should I prepare?','Share your main goal, business context, existing tools and relevant references. Do not enter passwords, API keys or private data in the request; arrange access separately if needed.'],
    ],
    fa:[
      ['از کدام دستهٔ محصول شروع کنم؟','برای حضور عمومی در وب، وب‌سایت؛ برای یک وظیفه مشخصِ دستیار، ایجنت هوش مصنوعی؛ برای عملیات تکراری، اتوماسیون؛ و برای یک نرم‌افزار اختصاصی کسب‌وکار، پلتفرم را انتخاب کنید.'],
      ['چه چیزی تحویل می‌گیرم؟','هر محصول محدوده پیشنهادی، قابلیت‌ها و طرح بصری را توضیح می‌دهد. پیاده‌سازی، اقلام تحویلی، دسترسی‌ها و معیار پذیرش متناسب با پروژه شما توافق می‌شود.'],
      ['آیا قیمت‌های نمایش‌داده‌شده نهایی هستند؟','فروشگاه قیمت شروع یا در صورت نیاز برآورد را نمایش می‌دهد. هزینه نهایی به محدوده، اتصال ابزارها، داده‌ها و خدمات شخص ثالث وابسته است؛ برآورد و شرایط پیش از پیاده‌سازی تأیید می‌شوند.'],
      ['می‌توانم محصول را برای کسب‌وکار یا مشتری خود شخصی‌سازی کنم؟','بله؛ مسیر مناسب پروژه را انتخاب کنید و برند، ابزارها، داده‌ها و نیازهایتان را شرح دهید. طرح‌ها و ورک‌فلوهای مرجع شخص ثالث بازفروش نمی‌شوند.'],
      ['بعد از ارسال درخواست چه اتفاقی می‌افتد؟','فرم، درخواست پروژه را برای بررسی ارسال می‌کند؛ پرداختی پردازش یا سفارشی تأیید نمی‌شود. محدوده، قیمت، زمان‌بندی و قدم‌های بعدی جداگانه توافق می‌شوند.'],
      ['چه اطلاعاتی را آماده کنم؟','هدف اصلی، زمینه کسب‌وکار، ابزارهای فعلی و مراجع مرتبط را توضیح دهید. رمز عبور، کلید API یا داده خصوصی را در فرم وارد نکنید؛ در صورت نیاز، دسترسی جداگانه هماهنگ می‌شود.'],
    ],
    es:[
      ['¿Con qué categoría debería empezar?','Elige un sitio web para tu presencia pública, un agente de IA para una tarea de asistencia definida, automatización para operaciones repetibles o una plataforma para una aplicación empresarial propia.'],
      ['¿Qué recibiré?','Cada ficha describe el alcance, las funciones y el concepto visual propuestos. La implementación, las entregas, los accesos y los criterios de aceptación se acuerdan para tu proyecto.'],
      ['¿Son definitivos los precios mostrados?','La tienda muestra precios iniciales o una cotización cuando corresponda. El coste depende del alcance, las integraciones, los datos y servicios externos; la estimación y condiciones se confirman antes de implementar.'],
      ['¿Puedo adaptar el producto a mi negocio o cliente?','Sí. Elige la ruta adecuada y comparte tu marca, herramientas, datos y necesidades. No se revenden diseños ni flujos de referencia de terceros.'],
      ['¿Qué ocurre al enviar una solicitud?','El formulario envía una solicitud de proyecto para revisión. No procesa pagos ni confirma un pedido. El alcance, precio, calendario y próximos pasos se acuerdan por separado.'],
      ['¿Qué información debo preparar?','Comparte el objetivo principal, contexto, herramientas y referencias relevantes. No introduzcas contraseñas, claves API ni datos privados en el formulario; el acceso se coordina por separado si hace falta.'],
    ],
    de:[
      ['Mit welcher Produktkategorie sollte ich anfangen?','Wählen Sie eine Website für Ihren öffentlichen Auftritt, einen KI-Agenten für eine definierte Assistenzaufgabe, Automatisierung für wiederkehrende Abläufe oder eine Plattform für eine eigene Geschäftsanwendung.'],
      ['Was erhalte ich?','Jedes Angebot beschreibt den vorgeschlagenen Umfang, die Funktionen und das visuelle Konzept. Umsetzung, Lieferumfang, Zugriff und Abnahmekriterien werden für Ihr Projekt vereinbart.'],
      ['Sind die angezeigten Preise endgültig?','Der Store zeigt Einstiegspreise oder eine Preisermittlung nach Aufwand. Die Kosten hängen von Umfang, Integrationen, Daten und Drittanbieterdiensten ab; Schätzung und Bedingungen werden vor der Umsetzung bestätigt.'],
      ['Kann ich ein Produkt für mein Unternehmen oder Kunden anpassen?','Ja. Wählen Sie den passenden Projektweg und teilen Sie Marke, Tools, Daten und Anforderungen mit. Referenzdesigns und Workflows Dritter werden nicht weiterverkauft.'],
      ['Was passiert nach dem Absenden einer Anfrage?','Das Formular sendet eine Projektanfrage zur Prüfung. Es verarbeitet keine Zahlung und bestätigt keine Bestellung. Umfang, Preis, Zeitplan und nächste Schritte werden separat vereinbart.'],
      ['Welche Informationen sollte ich vorbereiten?','Nennen Sie Ziel, Geschäftskontext, vorhandene Tools und relevante Referenzen. Geben Sie keine Passwörter, API-Schlüssel oder privaten Daten im Formular ein; der Zugriff wird bei Bedarf separat abgestimmt.'],
    ],
    ar:[
      ['بأي فئة منتجات أبدأ؟','اختر موقعًا للظهور أمام الجمهور، أو وكيل ذكاء اصطناعي لمهمة مساعدة محددة، أو الأتمتة للعمليات المتكررة، أو منصة لتطبيق أعمال مخصص.'],
      ['ماذا سأستلم؟','يوضح كل منتج النطاق المقترح والقدرات والتصور البصري. يتم الاتفاق على التنفيذ والتسليمات والوصول ومعايير القبول لمشروعك.'],
      ['هل الأسعار المعروضة نهائية؟','يعرض المتجر أسعار البداية أو عرض سعر عند الحاجة. تعتمد التكلفة على النطاق والتكاملات والبيانات وخدمات الأطراف الأخرى؛ ويتم تأكيد التقدير والشروط قبل التنفيذ.'],
      ['هل يمكن تخصيص المنتج لنشاطي أو لعميل؟','نعم. اختر مسار المشروع المناسب وشارك العلامة التجارية والأدوات والبيانات والمتطلبات. لا تتم إعادة بيع التصاميم أو سير العمل المرجعي للأطراف الأخرى.'],
      ['ماذا يحدث بعد إرسال الطلب؟','يرسل النموذج طلب مشروع للمراجعة؛ ولا يعالج دفعة أو يؤكد طلب شراء. يتم الاتفاق على النطاق والسعر والجدول والخطوات التالية بشكل منفصل.'],
      ['ما المعلومات التي أجهزها؟','شارك الهدف الأساسي وسياق العمل والأدوات الحالية والمراجع المناسبة. لا تدخل كلمات المرور أو مفاتيح API أو البيانات الخاصة في النموذج؛ يتم تنسيق الوصول بشكل منفصل عند الحاجة.'],
    ],
    zh:[
      ['我应该从哪个产品类别开始？','面向公众展示选择网站；特定辅助任务选择 AI 智能体；重复操作选择工作流自动化；独立业务应用选择平台。'],
      ['我会获得什么？','每个产品均说明建议的范围、功能和视觉概念。项目实施、交付物、访问权限和验收标准按你的项目约定。'],
      ['显示的价格是最终价格吗？','商店显示起价，适用时提供报价。最终费用取决于范围、集成、数据和第三方服务；实施前确认估算及条款。'],
      ['可以为我的业务或客户定制产品吗？','可以。选择合适的项目路径，并提供品牌、工具、数据和需求。我们不转售第三方参考设计或工作流。'],
      ['提交申请之后会怎样？','表单会发送项目申请供审核，不会处理付款或确认订单。范围、价格、时间安排及后续步骤另行约定。'],
      ['需要准备哪些信息？','说明主要目标、业务背景、现有工具及相关参考。请勿在表单填写密码、API 密钥或私密数据；如需访问权限，将另行协调。'],
    ],
    'zh-TW':[
      ['我應該從哪個產品類別開始？','面向大眾展示選擇網站；特定協助任務選擇 AI 智慧代理；重複操作選擇工作流程自動化；獨立商業應用選擇平台。'],
      ['我會獲得什麼？','每個產品均說明建議的範圍、功能和視覺概念。專案實作、交付項目、存取權限和驗收標準依你的專案約定。'],
      ['顯示的價格是最終價格嗎？','商店顯示起價，適用時提供報價。最終費用取決於範圍、整合、資料和第三方服務；實作前確認估算及條款。'],
      ['可以為我的業務或客戶客製產品嗎？','可以。選擇合適的專案路徑，並提供品牌、工具、資料和需求。我們不轉售第三方參考設計或工作流程。'],
      ['送出申請之後會怎樣？','表單會傳送專案申請供審查，不會處理付款或確認訂單。範圍、價格、時程及後續步驟另行約定。'],
      ['需要準備哪些資訊？','說明主要目標、業務背景、現有工具及相關參考。請勿在表單填寫密碼、API 金鑰或私人資料；若需存取權限，將另行協調。'],
    ],
  },
  website:{
    en:[
      ['Are these website templates ready-made files?','The website listings are design references, not downloadable template licenses. YS scopes and builds an independent, custom-coded website inspired by the direction you choose.'],
      ['Can my website match my own brand?','Share your logo, colors, typography, content and page needs. Adaptations to the reference, page count and design direction are defined in the project scope.'],
      ['How will the website work on phones and tablets?','Include desktop, tablet and phone requirements in your brief. The responsive layouts and the screen sizes to review are agreed for your implementation.'],
      ['Can I add a CMS, forms, booking or e-commerce?','Describe the functions and existing services you need to connect. Content editing, transactions, integrations and payment setup are scoped and tested as separate requirements.'],
      ['What about my domain, hosting and ongoing changes?','Tell us whether you have a domain or hosting already. Hosting setup, management access, maintenance and future changes are agreed before implementation.'],
    ],
    fa:[
      ['آیا این قالب‌های وب‌سایت فایل آماده هستند؟','محصولات وب‌سایت، مرجع طراحی‌اند نه مجوز دانلود قالب. YS متناسب با مسیر بصری انتخابی شما، وب‌سایتی مستقل و اختصاصی با کدنویسی پیاده‌سازی می‌کند.'],
      ['وب‌سایت می‌تواند با برند خودم هماهنگ باشد؟','لوگو، رنگ‌ها، تایپوگرافی، محتوا و صفحاتی که نیاز دارید را معرفی کنید. میزان تغییر مرجع، تعداد صفحات و مسیر طراحی در محدوده پروژه تعیین می‌شود.'],
      ['وب‌سایت روی موبایل و تبلت چگونه کار می‌کند؟','نیازهای دسکتاپ، تبلت و موبایل را در توضیحات پروژه بنویسید. چیدمان واکنش‌گرا و اندازه‌های صفحه مورد بررسی برای پیاده‌سازی شما توافق می‌شوند.'],
      ['می‌توانم CMS، فرم، رزرو یا فروشگاه اضافه کنم؟','قابلیت‌ها و سرویس‌های فعلی موردنیاز برای اتصال را شرح دهید. مدیریت محتوا، تراکنش‌ها، یکپارچه‌سازی و تنظیم پرداخت به‌عنوان نیازهای جداگانه بررسی و تست می‌شوند.'],
      ['تکلیف دامنه، هاست و تغییرات آینده چیست؟','اگر دامنه یا هاست دارید، مشخص کنید. راه‌اندازی هاست، دسترسی مدیریتی، نگهداری و تغییرات آینده پیش از پیاده‌سازی توافق می‌شوند.'],
    ],
    es:[
      ['¿Son estas plantillas web archivos listos para usar?','Las fichas web son referencias de diseño, no licencias descargables. YS define y desarrolla un sitio independiente con código propio, inspirado en la dirección que elijas.'],
      ['¿Puede mi sitio reflejar mi propia marca?','Comparte logotipo, colores, tipografía, contenido y páginas necesarias. Los cambios respecto a la referencia, el número de páginas y la dirección visual se definen en el alcance.'],
      ['¿Cómo funcionará el sitio en móviles y tabletas?','Incluye las necesidades para escritorio, tableta y móvil. Los diseños adaptables y tamaños de pantalla que se revisarán se acuerdan para tu implementación.'],
      ['¿Puedo añadir un CMS, formularios, reservas o comercio electrónico?','Describe las funciones y servicios que hay que conectar. Edición de contenido, transacciones, integraciones y configuración de pagos se definen y prueban como requisitos separados.'],
      ['¿Qué sucede con el dominio, alojamiento y cambios futuros?','Indica si ya tienes dominio o alojamiento. Su configuración, acceso de gestión, mantenimiento y cambios futuros se acuerdan antes de implementar.'],
    ],
    de:[
      ['Sind diese Website-Vorlagen fertige Dateien?','Die Website-Angebote sind Designreferenzen, keine herunterladbaren Vorlagenlizenzen. YS plant und entwickelt eine eigenständige Website mit individuellem Code, inspiriert von Ihrer gewählten Designrichtung.'],
      ['Kann meine Website meiner eigenen Marke entsprechen?','Teilen Sie Logo, Farben, Typografie, Inhalte und benötigte Seiten mit. Anpassungen der Referenz, Seitenanzahl und Designrichtung werden im Projektumfang definiert.'],
      ['Wie funktioniert die Website auf Smartphones und Tablets?','Nennen Sie die Anforderungen für Desktop, Tablet und Smartphone. Responsive Layouts und zu prüfende Bildschirmgrößen werden für Ihre Umsetzung vereinbart.'],
      ['Kann ich CMS, Formulare, Buchung oder E-Commerce ergänzen?','Beschreiben Sie die benötigten Funktionen und vorhandenen Dienste. Inhaltsbearbeitung, Transaktionen, Integrationen und Zahlungseinrichtung werden als eigene Anforderungen geplant und getestet.'],
      ['Was ist mit Domain, Hosting und späteren Änderungen?','Teilen Sie mit, ob Domain oder Hosting bereits vorhanden sind. Einrichtung, Verwaltungszugriff, Wartung und spätere Änderungen werden vor der Umsetzung vereinbart.'],
    ],
    ar:[
      ['هل قوالب المواقع هذه ملفات جاهزة؟','المنتجات المعروضة للمواقع مراجع تصميم وليست تراخيص قوالب قابلة للتنزيل. تحدد YS نطاق موقع مستقل وتطوره ببرمجة مخصصة مستلهمة من الاتجاه الذي تختاره.'],
      ['هل يمكن أن يتوافق الموقع مع علامتي التجارية؟','شارك الشعار والألوان والخطوط والمحتوى والصفحات المطلوبة. يتم تحديد تعديلات المرجع وعدد الصفحات واتجاه التصميم ضمن نطاق المشروع.'],
      ['كيف سيعمل الموقع على الهواتف والأجهزة اللوحية؟','أدرج متطلبات الحاسوب والجهاز اللوحي والهاتف في ملخص المشروع. يتم الاتفاق على التخطيطات المتجاوبة وأحجام الشاشات المطلوب مراجعتها في التنفيذ.'],
      ['هل يمكن إضافة CMS أو نماذج أو حجوزات أو متجر؟','صف الوظائف والخدمات الحالية المطلوب ربطها. تُحدد وتُختبر إدارة المحتوى والمعاملات والتكاملات وإعداد الدفع كمتطلبات منفصلة.'],
      ['ماذا عن النطاق والاستضافة والتغييرات المستقبلية؟','أخبرنا إن كان لديك نطاق أو استضافة. يتم الاتفاق على إعداد الاستضافة والوصول الإداري والصيانة والتغييرات المستقبلية قبل التنفيذ.'],
    ],
    zh:[
      ['这些网站模板是可直接使用的文件吗？','网站产品是设计参考，并非可下载的模板许可证。YS 会参考你选择的设计方向，独立规划并编写定制网站。'],
      ['网站能符合我自己的品牌吗？','提供标志、颜色、字体、内容和所需页面。参考调整、页面数量和设计方向在项目范围内确定。'],
      ['网站在手机和平板电脑上如何工作？','请在需求中注明桌面、平板和手机的要求。响应式布局及需审核的屏幕尺寸会按你的实施约定。'],
      ['可以加入 CMS、表单、预约或电商吗？','说明所需功能及需连接的现有服务。内容编辑、交易、集成和付款设置作为独立需求规划及测试。'],
      ['域名、托管和后续更改如何处理？','说明是否已有域名或托管。托管设置、管理权限、维护和后续更改在实施前约定。'],
    ],
    'zh-TW':[
      ['這些網站範本是可直接使用的檔案嗎？','網站產品是設計參考，並非可下載的範本授權。YS 會參考你選擇的設計方向，獨立規劃並編寫客製網站。'],
      ['網站能符合我自己的品牌嗎？','提供標誌、顏色、字體、內容和所需頁面。參考調整、頁面數量和設計方向在專案範圍內確定。'],
      ['網站在手機和平板電腦上如何運作？','請在需求中註明桌面、平板和手機的要求。響應式版面及需檢視的螢幕尺寸會依你的實作約定。'],
      ['可以加入 CMS、表單、預約或電商嗎？','說明所需功能及需連接的現有服務。內容編輯、交易、整合和付款設定作為獨立需求規劃及測試。'],
      ['網域、主機和後續更改如何處理？','說明是否已有網域或主機。主機設定、管理權限、維護和後續更改在實作前約定。'],
    ],
  },
  agent:{
    en:[
      ['What can a YS AI agent help my team do?','Choose a defined task such as support, knowledge retrieval, lead qualification or assisted tool use. The agent’s role, allowed tools and expected outputs are agreed for your project.'],
      ['Can the agent use my business knowledge and existing tools?','Describe your documents, knowledge sources and approved systems. Eligible connections, data quality, access permissions and update processes are checked when the scope is defined.'],
      ['Can the agent take actions automatically?','Action-taking can be scoped alongside read-only assistance. Define permitted actions, approval steps, limits and a human handoff before any automation is implemented.'],
      ['How do we check answer quality and reliability?','Agree on realistic test cases, sources, expected outputs and situations that require human review. AI can make errors, so evaluation and monitoring needs are defined for your use case.'],
      ['What about model, API and hosting costs?','Model selection and hosting depend on your use case. Any external API or provider charges, usage limits and ongoing support are discussed separately with the implementation estimate.'],
    ],
    fa:[
      ['ایجنت هوش مصنوعی YS در چه کاری به تیم من کمک می‌کند؟','یک وظیفه مشخص مانند پشتیبانی، بازیابی دانش، ارزیابی سرنخ فروش یا استفاده کمکی از ابزارها را انتخاب کنید. نقش ایجنت، ابزارهای مجاز و خروجی مورد انتظار برای پروژه شما توافق می‌شود.'],
      ['ایجنت می‌تواند از دانش کسب‌وکار و ابزارهای فعلی من استفاده کند؟','اسناد، منابع دانش و سیستم‌های مجاز را معرفی کنید. اتصال‌های ممکن، کیفیت داده، دسترسی‌ها و فرایند به‌روزرسانی هنگام تعیین محدوده بررسی می‌شوند.'],
      ['ایجنت می‌تواند به‌صورت خودکار اقدام کند؟','قابلیت اقدام در کنار دستیار فقط‌خواندنی قابل بررسی است. اقدامات مجاز، مراحل تأیید، محدودیت‌ها و ارجاع به انسان را پیش از پیاده‌سازی مشخص می‌کنیم.'],
      ['کیفیت پاسخ‌ها و قابلیت اطمینان را چطور بررسی می‌کنیم؟','نمونه‌های آزمون واقعی، منابع، خروجی مورد انتظار و موارد نیازمند بازبینی انسانی را توافق کنید. هوش مصنوعی ممکن است اشتباه کند؛ نیازهای ارزیابی و پایش برای کاربرد شما تعیین می‌شوند.'],
      ['هزینه مدل، API و میزبانی چگونه است؟','انتخاب مدل و میزبانی به کاربرد شما بستگی دارد. هزینه خدمات خارجی، محدودیت مصرف و پشتیبانی مستمر جداگانه در کنار برآورد پیاده‌سازی بررسی می‌شوند.'],
    ],
    es:[
      ['¿En qué puede ayudar un agente de IA de YS a mi equipo?','Elige una tarea definida, como soporte, consulta de conocimiento, calificación de oportunidades o uso asistido de herramientas. El papel, herramientas permitidas y resultados esperados se acuerdan para tu proyecto.'],
      ['¿Puede usar el conocimiento y las herramientas de mi negocio?','Describe documentos, fuentes de conocimiento y sistemas autorizados. Al definir el alcance se comprueban las conexiones posibles, calidad de datos, permisos y actualización.'],
      ['¿Puede realizar acciones automáticamente?','Las acciones pueden definirse junto con la asistencia de solo lectura. Acordamos acciones permitidas, aprobaciones, límites y derivación a una persona antes de implementar la automatización.'],
      ['¿Cómo comprobamos la calidad y fiabilidad de las respuestas?','Acuerda casos de prueba realistas, fuentes, resultados esperados y situaciones que requieran revisión humana. La IA puede equivocarse; la evaluación y supervisión se definen para tu caso.'],
      ['¿Qué costes tienen el modelo, la API y el alojamiento?','El modelo y alojamiento dependen del caso de uso. Los cargos externos, límites de consumo y soporte continuo se revisan por separado con la estimación de implementación.'],
    ],
    de:[
      ['Wobei kann ein KI-Agent von YS meinem Team helfen?','Wählen Sie eine definierte Aufgabe wie Support, Wissensabruf, Lead-Qualifizierung oder unterstützte Tool-Nutzung. Rolle, erlaubte Tools und erwartete Ergebnisse werden für Ihr Projekt vereinbart.'],
      ['Kann der Agent mein Unternehmenswissen und vorhandene Tools nutzen?','Beschreiben Sie Dokumente, Wissensquellen und freigegebene Systeme. Mögliche Verbindungen, Datenqualität, Zugriffsrechte und Aktualisierung werden bei der Umfangsdefinition geprüft.'],
      ['Kann der Agent automatisch Aktionen ausführen?','Aktionen können ebenso wie reine Leseassistenz eingeplant werden. Erlaubte Aktionen, Freigaben, Grenzen und menschliche Übergaben werden vor der Automatisierung festgelegt.'],
      ['Wie prüfen wir Antwortqualität und Zuverlässigkeit?','Vereinbaren Sie realistische Testfälle, Quellen, erwartete Ergebnisse und Fälle für menschliche Prüfung. KI kann Fehler machen; Evaluation und Überwachung werden für Ihren Anwendungsfall definiert.'],
      ['Was ist mit Modell-, API- und Hostingkosten?','Modell und Hosting hängen vom Anwendungsfall ab. Externe Gebühren, Nutzungslimits und laufender Support werden separat mit der Umsetzungsschätzung besprochen.'],
    ],
    ar:[
      ['بماذا يمكن لوكيل ذكاء اصطناعي من YS مساعدة فريقي؟','اختر مهمة محددة مثل الدعم أو استرجاع المعرفة أو تأهيل العملاء المحتملين أو استخدام الأدوات بمساعدة. يتم الاتفاق على الدور والأدوات المسموح بها والمخرجات المتوقعة لمشروعك.'],
      ['هل يمكن للوكيل استخدام معرفة نشاطي وأدواته الحالية؟','صف المستندات ومصادر المعرفة والأنظمة المصرح بها. تُراجع الاتصالات الممكنة وجودة البيانات والصلاحيات والتحديثات عند تحديد النطاق.'],
      ['هل يمكن للوكيل تنفيذ إجراءات تلقائيًا؟','يمكن تحديد الإجراءات إلى جانب المساعدة للقراءة فقط. حدد الإجراءات المسموحة والموافقات والحدود والتحويل إلى إنسان قبل تنفيذ الأتمتة.'],
      ['كيف نتحقق من جودة الإجابات والموثوقية؟','اتفق على اختبارات واقعية ومصادر ومخرجات متوقعة وحالات تستلزم مراجعة بشرية. قد يخطئ الذكاء الاصطناعي، لذا يتم تحديد التقييم والمراقبة حسب استخدامك.'],
      ['ماذا عن تكاليف النموذج وواجهة API والاستضافة؟','يعتمد النموذج والاستضافة على الاستخدام. تتم مناقشة الرسوم الخارجية وحدود الاستخدام والدعم المستمر بشكل منفصل مع تقدير التنفيذ.'],
    ],
    zh:[
      ['YS AI 智能体可以帮助我的团队做什么？','选择明确的任务，如支持、知识检索、潜在客户筛选或辅助工具使用。智能体的角色、授权工具和预期输出按项目约定。'],
      ['智能体可以利用我的业务知识和现有工具吗？','说明文档、知识来源和已批准系统。确定范围时审核可用连接、数据质量、访问权限和更新流程。'],
      ['智能体可以自动执行操作吗？','可以在只读辅助之外规划操作权限。实施自动化前确定允许的操作、审批步骤、限制及转交人工的方式。'],
      ['怎样检查回答质量和可靠性？','约定真实测试场景、来源、预期输出及需人工审核的情况。AI 可能出错，因此按用例确定评估和监控需求。'],
      ['模型、API 和托管的费用如何？','模型和托管取决于用例。外部服务费用、使用限制和持续支持将与实施估算分开讨论。'],
    ],
    'zh-TW':[
      ['YS AI 智慧代理可以協助我的團隊做什麼？','選擇明確的任務，如支援、知識檢索、潛在客戶篩選或輔助工具使用。代理的角色、授權工具和預期輸出依專案約定。'],
      ['代理可以運用我的業務知識和現有工具嗎？','說明文件、知識來源和已核准系統。確定範圍時審查可用連線、資料品質、存取權限和更新流程。'],
      ['代理可以自動執行操作嗎？','可以在唯讀協助之外規劃操作權限。實作自動化前確定允許的操作、核准步驟、限制及轉交人工的方式。'],
      ['怎樣檢查回答品質和可靠性？','約定真實測試情境、來源、預期輸出及需人工審查的情況。AI 可能出錯，因此依使用情境確定評估和監控需求。'],
      ['模型、API 和主機的費用如何？','模型和主機取決於使用情境。外部服務費用、使用限制和持續支援將與實作估算分開討論。'],
    ],
  },
  automation:{
    en:[
      ['Which processes can workflow automation handle?','Start with a repeatable process and a clear outcome, such as lead routing, reporting, document handling or internal alerts. Define the trigger, rules, inputs and destination before building.'],
      ['Can I connect my existing applications?','Name the CRM, email, forms, databases or other tools you use. Connections depend on available APIs, credentials and permissions, which are reviewed during scoping.'],
      ['Are these n8n workflows ready to download?','The listings describe implementation concepts; where a workflow is inspired by an external reference, its source is credited. YS scopes and configures the appropriate workflow for your environment rather than reselling third-party files.'],
      ['What happens if a step fails or needs approval?','Identify exceptions, retries, alerts and human approval points in your brief. Error handling, logs and rollback requirements are agreed and tested for the specific process.'],
      ['Do I need hosting or ongoing maintenance?','Cloud or self-hosted options depend on your tools and requirements. Access, provider fees, monitoring and ongoing maintenance are agreed separately before implementation.'],
    ],
    fa:[
      ['اتوماسیون گردش‌کار چه فرایندهایی را پوشش می‌دهد؟','با یک فرایند تکراری و نتیجه مشخص شروع کنید؛ مثل مسیردهی سرنخ فروش، گزارش‌گیری، مدیریت اسناد یا اعلان داخلی. محرک، قواعد، ورودی‌ها و مقصد را پیش از ساخت تعیین کنید.'],
      ['می‌توانم برنامه‌های فعلی خود را متصل کنم؟','CRM، ایمیل، فرم‌ها، پایگاه داده یا ابزارهای مورد استفاده را معرفی کنید. اتصال‌ها به API، اعتبارنامه و سطح دسترسی موجود وابسته‌اند و در مرحله تعیین محدوده بررسی می‌شوند.'],
      ['آیا این ورک‌فلوهای n8n آماده دانلود هستند؟','محصولات، مفهوم پیاده‌سازی را توضیح می‌دهند و اگر از مرجع خارجی الهام گرفته شده باشند، منبع ذکر می‌شود. YS ورک‌فلوی مناسب محیط شما را طراحی و پیکربندی می‌کند، نه اینکه فایل شخص ثالث را بازفروش کند.'],
      ['اگر مرحله‌ای خطا بدهد یا نیاز به تأیید داشته باشد چه می‌شود؟','حالت‌های استثنا، تلاش مجدد، اعلان‌ها و نقاط تأیید انسانی را در توضیحات پروژه مشخص کنید. مدیریت خطا، ثبت رخداد و نیازهای بازگشت برای فرایند مشخص توافق و تست می‌شوند.'],
      ['آیا به میزبانی یا نگهداری مستمر نیاز دارم؟','انتخاب بین سرویس ابری و میزبانی شخصی به ابزارها و نیازهایتان بستگی دارد. دسترسی، هزینه ارائه‌دهنده، پایش و نگهداری مستمر جداگانه توافق می‌شوند.'],
    ],
    es:[
      ['¿Qué procesos puede cubrir la automatización de flujos?','Empieza por un proceso repetible y un resultado claro, como asignación de leads, informes, gestión documental o alertas. Define el disparador, reglas, entradas y destino antes de construirlo.'],
      ['¿Puedo conectar mis aplicaciones actuales?','Indica qué CRM, correo, formularios, bases de datos u otras herramientas utilizas. Las conexiones dependen de API, credenciales y permisos disponibles, que se revisan al definir el alcance.'],
      ['¿Estos flujos de n8n están listos para descargar?','Las fichas describen conceptos de implementación y citan la fuente si el flujo se inspira en una referencia externa. YS define y configura el flujo apropiado para tu entorno en lugar de revender archivos de terceros.'],
      ['¿Qué pasa si un paso falla o necesita aprobación?','Identifica excepciones, reintentos, alertas y puntos de aprobación humana. Se acuerdan y prueban el tratamiento de errores, registros y requisitos de reversión del proceso.'],
      ['¿Necesito alojamiento o mantenimiento continuo?','Las opciones en la nube o autogestionadas dependen de tus herramientas y requisitos. Acceso, cargos externos, supervisión y mantenimiento se acuerdan por separado antes de implementar.'],
    ],
    de:[
      ['Welche Prozesse kann Workflow-Automatisierung abdecken?','Beginnen Sie mit einem wiederkehrenden Prozess und einem klaren Ergebnis, etwa Lead-Zuordnung, Berichte, Dokumentenbearbeitung oder interne Meldungen. Definieren Sie Auslöser, Regeln, Eingaben und Ziel vor der Umsetzung.'],
      ['Kann ich meine vorhandenen Anwendungen verbinden?','Nennen Sie CRM, E-Mail, Formulare, Datenbanken oder andere Tools. Verbindungen hängen von verfügbaren APIs, Zugangsdaten und Berechtigungen ab, die bei der Umfangsplanung geprüft werden.'],
      ['Sind diese n8n-Workflows direkt herunterladbar?','Die Angebote beschreiben Umsetzungskonzepte; externe Vorbilder werden als Quelle genannt. YS plant und konfiguriert den passenden Workflow für Ihre Umgebung und verkauft keine Dateien Dritter weiter.'],
      ['Was passiert, wenn ein Schritt fehlschlägt oder Freigabe erfordert?','Definieren Sie Ausnahmen, Wiederholungsversuche, Meldungen und menschliche Freigaben. Fehlerbehandlung, Protokolle und Rücksetzanforderungen werden für den jeweiligen Prozess vereinbart und getestet.'],
      ['Benötige ich Hosting oder laufende Wartung?','Cloud- oder selbstverwaltete Optionen hängen von Tools und Anforderungen ab. Zugriff, Anbietergebühren, Überwachung und Wartung werden vor der Umsetzung separat vereinbart.'],
    ],
    ar:[
      ['ما العمليات التي يمكن أن تشملها أتمتة سير العمل؟','ابدأ بعملية متكررة ونتيجة واضحة مثل توجيه العملاء المحتملين أو التقارير أو المستندات أو التنبيهات. حدد المشغّل والقواعد والمدخلات والوجهة قبل البناء.'],
      ['هل يمكن ربط تطبيقاتي الحالية؟','اذكر CRM والبريد والنماذج وقواعد البيانات والأدوات الأخرى التي تستخدمها. تعتمد الاتصالات على واجهات API وبيانات الاعتماد والصلاحيات المتاحة، وتُراجع عند تحديد النطاق.'],
      ['هل تدفقات n8n هذه جاهزة للتنزيل؟','تصف المنتجات مفاهيم التنفيذ وتذكر المصدر إذا استُلهم التدفق من مرجع خارجي. تحدد YS نطاق سير العمل المناسب لبيئتك وتضبطه بدلاً من إعادة بيع ملفات الغير.'],
      ['ماذا يحدث إذا فشلت خطوة أو تطلبت موافقة؟','حدد الاستثناءات وإعادة المحاولة والتنبيهات ونقاط الموافقة البشرية. يتم الاتفاق على معالجة الأخطاء والسجلات ومتطلبات التراجع واختبارها للعملية المحددة.'],
      ['هل أحتاج إلى استضافة أو صيانة مستمرة؟','تعتمد خيارات السحابة أو الاستضافة الذاتية على أدواتك ومتطلباتك. يتم الاتفاق على الوصول ورسوم المزود والمراقبة والصيانة بشكل منفصل قبل التنفيذ.'],
    ],
    zh:[
      ['工作流自动化能处理哪些流程？','从有明确结果的重复流程开始，如线索分配、报告、文档处理或内部提醒。构建前确定触发器、规则、输入和目标。'],
      ['能连接我现有的应用程序吗？','列出所用的 CRM、电子邮件、表单、数据库及其他工具。连接取决于可用 API、凭据和权限，这些在确定范围时审核。'],
      ['这些 n8n 工作流可以直接下载吗？','产品说明的是实施概念；如借鉴外部参考，会注明来源。YS 为你的环境规划及配置适合的工作流，而非转售第三方文件。'],
      ['如果某一步失败或需要审批怎么办？','在需求中标明异常、重试、提醒和人工审批环节。错误处理、日志及回滚需求按具体流程约定并测试。'],
      ['需要托管或持续维护吗？','云端或自托管选项取决于工具和需求。访问权限、服务商费用、监控及维护在实施前另行约定。'],
    ],
    'zh-TW':[
      ['工作流程自動化能處理哪些流程？','從有明確結果的重複流程開始，如名單分派、報表、文件處理或內部提醒。建置前確定觸發器、規則、輸入和目標。'],
      ['能連接我現有的應用程式嗎？','列出所用的 CRM、電子郵件、表單、資料庫及其他工具。連線取決於可用 API、憑證和權限，這些在確定範圍時審查。'],
      ['這些 n8n 工作流程可以直接下載嗎？','產品說明的是實作概念；如借鑑外部參考，會註明來源。YS 為你的環境規劃及設定合適的工作流程，而非轉售第三方檔案。'],
      ['如果某一步失敗或需要核准怎麼辦？','在需求中標明例外、重試、提醒和人工核准環節。錯誤處理、記錄及回復需求依具體流程約定並測試。'],
      ['需要主機或持續維護嗎？','雲端或自架主機選項取決於工具和需求。存取權限、服務商費用、監控及維護在實作前另行約定。'],
    ],
  },
  platform:{
    en:[
      ['What is the difference between a platform and a website?','A website primarily presents information to visitors. A platform or web app supports ongoing work with dedicated user flows, data and interactions; the required capabilities are agreed in the scope.'],
      ['Can we start with a prototype or MVP?','Yes. Define the main user, core task and first release requirements. A clickable prototype or a working first release with agreed features can be planned as a separate project path.'],
      ['Can a platform include dashboards, accounts and access roles?','Tell us what people need to see and do, and who should have access. Screens, authentication, user roles, data permissions and reports are scoped to those needs.'],
      ['Can I integrate existing systems or migrate data?','List the existing databases, APIs and services. Migration, validation, security and integration constraints are reviewed separately before the implementation estimate is agreed.'],
      ['How are launch, hosting and future changes handled?','Agree on the target environments, testing and acceptance criteria, deployment responsibilities, hosting costs and ongoing support requirements before implementation.'],
    ],
    fa:[
      ['پلتفرم با وب‌سایت چه تفاوتی دارد؟','وب‌سایت عمدتاً اطلاعات را به بازدیدکننده نمایش می‌دهد. پلتفرم یا وب‌اپلیکیشن با مسیر کاربر، داده و تعامل اختصاصی، بخشی از عملیات مستمر را پشتیبانی می‌کند؛ قابلیت‌های لازم در محدوده پروژه توافق می‌شوند.'],
      ['می‌توانیم با پروتوتایپ یا MVP شروع کنیم؟','بله. کاربر اصلی، وظیفه کلیدی و نیازهای نسخه اول را مشخص کنید. نمونه تعاملی یا نسخه اولیه قابل‌استفاده با امکانات توافق‌شده، مسیر اجرایی جداگانه‌ای محسوب می‌شود.'],
      ['پلتفرم می‌تواند داشبورد، حساب کاربری و نقش دسترسی داشته باشد؟','بگویید کاربران چه چیزی باید ببینند، چه کاری انجام دهند و چه کسانی دسترسی داشته باشند. صفحات، احراز هویت، نقش‌ها، مجوز داده و گزارش‌ها متناسب با نیازها طراحی می‌شوند.'],
      ['می‌توانم سیستم‌های موجود را یکپارچه کنم یا داده منتقل کنم؟','پایگاه داده، API و سرویس‌های فعلی را مشخص کنید. مهاجرت داده، اعتبارسنجی، امنیت و محدودیت‌های اتصال جداگانه و پیش از توافق برآورد پیاده‌سازی بررسی می‌شوند.'],
      ['راه‌اندازی، میزبانی و تغییرات آینده چطور مدیریت می‌شوند؟','محیط‌های هدف، تست و معیار پذیرش، مسئولیت انتشار، هزینه میزبانی و نیازهای پشتیبانی مستمر را پیش از پیاده‌سازی تعیین و توافق می‌کنیم.'],
    ],
    es:[
      ['¿En qué se diferencia una plataforma de un sitio web?','Un sitio muestra principalmente información a visitantes. Una plataforma o app web apoya operaciones continuas con recorridos de usuario, datos e interacciones específicos; las capacidades necesarias se acuerdan en el alcance.'],
      ['¿Podemos empezar por un prototipo o MVP?','Sí. Define el usuario principal, tarea central y necesidades de la primera versión. Un prototipo interactivo o una primera versión funcional con prestaciones acordadas pueden plantearse como rutas distintas.'],
      ['¿Puede incluir paneles, cuentas y roles de acceso?','Indica lo que las personas deben ver y hacer y quién debe tener acceso. Pantallas, autenticación, roles, permisos de datos e informes se definen según esas necesidades.'],
      ['¿Puedo integrar sistemas existentes o migrar datos?','Enumera bases de datos, API y servicios actuales. Migración, validación, seguridad y limitaciones de integración se revisan antes de acordar el presupuesto de implementación.'],
      ['¿Cómo se gestionan lanzamiento, alojamiento y cambios futuros?','Antes de implementar se acuerdan los entornos objetivo, pruebas y aceptación, responsabilidades de despliegue, costes de alojamiento y necesidades de soporte continuo.'],
    ],
    de:[
      ['Was unterscheidet eine Plattform von einer Website?','Eine Website zeigt Besuchern vor allem Informationen. Eine Plattform oder Web-App unterstützt laufende Arbeit mit eigenen Benutzerabläufen, Daten und Interaktionen; erforderliche Funktionen werden im Umfang vereinbart.'],
      ['Können wir mit einem Prototyp oder MVP beginnen?','Ja. Definieren Sie die Hauptnutzer, Kernaufgabe und Anforderungen der ersten Version. Ein interaktiver Prototyp oder eine funktionsfähige Erstversion mit vereinbarten Funktionen sind unterschiedliche Projektwege.'],
      ['Kann die Plattform Dashboards, Konten und Zugriffsrollen enthalten?','Beschreiben Sie, was Personen sehen und tun sollen und wer Zugriff braucht. Ansichten, Authentifizierung, Rollen, Datenrechte und Berichte werden entsprechend geplant.'],
      ['Kann ich bestehende Systeme integrieren oder Daten migrieren?','Nennen Sie vorhandene Datenbanken, APIs und Dienste. Migration, Validierung, Sicherheit und Integrationsgrenzen werden vor der Vereinbarung der Umsetzungsschätzung separat geprüft.'],
      ['Wie erfolgen Start, Hosting und spätere Änderungen?','Zielumgebungen, Tests und Abnahmekriterien, Deployment-Verantwortung, Hostingkosten und laufender Support werden vor der Umsetzung vereinbart.'],
    ],
    ar:[
      ['ما الفرق بين المنصة والموقع الإلكتروني؟','يعرض الموقع المعلومات للزوار بشكل أساسي. تدعم المنصة أو تطبيق الويب الأعمال المستمرة بتدفقات مستخدم وبيانات وتفاعلات مخصصة؛ ويتم الاتفاق على القدرات المطلوبة في النطاق.'],
      ['هل يمكن البدء بنموذج أولي أو MVP؟','نعم. حدد المستخدم الرئيسي والمهمة الأساسية ومتطلبات الإصدار الأول. يمكن التخطيط لنموذج تفاعلي أو إصدار أول عامل بميزات متفق عليها كمسارات مشروع مختلفة.'],
      ['هل يمكن أن تشمل المنصة لوحات معلومات وحسابات وأدوار وصول؟','حدد ما يجب أن يراه المستخدمون ويفعلوه ومن يحتاج إلى الوصول. تُحدد الشاشات والمصادقة والأدوار وصلاحيات البيانات والتقارير حسب هذه الاحتياجات.'],
      ['هل يمكن دمج الأنظمة الحالية أو ترحيل البيانات؟','اذكر قواعد البيانات وواجهات API والخدمات الحالية. تتم مراجعة الترحيل والتحقق والأمان وقيود التكامل بشكل منفصل قبل الاتفاق على تقدير التنفيذ.'],
      ['كيف تتم إدارة الإطلاق والاستضافة والتغييرات المستقبلية؟','يتم الاتفاق قبل التنفيذ على البيئات المستهدفة والاختبارات ومعايير القبول ومسؤوليات النشر وتكاليف الاستضافة ومتطلبات الدعم المستمر.'],
    ],
    zh:[
      ['平台与网站有什么区别？','网站主要向访客展示信息。平台或 Web 应用通过独立用户流程、数据和交互支持持续业务；所需功能在项目范围内约定。'],
      ['可以从原型或 MVP 开始吗？','可以。确定主要用户、核心任务和首发需求。交互原型或具备约定功能的可用首版可以规划为不同项目路径。'],
      ['平台可以包含仪表板、账户和访问角色吗？','说明用户需查看、执行什么以及谁需要访问权限。页面、身份验证、角色、数据权限及报表按需求规划。'],
      ['可以集成现有系统或迁移数据吗？','列出数据库、API 和现有服务。迁移、验证、安全及集成限制在确认实施估算前独立审核。'],
      ['上线、托管及后续更改如何处理？','实施前约定目标环境、测试及验收标准、部署职责、托管费用和持续支持需求。'],
    ],
    'zh-TW':[
      ['平台與網站有什麼區別？','網站主要向訪客展示資訊。平台或 Web 應用透過獨立使用者流程、資料和互動支援持續業務；所需功能在專案範圍內約定。'],
      ['可以從原型或 MVP 開始嗎？','可以。確定主要使用者、核心任務和首發需求。互動原型或具備約定功能的可用首版可以規劃為不同專案路徑。'],
      ['平台可以包含儀表板、帳戶和存取角色嗎？','說明使用者需檢視、執行什麼以及誰需要存取權限。頁面、身分驗證、角色、資料權限及報表依需求規劃。'],
      ['可以整合現有系統或移轉資料嗎？','列出資料庫、API 和現有服務。移轉、驗證、安全及整合限制在確認實作估算前獨立審查。'],
      ['上線、主機及後續更改如何處理？','實作前約定目標環境、測試及驗收標準、部署職責、主機費用和持續支援需求。'],
    ],
  },
};
function storeFaqEntries(key) {
  return referenceText(storeFaqCopy[key] || storeFaqCopy.General);
}
function storeFaqFullLabel(key) {
  return key==='General' ? referenceText(storeFaqUi.General) : familyLabel(key);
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
  const tabs = standalone ? storeFaqTabs : ['General','Framer','Webflow','Figma'];
  if (!tabs.includes(faq)) faq='General';
  const intro = standalone
    ? offeringLabel('storeFaqIntro')
    : t('A little clarity before you start.','قبل از شروع، کمی شفاف‌تر ببینید.');
  const buttons = tabs.map((key,i) => {
    const label = standalone ? storeFaqFullLabel(key) : key === 'General' ? t('General','عمومی') : key;
    const visible = standalone ? `<span class="market-faq-label-full">${esc(label)}</span><span class="market-faq-label-short" aria-hidden="true">${esc(referenceText(storeFaqShort[key]))}</span><span class="market-faq-label-compact" aria-hidden="true">${esc(referenceText(storeFaqCompact[key]))}</span>` : esc(label);
    return `<button type="button" role="tab" id="faq-tab-${i}" aria-controls="market-faq-panel" aria-label="${esc(label)}" aria-selected="${faq===key}" tabindex="${faq===key?0:-1}" data-faq-tab="${key}">${visible}</button>`;
  }).join('');
  const title=standalone?referenceText(storeFaqUi.title):t('Frequently Asked Questions','پرسش‌های متداول');
  const categoryLabel=standalone?referenceText(storeFaqUi.category):t('Question category','دسته پرسش‌ها');
  return `<section class="market-faq ys-reveal"><header><h2>${esc(title)}</h2><p>${esc(intro)}</p></header><div><div class="${standalone ? 'market-faq-switch connect-switch' : 'faq-tabs'}" role="tablist" aria-label="${esc(categoryLabel)}">${standalone ? '<span class="connect-lens" aria-hidden="true"></span>' : ''}${buttons}</div><div id="market-faq-panel" role="tabpanel" aria-labelledby="faq-tab-${tabs.indexOf(faq)}">${standalone ? '' : faqRows(faqEntries())}</div></div></section>`;
}
function faqEntries() {
  if (standalone) return storeFaqEntries(faq);
  const items = faqItems();
  if (faq === 'General') return items;
  return [[t(`Why choose ${faq}?`,`چرا ${faq}؟`),t(`${faq} products have their platform clearly listed on the product page. Filter the catalog to see this collection, and check the editable files before ordering.`,`پلتفرم ${faq} در صفحه محصول مشخص شده است. برای دیدن این مجموعه، از فیلتر پلتفرم استفاده کنید و قبل از سفارش فایل قابل ویرایش را بررسی کنید.`)],...items.slice(1,5)];
}
function faqRows(items){return items.map(([q,a],i)=>`<details class="market-question" name="market-questions" ${i===0?'open':''}><summary><span class="market-question-number">${i+1}.</span>${esc(q)}<b aria-hidden="true">+</b></summary><div><p>${esc(a)}</p></div></details>`).join('');}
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

// The catalog's editorial shelves and focused category views share the same product records.
// Facets are derived from existing records, not guessed integrations, prices or sales counts.
const storyWords = {
  websiteView:['Explore websites','دیدن وب‌سایت‌ها','Explorar sitios web','Websites entdecken','استكشف المواقع','探索网站','探索網站'],
  agentView:['Explore AI agents','دیدن ایجنت‌ها','Explorar agentes IA','KI-Agenten entdecken','استكشف وكلاء الذكاء الاصطناعي','探索智能体','探索智慧代理'],
  automationView:['Explore workflows','دیدن گردش‌کارها','Explorar flujos','Workflows entdecken','استكشف سير العمل','探索工作流','探索工作流程'],
  platformView:['Explore platforms','دیدن پلتفرم‌ها','Explorar plataformas','Plattformen entdecken','استكشف المنصات','探索平台','探索平台'],
  explore:['Explore {count} products','مشاهدهٔ {count} محصول','Explora {count} productos','{count} Produkte entdecken','استكشف {count} منتجًا','探索 {count} 件产品','探索 {count} 件產品'],
  viewCount:['{visible} of {count} products','{visible} از {count} محصول','{visible} de {count} productos','{visible} von {count} Produkten','{visible} من {count} منتج','{visible} / {count} 件产品','{visible} / {count} 件產品'],
  websiteSearch:['Search websites, SaaS, storefronts…','جست‌وجوی وب‌سایت، نرم‌افزار، فروشگاه…','Buscar sitios, SaaS, tiendas…','Websites, SaaS, Shops suchen…','ابحث عن المواقع والمتاجر…','搜索网站、SaaS、网店…','搜尋網站、SaaS、網店…'],
  agentSearch:['Search agents, sales, support…','جست‌وجوی ایجنت، فروش، پشتیبانی…','Buscar agentes, ventas, soporte…','Agenten, Vertrieb, Support suchen…','ابحث عن وكلاء ومبيعات ودعم…','搜索智能体、销售、支持…','搜尋智慧代理、銷售、支援…'],
  automationSearch:['Search workflows, CRM, email…','جست‌وجوی گردش‌کار، CRM، ایمیل…','Buscar flujos, CRM, correo…','Workflows, CRM, E-Mail suchen…','ابحث عن سير العمل والبريد…','搜索工作流、CRM、邮件…','搜尋工作流程、CRM、郵件…'],
  platformSearch:['Search platforms, CRM, dashboards…','جست‌وجوی پلتفرم، CRM، داشبورد…','Buscar plataformas, CRM, paneles…','Plattformen, CRM, Dashboards suchen…','ابحث عن المنصات ولوحات المعلومات…','搜索平台、CRM、仪表板…','搜尋平台、CRM、儀表板…'],
  sector:['Website sector','حوزه وب‌سایت','Sector del sitio web','Website-Branche','قطاع الموقع','网站行业','網站產業'],
  layout:['Layout type','نوع چیدمان','Tipo de diseño','Layout-Typ','نوع التخطيط','页面布局','頁面版型'],
  reference:['Reference platform','پلتفرم مرجع','Plataforma de referencia','Referenzplattform','المنصة المرجعية','参考平台','參考平台'],
  usecase:['Use case','کاربرد','Caso de uso','Anwendungsfall','حالة الاستخدام','使用场景','使用情境'],
  integration:['Integration','یکپارچه‌سازی','Integración','Anbindung','التكامل','集成','整合'],
  process:['Business process','فرایند کسب‌وکار','Proceso de negocio','Geschäftsprozess','العملية التجارية','业务流程','業務流程'],
  apps:['Connected apps','ابزارهای متصل','Aplicaciones conectadas','Verbundene Apps','التطبيقات المتصلة','连接应用','連接應用程式'],
  producttype:['Product type','نوع محصول','Tipo de producto','Produkttyp','نوع المنتج','产品类型','產品類型'],
  business:['Business function','بخش کسب‌وکار','Función empresarial','Unternehmensfunktion','الوظيفة التجارية','业务职能','業務職能'],
  price:['Starting price','قیمت اولیه','Precio inicial','Startpreis','السعر المبدئي','起始价格','起始價格'],
  all:['All','همه','Todos','Alle','الكل','全部','全部'],
  clear:['Clear filters','حذف فیلترها','Borrar filtros','Filter löschen','مسح التصفيات','清除筛选','清除篩選'],
  more:['Load more','نمایش محصولات بیشتر','Cargar más','Mehr laden','تحميل المزيد','加载更多','載入更多'],
  empty:['No matching products','محصولی یافت نشد','No hay productos coincidentes','Keine passenden Produkte','لا توجد منتجات مطابقة','没有匹配产品','沒有符合的產品'],
  tryAgain:['Try another search or clear the filters.','جست‌وجوی دیگری امتحان کنید یا فیلترها را حذف کنید.','Prueba otra búsqueda o borra los filtros.','Andere Suche versuchen oder Filter löschen.','جرّب بحثًا آخر أو امسح التصفيات.','尝试其他搜索或清除筛选。','嘗試其他搜尋或清除篩選。'],
  kai:['Ask Kai','از کای بپرسید','Pregunta a Kai','Kai fragen','اسأل كاي','咨询 Kai','詢問 Kai'],
  recommended:['Recommended','پیشنهاد شده','Recomendado','Empfohlen','موصى به','推荐','推薦'],
  featured:['Featured','منتخب','Destacado','Ausgewählt','مميز','精选','精選'],
  sort:['Sort by','مرتب‌سازی','Ordenar por','Sortieren nach','الترتيب حسب','排序','排序'],
  low:['Price: low to high','قیمت: کم به زیاد','Precio: de menor a mayor','Preis: aufsteigend','السعر: من الأقل إلى الأعلى','价格：从低到高','價格：從低到高'],
  high:['Price: high to low','قیمت: زیاد به کم','Precio: de mayor a menor','Preis: absteigend','السعر: من الأعلى إلى الأقل','价格：从高到低','價格：從高到低'],
  az:['Name: A–Z','نام: الف تا ی','Nombre: A–Z','Name: A–Z','الاسم: أبجديًا','按名称','依名稱'],
  under:['Under {price}','کمتر از {price}','Menos de {price}','Unter {price}','أقل من {price}','低于 {price}','低於 {price}'],
  over:['Over {price}','بیشتر از {price}','Más de {price}','Über {price}','أكثر من {price}','高于 {price}','高於 {price}'],
  quote:['By quote','براساس برآورد','A consultar','Auf Anfrage','حسب عرض السعر','按报价','依報價'],
  multipage:['Multipage','چندصفحه‌ای','Varias páginas','Mehrseitig','متعدد الصفحات','多页面','多頁面'],
  singlepage:['Single page','تک‌صفحه‌ای','Una página','Einseitig','صفحة واحدة','单页面','單頁面'],
  service:['Services','خدمات','Servicios','Dienstleistungen','الخدمات','服务','服務'],
  commerce:['E-commerce','فروشگاهی','Comercio electrónico','E-Commerce','التجارة الإلكترونية','电子商务','電子商務'],
  saas:['SaaS','نرم‌افزار به‌عنوان خدمت','SaaS','SaaS','برمجيات كخدمة','SaaS','SaaS'],
  crm:['CRM','CRM','CRM','CRM','CRM','CRM','CRM'],
  helpdesk:['Help desk','مرکز پشتیبانی','Mesa de ayuda','Helpdesk','مكتب المساعدة','服务台','服務台'],
  documents:['Documents','اسناد','Documentos','Dokumente','المستندات','文档','文件'],
  calendars:['Calendars','تقویم‌ها','Calendarios','Kalender','التقويمات','日历','行事曆'],
  content:['Content sources','منابع محتوا','Fuentes de contenido','Inhaltsquellen','مصادر المحتوى','内容源','內容來源'],
  research:['Research sources','منابع تحقیق','Fuentes de investigación','Recherchequellen','مصادر البحث','研究资料源','研究來源'],
  intake:['Intake channels','کانال‌های ورودی','Canales de entrada','Eingangskanäle','قنوات الإدخال','受理渠道','受理管道'],
  inventory:['Inventory systems','سیستم‌های موجودی','Sistemas de inventario','Inventarsysteme','أنظمة المخزون','库存系统','庫存系統'],
  data:['Data sources','منابع داده','Fuentes de datos','Datenquellen','مصادر البيانات','数据源','資料來源'],
  email:['Email','ایمیل','Correo electrónico','E-Mail','البريد الإلكتروني','电子邮件','電子郵件'],
  accounting:['Accounting','حسابداری','Contabilidad','Buchhaltung','المحاسبة','会计系统','會計系統'],
  sales:['Sales','فروش','Ventas','Vertrieb','المبيعات','销售','銷售'],
  operations:['Operations','عملیات','Operaciones','Betrieb','العمليات','运营','營運'],
  analytics:['Analytics','تحلیل داده','Analítica','Analysen','التحليلات','数据分析','資料分析'],
  client:['Client services','خدمات مشتریان','Servicios al cliente','Kundenservice','خدمات العملاء','客户服务','客戶服務'],
  commerceFunction:['Commerce','تجارت','Comercio','Handel','التجارة','商业','商業'],
};
const storyLangs=['en','fa','es','de','ar','zh','zh-TW'];
const storyWord=key=>storyWords[key]?.[Math.max(0,storyLangs.indexOf(referenceLanguage()))] ?? key;
const storyIcons={
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="m14 6-6 6 6 6M8 12h13"/>',chev:'<path d="m7 9 5 5 5-5"/>',
  website:'<rect x="3" y="4" width="18" height="15" rx="3"/><path d="M3 8h18M6 6h.01M9 6h.01"/>',
  agent:'<path d="M12 3v3m-3-3h6"/><rect x="4" y="7" width="16" height="13" rx="4"/><path d="M8 12h.01m8 0h.01M8 16h8"/>',
  automation:'<rect x="3" y="3" width="6" height="6" rx="2"/><rect x="15" y="15" width="6" height="6" rx="2"/><path d="M9 6h4a4 4 0 0 1 4 4v5M15 12l2 3 2-3"/>',
  platform:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 3v18m0-11h11"/>',
  recommended:'<path d="m5 12 4 4L19 6"/>',featured:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4 4"/>',category:filterIcons.category,layout:filterIcons.type,
  tools:'<path d="M9 3v6m6-6v6M6 9h12v4a6 6 0 0 1-12 0ZM12 19v3"/>',
  money:'<circle cx="12" cy="12" r="9"/><path d="M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v12"/>',
  sort:'<path d="M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4"/>',spark:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"/>'
};
const storyIcon=key=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+storyIcons[key]+'</svg>';
// Existing editorial spotlight explicitly identifies these two products; no claim of sales, popularity or recency.
const storyStatus=item=>item.id==='framer-carina'?'featured':item.id==='framer-nouva'?'recommended':'';
// Integration categories come from the corresponding product's approved body and scope.
const storyAgentIntegrations={
  'agent-sales-qualification':['crm','intake'],'agent-customer-support':['helpdesk','documents'],
  'agent-invoice-processing':['documents','accounting'],'agent-knowledge-assistant':['documents'],
  'agent-scheduling-coordinator':['calendars'],'agent-content-studio':['content'],
  'agent-research-assistant':['research'],'agent-client-onboarding':['intake','documents'],
  'agent-inventory-assistant':['inventory'],'agent-reporting-insights':['data'],
  'agent-inbox-assistant':['email'],'agent-localization-assistant':['content']
};
const storyPlatformFunctions={
  'ys-platform-sales-crm':['sales'],'ys-platform-appointments':['operations','client'],'ys-platform-inventory':['operations'],
  'ys-platform-analytics':['analytics'],'ys-platform-client-workspace':['client'],'ys-platform-support-desk':['client','operations'],
  'ys-platform-local-menu':['commerceFunction'],'ys-platform-b2b-orders':['commerceFunction','sales']
};
const storyFieldMap={
  website:[['sector','category'],['layout','layout'],['reference','website']],
  agent:[['usecase','category'],['integration','tools'],['price','money']],
  automation:[['process','category'],['apps','tools'],['price','money']],
  platform:[['producttype','category'],['business','layout'],['price','money']],
};
const storyPrices={agent:[2500,4000],automation:[1500,2500],platform:[4000,6500]};
const storyItems=key=>key==='website'?displayedCatalog:offeringCatalog().filter(item=>item.category===key);
const storyId=key=>key==='website'?'market-catalog':projectCategories.find(x=>x.key===key).target;
const storyGroupLabel=kind=>categorySettings.get(kind)||({SaaS:storyWord('saas'),Service:storyWord('service'),'E-Commerce':storyWord('commerce')}[kind]||filterLabel(kind));
function storyFacetValues(item,key){
  const family=productFamily(item);
  const localNiche=item.niche&&referenceText(item.niche);
  const niche=item.niche?.en||item.category||'';
  if(key==='sector'){
    const group=item.categoryId||item.category;
    return [
      ...(group?[['group:'+group,item.categoryLabel||storyGroupLabel(group)]]:[]),
      ...(niche&&!item.categoryLabel?[['sector:'+niche,localNiche||niche]]:[])
    ];
  }
  if(key==='layout')return item.type?[[item.type,item.type==='Multipage'?storyWord('multipage'):item.type==='Single page'?storyWord('singlepage'):filterLabel(item.type)]]:[];
  if(key==='reference')return item.platform?[[item.platform,item.platform]]:[];
  if(['usecase','process','producttype'].includes(key))return niche?[[niche,localNiche||niche]]:[];
  if(key==='integration')return (storyAgentIntegrations[item.id]||[]).map(value=>[value,storyWord(value)]);
  if(key==='apps')return (item.integrations||[]).map(value=>[value,value]);
  if(key==='business')return (storyPlatformFunctions[item.id]||[]).map(value=>[value,storyWord(value)]);
  if(key==='price'){
    const [a,b]=storyPrices[family]||[];
    if(!Number.isFinite(item.startingPrice)||!a)return [['quote',storyWord('quote')]];
    return item.startingPrice<a?[['under',storyWord('under').replace('{price}',formatPrice(a))]]:item.startingPrice<=b?
      [['middle',formatPrice(a)+' – '+formatPrice(b)]]:[['over',storyWord('over').replace('{price}',formatPrice(b))]];
  }
  return [];
}
function storyFacetOptions(items,key){
  const options=new Map(items.flatMap(item=>storyFacetValues(item,key)));
  const entries=[...options];
  if(key==='price')return ['under','middle','over','quote'].filter(x=>options.has(x)).map(x=>[x,options.get(x)]);
  return entries.sort((a,b)=>a[1].localeCompare(b[1],referenceLanguage()));
}
function storyMatches(items,key,state){
  const term=searchKey(state.query.trim());
  const matches=items.filter(item=>{
    if(!storyFieldMap[key].every(([field])=>!state.filters[field]||storyFacetValues(item,field).some(([value])=>value===state.filters[field])))return false;
    const tokens=[item.name,item.category,item.platform,item.type,item.creator,item.niche?.en,item.niche&&referenceText(item.niche),item.categoryLabel,item.summary,item.body,
      ...(item.includes||[]),...storyFieldMap[key].flatMap(([field])=>storyFacetValues(item,field).flat())];
    return searchKey(tokens.filter(Boolean).join(' ')).includes(term);
  });
  const priceValue=item=>Number.isFinite(item.startingPrice)?item.startingPrice:null;
  if(state.sort==='low'||state.sort==='high')matches.sort((a,b)=>{
    const x=priceValue(a),y=priceValue(b);
    if(x===null||y===null)return x===y?0:x===null?1:-1;
    return state.sort==='low'?x-y:y-x;
  });
  else if(state.sort==='az')matches.sort((a,b)=>a.name.localeCompare(b.name,referenceLanguage()));
  return matches;
}
const storyFresh=()=>({query:'',filters:{},sort:'recommended',limit:catalogPageSize});
let storyMode='',storyStates={},storySnapshots=new Map();
const storySignature=item=>JSON.stringify([item.id,item.name,item.category,item.categoryLabel,item.niche,item.image,item.alt,item.startingPrice,item.price,item.inquiry,item.external,item.offering,item.summary,item.type]);
function storyMenu(key,field,iconName,items,selected='',isSort=false){
  const label=storyWord(field);
  const options=isSort?[['recommended',storyWord('recommended')],['low',storyWord('low')],['high',storyWord('high')],['az',storyWord('az')]]:[['',storyWord('all')],...storyFacetOptions(items,field)];
  const current=options.find(([value])=>value===selected);
  const text=isSort?current?.[1]||storyWord('recommended'):selected&&current?current[1]:label;
  return '<details class="story-filter market-filter'+(isSort?' story-sort':'')+'" data-story-filter="'+field+'"><summary class="story-lens market-glass-surface" aria-label="'+esc(label)+'">'+storyIcon(iconName)+'<span data-story-filter-label>'+esc(text)+'</span><span class="story-chevron">'+storyIcon('chev')+'</span></summary><div class="story-menu market-glass-surface">'+options.map(([value,option])=>'<button type="button" data-story-option="'+esc(value)+'" aria-pressed="'+(value===selected)+'"><span>'+esc(option)+'</span><span class="story-check" aria-hidden="true">✓</span></button>').join('')+'</div></details>';
}
function storyFilterMarkup(key,items,state){
  return '<div class="story-filter-set"><label class="story-lens story-search market-glass-surface">'+storyIcon('search')+'<span class="sr-only">'+esc(storyWord(key+'Search'))+'</span><input type="search" data-story-search value="'+esc(state.query)+'" placeholder="'+esc(storyWord(key+'Search'))+'" autocomplete="off"></label>'+
    storyFieldMap[key].map(([field,iconName])=>storyMenu(key,field,iconName,items,state.filters[field]||'')).join('')+
    '</div><div class="story-results"><div class="story-results-left"><span data-story-count role="status"'+(key==='website'?' id="market-count"':' data-offer-count')+'></span><span class="story-active-filters" data-story-chips></span><button type="button" class="story-back" data-story-clear hidden>'+esc(storyWord('clear'))+'</button></div>'+storyMenu(key,'sort','sort',items,state.sort,true)+'</div>';
}
function storyKaiButton(key,hidden=true){
  const cast=window.CloudCompanions,kai=cast?.cast.find(character=>character.id==='kai');
  const avatar=kai?cast.character(kai,'/design-system/cloud-companions/assets/').replace('0 0 320 310','0 22 320 220'):'<img src="/design-system/cloud-companions/assets/kai.webp" alt="" width="30" height="30">';
  return '<button type="button" class="story-kai av-pill av-ask-service" data-ask-kai-category="'+key+'" aria-haspopup="dialog"'+(hidden?' hidden':'')+'><span class="av-ask-avatar" aria-hidden="true">'+avatar+'</span><span>'+esc(storyWord('kai'))+'</span></button>';
}
function storyPanelMarkup(key){
  const items=storyItems(key),id=storyId(key),count=items.length;
  return '<section class="market-catalog story-panel'+(key==='website'?'':' market-offering-catalog')+'" id="'+id+'" data-story-family="'+key+'"'+(key==='website'?'':' data-offering-category="'+key+'"')+' data-story-mode="overview" tabindex="-1" aria-labelledby="'+id+'-title">'+
    '<div class="story-ui"><button type="button" class="story-back" data-story-back hidden>'+storyIcon('back')+esc(catalogLabel('all'))+'</button><div class="story-header"><div class="story-title"><h2 id="'+id+'-title">'+esc(familyLabel(key))+'</h2><p data-story-title-count>'+esc(storyWord('explore').replace('{count}',formatNumber(count)))+'</p></div>'+
    '<button type="button" class="story-view entry-store market-glass-surface" data-story-view="'+key+'" aria-controls="'+id+'" aria-label="'+esc(storyWord(key+'View')+' · '+countLabel(count))+'"><span class="story-view-copy"><span class="story-view-label">'+esc(storyWord(key+'View'))+'</span> <span class="story-n" data-story-view-count>'+formatNumber(count)+'</span></span></button>'+
    storyKaiButton(key)+'</div>'+
    '<div data-story-controls hidden>'+storyFilterMarkup(key,items,storyFresh())+'</div></div>'+
    '<div class="market-grid"'+(key==='website'?' id="market-grid"':' data-offer-grid')+'>'+items.map((item,index)=>card(item,index,index>=3)).join('')+
    '<div class="market-empty story-empty" data-story-empty hidden><h2>'+esc(storyWord('empty'))+'</h2><p>'+esc(storyWord('tryAgain'))+'</p><button type="button" class="story-lens market-glass-surface" data-story-clear>'+esc(storyWord('clear'))+'</button></div></div>'+
    '<div class="story-more market-catalog-action" hidden><button type="button" class="story-lens market-glass-surface" data-story-more>'+esc(storyWord('more'))+storyIcon('arrow')+'</button></div></section>';
}
function storyRefreshMenus(panel,key,items,state){
  const controls=panel.querySelector('[data-story-controls]');
  // Rebuild only affected option lists when the CMS changes. Keep the search input and its focus.
  for(const [field,icon] of storyFieldMap[key]){
    const options=storyFacetOptions(items,field);
    if(state.filters[field]&&!options.some(([value])=>value===state.filters[field]))delete state.filters[field];
    const current=controls.querySelector('[data-story-filter="'+field+'"]');
    const template=document.createElement('template');template.innerHTML=storyMenu(key,field,icon,items,state.filters[field]||'');
    const next=template.content.firstElementChild;
    const menu=current.querySelector('.story-menu');
    const focused=menu.contains(document.activeElement)?document.activeElement.dataset.storyOption:undefined;
    const previousButtons=[...menu.querySelectorAll('button')],nextButtons=[...next.querySelectorAll('.story-menu button')];
    const signature=buttons=>buttons.map(node=>node.dataset.storyOption+'|'+node.firstElementChild.textContent).join('\n');
    if(signature(previousButtons)===signature(nextButtons))continue;
    previousButtons.forEach(node=>node.remove());menu.prepend(...nextButtons);
    if(focused!==undefined)([...menu.querySelectorAll('[data-story-option]')].find(x=>x.dataset.storyOption===focused)||current.querySelector('summary')).focus({preventScroll:true});
  }
}
function storyRenderPanel(panel,key,mode,items=storyItems(key)){
  const state=storyStates[key]??=storyFresh();
  const focus=mode===key;
  panel.hidden=Boolean(mode&&!focus);
  panel.dataset.storyMode=focus?'focus':'overview';
  const controls=panel.querySelector('[data-story-controls]');
  controls.hidden=!focus;
  if(!focus)controls.querySelectorAll('details[open]').forEach(node=>node.open=false);
  panel.querySelector('[data-story-back]').hidden=!focus;
  const viewAction=panel.querySelector('[data-story-view]');
  viewAction.hidden=focus;
  panel.querySelector('[data-ask-kai-category]').hidden=!focus;
  panel.querySelector('[data-story-view-count]').textContent=formatNumber(items.length);
  viewAction.setAttribute('aria-label',storyWord(key+'View')+' · '+countLabel(items.length));
  panel.querySelector('[data-story-title-count]').textContent=focus?countLabel(items.length):storyWord('explore').replace('{count}',formatNumber(items.length));
  const matches=focus?storyMatches(items,key,state):items;
  const limit=focus?state.limit:3, shown=new Set(matches.slice(0,limit).map(item=>item.id));
  const grid=panel.querySelector('.market-grid'),cards=[...grid.querySelectorAll('[data-store-product]')];
  const empty=grid.querySelector('[data-story-empty]');
  const byId=new Map(cards.map(node=>[node.dataset.storeProduct,node]));
  const previouslyVisible=new Set(cards.filter(node=>!node.hidden).map(node=>node.dataset.storeProduct));
  const order=focus?[...matches,...items.filter(x=>!matches.includes(x))]:items;
  const nodes=order.map(item=>byId.get(item.id)).filter(Boolean);
  if(nodes.some((node,index)=>cards[index]!==node))for(const node of nodes)empty.before(node);
  let firstNewCard;
  for(const card of cards){
    const visible=shown.has(card.dataset.storeProduct);
    if(visible&&!previouslyVisible.has(card.dataset.storeProduct)&&!firstNewCard)firstNewCard=card;
    card.hidden=!visible;
  }
  panel.querySelector('.story-more').hidden=!focus||matches.length<=limit;
  empty.hidden=!focus?items.length!==0:matches.length!==0;
  panel.querySelector('[data-story-count]').textContent=matches.length<=limit?countLabel(matches.length):storyWord('viewCount').replace('{visible}',formatNumber(limit)).replace('{count}',formatNumber(matches.length));
  const allValues={...state.filters,sort:state.sort};
  controls.querySelectorAll('[data-story-filter]').forEach(filter=>{
    const field=filter.dataset.storyFilter,selected=allValues[field]||'';
    const options=[...filter.querySelectorAll('[data-story-option]')];
    for(const option of options){const active=option.dataset.storyOption===selected;option.setAttribute('aria-pressed',active);if(active){const label=field==='sort'||selected?option.firstElementChild.textContent:storyWord(field);filter.querySelector('[data-story-filter-label]').textContent=label;filter.querySelector('summary').setAttribute('aria-label',storyWord(field)+(selected?': '+label:''));}}
  });
  const chips=controls.querySelector('[data-story-chips]');
  const nextChips=storyFieldMap[key].flatMap(([field])=>{
    const val=state.filters[field],label=storyFacetOptions(items,field).find(([v])=>v===val)?.[1];
    return val&&label?['<button type="button" class="story-active story-lens market-glass-surface" data-story-remove="'+field+'" aria-label="'+esc(storyWord('clear')+' · '+label)+'">'+esc(label)+' <span aria-hidden="true">×</span></button>']:[];
  }).join('');
  if(chips.dataset.storyRendered!==nextChips){chips.innerHTML=nextChips;chips.dataset.storyRendered=nextChips;}
  controls.querySelector('[data-story-clear]').hidden=!(state.query||Object.values(state.filters).some(Boolean));
  const input=controls.querySelector('[data-story-search]');if(input.value!==state.query)input.value=state.query;
  if(!panel.hidden&&host?.isConnected)mountStoryLenses(host);
  return firstNewCard;
}
function storySyncCards(store){
  for(const panel of store.querySelectorAll('[data-story-family]')){
    const key=panel.dataset.storyFamily,items=storyItems(key),state=storyStates[key]??=storyFresh(),grid=panel.querySelector('.market-grid');
    const existing=new Map([...grid.querySelectorAll('[data-store-product]')].map(node=>[node.dataset.storeProduct,node]));
    const empty=grid.querySelector('[data-story-empty]');
    items.forEach((item,index)=>{
      const old=existing.get(item.id);existing.delete(item.id);
      const signature=storySignature(item),same=old&&storySnapshots.get(item.id)===signature;
      storySnapshots.set(item.id,signature);if(same)return;
      const template=document.createElement('template');template.innerHTML=card(item,index,old?.hidden??true);
      const next=template.content.firstElementChild;
      if(old){if(old.classList.contains('is-visible'))next.classList.add('is-visible');const focusIndex=[...old.querySelectorAll('a')].indexOf(document.activeElement);old.replaceWith(next);if(focusIndex>=0)next.querySelectorAll('a')[focusIndex]?.focus({preventScroll:true});}
      else empty.before(next);
    });
    existing.forEach((node,id)=>{node.remove();storySnapshots.delete(id);});
    storyRefreshMenus(panel,key,items,state);
    storyRenderPanel(panel,key,storyMode,items);
  }
  refreshFamilyCounts(store);
  mountStoryLenses(store);
  observe();
}
let storyGlassMounted=new Map();
// Use the exact Explore Store header action for the four overview CTAs.
function mountStoryViewActions(store) {
  import('/concept-02/glass-action.mjs?v=1').then(({glassActionContent,mountGlassAction})=>{
    if(host!==store||!store.isConnected)return;
    for(const button of store.querySelectorAll('.story-panel [data-story-view]')){
      if(!button.querySelector('.entry-starfield')){
        button.innerHTML=glassActionContent(button.innerHTML,storyIcon(button.dataset.storyView));
      }
      if(storyGlassMounted.has(button)||!button.getClientRects().length)continue;
      // A route may close while the shared component module is mounting.
      let cleanup,disposed=false;
      const stop=()=>{disposed=true;cleanup?.();};
      storyGlassMounted.set(button,stop);
      mountGlassAction(button).then(disposer=>{
        if(disposed||!button.isConnected)disposer?.();
        else cleanup=disposer;
      }).catch(()=>{
        if(storyGlassMounted.get(button)===stop)storyGlassMounted.delete(button);
      });
    }
  }).catch(()=>{});
}
function mountStoryLenses(store) {
  mountStoryViewActions(store);
  import('/concept-02/clear-glass.mjs?v=4').then(({mountClearGlass})=>{
    if(host!==store||!store.isConnected)return;
    for(const [control,cleanup] of storyGlassMounted)if(!control.isConnected){cleanup?.();storyGlassMounted.delete(control);}
    for(const control of store.querySelectorAll('.story-panel :is(.market-card-glass,.market-glass-surface):not([data-story-view])')){
      // Mount the real optical lens only while a control is displayed; off-shelf cards
      // and closed filter menus avoid unnecessary canvas work and ResizeObservers.
      if(storyGlassMounted.has(control)||!control.getClientRects().length)continue;
      storyGlassMounted.set(control,mountClearGlass(control));
    }
  }).catch(()=>{});
}

function storyClick(button){
  const panel=button.closest('[data-story-family]');if(!panel)return false;
  const key=panel.dataset.storyFamily,state=storyStates[key]??=storyFresh();
  if(button.hasAttribute('data-story-view')){selectProjectFamily?.(key,true);return true;}
  if(button.hasAttribute('data-story-back')){selectProjectFamily?.('',true);return true;}
  if(button.hasAttribute('data-story-more')){
    window.dispatchEvent(new Event('yasin-store-scroll-intent'));
    state.limit+=catalogPageSize;
    const next=storyRenderPanel(panel,key,storyMode);observe();
    if(next)moveStoreDestination?.(next,next.querySelector('a'));
    return true;
  }
  if(button.hasAttribute('data-story-clear')){
    state.query='';state.filters={};state.limit=catalogPageSize;
    storyRenderPanel(panel,key,storyMode);observe();panel.querySelector('[data-story-search]').focus({preventScroll:true});return true;
  }
  if(button.hasAttribute('data-story-remove')){
    const field=button.dataset.storyRemove;delete state.filters[field];state.limit=catalogPageSize;
    storyRenderPanel(panel,key,storyMode);observe();panel.querySelector('[data-story-filter="'+field+'"] summary')?.focus({preventScroll:true});return true;
  }
  if(button.hasAttribute('data-story-option')){
    const filter=button.closest('[data-story-filter]'),field=filter.dataset.storyFilter;
    if(field==='sort')state.sort=button.dataset.storyOption;
    else if(button.dataset.storyOption)state.filters[field]=button.dataset.storyOption;
    else delete state.filters[field];
    state.limit=catalogPageSize;storyRenderPanel(panel,key,storyMode);observe();filter.open=false;filter.querySelector('summary').focus({preventScroll:true});return true;
  }
  return false;
}

function projectPathsMarkup() {
  const counts=catalogCounts();
  return `<nav class="market-project-paths" id="project-categories" aria-labelledby="market-paths-title">
    <h2 id="market-paths-title">${t('Product categories','دسته‌بندی محصولات')}</h2>
    <div class="market-project-paths-grid">
      ${projectCategories.map(({key,target}) => `<a class="market-project-path" data-product-category="${key}" href="#${target}">
        <span class="market-category-mascot">${cloudImage(key)}</span>
        <span class="market-category-label">${esc(familyLabel(key))}</span>
        <span class="market-category-count" data-family-count="${key}">${esc(countLabel(counts[key]))}</span>
      </a>`).join('')}
    </div>
  </nav>`;
}
function refreshFamilyCounts(store) {
  const counts=catalogCounts();
  for(const [key,total] of Object.entries(counts)) {
    const count=store.querySelector('[data-family-count="'+key+'"]');
    if(count)count.textContent=countLabel(total);
  }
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

function offeringPanelMarkup({key,target}) {
  const items=offeringCatalog().filter(x=>x.category===key);
  const title=esc(offeringLabel(key)),description=esc(offeringLabel(key+'Intro'));
  return `<section class="market-catalog market-offering-catalog" id="${target}" data-offering-category="${key}" tabindex="-1" aria-labelledby="${target}-title" hidden>
    <div class="market-offering-heading"><div><h2 id="${target}-title">${title}</h2><p>${description}</p></div><button type="button" class="entry-store market-glass-surface market-category-kai" data-ask-kai-category="${key}" aria-haspopup="dialog">${t('Ask Kai for advice','مشاوره از کای')}</button></div>
    <div class="market-offering-search"><label class="market-offering-search-field"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/></svg><span class="sr-only">${esc(offeringLabel('search'))}</span><input data-offer-search type="search" placeholder="${esc(offeringLabel('search'))}" autocomplete="off"></label><button type="button" data-offer-reset hidden>${esc(offeringLabel('reset'))}</button></div>
    <div class="market-results-bar"><span role="status" data-offer-count></span></div>
    <div class="market-grid" data-offer-grid>${items.map((item,i)=>card(item,i,true)).join('')}<div class="market-empty" data-offer-empty hidden><h2>${esc(offeringLabel('empty'))}</h2></div></div>
    <div class="market-catalog-action" data-offer-action><div class="minimal-work-contact"><button class="entry-contact market-load-more" type="button" data-offer-more><span>${esc(offeringLabel('more'))}</span></button></div></div>
  </section>`;
}
function offeringResults(panel, resetLimit=true) {
  if(!panel)return;
  if(resetLimit)panel.dataset.offerLimit=String(catalogPageSize);
  const limit=Number(panel.dataset.offerLimit)||catalogPageSize;
  const term=searchKey(panel.querySelector('[data-offer-search]').value.trim());
  const items=new Map(offeringCatalog().map(x=>[x.id,x]));
  let count=0,first;
  for(const card of panel.querySelectorAll('[data-offering-card]')){
    const item=items.get(card.dataset.storeProduct);
    const searchable=item&&searchKey([item.name,item.categoryLabel,item.summary,referenceText(item.niche),item.body,(item.includes||[]).join(' ')].join(' '));
    const matches=Boolean(item&&searchable.includes(term));if(matches)count++;
    const shown=matches&&count<=limit;if(shown&&card.hidden&&!first)first=card;card.hidden=!shown;
  }
  panel.querySelector('[data-offer-empty]').hidden=count!==0;
  panel.querySelector('[data-offer-action]').hidden=count<=limit;
  panel.querySelector('[data-offer-reset]').hidden=!term;
  panel.querySelector('[data-offer-count]').textContent=offeringLabel('count').replace('{visible}',formatNumber(Math.min(count,limit))).replace('{count}',formatNumber(count));
  return first;
}
let selectProjectFamily,moveStoreDestination;
function refreshOfferingPanels(store) {
  const items=offeringCatalog();
  for(const panel of store.querySelectorAll('[data-offering-category]')){
    const grid=panel.querySelector('[data-offer-grid]');
    const existing=new Map([...grid.querySelectorAll('[data-offering-card]')].map(node=>[node.dataset.storeProduct,node]));
    const empty=grid.querySelector('[data-offer-empty]');
    items.filter(item=>item.category===panel.dataset.offeringCategory).forEach((item,index)=>{
      if(existing.delete(item.id))return;
      const template=document.createElement('template');
      template.innerHTML=card(item,index,true);
      empty.before(template.content.firstElementChild);
    });
    existing.forEach(node=>node.remove());
    offeringResults(panel,false);
  }
}
function mountProjectCategories(store) {
  const nav = store.querySelector('.market-project-paths');
  const links = [...nav.querySelectorAll('[data-product-category]')];
  const panels = [...store.querySelectorAll('[data-story-family]')];
  const events = new AbortController();
  const options = {signal: events.signal};
  storyStates={};storyMode='';storyGlassMounted=new Map();storySnapshots=new Map();
  for(const [key] of Object.entries(storyFieldMap)){storyStates[key]=storyFresh();for(const item of storyItems(key))storySnapshots.set(item.id,storySignature(item));}
  if(category||requestedCategory)storyStates.website.filters.sector='group:'+(category||requestedCategory);
  let activatedLink,moveFrame,unpinAnchor;
  function stopMove(){
    cancelAnimationFrame(moveFrame);moveFrame=undefined;
    unpinAnchor?.();unpinAnchor=undefined;
  }
  function moveTo(destination,focusTarget=destination,instant=false) {
    if(!destination)return;
    stopMove();
    window.dispatchEvent(new Event('yasin-store-scroll-intent'));
    // Category changes and new rows may move the target while images/fonts and the CMS settle.
    // Avoid browser scroll anchoring fighting this one intentional scroll.
    const scroller=document.scrollingElement,previous=scroller.style.getPropertyValue('overflow-anchor'),priority=scroller.style.getPropertyPriority('overflow-anchor');
    scroller.style.setProperty('overflow-anchor','none');
    unpinAnchor=()=>{if(previous)scroller.style.setProperty('overflow-anchor',previous,priority);else scroller.style.removeProperty('overflow-anchor');};
    focusTarget?.focus({preventScroll:true});
    const duration=instant||matchMedia('(prefers-reduced-motion: reduce)').matches?0:300;
    let started,from,lastTo,settled=0;
    function step(now){
      if(!destination.isConnected||!destination.getClientRects().length){stopMove();return;}
      if(started===undefined){started=now;from=window.scrollY;}
      const style=getComputedStyle(destination),offset=parseFloat(style.scrollMarginTop)||86;
      // The card's entrance translation is visual only, not its final layout position.
      const translateY=destination.classList.contains('ys-reveal')&&style.transform!=='none'?new DOMMatrixReadOnly(style.transform).m42:0;
      const to=Math.max(0,Math.min(scroller.scrollHeight-innerHeight,window.scrollY+destination.getBoundingClientRect().top-translateY-offset));
      const progress=duration?Math.min((now-started)/duration,1):1;
      window.scrollTo({top:from+(to-from)*(1-(1-progress)**3),behavior:'instant'});
      // Recompute the final target, not a stale pre-render coordinate; release once stable.
      const stable=Math.abs((lastTo??Infinity)-to)<1&&Math.abs(window.scrollY-to)<2;
      settled=progress===1&&stable?settled+1:0;lastTo=to;
      if((now-started>=duration+320&&settled>=4)||now-started>=duration+1200){stopMove();return;}
      moveFrame=requestAnimationFrame(step);
    }
    moveFrame=requestAnimationFrame(step);
  }
  moveStoreDestination=moveTo;
  function selectedFromHash(){
    return links.find(link=>link.hash===location.hash||(location.hash==='#catalog'&&link.dataset.productCategory==='website'))?.dataset.productCategory||'';
  }
  function syncSelection(key=selectedFromHash()){
    storyMode=key;
    for(const link of links){
      const active=link.dataset.productCategory===key;
      if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
      link.dataset.previewActive=String(active);link.toggleAttribute('data-activated',active&&link===activatedLink);
    }
    for(const panel of panels)storyRenderPanel(panel,panel.dataset.storyFamily,key);
    observe();
    return key?panels.find(p=>p.dataset.storyFamily===key):nav;
  }
  selectProjectFamily=(key,scroll=true)=>{
    stopMove();
    window.dispatchEvent(new Event('yasin-store-scroll-intent'));
    const link=links.find(item=>item.dataset.productCategory===key),hash=link?.hash||'';
    const target=new URL(location.href);target.searchParams.delete('category');target.hash=hash;
    if(location.hash!==hash||location.search!==target.search)history.pushState(history.state,'',target.pathname+target.search+target.hash);
    activatedLink=link;const destination=syncSelection(key);if(scroll)moveTo(destination);
  };
  nav.addEventListener('click',event=>{
    const link=event.target.closest('[data-product-category]');
    if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();selectProjectFamily(link.dataset.productCategory);
  },options);
  store.addEventListener('click',event=>{
    const button=event.target.closest('[data-ask-kai-category]');if(!button)return;
    const {key,label,description,advice,next}=projectCategories.find(item=>item.key===button.dataset.askKaiCategory);
    const context={key,name:familyLabel(key),description:key==='website'?referenceLabel('hero'):t(...description),advice:key==='website'?referenceLabel('note'):t(...advice),next:t(...next)};
    if(window.YasinCompanion)window.YasinCompanion.openCategory(context,button);
    else import('/concept-02/companion.js?v=media-alt-1').then(()=>{if(button.isConnected&&!button.hidden)window.YasinCompanion?.openCategory(context,button);}).catch(()=>{});
  },options);
  store.addEventListener('toggle',event=>{if(event.target.matches?.('[data-story-filter]')&&event.target.open)mountStoryLenses(store);},{capture:true,...options});
  window.addEventListener('wheel',stopMove,{passive:true,...options});window.addEventListener('touchstart',stopMove,{passive:true,...options});
  window.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))stopMove();},options);
  // Coalesce hashchange and popstate, and reposition even for same-family
  // history entries. Browser restoration from a taller, previously focused
  // shelf must not land the viewer in the promo section.
  let historyFrame,historyDestination;
  const onHistory=()=>{
    const hash=location.hash,key=selectedFromHash();
    if(hash&&!key&&hash!=='#project-categories')return;
    if(historyDestination===location.href&&historyFrame!==undefined)return;
    historyDestination=location.href;
    cancelAnimationFrame(historyFrame);stopMove();
    window.dispatchEvent(new Event('yasin-store-scroll-intent'));
    historyFrame=requestAnimationFrame(()=>{
      historyFrame=undefined;
      const current=selectedFromHash();
      activatedLink=links.find(link=>link.dataset.productCategory===current);
      const destination=syncSelection(current);
      moveTo(destination,destination,true);
    });
  };
  window.addEventListener('hashchange',onHistory,options);window.addEventListener('popstate',onHistory,options);
  let initialKey=selectedFromHash();
  // Preserve former collection query routes, including a direct ?category=service entry.
  if(!initialKey&&(category||requestedCategory)){
    initialKey='website';
    history.replaceState(history.state,'',location.pathname+location.search+'#market-catalog');
  }
  const initial=syncSelection(initialKey);
  if(initialKey)moveTo(initial,initial,true);
  return ()=>{selectProjectFamily=undefined;moveStoreDestination=undefined;cancelAnimationFrame(historyFrame);events.abort();stopMove();};
}

function catalogMarkup() {
  return `<div class="ys-market" dir="${rtl() ? 'rtl' : 'ltr'}">
    <section class="market-hero" aria-labelledby="market-hero-title">
      <span class="market-hero-art" aria-hidden="true">${spotlightWallpapers.map((_, index) => spotlightWallpaper(index)).join('')}</span>
      <h1 id="market-hero-title">${t('Yasin’s Template Store', 'فروشگاه قالب‌های یاسین')}</h1>
      <p>${esc(offeringLabel('storeIntro'))}</p>
      ${spotlightMarkup(publishedSpotlight()[0])}
    </section>
    ${standalone ? projectPathsMarkup() : ''}
    ${standalone ? projectCategories.map(({key})=>storyPanelMarkup(key)).join('') : `<section class="market-catalog" id="market-catalog"${standalone ? ' tabindex="-1" aria-labelledby="market-catalog-title"' : ''}>
      ${standalone ? categoryCardMarkup(projectCategories[0]) + `<h2 id="market-catalog-title">${t('Website templates','قالب‌های وب‌سایت')}</h2>` : ''}
      <div class="market-filters">
        ${search()}
        ${select(referenceLabel('platform'), 'platform', ['Framer'])}
        ${select(standalone ? catalogLabel('websiteType') : t('Category', 'دسته‌بندی'), 'category', categoryChoices())}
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
    `} 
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
    ...((p.external || p.offering) && studies.length ? [studies[0],cover,...studies.slice(1)] : [cover,...studies]),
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
function restoredContent(item) {
  const label=k=>referenceLabel(k);
  const source=item.external? item.marketplace : item.sourceUrl;
  return {
    intro:[item.body||item.summary,item.body||item.summary],
    pages:(item.includes||[]).map(x=>[x,x]),
    notes:item.external?label('delivery')+' '+label('note'):offeringLabel('conceptNote'),
    faq:[
      [label('about'),item.summary],
      [label('audience'),item.audienceCopy||referenceText(item.niche)],
      [label('scope'),item.scopeCopy||item.summary+' '+label('websiteScope')],
      [label('deliverables'),item.external?label('delivery')+' '+label('note'):(item.includes||[]).join(' · ')],
      [label('faqSource'),item.external?label('creator')+': '+item.creator:source?offeringLabel('noResale'):offeringLabel('conceptNote')],
    ],
    sourceLabel:label('open'),source,preview:item.preview,previewLabel:label('previewAction'),
    creator:item.creator, visualNote:item.external?label(item.visualKind==='live-pair'?'livePair':item.visualKind==='creator'?'creatorPreview':'previewUnavailable'):'',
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
  if(window.AspectlyCheckout?.product) return window.AspectlyCheckout.product(item,productFrames(item),restoredContent(item));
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
function offeringDetailMarkup(item) {
  if(window.AspectlyCheckout?.product) return window.AspectlyCheckout.product(item,productFrames(item),restoredContent(item));
  const images=productFrames(item), label=key=>esc(offeringLabel(key)), ref=key=>esc(referenceLabel(key));
  const service=offeringServices[item.category];
  const href=mode=>marketLink('contact',{service,offer:item.id,offerName:item.name,offerMode:mode,...(item.sourceUrl?{reference:item.sourceUrl}:{})});
  const photo=(frame,i)=>`<button class="ap-photo" type="button" data-gallery="${item.id}" data-frame="${i}" aria-haspopup="dialog" aria-label="${esc(t('Enlarge {name}','بزرگ‌نمایی {name}').replace('{name}',frame.label))}"><img src="${esc(frame.src)}" alt="${esc(frame.alt)}" decoding="async" ${i?'loading="lazy"':'fetchpriority="high"'}></button>`;
  const choice=(mode,name,hint,checked)=>`<label class="ap-choice"><input type="radio" name="reference-path" value="${mode}" data-reference-path ${checked?'checked':''}><span class="ap-option-lens" aria-hidden="true"></span><span><strong>${label(name)}</strong><small>${label(hint)}</small></span></label>`;
  const details=(title,body)=>`<details class="ap-reference-faq"><summary>${title}<span aria-hidden="true">+</span></summary><div>${body}</div></details>`;
  const content=value=>`<p>${esc(value)}</p>`;
  const features=`<ul>${item.includes.map(value=>`<li>${esc(value)}</li>`).join('')}</ul>`;
  const source=item.sourceUrl?`<p>${label('noResale')}</p><a href="${esc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">${label('inspiration')} · ${esc(item.sourceName||'n8n')}</a>`:'';
  const sectionKey=projectCategories.find(c=>c.key===item.category)?.target;
  const storeBack=marketLink('templates')+(sectionKey?'#'+sectionKey:'');
  return `<article class="ys-market ap-product market-published-product market-reference-product market-offering-product" dir="${rtl()?'rtl':'ltr'}"><header class="ap-product-head"><div><a href="${esc(storeBack)}">${t('Store','فروشگاه')} / ${esc(item.categoryLabel)}</a><h1>${esc(item.name)}</h1><p data-ap-product-subtitle>${esc(item.summary)}</p></div><button class="ap-quiet ap-ask" type="button" aria-haspopup="dialog" data-reference-kai><img src="/design-system/cloud-companions/assets/kai.webp" alt="" width="30" height="30"><span>${ref('askKai')}</span></button></header>
  <div class="ap-grid"><div class="ap-gallery">${photo(images[0],0)}<div class="ap-thumbnails">${images.slice(1,4).map((frame,i)=>photo(frame,i+1)).join('')}</div></div>
    <aside class="ap-rail"><section class="ap-card ap-buy" id="choose-project-path"><fieldset><legend>${ref('projectPath')}</legend>${choice('reference','projectStandard','projectStandardHint',true)}${choice('brand','projectCustom','projectCustomHint',false)}</fieldset><p class="ap-muted">${label('quote')}</p><a class="ap-primary ap-start" data-reference-enquiry="${item.id}" data-reference-url="${esc(href('standard'))}" data-brand-url="${esc(href('custom'))}" href="${esc(href('standard'))}">${label('request')}</a></section><section class="ap-card ap-info"><h2>${ref('productInfo')}</h2><dl><div><dt>${label('category')}</dt><dd data-product-category-label>${esc(item.categoryLabel)}</dd></div><div><dt>${label('provider')}</dt><dd>YS</dd></div><div><dt>${ref('layout')}</dt><dd data-product-type-label>${label('custom')}</dd></div><div><dt>${label('market')}</dt><dd>${esc(referenceText(item.niche))}</dd></div></dl></section></aside>
    <section class="ap-accordions" aria-labelledby="ap-description"><h2 id="ap-description">${ref('overview')}</h2><p class="market-published-copy">${esc(item.body)}</p><p class="market-published-copy">${label('conceptNote')}</p><div class="ap-reference-faqs">${details(ref('about'),content(item.summary))}${details(ref('audience'),content(item.audienceCopy))}${details(label('features'),features)}${details(ref('scope'),content(item.scopeCopy))}${details(ref('deliverables'),content(offeringLabel('delivery'))+source)}</div></section>
  </div></article>`;
}
function inquiryMarkup(item) {
  if (item?.offering) return offeringDetailMarkup(item);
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
  host.querySelector('#market-catalog .market-catalog-action').hidden = visibleCount >= count;
  host.querySelector('#market-catalog .market-results-bar [data-market-reset]').hidden = !(term || platform || category || type);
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
const promo=e.target.closest('[data-collection-family]');
if(standalone && promo && host.querySelector('[data-story-family]')){
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const family=promo.dataset.collectionFamily;
  if(Object.hasOwn(storyFieldMap,family)){storyStates[family]=storyFresh();selectProjectFamily?.(family,true);}
  return;
}
const enquiry=e.target.closest('[data-product-enquiry]');
if (enquiry && e.isTrusted) {
  const slug=enquiry.dataset.productEnquiry;
  void storeGrowth().then(tracking => {
    tracking?.recordProductGrowth('view',slug);
    tracking?.recordProductGrowth('start',slug);
  });
}
const b=e.target.closest('button');if(!b)return;
if(standalone && storyClick(b))return;
if(b.hasAttribute('data-offer-more')||b.hasAttribute('data-offer-reset')){
  const panel=b.closest('[data-offering-category]');
  if(b.hasAttribute('data-offer-reset')){panel.querySelector('[data-offer-search]').value='';offeringResults(panel);panel.querySelector('[data-offer-search]').focus();}
  else {panel.dataset.offerLimit=String((Number(panel.dataset.offerLimit)||catalogPageSize)+catalogPageSize);offeringResults(panel,false)?.querySelector('a')?.focus({preventScroll:true});}
  observe();return;
}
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
  if(standalone && host.querySelector('[data-story-family]')){
    storyStates.website=storyFresh();storyStates.website.filters.sector='group:'+b.dataset.collection;
    selectProjectFamily?.('website',true);return;
  }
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
  if (displayedProduct(slug)?.external || displayedProduct(slug)?.offering) return; // Only published/stock products are accepted by the product growth API.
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
// Product-detail recommendations use the same card source as the live Store.
// Use only the active Store family inventory, prioritizing the same category.
function relatedProductItems(item) {
  if (!item) return [];
  const family=productFamily(item);
  return storyItems(family).filter(entry=>entry.id!==item.id&&(family!=='website'||entry.external))
    .map((entry,index)=>({entry,index,score:entry.category===item.category?1:0}))
    .sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,9).map(({entry})=>entry);
}
// Standalone product-detail gallery. Keep the legacy lightbox path for the
// other Store views, but turn this gallery into an in-place, native slide rail.
function inlineGalleryMarkup(frames) {
  const total=frames.length;
  const image=(frame,i,main)=>`<img src="${esc(frame.src)}" alt="${esc(frame.alt)}" width="800" height="1200" decoding="async" ${main&&i===0?'fetchpriority="high"':'loading="lazy"'} draggable="false">`;
  const label=(frame,i)=>`${formatNumber(i+1)} / ${formatNumber(total)} · ${frame.label}`;
  return `<div class="ap-gallery-stage" data-ap-gallery-stage dir="ltr" role="region" aria-label="${esc(t('Product image gallery','گالری تصاویر محصول'))}" tabindex="0">${frames.map((frame,i)=>`<div class="ap-photo ap-gallery-slide" data-ap-gallery-slide="${i}" aria-hidden="${i!==0}">${image(frame,i,true)}</div>`).join('')}</div>
    <div class="ap-thumbnails" role="group" aria-label="${esc(t('Choose an image','انتخاب تصویر'))}" style="--ap-gallery-columns:${Math.min(total,4)}"${total<2?' hidden':''}>${frames.map((frame,i)=>`<button class="ap-photo ap-gallery-thumb" type="button" data-ap-gallery-thumb="${i}" aria-pressed="${i===0}" aria-label="${esc(t('Show {name}','نمایش {name}').replace('{name}',label(frame,i)))}">${image(frame,i,false)}</button>`).join('')}</div>
    <span class="ap-gallery-status" data-ap-gallery-status role="status" aria-live="polite" aria-atomic="true">${esc(label(frames[0],0))}</span>`;
}
let inlineGalleryCleanup;
function mountInlineProductGallery(root,item) {
  if(!standalone||!item)return;
  const gallery=root?.querySelector('.ap-product .ap-gallery');
  if(!gallery)return;
  const frames=productFrames(item);
  if(!frames.length)return;
  const signature=JSON.stringify(frames);
  if(gallery.dataset.inlineGallery===signature)return;
  const oldActive=gallery.querySelector('[data-ap-gallery-thumb][aria-pressed=true] img')?.getAttribute('src');
  let active=Math.max(0,frames.findIndex(frame=>frame.src===oldActive));
  inlineGalleryCleanup?.();inlineGalleryCleanup=undefined;
  // Preserve the existing image nodes wherever possible. The template is
  // inert until mounted, and identical main/thumb URLs share browser cache.
  const oldImages=[...gallery.querySelectorAll('img')];
  const template=document.createElement('template');
  template.innerHTML=inlineGalleryMarkup(frames);
  const targets=[template.content.querySelector('[data-ap-gallery-slide="0"] img'),...template.content.querySelectorAll('[data-ap-gallery-thumb] img'),...template.content.querySelectorAll('[data-ap-gallery-slide]:not([data-ap-gallery-slide="0"]) img')];
  for(const target of targets){
    const i=oldImages.findIndex(img=>img.getAttribute('src')===target.getAttribute('src'));
    if(i<0)continue;
    const image=oldImages.splice(i,1)[0];
    for(const attr of ['alt','width','height','decoding','loading','fetchpriority','draggable']){
      if(target.hasAttribute(attr))image.setAttribute(attr,target.getAttribute(attr));
      else image.removeAttribute(attr);
    }
    target.replaceWith(image);
  }
  gallery.classList.add('ap-inline-gallery');
  gallery.dataset.inlineGallery=signature;
  gallery.replaceChildren(template.content);
  const stage=gallery.querySelector('[data-ap-gallery-stage]'),slides=[...stage.children],thumbs=[...gallery.querySelectorAll('[data-ap-gallery-thumb]')],status=gallery.querySelector('[data-ap-gallery-status]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const controller=new AbortController(),{signal}=controller;
  let settle,width=stage.clientWidth;
  function select(index){
    active=Math.max(0,Math.min(index,frames.length-1));
    slides.forEach((slide,i)=>slide.setAttribute('aria-hidden',String(i!==active)));
    thumbs.forEach((thumb,i)=>thumb.setAttribute('aria-pressed',String(i===active)));
    const text=`${formatNumber(active+1)} / ${formatNumber(frames.length)} · ${frames[active].label}`;
    if(status.textContent!==text)status.textContent=text;
  }
  function show(index,smooth=true){
    select(index);
    stage.scrollTo({left:slides[active].offsetLeft,behavior:smooth&&!reduced.matches?'smooth':'instant'});
  }
  function syncFromScroll(){
    clearTimeout(settle);
    settle=setTimeout(()=>{
      if(!stage.isConnected||!stage.clientWidth)return;
      const left=stage.scrollLeft;
      let nearest=0,distance=Infinity;
      slides.forEach((slide,i)=>{
        const delta=Math.abs(left-slide.offsetLeft);
        if(delta<distance){distance=delta;nearest=i;}
      });
      select(nearest);
    },120);
  }
  gallery.addEventListener('click',event=>{
    const thumb=event.target.closest('[data-ap-gallery-thumb]');
    if(thumb&&gallery.contains(thumb))show(Number(thumb.dataset.apGalleryThumb));
  },{signal});
  gallery.addEventListener('keydown',event=>{
    if(!event.target.closest('[data-ap-gallery-stage],[data-ap-gallery-thumb]')||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    const index=event.key==='Home'?0:event.key==='End'?frames.length-1:active+(event.key==='ArrowRight'?1:-1);
    show(index);
    if(event.target.closest('[data-ap-gallery-thumb]'))thumbs[active]?.focus({preventScroll:true});
  },{signal});
  stage.addEventListener('scroll',syncFromScroll,{passive:true,signal});
  const resize=new ResizeObserver(()=>{
    if(width!==stage.clientWidth){width=stage.clientWidth;show(active,false);}
  });
  resize.observe(stage);
  reduced.addEventListener('change',()=>show(active,false),{signal});
  inlineGalleryCleanup=()=>{clearTimeout(settle);resize.disconnect();controller.abort();};
  show(active,false);
}
function mountProductDetailInteractions(root,item) {
  mountInlineProductGallery(root,item);
  mountRelatedProducts(root,item);
}

let relatedProductCleanup;
function mountRelatedProducts(root,item) {
  const page=root?.querySelector('.ap-product');
  if(!standalone||!page||!item)return;
  const items=relatedProductItems(item);
  const signature=JSON.stringify(items.map(storySignature));
  const old=page.querySelector('.ap-related-products');
  if(old?.dataset.signature===signature)return;
  relatedProductCleanup?.();relatedProductCleanup=undefined;old?.remove();
  if(!items.length)return;
  const carousel=document.createElement('section');
  carousel.className='av-related ap-related-products story-panel';
  carousel.setAttribute('aria-labelledby','ap-related-title');
  carousel.dataset.signature=signature;
  const controlCopy={
    prev:['Previous product','محصول قبلی','Producto anterior','Vorheriges Produkt','المنتج السابق','上一个产品','上一個產品'],
    next:['Next product','محصول بعدی','Producto siguiente','Nächstes Produkt','المنتج التالي','下一个产品','下一個產品'],
  };
  const locale=String(regional?.code||document.documentElement.lang||'en').toLowerCase();
  const localeIndex=locale.startsWith('zh-tw')?6:({en:0,fa:1,es:2,de:3,ar:4,zh:5}[locale.split('-')[0]]??0);
  const control=(step,path,label)=>`<button type="button" data-ap-related-step="${step}" aria-label="${esc(label)}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></button>`;
  carousel.innerHTML=`<header class="av-related-header"><h2 id="ap-related-title">${esc(t('Related products','محصولات مرتبط'))}</h2>
    <div class="av-related-controls" dir="ltr" role="group" aria-label="${esc(t('Slideshow controls','کنترل‌های اسلایدشو'))}">${control(-1,'m14 6-6 6 6 6',controlCopy.prev[localeIndex])}${control(1,'m10 6 6 6-6 6',controlCopy.next[localeIndex])}</div></header>
    <div class="av-related-window"><div class="av-related-track" dir="ltr" style="--related-total:${items.length}">${items.map((entry,index)=>card(entry,index)).join('')}</div></div>`;
  page.append(carousel);
  const viewport=carousel.querySelector('.av-related-window'),track=carousel.querySelector('.av-related-track'),controls=carousel.querySelector('.av-related-controls');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cards=()=>[...track.children];
  const visible=()=>Number(getComputedStyle(track).getPropertyValue('--related-visible'))||1;
  let animation,timer,inView=false,lastMove=performance.now();
  // The original service carousel explicitly lays the moving track out LTR.
  // Keep each actual card in its own locale direction.
  cards().forEach(card=>{card.dir=rtl()?'rtl':'ltr';card.classList.add('is-visible');});
  function sync() {
    cards().forEach((card,index)=>{card.inert=index>=visible();});
    controls.hidden=cards().length<=visible();
    mountStoryLenses(root);
  }
  function canPlay() {
    return carousel.isConnected&&inView&&cards().length>visible()&&!document.hidden&&!reduced.matches&&!carousel.matches(':hover,:focus-within')&&!animation;
  }
  function schedule() {
    clearTimeout(timer);if(canPlay())timer=setTimeout(()=>{if(canPlay())slide(1);},Math.max(0,5600-(performance.now()-lastMove)));
  }
  function slide(step) {
    const list=cards();if(animation||list.length<=visible())return;
    clearTimeout(timer);lastMove=performance.now();
    const first=list[0],last=list.at(-1);
    const distance=list[1].offsetLeft-first.offsetLeft;
    if(step<0)track.prepend(last);
    function finish() {
      if(step>0)track.append(first);
      animation=undefined;sync();schedule();
    }
    if(reduced.matches||!distance||!track.animate){finish();return;}
    const offset=`translateX(-${distance}px)`;
    animation=track.animate(step>0?[{transform:'none'},{transform:offset}]:[{transform:offset},{transform:'none'}],{duration:1050,easing:'cubic-bezier(.45,0,.25,1)'});
    animation.onfinish=finish;
  }
  const controller=new AbortController(),{signal}=controller;
  controls.addEventListener('click',event=>{
    const button=event.target.closest('[data-ap-related-step]');if(button)slide(Number(button.dataset.apRelatedStep));
  },{signal});
  const intersection=new IntersectionObserver(([entry])=>{
    const next=entry.isIntersecting&&entry.intersectionRatio>=.25;
    if(next!==inView){inView=next;lastMove=performance.now();schedule();}
  },{threshold:.25});
  intersection.observe(viewport);
  const resize=new ResizeObserver(sync);resize.observe(viewport);
  for(const event of ['pointerenter','pointerleave','focusin','focusout'])carousel.addEventListener(event,()=>queueMicrotask(schedule),{signal});
  document.addEventListener('visibilitychange',schedule,{signal});reduced.addEventListener('change',schedule,{signal});
  relatedProductCleanup=()=>{clearTimeout(timer);animation?.cancel();intersection.disconnect();resize.disconnect();controller.abort();};
  sync();
}

function renderPublishedDetail() {
  const item = displayedProduct(activeItem);
  host.innerHTML = inquiryMarkup(item?.inquiry ? item : undefined);
  if (item?.inquiry) {
    if((item.external||item.offering)&&window.AspectlyCheckout)window.AspectlyCheckout.mountFAQ(host,restoredContent(item));
    productMetadata(item);
    recordVisibleProduct(item.id);
    mountProductDetailInteractions(host,item);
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
    ['category', standalone ? catalogLabel('websiteType') : t('Category','دسته‌بندی'), categories, category],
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
    else if (item.offering || detail.querySelector('[data-ap-start]')) {mountProductDetailInteractions(host,item);return;}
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
    mountProductDetailInteractions(host,item);
    return;
  }
  const grid = host.querySelector('#market-grid');
  if (!grid) return;
  refreshSpotlight(previous);
  if(standalone && host.querySelector('[data-story-family]')){storySyncCards(host);return;}
  refreshCatalogFilters();
  if(standalone){refreshOfferingPanels(host);refreshFamilyCounts(host);}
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
  query=platform=category=type='';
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
    const controls = [...el.querySelectorAll('.market-card-glass, .market-glass-surface')].filter(control=>!control.closest('.story-panel'));
    if(!id&&!inquiry)mountStoryLenses(el);
    import('/concept-02/glass-action.mjs?v=1').then(({glassActionContent}) => {
      if (host !== el) return;
      el.querySelectorAll('.market-collection-action').forEach(button => {
        const icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${storyIcons[button.dataset.collectionFamily]||collectionTopics[button.dataset.collection]?.icon||storyIcons.website}</svg>`;
        button.innerHTML = glassActionContent(button.textContent,icon);
      });
      const kaiIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.2-3.6A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8 11.5h.01m4 0h.01m4 0h.01" stroke-width="2.25"/></svg>';
      el.querySelectorAll('[data-ask-kai-category]:not(.av-ask-service)').forEach(button => {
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
      mountProductDetailInteractions(host,item);
      if (item.seoTitle || item.summary || item.body) productMetadata(item);
    }
  }
  host.addEventListener('click',handleClick);host.addEventListener('input',handleInput);host.addEventListener('compositionend',handleInput);host.addEventListener('change',handleChange);host.addEventListener('keydown',handleKey);if(!id&&!inquiry){stopSpotlight=startSpotlight(host.querySelector('.market-spotlight'),publishedSpotlight());if(!standalone){host.querySelectorAll('[data-market-filter]').forEach(x=>x.value=({platform,category,type})[x.dataset.marketFilter]);results()}}observe();}
function handleInput(e) {
  if(e.target.matches('[data-story-search]')){
    if(e.isComposing)return;
    const panel=e.target.closest('[data-story-family]'),key=panel.dataset.storyFamily,state=storyStates[key];
    state.query=e.target.value;state.limit=catalogPageSize;storyRenderPanel(panel,key,storyMode);observe();
    clearTimeout(settledSearchTimer);const term=state.query.trim();
    if(key!=='website'||!e.isTrusted||term.length<3||!/\p{L}/u.test(term))return;
    const mountedHost=host;
    settledSearchTimer=setTimeout(async()=>{
      const [tracking]=await Promise.all([storeGrowth(),window.YasinCMS?.ready,categoryIntake]);
      if(host===mountedHost&&host.isConnected&&storyMode==='website'&&storyStates.website.query.trim()===term&&!panel.querySelector('[data-story-empty]').hidden)tracking?.recordZeroSearch(term);
    },900);return;
  }
  if(e.target.matches('[data-offer-search]')){if(!e.isComposing){offeringResults(e.target.closest('[data-offering-category]'));observe();}return;}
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
      && host.querySelector('#market-catalog .market-empty:not([hidden])')) tracking?.recordZeroSearch(term);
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
function unmount(){inlineGalleryCleanup?.();inlineGalleryCleanup=undefined;relatedProductCleanup?.();relatedProductCleanup=undefined;stopProjectCategories?.();stopProjectCategories=undefined;storyGlassMounted.forEach(cleanup=>cleanup?.());storyGlassMounted.clear();clearTimeout(loadMoreTimer);clearTimeout(settledSearchTimer);clearStoreLenses.forEach(cleanup => cleanup?.());clearStoreLenses = [];faqLens?.destroy();faqLens = undefined;document.removeEventListener('click', closeGlassFilters);stopSpotlight?.();stopSpotlight=null;observer?.disconnect();if(host){host.removeEventListener('click',handleClick);host.removeEventListener('input',handleInput);host.removeEventListener('compositionend',handleInput);host.removeEventListener('change',handleChange);host.removeEventListener('keydown',handleKey)}host=undefined;if(modal?.open)modal.close();}
window.addEventListener?.('yasin-cms-ready', refreshPublished);
window.addEventListener?.('yasin-intake-config-change', refreshPublished);
window.PortfolioStore=Object.freeze({mount,unmount,catalog,productFrames,product:displayedProduct,refreshPublished});
})();

