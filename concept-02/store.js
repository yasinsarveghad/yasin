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
  const items = publishedCatalog();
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
let searchIndex = [];
const catalogPageSize = 6;
let catalogLimit = catalogPageSize;
let stopSpotlight, loadMoreTimer, settledSearchTimer, growth;
const storeGrowth = () => growth ??= import('/concept-02/store-growth.mjs?v=1').catch(() => null);
const spotlightPicks = [
  { id: 'shoply-pro', label: ['Featured', 'منتخب'], icon: '<path d="m3 4 8 .1L21 14l-7 7L4 11z"/><circle cx="8" cy="8" r="1"/>' },
  { id: 'aspectly-pro', label: ['For storefronts', 'ویژهٔ فروشگاه'], icon: '<path d="M4 9h16l-2-5H6zM5 9v11h14V9m-10 11v-6h6v6"/>' },
  { id: 'marketlypro', label: ['Recommended', 'پیشنهاد شده'], icon: '<path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><path d="M12 6c0 3-3 6-6 6 3 0 6 3 6 6 0-3 3-6 6-6-3 0-6-3-6-6Z"/>' },
  { id: 'mindspring', label: ['Trend', 'ترند'], icon: '<path d="m3 17 6-6 4 4 7-8m-6 0h6v6"/>' },
];
const spotlightWallpapers = [
  ['light-ys-v2', 'dark'],
  ['violet-ys-v2', 'mint'],
  ['crimson-ys-v2', 'frost'],
  ['neon-ys-v2', 'rose'],
];
const wallpaperUrl = (name, compact = false) => root + 'store-assets/catalog-banner-' + name + (compact ? '-mobile.webp' : '-wide.webp');
const price=p=>p.price === null ? t('By quote','براساس برآورد') : p.price ? formatPrice(p.price) : t('Free','رایگان');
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
  return `<article class="market-card ys-reveal" data-store-product="${p.id}"${p.inquiry ? ' data-store-inquiry' : ''}${hidden ? ' hidden' : ''} style="--reveal-delay:${i % 4 * 50}ms">
    <a href="${esc(href)}" class="market-card-link" aria-label="${esc(t('View {product}', 'مشاهدهٔ {product}').replace('{product}', p.name))}">
      <div class="market-photo">
        ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.alt || '')}" width="800" height="1200" loading="lazy" decoding="async">` : ''}
        ${standalone ? '' : `<span class="market-photo-hint" aria-hidden="true">${preview}</span>`}
      </div>
      ${standalone ? `<span class="market-card-category">${esc(categoryLabel)}</span>` : ''}
      <div class="market-card-body">
        <div class="market-card-top"><h2><span class="market-title-motion"><bdi>${esc(p.name)}</bdi></span></h2><span class="market-price market-card-glass"><bdi>${esc(price(p))}</bdi></span></div>
        <p>${esc(productSummary(p))}</p>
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
    return [[t('Which template category should I start with?','از کدام دستهٔ قالب شروع کنم؟'),t('Start with what a visitor needs to do. Choose E-Commerce to browse or select products, Service to understand an offer and get in touch, or SaaS to explore software and take the next step. Then use the platform filter if you already know which tool you want to use.','از کار اصلی بازدیدکننده شروع کنید. برای دیدن و انتخاب محصول، دستهٔ فروشگاهی، برای فهمیدن خدمت و تماس، دستهٔ خدماتی و برای شناخت نرم‌افزار و شروع استفاده، دستهٔ نرم‌افزار را انتخاب کنید. اگر ابزار دلخواهتان را می‌دانید، بعد فیلتر پلتفرم را هم به کار ببرید.')], ...items.slice(1)];
  }
  if (faq === 'General') return items;
  return [[t(`Why choose ${faq}?`,`چرا ${faq}؟`),t(`${faq} products have their platform clearly listed on the product page. Filter the catalog to see this collection, and check the editable files before ordering.`,`پلتفرم ${faq} در صفحه محصول مشخص شده است. برای دیدن این مجموعه، از فیلتر پلتفرم استفاده کنید و قبل از سفارش فایل قابل ویرایش را بررسی کنید.`)],...items.slice(1,5)];
}
function faqRows(items){return items.map(([q,a],i)=>`<details class="market-question" name="market-questions" ${i===0?'open':''}><summary><span class="market-question-number">${i+1}.</span>${q}<b aria-hidden="true">+</b></summary><div><p>${a}</p></div></details>`).join('');}
function spotlightRow({label, icon, product}) {
  return `<span class="market-spotlight-row"><svg viewBox="0 0 24 24">${icon}</svg><span>${t(...label)} · <strong><bdi>${esc(product.name)}</bdi></strong></span></span>`;
}
function publishedSpotlight(items = displayedCatalog) {
  return spotlightPicks.flatMap(pick => {
    const product = items.find(item => item.id === pick.id);
    return product ? [{...pick, product}] : [];
  });
}
function spotlightMarkup(pick) {
  if (!pick) return '';
  const { id, product } = pick;
  return `<a class="market-spotlight" href="${storeUrl(id)}" aria-label="${esc(t('View product: {product}', 'مشاهدهٔ محصول: {product}').replace('{product}', product.name))}">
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
    link.href = storeUrl(pick.id);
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
    description: ['Ready-to-customize Framer, Webflow, and Figma layouts for storefronts, service sites, and software launches.', 'قالب‌های آمادهٔ شخصی‌سازی در Framer، Webflow و Figma برای فروشگاه‌ها، سایت‌های خدماتی و معرفی نرم‌افزار.'],
    advice: ['Start with Aspectly Pro for a Framer storefront, Shoply Pro for a Webflow shop, Coachly for a service site, or MindSpring for a software launch.', 'برای فروشگاه Framer از Aspectly Pro، برای فروشگاه Webflow از Shoply Pro، برای سایت خدماتی از Coachly و برای معرفی نرم‌افزار از MindSpring شروع کن.'],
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
        <p>${t(...description)}</p>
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
    window.YasinCompanion?.openCategory({key,name:t(...label),description:t(...description),advice:t(...advice),next:t(...next)}, button);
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
      <p>${t('Explore website templates for your next project in Framer, Webflow, or Figma.', 'قالب وب‌سایت پروژهٔ بعدی‌ات را برای Framer، Webflow یا Figma پیدا کن.')}</p>
      ${spotlightMarkup(publishedSpotlight()[0])}
    </section>
    ${standalone ? projectPathsMarkup() + projectCategories.slice(1).map(categoryCardMarkup).join('') : ''}
    <section class="market-catalog" id="market-catalog"${standalone ? ' tabindex="-1" aria-labelledby="market-catalog-title"' : ''}>
      ${standalone ? categoryCardMarkup(projectCategories[0]) + `<h2 id="market-catalog-title">${t('Website templates','قالب‌های وب‌سایت')}</h2>` : ''}
      <div class="market-filters">
        ${search()}
        ${select(t('Platform', 'پلتفرم'), 'platform', ['Framer', 'Webflow', 'Figma'])}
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
  const sources = [
    {src:p.image, alt:p.alt || ''},
    ...(p.gallery ?? []).map((src, index) => ({src, alt:p.galleryAlt?.[index] ?? artworkAlt(src)})),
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
function inquiryMarkup(item) {
  const back = marketLink('templates');
  if (!item) return `<section class="market-product-heading market-notfound"><h1>${t('That template is not here.', 'این قالب پیدا نشد.')}</h1>
    <a href="${esc(back)}">${t('Back to the collection', 'بازگشت به فروشگاه')} ↗</a></section>`;
  const inquiry = marketLink('contact', {product:item.id, intent:'collaboration'});
  const images = productFrames(item);
  const photo = (frame, i) => `<button class="ap-photo" type="button" data-gallery="${item.id}" data-frame="${i}" aria-haspopup="dialog" aria-label="${esc(t('Enlarge {name}','بزرگ‌نمایی {name}').replace('{name}', frame.label))}">
      <img src="${esc(frame.src)}" alt="${esc(frame.alt)}" width="800" height="1200" decoding="async" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></button>`;
  return `<article class="ys-market ap-product market-published-product" dir="${rtl() ? 'rtl' : 'ltr'}">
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
        <p><bdi>${esc(price(item))}</bdi></p>
        ${item.planNotes ? `<p class="market-published-copy">${esc(item.planNotes)}</p>` : ''}
        <a class="ap-primary ap-start" href="${esc(inquiry)}" data-product-enquiry="${item.id}">${t('Discuss your project','دربارهٔ پروژه صحبت کنیم')}</a>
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
  return displayedCatalog.map(item => {
    const {name, category, platform, type} = item;
    const descriptions = Object.hasOwn(categoryDescriptions, category) ? categoryDescriptions[category] : [];
    return searchKey([name, category, platform, type, ...descriptions,
      item.categoryLabel || filterLabel(category), filterLabel(type), productSummary(item)].join(' '));
  });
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
  grid.querySelectorAll('.market-card').forEach((card, index) => {
    const item = displayedCatalog[index];
    const matches = (!platform || item.platform === platform)
      && (!category || (item.categoryId || item.category) === category || category === 'Free' && item.price === 0)
      && (!type || item.type === type) && searchIndex[index].includes(term);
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
  displayedCatalog = configuredCatalog();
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
  displayedCatalog=configuredCatalog();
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
  searchIndex = id || inquiry ? [] : catalogSearchIndex();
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
