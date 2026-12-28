(() => {
  'use strict';
  const regional = window.PortfolioRegional;
  const rtl = () => document.documentElement.dir === 'rtl' || document.documentElement.lang === 'fa';
  // New product wording is localized without changing legacy checkout translations.
  const purchaseCopy = {
    'Choose your project':['Elige tu proyecto','Projekt auswählen','اختر مشروعك','选择项目','選擇專案'],
    'Standard implementation':['Implementación estándar','Standard-Umsetzung','تنفيذ قياسي','标准实施','標準實作'],
    'Extended implementation':['Implementación ampliada','Erweiterte Umsetzung','تنفيذ موسّع','扩展实施','擴充實作'],
    'Core project scope':['Alcance básico del proyecto','Basisumfang des Projekts','النطاق الأساسي للمشروع','项目基础范围','專案基本範圍'],
    'Additional scope and integrations':['Funciones e integraciones adicionales','Zusätzlicher Umfang und Integrationen','نطاق وتكاملات إضافية','扩展范围及集成','擴充範圍及整合'],
    'By scope':['Según el alcance','Nach Umfang','حسب النطاق','按范围定价','依範圍定價'],
    'Selected design direction':['Diseño de referencia elegido','Gewählte Designrichtung','اتجاه التصميم المختار','选定设计方向','選定設計方向'],
    'Standard setup':['Configuración estándar','Standard-Einrichtung','إعداد قياسي','标准设置','標準設定'],
    'Tailored setup':['Configuración personalizada','Individuelle Einrichtung','إعداد مخصص','定制设置','客製設定'],
    'Start with the defined product scope.':['Empieza con el alcance definido.','Mit dem definierten Produktumfang starten.','ابدأ بنطاق المنتج المحدد.','从已定义的产品范围开始。','從已定義的產品範圍開始。'],
    'Independently coded website in this visual direction.':['Sitio web desarrollado a medida con este diseño.','Individuell programmierte Website in dieser Designrichtung.','موقع مبرمج خصيصًا بهذا الاتجاه البصري.','按此视觉方向独立开发网站。','依此視覺方向獨立開發網站。'],
    'Adapt integrations and behavior to your business.':['Adapta integraciones y comportamiento a tu negocio.','Integrationen und Verhalten an dein Unternehmen anpassen.','خصص التكاملات والسلوك لأعمالك.','按业务需求定制集成和行为。','依業務需求客製整合和行為。'],
    'Customize & order':['Personalizar y pedir','Anpassen und bestellen','خصص واطلب','定制并下单','客製並下單'],
    'Order from {price}':['Pedir desde {price}','Bestellen ab {price}','اطلب من {price}','{price} 起订','{price} 起訂'],
    'Starting implementation price. Final scope, hosting, third-party licenses and usage charges are confirmed separately.':['Precio inicial de implementación. Alcance final, alojamiento, licencias de terceros y consumo se confirman por separado.','Einstiegspreis. Endgültiger Umfang, Hosting, Drittlizenzen und Nutzungskosten werden separat bestätigt.','سعر التنفيذ المبدئي. يُحدد النطاق النهائي والاستضافة وتراخيص الجهات الخارجية وتكاليف الاستخدام بشكل منفصل.','实施起价。最终范围、托管、第三方授权及用量费用另行确认。','實作起價。最終範圍、主機、第三方授權及用量費用另行確認。'],
    'Starting price':['Precio inicial','Einstiegspreis','السعر المبدئي','起价','起價'],
    'Custom implementation':['Implementación personalizada','Individuelle Umsetzung','تنفيذ مخصص','定制实施','客製實作'],
    'Customize your website':['Personaliza tu sitio web','Website anpassen','خصص موقعك','自定义网站','客製網站'],
    'Website preview':['Vista previa del sitio web','Website-Vorschau','معاينة الموقع','网站预览','網站預覽'],
    'Set up your website':['Configura tu sitio web','Website einrichten','إعداد موقعك','设置网站','設定網站'],
    'Complete your order':['Completa tu pedido','Bestellung abschließen','أكمل طلبك','完成订单','完成訂單'],
    'Continue to order form':['Continuar al formulario','Weiter zum Bestellformular','المتابعة إلى نموذج الطلب','继续填写订单表单','繼續填寫訂單表單'],
    'Continue to the dedicated website order form. Your selected design and preferences will be included. No payment is collected before confirmation.':['Continúa al formulario de pedido web. Se incluirán el diseño y tus preferencias. No se cobra antes de confirmar.','Zum Website-Bestellformular. Design und Präferenzen werden übernommen. Keine Zahlung vor Bestätigung.','تابع إلى نموذج طلب الموقع. سيتم تضمين التصميم والتفضيلات. لا يُحصَّل أي مبلغ قبل التأكيد.','继续填写网站订单表单。所选设计与偏好将自动带入。确认之前不会收费。','繼續填寫網站訂單表單。所選設計與偏好將自動帶入。確認之前不會收費。'],
  };
  const copyLanguage=()=>/^zh-tw/i.test(regional?.code||'')?'zh-tw':String(regional?.language||document.documentElement.lang||'en').toLowerCase().split('-')[0];
  const t = (en, fa) => en === '←' ? rtl() ? '→' : en :
    purchaseCopy[en]?.[['es','de','ar','zh','zh-tw'].indexOf(copyLanguage())] ?? (regional?.t ? regional.t(en,fa) : document.documentElement.lang === 'fa' ? fa : en);
  const esc = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const defaults = { name: '', color: '#fa7900', font: 'system-ui', layout: 'split', density: '3', showProducts: true, headline: '', cta: '' };
  const storefrontFonts = [['system-ui','System font','فونت سیستم'],['Georgia','Georgia','Georgia'],['Helvetica','Helvetica','Helvetica']];
  const emailAttrs = 'autocomplete="email" required maxlength="180" pattern=".+@.+[.].+"';
  const state = { ...defaults, license: 'personal', path: 'brand', setupChoice: false, paymentMethod: 'card', tab: 'brand', device: 'wide', delivery: 'standard', email: '', notes: '', brandName: '', brandUrl: '', brandCategory: '', brandCountry: '', brandSize: '', brandGoal: '', brandPages: '', brandAssetsStatus: '', brandAudience: '', brandColors: '', brandFont: '', brandTab: 'brand', brandScope: [], logo: '', files: [] };
  const pathname = regional ? '/' + regional.path.replace(/^\/+/, '') : location.pathname;
  const dynamicItem = /^\/templates\/product\/?$/.test(pathname) ? new URLSearchParams(location.search||'').get('item') : '';
  const productSlug = dynamicItem && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(dynamicItem) ? dynamicItem : pathname?.match(/^\/templates\/([a-z0-9-]+)(?:\/checkout)?\/?$/)?.[1] || 'aspectly-pro';
  const productUrl = dynamicItem ? '/templates/product/' : '/templates/' + productSlug + '/';
  const checkoutUrl=dynamicItem ? productUrl : productUrl+'checkout/';
  const customProduct = () => !!(product?.external || product?.offering);
  const basePrice = () => Number.isFinite(product?.startingPrice)&&product.startingPrice>0?product.startingPrice:null;
  const productHref = (fragment='') => localizedHref(productUrl,dynamicItem?{item:productSlug}:{},fragment);
  function serviceHref() {
    const plan=studio()||state.path==='brand'?'custom':(product.purchaseTier||'essential');
    const service=product.purchaseService || ({agent:'ai-systems',automation:'automation',platform:'software'}[product.category] || 'websites');
    return localizedHref('/services/request/',{service,plan,offer:product.id,offerName:product.name,offerMode:(state.path==='brand'||studio())?'custom':'standard',...((product.preview||product.sourceUrl)?{reference:product.preview||product.sourceUrl}:{})});
  }
  function localizedHref(path, params = {}, fragment = '') {
    const query = new URLSearchParams(params);
    if (regional) return regional.href(path.replace(/^\/|\/$/g, ''), query.toString(), fragment);
    const requested = new URLSearchParams(location.search).get('lang');
    const locale = requested === 'en' || requested === 'fa' ? requested : t('', 'fa');
    if (locale) query.set('lang', locale);
    return path + (query.size ? '?' + query : '') + fragment;
  }
  const draftSuffix = productSlug === 'aspectly-pro' ? '' : ':' + productSlug;
  const sessionKey = 'yasin-aspectly-checkout' + draftSuffix;
  const savedKey = 'yasin-aspectly-draft' + draftSuffix;
  let product, frames, stage='product', checkoutBody, releaseActionGlass, releaseProductIntake;
  const productSubmission = {};
  let growth;
  function startProductOrder(slug, detail = false) {
    growth ??= import('/concept-02/store-growth.mjs?v=1').catch(() => null);
    void growth.then(tracking => {
      if (detail) tracking?.recordProductGrowth('view', slug);
      tracking?.recordProductGrowth('start', slug);
    });
  }
  function readDraft(storageType, key) {
    try {
      const storage = storageType === 'session' ? sessionStorage : localStorage;
      const draft = JSON.parse(storage.getItem(key));
      if (draft && typeof draft === 'object' && !Array.isArray(draft)) return draft;
    } catch {}
  }
  const session = readDraft('session', sessionKey);
  const saved = session ?? readDraft('local', savedKey);
  if (saved) {
    for (const [key, value] of Object.entries(state)) {
      if (['logo', 'path', 'setupChoice'].includes(key) || !Object.hasOwn(saved, key)) continue;
      const field = saved[key];
      if (Array.isArray(value) ? Array.isArray(field) && field.every(item => typeof item === 'string') : typeof field === typeof value) {
        state[key] = field;
      }
    }
    // Older session drafts stored an implicit setup value. The saved order was an explicit action.
    const explicit = saved.setupChoice === true || (!session && !Object.hasOwn(saved, 'setupChoice'));
    if (explicit && ['brand', 'self'].includes(saved.path)) {
      state.path = saved.path;
      state.setupChoice = true;
    }
  }
  function selectLicense() {
    const requested = new URLSearchParams(location.search).get('license');
    if (requested === 'personal' || requested === 'studio') state.license = requested;
  }
  if (!['personal', 'studio'].includes(state.license)) state.license = 'personal';
  selectLicense();
  if(!['card','applepay','googlepay','paypal','wallet'].includes(state.paymentMethod)) state.paymentMethod='card';
  function remember() {
    try {
      const {logo,...draft}=state;
      sessionStorage.setItem(sessionKey,JSON.stringify(draft));
    } catch {}
  }
  const checkoutHref = () => customProduct()&&product.offering ? serviceHref() : localizedHref(checkoutUrl, {...(dynamicItem?{item:productSlug,checkout:'1'}:{}),setup:state.path, license:state.license}, '#' + state.path);
  function navigate(step) {
    remember();
    const url=new URL(location.href);
    url.searchParams.set('setup',state.path);
    url.searchParams.set('license',state.license);
    url.hash=step;
    if(location.href!==url.href) history.pushState(null,'',url.href);
    show(step);
  }
  const validEmail = value => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(value.trim());
  function validReference(value) {
    const reference = value.trim();
    if (!reference) return true;
    if (reference.length > 500 || !/^https?:\/\//i.test(reference)) return false;
    try {
      const url = new URL(reference);
      return !url.username && !url.password;
    } catch {
      return false;
    }
  }
  function brandProblem() {
    if (!state.brandName.trim()) return 'brandName';
    if (!validEmail(state.email)) return 'email';
    if (!validReference(state.brandUrl)) return 'brandUrl';
    return '';
  }
  function restoreStage() {
    selectLicense();
    const setup=new URLSearchParams(location.search).get('setup');
    const selectedSetup=setup==='template' ? 'self' : setup==='branding' ? 'brand' : setup;
    const explicitSetup=selectedSetup==='brand'||selectedSetup==='self';
    if(explicitSetup) {state.path=selectedSetup;state.setupChoice=true;}
    const step=location.hash.slice(1);
    const readyForPayment=state.path==='brand' ? !brandProblem() : validEmail(state.email);
    const next=step==='brand'||step==='self' ? (explicitSetup?selectedSetup:step) :
      step==='payment' && readyForPayment ? 'payment' :
      step==='payment' && state.path==='brand' ? 'brand' :
      step==='review'||step==='payment' ? 'review' : state.path==='brand' ? 'brand' : 'self';
    if(next==='brand'||next==='self') {state.path=next;
      if(step==='brand'||step==='self') state.setupChoice=true;
    }
    const url=new URL(location.href);
    url.searchParams.set('setup',state.path);
    url.searchParams.set('license',state.license);
    url.hash=next;
    if(location.href!==url.href) history.replaceState(null,'',url.href);
    remember();
    show(next);
  }
  const studio = () => state.license === 'studio';
  const formatPrice = value => regional?.price ? regional.price(value,'USD') : '$' + value;
  const fromLabel = () => ({en:'From',fa:'از',es:'Desde',de:'Ab',ar:'من',zh:'起价','zh-tw':'起價'}[regional?.language==='zh'&&/^zh-tw/i.test(regional?.code||'')?'zh-tw':regional?.language||document.documentElement.lang]||'From');
  const startingAmount = () => basePrice()===null?t('By quote','برآورد قیمت'):fromLabel()+' '+formatPrice(basePrice())+(regional?'':' USD');
  const amount = () => customProduct() ? startingAmount() : formatPrice(studio() ? product.price + 40 : product.price) + (regional ? '' : ' USD');
  const buyLabel = () => customProduct() ? (studio()?t('Customize & order','شخصی‌سازی و سفارش'):t('Order from {price}','سفارش از {price}').replace('{price}',basePrice()===null?t('quote','برآورد'):formatPrice(basePrice()))) : !studio() && product.price === 0 ? t('Continue with free license','ادامه با مجوز رایگان') :
    t('Buy for {price}', 'خرید با {price}').replace('{price}', formatPrice(studio() ? product.price + 40 : product.price));
  const license = () => customProduct()?(studio()?t('Extended implementation','اجرای توسعه‌یافته'):t('Standard implementation','اجرای استاندارد')):studio() ? t('Studio', 'استودیو') : t('Personal', 'شخصی');
  const setupName = () => customProduct()&&product.offering?(state.path==='self'?t('Standard setup','راه‌اندازی استاندارد'):t('Tailored setup','راه‌اندازی سفارشی')):state.path === 'self' ? t('Self setup', 'راه‌اندازی شخصی') : t('Brand setup', 'راه‌اندازی سفارشی');
  const main = () => document.querySelector('.ap-product');
  function choice(name, value, label, hint = '', price = '') {
    return `<label class="ap-choice"><input type="radio" name="${name}" value="${value}" required ${state[name] === value ? 'checked' : ''}>
      ${name === 'license' || name === 'path' ? '<span class="ap-option-lens" aria-hidden="true"></span>' : ''}
      <span><strong>${label}</strong>${hint ? `<small>${hint}</small>` : ''}</span>${price ? `<bdi>${price}</bdi>` : ''}</label>`;
  }
  const button = (label, action, primary = false) => `<button type="button" class="${primary ? 'ap-primary' : 'ap-quiet'}" data-ap-action="${action}">${label}</button>`;
  const categoryCaption = () => product.categoryLabel || t(...({ 'E-Commerce':['E-commerce','فروشگاه اینترنتی'], Service:['Service','خدمات'], SaaS:['SaaS','نرم‌افزار'] }[product.category] || ['Website','وب‌سایت']));
  const typeCaption = () => product.type === 'Single page' ? t('Single page','تک‌صفحه‌ای')
    : product.type === 'Multipage' ? t('Multipage','چندصفحه‌ای') : product.type || '';
  function information() {
    return `<section class="ap-card ap-info"><h2>${t('Product information', 'اطلاعات محصول')}</h2><dl>
      ${[['category',t('Category','دسته‌بندی'),categoryCaption()],['type',t('Type','نوع'),typeCaption()],
          ['platform',t('Platform','پلتفرم'),product.platform],['format',t('Format','فرمت'),customProduct()?t('Custom implementation','اجرای اختصاصی'):t('Digital','دیجیتال')]]
          .map(([key,label,value]) => `<div><dt>${label}</dt><dd data-ap-product-meta="${key}">${esc(value)}</dd></div>`).join('')}</dl></section>`;
  }
  const frameAction = frame => t('Enlarge {name}','بزرگ‌نمایی {name}').replace('{name}', frame.label);
  function photo(i) {
    const frame = frames[i];
    return `<button type="button" class="ap-photo" data-gallery="${product.id}" data-frame="${i}" aria-haspopup="dialog" aria-label="${esc(frameAction(frame))}">
      <img src="${esc(frame.src)}" width="800" height="1200" alt="${esc(frame.alt)}" decoding="async" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></button>`;
  }
  const productSubtitle = () => product.summary || t('A {platform} website template.','قالب وب‌سایت برای {platform}.').replace('{platform}', product.platform);
  function markup(item, images, content) {
    product = item;
    frames = images;
    const cast=window.CloudCompanions;
    const kai=cast?.cast.find(character=>character.id==='kai');
    const avatar=kai
      ? cast.character(kai,'/design-system/cloud-companions/assets/').replace('0 0 320 310','0 22 320 220')
      : '<img src="/design-system/cloud-companions/assets/kai.webp" alt="" width="30" height="30">';
    return `<div class="ys-market ap-product${studio() ? ' ap-studio' : ''}${customProduct()?' market-published-product market-reference-product'+(product.offering?' market-offering-product':''):''}"><header class="ap-product-head"><div>
      <a href="${localizedHref('/templates/')}">${t('Store','فروشگاه')}</a><h1>${esc(product.name)}</h1>
      <p data-ap-product-subtitle>${esc(productSubtitle())}</p></div><button class="av-pill av-ask-service ap-ask" type="button" aria-haspopup="dialog" data-ap-action="kai">
        <span class="av-ask-avatar" aria-hidden="true">${avatar}</span><span>${t('Ask Kai','از کای بپرسید')}</span>
      </button></header>
      <div class="ap-grid"><div class="ap-gallery">${photo(0)}<div class="ap-thumbnails">${[1,2,3].map(photo).join('')}</div></div>
      <aside class="ap-rail"><section class="ap-card ap-buy" id="choose-license">
        <fieldset><legend>${customProduct()?t('Choose your project','انتخاب پروژه'):t('Choose a license','انتخاب مجوز')}${requirement(true)}</legend>
          ${choice('license','personal',customProduct()?t('Standard implementation','اجرای استاندارد'):t('Personal','شخصی'),customProduct()?t('Core project scope','محدوده پایه پروژه'):t('One project','یک پروژه'),customProduct()?startingAmount():formatPrice(item.price))}
          ${choice('license','studio',customProduct()?t('Extended implementation','اجرای توسعه‌یافته'):t('Studio','استودیو'),customProduct()?t('Additional scope and integrations','قابلیت‌ها و اتصال‌های بیشتر'):t('Multiple projects','چند پروژه'),customProduct()?t('By scope','براساس محدوده'):formatPrice(item.price+40))}
        </fieldset><fieldset><legend>${t('Make it yours','روش راه‌اندازی')}${requirement(true)}</legend>
          ${choice('path','self',customProduct()?(product.offering?t('Standard setup','راه‌اندازی استاندارد'):t('Selected design direction','مسیر طراحی انتخاب‌شده')):t('Template only','فقط قالب'),customProduct()?(product.offering?t('Start with the defined product scope.','با محدوده پایه محصول شروع کنید.'):t('Independently coded website in this visual direction.','وب‌سایت مستقل و کدنویسی‌شده با این مسیر بصری.')):t('Use the template as-is.','از قالب آماده استفاده کنید.'))}
          ${choice('path','brand',customProduct()&&product.offering?t('Tailored setup','راه‌اندازی سفارشی'):t('Brand setup','راه‌اندازی سفارشی'),customProduct()&&product.offering?t('Adapt integrations and behavior to your business.','اتصال‌ها و عملکرد را برای کسب‌وکارتان سفارشی کنید.'):t('We’ll apply your logo, colors, and typography.','لوگو، رنگ‌ها و فونت برندتان را اعمال می‌کنیم.'))}
        </fieldset><a class="ap-primary ap-start" href="${checkoutHref()}" data-ap-start>${buyLabel()}</a>
        ${customProduct()? `<p class="ap-muted ap-price-note">${t('Starting implementation price. Final scope, hosting, third-party licenses and usage charges are confirmed separately.','قیمت پایه اجرا؛ محدوده نهایی، میزبانی، مجوزهای شخص ثالث و هزینه مصرف جداگانه مشخص می‌شوند.')}</p>`:''}
        ${content.preview?`<a class="ap-quiet ap-reference-link" href="${esc(content.preview)}" target="_blank" rel="noopener noreferrer">${esc(content.previewLabel||t('Live preview','پیش‌نمایش'))}</a>`:''}
        </section>${information()}</aside>
      <section class="ap-accordions" aria-labelledby="ap-description">
        <h2 id="ap-description">${t('Product overview','معرفی محصول')}</h2>
        <p class="market-published-copy" data-ap-product-intro>${esc(t(...content.intro))}</p>
        <p class="market-published-copy" data-ap-product-notes${content.notes||product.planNotes ? '' : ' hidden'}>${esc(content.notes||product.planNotes||'')}</p>
        ${content.visualNote?`<p class="market-published-copy">${esc(content.visualNote)}</p>`:''}
        <div data-ap-faq></div>
        ${content.source?`<p class="market-published-copy">${content.creator?`<bdi>${esc(content.creator)}</bdi> · `:''}<a href="${esc(content.source)}" target="_blank" rel="noopener noreferrer">${esc(content.sourceLabel||t('Source reference','مرجع'))}</a></p>`:''}
      </section></div></div>`;
  }
  function mountFAQ(root, content) {
    const target=root?.querySelector('[data-ap-faq]');
    if(!target || !window.ConceptFAQ) return;
    const entries=content.faq||[
      [t('About the template','درباره قالب'),t(...content.intro)],
      [t('What’s included','محتویات قالب'),content.pages.map(page=>t(...page)).join(' · ')],
      [t('License & delivery','مجوز و تحویل'),t('Personal covers one project. Studio covers multiple projects. Checkout currently saves an order draft on this device.','مجوز شخصی برای یک پروژه و مجوز استودیو برای چند پروژه است. در حال حاضر پیش‌نویس سفارش روی همین دستگاه ذخیره می‌شود.')],
    ];
    const existing = target.querySelectorAll('.concept-faq-body p');
    if (existing.length === entries.length) {
      entries.forEach(([, answer], i) => { existing[i].textContent = answer; });
    } else target.replaceChildren(window.ConceptFAQ.create(entries,{id:'aspectly-faq',exclusive:true}));
  }
  function updateProduct(item, images, content) {
    if (item.id !== product?.id || !images.length) return;
    product = item;
    frames = images;
    const detail = main();
    if (detail && content) {
      detail.querySelector('h1').textContent = product.name;
      detail.querySelector('[data-ap-product-subtitle]').textContent = productSubtitle();
      detail.querySelector('[data-ap-product-intro]').textContent = t(...content.intro);
      detail.querySelector('[data-ap-product-meta="category"]').textContent = categoryCaption();
      detail.querySelector('[data-ap-product-meta="type"]').textContent = typeCaption();
      const notes = detail.querySelector('[data-ap-product-notes]');
      notes.textContent = product.planNotes || '';
      notes.hidden = !product.planNotes;
      detail.querySelectorAll('[data-frame]').forEach(button => {
        const frame = frames[Number(button.dataset.frame)];
        button.setAttribute('aria-label', frameAction(frame));
        const image = button.querySelector('img');
        image.alt = frame.alt;
        image.src = frame.src;
      });
      detail.querySelectorAll('[name="license"]').forEach(input => {
        input.closest('label').querySelector('bdi').textContent = formatPrice(product.price + (input.value === 'studio' ? 40 : 0));
      });
      detail.querySelector('[data-ap-start]').textContent = buyLabel();
      mountFAQ(detail, content);
    }
    if (checkoutBody) {
      checkoutBody.querySelectorAll('.ap-check-brand > span, .ap-item strong').forEach(label => { label.textContent = product.name; });
      checkoutBody.querySelectorAll('.ap-item img').forEach(image => { image.src = frames[0].src; });
      checkoutBody.querySelectorAll('[data-ap-amount]').forEach(label => { label.textContent = amount(); });
      paintPreview();
    }
  }
  const requirement = required => `<span class="ap-field-tag${required?' is-required':''}">${required?t('Required','اجباری'):t('Optional','اختیاری')}</span>`;
  const field = (key, label, type='text', attrs='') => `<label class="ap-field"><span class="ap-field-title">${label}${requirement(/\brequired\b/.test(attrs))}</span><input name="${key}" type="${type}" value="${esc(state[key])}" ${attrs}></label>`;
  function summary() {
    return `<section class="ap-card ap-summary"><h2>${t('Order summary','خلاصه سفارش')}</h2>
      <div class="ap-item"><img src="${esc(frames[0].src)}" alt=""><div><strong>${esc(product.name)}</strong><small>${license()} · ${setupName()}</small></div></div>
      ${state.path === 'brand' ? `<p role="status">${t('Setup quote pending','در انتظار برآورد راه‌اندازی')}</p>` : ''}
      <div class="ap-total"><strong> ${customProduct()?t('Starting price','قیمت پایه'):state.path === 'brand' ? t('License price','قیمت مجوز') : t('Total','مبلغ کل')}</strong><bdi data-ap-amount>${amount()}</bdi></div></section>`;
  }
  function segment(group, items, active) {
    const groupLabel = group === 'device' ? t('Preview device','دستگاه پیش‌نمایش') : t('Editor sections','بخش‌های ویرایش');
    return `<div class="ap-segment" role="group" aria-label="${esc(groupLabel)}">${items.map(([id,label]) =>
      `<button type="button" data-ap-${group}="${id}" aria-pressed="${id === active}">${label}</button>`).join('')}</div>`;
  }
  const editorTabs = () => [['brand',t('Brand','برند')],['layout',t('Layout','چیدمان')],['content',t('Content','محتوا')]];
  const basicColors = [
    ['#1D1D1F','Black','مشکی'],['#FFFFFF','White','سفید'],['#007AFF','Blue','آبی'],
    ['#34C759','Green','سبز'],['#FF9500','Orange','نارنجی'],['#FF3B30','Red','قرمز'],
    ['#AF52DE','Purple','بنفش'],['#FF2D55','Pink','صورتی'],
  ];
  const hexColor = value => /^#?[0-9a-f]{6}$/i.test(value.trim()) ? '#'+value.trim().replace(/^#/,'').toUpperCase() : '';
  function colorChoices() {
    const chosen=[...new Set(state.brandColors.split(',').map(hexColor).filter(Boolean))];
    const colors=[...basicColors,...chosen.filter(value=>!basicColors.some(([hex])=>hex===value)).map(hex=>[hex,hex,hex])];
    return `<div class="ap-palette" role="group" aria-label="${t('Brand colors','رنگ‌های برند')}">
      ${colors.map(([hex,en,fa])=>`<button class="ap-swatch" type="button" data-ap-color="${hex}" style="--swatch:${hex}" aria-label="${t(en,fa)} ${hex}" title="${t(en,fa)} ${hex}" aria-pressed="${chosen.includes(hex)}"><span aria-hidden="true">✓</span></button>`).join('')}
      </div><p class="ap-color-values" aria-live="polite">${esc(state.brandColors || t('No color preference yet','هنوز رنگی انتخاب نشده است'))}</p>`;
  }
  function briefSelect(key,label,items) {
    return `<label class="ap-field"><span class="ap-field-title">${label}${requirement(false)}</span><select name="${key}"><option value="">${t('No preference yet','هنوز مشخص نیست')}</option>
      ${items.map(([id,en,fa])=>`<option value="${id}" ${state[key]===id?'selected':''}>${t(en,fa)}</option>`).join('')}</select></label>`;
  }
  function colorGrid() {
    const hues=[192,218,252,277,315,350,7,22,39,53,70,103];
    const rows=[Array.from({length:12},(_,i)=>hslHex(0,0,1-i/11)),
      ...[.15,.23,.32,.41,.5,.59,.68,.77,.88].map(light=>hues.map(hue=>hslHex(hue,.9,light)))];
    return rows.flat().map(hex=>`<button type="button" data-color-cell="${hex}" aria-label="${hex}" title="${hex}" tabindex="-1" style="--cell:${hex}"></button>`).join('');
  }
  function hslHex(hue,saturation,lightness) {
    const chroma=saturation*Math.min(lightness,1-lightness);
    return '#'+[0,8,4].map(offset=>{
      const k=(offset+hue/30)%12;
      const channel=lightness-chroma*Math.max(-1,Math.min(k-3,9-k,1));
      return Math.round(channel*255).toString(16).padStart(2,'0');
    }).join('').toUpperCase();
  }
  function syncCustomColor(dialog,hex,writeHex=true) {
    dialog.dataset.color=hex;
    if(writeHex) dialog.querySelector('[data-color-hex]').value=hex.slice(1);
    dialog.querySelector('[data-color-spectrum]').value=hex;
    dialog.querySelector('[data-color-error]').textContent='';
    dialog.querySelector('[data-color-preview]').style.backgroundColor=hex;
    dialog.querySelector('[data-color-value]').textContent=hex;
    const rgb=[0,1,2].map(i=>parseInt(hex.slice(1+i*2,3+i*2),16));
    dialog.querySelectorAll('[data-color-channel],[data-color-number]').forEach(input=>input.value=rgb[Number(input.dataset.colorChannel ?? input.dataset.colorNumber)]);
    dialog.querySelectorAll('[data-color-channel]').forEach((slider,i)=>{
      const low=[...rgb],high=[...rgb]; low[i]=0;high[i]=255;
      slider.style.background=`linear-gradient(90deg,rgb(${low.join(',')}),rgb(${high.join(',')}))`;
    });
    const max=Math.max(...rgb),min=Math.min(...rgb),delta=max-min;
    let hue=Number(dialog.dataset.hue)||0;
    if(delta) { const i=rgb.indexOf(max); hue=((i===0?(rgb[1]-rgb[2])/delta:i===1?(rgb[2]-rgb[0])/delta+2:(rgb[0]-rgb[1])/delta+4)*60+360)%360; }
    dialog.dataset.hue=hue;
    const light=(max+min)/510;
    const marker=dialog.querySelector('[data-color-marker]');
    marker.hidden=false;
    marker.style.left=(1-light)*100+'%';
    marker.style.top=hue/360*100+'%';
    const plane=dialog.querySelector('[data-color-plane]');
    plane.dataset.x=1-light;plane.dataset.y=hue/360;
    marker.style.backgroundColor=hex;
    const grid=dialog.querySelector('.ap-ios-color-grid');
    grid.querySelector('[aria-pressed=true]')?.removeAttribute('aria-pressed');
    const cell=grid.querySelector(`[data-color-cell="${hex}"]`);
    cell?.setAttribute('aria-pressed','true');
    grid.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1');
    (cell||grid.firstElementChild).tabIndex=0;
    dialog.querySelectorAll('[data-color-preset]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.colorPreset===hex)));
  }
  function brandBrief() {
    return `<div class="ap-field"><div class="ap-color-heading"><strong>${t('Brand colors','رنگ‌های برند')}</strong>${requirement(false)}
      <button class="ap-quiet ap-custom-color" type="button" data-ap-action="custom-color" aria-haspopup="dialog"><span aria-hidden="true"></span>${t('Custom color','رنگ سفارشی')}</button></div>
      <div data-ap-palette>${colorChoices()}</div></div>
      ${field('brandFont',t('Preferred font','فونت دلخواه'),'text','maxlength="80" placeholder="Inter, Vazirmatn"')}
      <dialog class="ap-color-dialog" aria-labelledby="ap-color-title">
        <header class="ap-ios-color-head"><button type="button" class="ap-eyedropper" data-ap-action="eyedropper" aria-label="${t('Pick a color from your screen','انتخاب رنگ از صفحه')}" ${'EyeDropper' in window?'':'hidden'}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m14 5 5 5M4 20l3-1 12-12a2.1 2.1 0 0 0-3-3L4 16l-1 5Z"/></svg></button><h3 id="ap-color-title">${t('Colors','رنگ‌ها')}</h3><button type="button" class="ap-color-close" data-ap-action="cancel-color" aria-label="${t('Close','بستن')}">×</button></header>
        <div class="ap-ios-color-tabs" role="group" aria-label="${t('Color controls','کنترل‌های رنگ')}">
          ${[['grid','Grid','شبکه'],['spectrum','Spectrum','طیف'],['sliders','Sliders','اسلایدرها']].map(([id,en,fa])=>`<button type="button" data-color-mode="${id}" aria-pressed="${id==='grid'}">${t(en,fa)}</button>`).join('')}
        </div>
        <div class="ap-color-workspace">
        <div data-color-panel="grid" class="ap-ios-color-grid">${colorGrid()}</div>
        <div data-color-panel="spectrum" hidden><div class="ap-ios-spectrum" dir="ltr" data-color-plane tabindex="0" role="group" aria-label="${t('Color spectrum. Use arrow keys to adjust.','طیف رنگ؛ با کلیدهای جهت تنظیم کنید.')}" data-x="1" data-y="0"><span data-color-marker></span></div>
        <label class="ap-color-native">${t('System color picker','انتخاب‌گر رنگ سیستم')}<input type="color" data-color-spectrum value="#007AFF"></label></div>
        <div data-color-panel="sliders" class="ap-ios-sliders" hidden>
        ${[['Red','قرمز'],['Green','سبز'],['Blue','آبی']].map(([en,fa],i)=>`<div class="ap-rgb-row"><label for="ap-rgb-${i}">${t(en,fa)}</label><div><input id="ap-rgb-${i}" type="range" dir="ltr" min="0" max="255" value="${[0,122,255][i]}" data-color-channel="${i}"><input type="number" min="0" max="255" step="1" data-color-number="${i}" aria-label="${t(en,fa)} 0–255" value="${[0,122,255][i]}"></div></div>`).join('')}</div>
        </div>
        <div class="ap-color-hex-row"><label for="ap-color-hex">${t('Hex Color','کد رنگ HEX')} <span aria-hidden="true">#</span></label><input id="ap-color-hex" type="text" dir="ltr" data-color-hex maxlength="7" value="007AFF" autocomplete="off" spellcheck="false" aria-describedby="ap-color-error"></div>
        <div class="ap-ios-color-bottom"><div class="ap-color-preview" data-color-preview aria-hidden="true"></div><div class="ap-color-saved"><div class="ap-color-presets" role="group" aria-label="${t('Saved colors','رنگ‌های ذخیره‌شده')}">${[['#000000','Black','مشکی'],['#007AFF','Blue','آبی'],['#34C759','Green','سبز'],['#FFCC00','Yellow','زرد'],['#FF3B30','Red','قرمز']].map(([hex,en,fa])=>`<button type="button" data-color-preset="${hex}" style="--swatch:${hex}" aria-label="${t(en,fa)} ${hex}" aria-pressed="false"></button>`).join('')}</div><span data-color-value dir="ltr">#007AFF</span></div></div>
        <p class="ap-color-error" id="ap-color-error" role="status" data-color-error></p>
        <footer class="ap-color-footer">${button(t('Add color','افزودن رنگ'),'add-color',true)}</footer>
      </dialog>`;
  }
  function editor(custom = false) {
    const active = custom ? state.brandTab : state.tab;
    if (active === 'layout') return (custom ? briefSelect('brandGoal',t('Main site goal','هدف اصلی سایت'),[
      ['sales','Sell products','فروش محصولات'],['leads','Get enquiries','دریافت درخواست'],['showcase','Showcase the brand','معرفی برند'],
    ]) + field('brandPages',t('Must-have pages or features','صفحه‌ها یا امکانات ضروری'),'text',
      'maxlength="200" placeholder="'+t('e.g. Shop, FAQ, booking','مثلاً فروشگاه، سؤالات متداول، رزرو')+'"') : '') + `<label class="ap-field"><span class="ap-field-title">${t('Hero layout','چیدمان تصویر اصلی')}${requirement(false)}</span>
      <select name="layout"><option value="split" ${state.layout==='split'?'selected':''}>${t('Split','کنار متن')}</option><option value="stack" ${state.layout==='stack'?'selected':''}>${t('Stacked','زیر متن')}</option></select></label>
      <label class="ap-field"><span class="ap-field-title">${t('Products per row','محصول در هر ردیف')}${requirement(false)}</span><select name="density">${[2,3,4].map(n=>`<option value="${n}" ${state.density===String(n)?'selected':''}>${numberFormat().format(n)}</option>`).join('')}</select></label>
      <label class="ap-switch"><input type="checkbox" name="showProducts" ${state.showProducts?'checked':''}>${t('Show product grid','نمایش گرید محصولات')}</label>${custom?customizationScope():''}`;
    if (active === 'content') return (custom ? field('brandAudience',t('Who is the site for?','مخاطب اصلی سایت کیست؟'),'text','maxlength="140"') +
      briefSelect('brandAssetsStatus',t('Copy and photos','متن‌ها و عکس‌ها'),[
        ['ready','Ready to use','آمادهٔ استفاده'],['partial','Some are ready','بخشی آماده است'],['help','I need help creating them','برای تهیه کمک می‌خواهم'],
      ]) : '') + field('headline',t('Hero headline','تیتر اصلی'),'text','maxlength="70"') + field('cta',t('Button label','متن دکمه'),'text','maxlength="24"');
    if (custom) return brandBrief();
    return field('name',t('Store name','نام فروشگاه'),'text','maxlength="40"') +
      `<label class="ap-field"><span class="ap-field-title">${t('Logo','لوگو')}${requirement(false)}</span><input type="file" name="logo" accept="image/png,image/jpeg,image/webp"></label>` +
      field('color',t('Accent color','رنگ تأکیدی'),'color') +
      `<label class="ap-field"><span class="ap-field-title">${t('Typography','تایپوگرافی')}${requirement(false)}</span><select name="font">${localeOptions(storefrontFonts).map(([v,l])=>`<option value="${v}" ${state.font===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
  }
  function paintPreview() {
    updateAssembly();
    const target = checkoutBody?.querySelector('[data-ap-preview]');
    if (!target) return;
    target.className = 'ap-mockup ap-'+state.layout+' ap-'+state.device;
    target.style.setProperty('--ap-brand',state.color);
    target.style.fontFamily = state.font;
    const name = esc(state.name || product.name);
    target.innerHTML = `<div class="ap-mock-nav" translate="no">${state.logo ? `<img src="${state.logo}" alt="">` : ''}${name}</div>
      <div class="ap-mock-hero"><div><strong translate="no">${esc(state.headline || state.name || product.name)}</strong><p>${t('Website template','قالب وب‌سایت')}</p><span translate="no">${esc(state.cta || t('Shop now','خرید'))}</span></div><img src="${esc(frames[0].src)}" alt="${esc(frames[0].alt)}"></div>
      ${state.showProducts ? `<div class="ap-mock-items" style="--count:${state.density}">${Array.from({length:Number(state.density)},(_,i)=>`<img src="${esc(frames[i%3+1].src)}" alt="">`).join('')}</div>` : ''}`;
  }
  function selfSetup() {
    return `<div class="ap-card"><h2>${customProduct()?t('Customize your website','شخصی‌سازی وب‌سایت'):t('Customize your storefront','شخصی‌سازی فروشگاه')}</h2>${segment('tab',editorTabs(),state.tab)}
      <div class="ap-editor" data-ap-editor>${editor()}</div><p class="ap-muted">${t('These settings update your preview and are saved with your draft.','تنظیمات در پیش‌نمایش اعمال و همراه پیش‌نویس ذخیره می‌شوند.')}</p></div>
      <aside class="ap-card ap-preview"><div class="ap-preview-head"><h2>${customProduct()?t('Website preview','پیش‌نمایش وب‌سایت'):t('Storefront preview','پیش‌نمایش فروشگاه')}</h2>
      ${segment('device',[['wide',t('Desktop','دسکتاپ')],['narrow',t('Mobile','موبایل')]],state.device)}</div><div data-ap-preview></div></aside>`;
  }
  function hint(id, label, description) {
    return `<span class="ap-help"><button type="button" class="ap-help-trigger" aria-label="${label}" aria-describedby="ap-help-${id}" aria-expanded="false">?</button><span class="ap-help-popover" id="ap-help-${id}" role="tooltip">${description}</span></span>`;
  }
  const brandCategories = [
    ['retail','Retail & e-commerce','خرده‌فروشی و فروش آنلاین'],
    ['software','Technology & software','فناوری و نرم‌افزار'],
    ['services','Professional services','خدمات تخصصی'],
    ['creative','Design & media','طراحی و رسانه'],
    ['food','Food & hospitality','غذا و گردشگری'],
    ['health','Health & wellness','سلامت و تندرستی'],
    ['education','Education','آموزش'],
    ['manufacturing','Manufacturing & industry','تولید و صنعت'],
    ['other','Other','سایر'],
  ];
  const teamSizes = [
    ['solo','Just me','فقط خودم'], ['2-10','2–10 people','۲ تا ۱۰ نفر'],
    ['11-50','11–50 people','۱۱ تا ۵۰ نفر'], ['51-200','51–200 people','۵۱ تا ۲۰۰ نفر'],
    ['201+','201+ people','۲۰۱ نفر یا بیشتر'],
  ];
  const brandScopeOptions = [
    ['identity','Visual identity','هویت بصری'],
    ['homepage','Homepage layout','چیدمان صفحه اصلی'],
    ['catalog','Product catalog','کاتالوگ محصولات'],
    ['content','Copy and imagery','متن و تصاویر'],
  ];
  const displayLocale = () => regional?.code || (document.documentElement.lang === 'fa' ? 'fa' : 'en');
  const numberFormat = () => new Intl.NumberFormat(displayLocale());
  const countryCodes = 'AW AF AO AI AX AL AD AE AR AM AS AQ TF AG AU AT AZ BI BE BJ BQ BF BD BG BH BS BA BL BY BZ BM BO BR BB BN BT BV BW CF CA CC CH CL CN CI CM CD CG CK CO KM CV CR CU CW CX KY CY CZ DE DJ DM DK DO DZ EC EG ER EH ES EE ET FI FJ FK FR FO FM GA GB GE GG GH GI GN GP GM GW GQ GR GD GL GT GF GU GY HK HM HN HR HT HU ID IM IN IO IE IR IQ IS IL IT JM JE JO JP KZ KE KG KH KI KN KR KW LA LB LR LY LC LI LK LS LT LU LV MO MF MA MC MD MG MV MX MH MK ML MT MM ME MN MP MZ MR MS MQ MU MW MY YT NA NC NE NF NG NI NU NL NO NP NR NZ OM PK PA PN PE PH PW PG PL PR KP PT PY PS PF QA RE RO RU RW SA SD SN SG GS SH SJ SB SL SV SM SO PM RS SS ST SR SK SI SE SZ SX SC SY TC TD TG TH TJ TK TM TL TO TT TN TR TV TW TZ UG UA UM UY US UZ VA VC VE VG VI VN VU WF WS YE ZA ZM ZW'.split(' ');
  const localeOptions = items => items.map(([key,en,fa])=>[key,t(en,fa)]);
  const regionNames = () => new Intl.DisplayNames(displayLocale(), {type:'region'});
  const pickerOptions = (key, items) => items.map(([id,name]) =>
    `<button type="button" class="ap-picker-option" data-option="${id}" aria-pressed="${state[key]===id}"><span>${esc(name)}</span><span class="ap-picker-check" aria-hidden="true">✓</span></button>`).join('');
  function brandSelect(key, label, placeholder, items = []) {
    const country = key === 'brandCountry';
    const selected = country && countryCodes.includes(state[key])
      ? regionNames().of(state[key]) : items.find(([id])=>id===state[key])?.[1];
    const search=t('Search countries','جست‌وجوی کشورها');
    return `<div class="ap-field ap-picker" data-picker="${key}">
      <span class="ap-field-title" id="${key}-label">${label}${requirement(false)}</span>
      <button class="ap-picker-trigger" type="button" popovertarget="${key}-options" aria-labelledby="${key}-label ${key}-value" data-placeholder="${placeholder}" data-empty="${!selected}">
        <span id="${key}-value">${esc(selected||placeholder)}</span><span aria-hidden="true" class="ap-picker-chevron"></span>
      </button>
      <div class="ap-picker-menu" id="${key}-options" popover role="group" aria-labelledby="${key}-label">
        ${country?`<div class="ap-picker-search"><input type="search" aria-label="${search}" placeholder="${search}" autocomplete="off"></div>`:''}
        <div class="ap-picker-list">
          ${pickerOptions(key, [['',placeholder],...items])}
          <p class="ap-picker-empty" role="status" hidden>${t('No countries found','کشوری پیدا نشد')}</p>
        </div>
      </div>
    </div>`;
  }
  function mountPickers() {
    checkoutBody.querySelectorAll('.ap-picker').forEach(picker=>{
      const trigger=picker.querySelector('.ap-picker-trigger');
      const menu=picker.querySelector('.ap-picker-menu');
      const list=menu.querySelector('.ap-picker-list');
      const search=menu.querySelector('input');
      const empty=menu.querySelector('.ap-picker-empty');
      let options=Array.from(menu.querySelectorAll('.ap-picker-option'));
      const position=()=>{
        const rect=trigger.getBoundingClientRect();
        const below=innerHeight-rect.bottom-16;
        const above=rect.top-16;
        const flip=below<240&&above>below;
        const width=Math.min(innerWidth-24,Math.max(rect.width,220));
        const start=document.documentElement.dir==='rtl'?rect.right-width:rect.left;
        menu.style.width=width+'px';
        menu.style.left=Math.max(12,Math.min(start,innerWidth-width-12))+'px';
        menu.style.maxHeight=Math.min(340,Math.max(80,flip?above:below))+'px';
        menu.style.top=flip?'auto':rect.bottom+7+'px';
        menu.style.bottom=flip?innerHeight-rect.top+7+'px':'auto';
        menu.dataset.side=flip?'above':'below';
      };
      const filter=()=>{
        const query=search?.value.trim().toLocaleLowerCase()||'';
        options.forEach(option=>{
          option.hidden=Boolean(query)&&(!option.dataset.option||!option.textContent.toLocaleLowerCase().includes(query));
        });
        empty.hidden=options.some(option=>!option.hidden);
        list.scrollTop=0;
      };
      menu.addEventListener('beforetoggle',event=>{
        if(event.newState==='open') {
          if(search) {
            if(options.length===1) {
              const names=regionNames();
              const compare=new Intl.Collator(displayLocale()).compare;
              const countries=countryCodes.map(code=>[code,names.of(code)]).sort((a,b)=>compare(a[1],b[1]));
              empty.insertAdjacentHTML('beforebegin', pickerOptions(picker.dataset.picker, countries));
              options=Array.from(menu.querySelectorAll('.ap-picker-option'));
            }
            search.value='';
          }
          filter();
          position();
        }
      });
      menu.addEventListener('toggle',event=>{
        if(event.newState==='open') (search||options.find(option=>option.getAttribute('aria-pressed')==='true'))?.focus({preventScroll:!!search});
      });
      trigger.addEventListener('keydown',event=>{
        if(event.key!=='ArrowDown'&&event.key!=='ArrowUp') return;
        event.preventDefault();
        if(!menu.matches(':popover-open')) menu.showPopover();
      });
      search?.addEventListener('input',filter);
      search?.addEventListener('keydown',event=>{
        if(event.key!=='Enter'||event.isComposing) return;
        event.preventDefault();
        const matches=options.filter(option=>!option.hidden&&option.dataset.option);
        if(matches.length===1) matches[0].click();
      });
      menu.addEventListener('keydown',event=>{
        if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
        if(event.target===search&&['Home','End'].includes(event.key)) return;
        const visible=options.filter(option=>!option.hidden);
        if(!visible.length) return;
        const index=visible.indexOf(event.target);
        const target=event.key==='Home'?0:event.key==='End'?visible.length-1:
          event.key==='ArrowDown'?Math.min(index+1,visible.length-1):index<0?visible.length-1:Math.max(index-1,0);
        event.preventDefault();
        visible[target].focus();
      });
      menu.addEventListener('click',event=>{
        const option=event.target.closest('.ap-picker-option');
        if(!option) return;
        state[picker.dataset.picker]=option.dataset.option;
        options.forEach(item=>item.setAttribute('aria-pressed',String(item===option)));
        trigger.dataset.empty=String(!option.dataset.option);
        trigger.firstElementChild.textContent=option.dataset.option?option.firstElementChild.textContent:trigger.dataset.placeholder;
        remember();
        menu.hidePopover();
        trigger.focus();
      });
    });
  }
  function closePickers(event) {
    const menu=checkoutBody?.querySelector('.ap-picker-menu:popover-open');
    if(menu && !(event.target instanceof Node && menu.contains(event.target))) menu.hidePopover();
  }
  function brandSetup() {
    return `<div class="ap-brand-form">
      <section class="ap-card ap-brand-section" aria-labelledby="ap-brand-identity">
        <h2 id="ap-brand-identity">${t('Brand identity','هویت برند')}</h2>
        <div class="ap-brand-fields">
          ${field('brandName',t('Brand name','نام برند'),'text','autocomplete="organization" required maxlength="80"')}
          ${field('brandUrl',t('Website or reference URL','آدرس وب‌سایت یا نمونه'),'url','autocomplete="url" maxlength="500" pattern="[hH][tT][tT][pP][sS]?://.+" placeholder="https://"')}
          ${brandSelect('brandCategory',t('Business category','دستهٔ کسب‌وکار'),t('Select a category','انتخاب دسته'),localeOptions(brandCategories))}
          ${brandSelect('brandCountry',t('Country','کشور'),t('Select a country','انتخاب کشور'))}
          ${brandSelect('brandSize',t('Team size','اندازهٔ تیم'),t('Select team size','انتخاب تعداد افراد'),localeOptions(teamSizes))}
        </div>
        <div class="ap-drop">
          <div class="ap-label-line"><label for="ap-brand-files">${t('Brand assets','فایل‌های برند')}${requirement(false)}</label>${hint('files',t('About brand assets','راهنمای فایل‌های برند'),t('Add your logo, product images or brand guidelines. Only file names are saved in this draft.','لوگو، تصاویر محصول یا راهنمای برند را انتخاب کنید. فقط نام فایل‌ها در این پیش‌نویس ذخیره می‌شود.'))}</div>
          <input id="ap-brand-files" name="files" type="file" multiple accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,.zip" aria-describedby="ap-file-list">
          <small id="ap-file-list" data-ap-files aria-live="polite">${state.files.map(esc).join(', ')}</small>
        </div>
      </section>
      <section class="ap-card ap-brand-section">
        <fieldset><legend>${t('Delivery preference','اولویت تحویل')}${requirement(true)}</legend>
        ${choice('delivery','standard',t('Standard','عادی'))}${choice('delivery','priority',t('Priority','اولویت‌دار'),t('Subject to availability','بسته به ظرفیت'))}</fieldset>
        ${field('email',t('Contact email','ایمیل تماس'),'email',emailAttrs)}
      </section></div><aside class="ap-brand-rail">${summary()}</aside>`;
  }
  let brandSwitchObserver, brandLensMotion, brandPanelMotion, brandHeightMotion, brandOutgoing;
  function positionBrandLens(track, previous) {
    brandLensMotion?.cancel();
    const lens=track.querySelector('.connect-lens');
    const active=track.querySelector('[aria-selected="true"]');
    const left=active.offsetLeft;
    const width=active.offsetWidth;
    lens.style.left=left+'px';
    lens.style.width=width+'px';
    if(!previous||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const distance=previous.left-track.getBoundingClientRect().left-left;
    brandLensMotion=lens.animate([
      {transform:`translateX(${distance}px)`,width:previous.width+'px'},
      {transform:'translateX(0)',width:width+'px'},
    ],{duration:560,easing:'cubic-bezier(.42,0,.22,1)'});
  }
  function mountBrandSwitch() {
    const track=checkoutBody.querySelector('[data-brand-switch]');
    if(!track) return;
    const tabs=[...track.querySelectorAll('[role=tab]')];
    positionBrandLens(track);
    let trackWidth=track.clientWidth;
    brandSwitchObserver=new ResizeObserver(()=>{
      const width=track.clientWidth;
      if(width===trackWidth) return;
      trackWidth=width;
      positionBrandLens(track);
    });
    brandSwitchObserver.observe(track);
    track.addEventListener('keydown',event=>{
      const index=tabs.indexOf(event.target);
      if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const direction=getComputedStyle(track).direction==='rtl'?-1:1;
      const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:
        (index+tabs.length+direction*(event.key==='ArrowRight'?1:-1))%tabs.length;
      tabs[next].focus();
      tabs[next].click();
    });
  }
  function renderBrandPanel(panel, tab, direction) {
    const viewport=panel.parentElement;
    const height=viewport.getBoundingClientRect().height;
    brandPanelMotion?.cancel();
    brandHeightMotion?.cancel();
    brandOutgoing?.remove();
    const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches&&height;
    if(animate) {
      const outgoing=panel.cloneNode(true);
      outgoing.removeAttribute('id');
      outgoing.removeAttribute('data-ap-editor');
      outgoing.removeAttribute('role');
      outgoing.inert=true;
      outgoing.setAttribute('aria-hidden','true');
      outgoing.querySelectorAll('[id]').forEach(element=>element.removeAttribute('id'));
      outgoing.classList.add('connect-outgoing');
      viewport.append(outgoing);
      brandOutgoing=outgoing;
      outgoing.animate([{opacity:1},{opacity:0,translate:`0 ${-direction*5}px`}],
        {duration:160,fill:'forwards'}).finished.then(()=>outgoing.remove()).catch(()=>{});
    }
    panel.setAttribute('aria-labelledby',tab.id);
    panel.innerHTML=editor(true);
    if(!animate) return;
    const easing='cubic-bezier(.22,1,.36,1)';
    brandPanelMotion=panel.animate([{opacity:0,translate:`0 ${direction*8}px`},{opacity:1,translate:'0 0'}],{duration:300,easing});
    brandHeightMotion=viewport.animate([{height:height+'px'},{height:panel.offsetHeight+'px'}],{duration:360,easing});
  }
  function customizationScope() {
    return `<section class="ap-scope-panel" aria-labelledby="ap-brand-scope">
        <h3 id="ap-brand-scope">${t('What should we customize?','چه بخش‌هایی شخصی‌سازی شوند؟')}${requirement(false)}</h3>
        <div class="ap-brand-scope" role="group" aria-labelledby="ap-brand-scope">
        ${localeOptions(brandScopeOptions).map(([id,label])=>`<label class="ap-choice"><input name="brandScope" type="checkbox" value="${id}" ${state.brandScope.includes(id)?'checked':''}><span>${label}</span></label>`).join('')}
        </div>
</section>`;
  }
  function brandCustomization() {
    return `<section class="ap-card ap-brand-section" aria-labelledby="ap-site-preferences">
        <h2 id="ap-site-preferences">${t('Website preferences','ترجیحات طراحی سایت')}</h2>
        <div class="connect-switch" data-brand-switch role="tablist" aria-labelledby="ap-site-preferences">
          <span class="connect-lens" aria-hidden="true"></span>
          ${editorTabs().map(([id,label])=>`<button type="button" role="tab" id="ap-brand-tab-${id}" data-ap-tab="${id}" aria-controls="ap-brand-panel" aria-selected="${id===state.brandTab}" tabindex="${id===state.brandTab?0:-1}">${label}</button>`).join('')}
        </div>
        <div class="connect-viewport ap-brand-viewport"><div class="ap-editor" id="ap-brand-panel" data-ap-editor role="tabpanel" aria-labelledby="ap-brand-tab-${state.brandTab}" tabindex="0">${editor(true)}</div></div>
      </section><section class="ap-card ap-brand-section">        <div class="ap-field">
          <div class="ap-label-line"><label for="ap-brand-notes">${t('Setup notes','توضیحات راه‌اندازی')}${requirement(false)}</label>${hint('notes',t('About setup notes','راهنمای توضیحات راه‌اندازی'),t('Share the pages you want to change, examples you like, or anything that should stay as it is.','صفحه‌هایی که می‌خواهید تغییر کنند، نمونه‌هایی که می‌پسندید یا مواردی که باید حفظ شوند را بنویسید.'))}</div>
          <textarea id="ap-brand-notes" name="notes" rows="3" maxlength="1200" placeholder="${t('Pages, references, or special requirements','صفحات، نمونه‌ها یا نیازهای خاص')}">${esc(state.notes)}</textarea>
        </div>
      </section>`;
  }
  const editRow = (label,value,action) => `<div class="ap-edit-row"><div><small>${label}</small><strong>${value}</strong></div>${action ? button(t('Edit','ویرایش'),action) : ''}</div>`;
  function assemblyCard() {
    const plate = (name, contents) => `<g class="ap-plate ap-plate-${name}">
      <g transform="matrix(1 -.16 .57 .55 36 61)">
        <rect class="ap-plate-edge" x="0" y="7" width="238" height="112" rx="10"/>
        <rect class="ap-plate-face" width="238" height="112" rx="10"/>
        ${contents}
        <rect class="ap-plate-outline" width="238" height="112" rx="10" pathLength="1"/>
      </g>
    </g>`;
    const tiles = Array.from({length:4}, (_, i) => `<g class="ap-assembly-tile" data-tile="${i}">
      <rect width="42" height="62" rx="4"/><path d="M5 42V9h32v33z M5 42l13-14 8 8 5-4 6 10 M7 49h25 M7 55h17"/>
    </g>`).join('');
    return `<section class="ap-card ap-assembly" data-ap-assembly aria-labelledby="ap-assembly-title">
      <h2 id="ap-assembly-title">${t('Design preview','پیش‌نمایش طراحی')}</h2>
      <div class="ap-assembly-canvas">
        <svg viewBox="0 0 375 288" aria-hidden="true" focusable="false">
          <defs><linearGradient id="ap-assembly-surface" x2="1" y2="1" gradientUnits="objectBoundingBox">
            <stop stop-color="var(--ap-assembly-face)"/><stop offset="1" stop-color="var(--ap-assembly-tint)"/>
          </linearGradient></defs>
          <ellipse class="ap-assembly-shadow" cx="188" cy="253" rx="124" ry="12"/>
          <g class="ap-assembly-guides"><path d="M46 76v146 M265 29v146 M330 94v146"/></g>
          ${plate('layout', `<path class="ap-assembly-line" d="M14 17h210 M16 11h27 M197 11h23"/>
            <g class="ap-assembly-grid">${tiles}</g>`)}
          ${plate('content', `<g class="ap-assembly-copy">
            <text class="ap-assembly-headline" x="17" y="38" data-assembly-headline></text>
            <path class="ap-assembly-line" d="M17 48h68 M17 56h47"/>
            <rect class="ap-assembly-cta" x="17" y="66" width="93" height="24" rx="12"/>
            <text class="ap-assembly-button" x="63.5" y="81" text-anchor="middle" data-assembly-cta></text>
            </g><g class="ap-assembly-media"><rect x="139" y="23" width="77" height="65" rx="5"/>
            <path d="M147 79l22-27 15 13 9-10 15 24z"/></g>`)}
          ${plate('brand', `<text class="ap-assembly-type" x="16" y="59">Aa</text>
            <path class="ap-assembly-line" d="M17 68h97"/>
            ${[0,1,2].map(i=>`<rect class="ap-assembly-swatch" data-assembly-swatch x="${17+i*27}" y="77" width="21" height="12" rx="2"/>`).join('')}
            <g class="ap-assembly-media"><rect x="136" y="17" width="84" height="77" rx="5"/>
            <path d="M144 85l27-36 15 18 11-13 15 31z M144 85h68"/></g>`)}
        </svg>
      </div>
      <p data-assembly-caption></p>
    </section>`;
  }

  function brandOrderCard() {
    return `<section class="ap-card ap-assembly-order">
      <h2>${t('Order & next step','سفارش و قدم بعد')}</h2>
      <div class="ap-item"><img src="${esc(frames[0].src)}" alt=""><div><strong>${esc(product.name)}</strong>
        <small>${license()} · ${setupName()}</small></div></div>
      <dl><div><dt>${customProduct()?t('Starting price','قیمت پایه'):t('License price','قیمت مجوز')}</dt><dd><bdi data-ap-amount>${amount()}</bdi></dd></div>
        <div><dt>${t('Setup quote','برآورد راه‌اندازی')}</dt><dd>${t('Pending','در انتظار برآورد')}</dd></div></dl>
      ${button(t('Edit brand details','ویرایش مشخصات برند'),'setup')}
      <p>${t('Choose a payment method and save your draft in the next step.','در مرحلهٔ بعد روش پرداخت را انتخاب کنید و پیش‌نویس را ذخیره کنید.')}</p>
    </section>`;
  }

  function updateAssembly() {
    const preview = checkoutBody?.querySelector('[data-ap-assembly]');
    if (!preview) return;
    const colors = state.brandColors.split(',').map(hexColor).filter(Boolean);
    preview.dataset.mode = state.brandTab;
    preview.dataset.layout = state.layout;
    preview.dataset.density = [2,3,4].includes(Number(state.density)) ? state.density : '3';
    preview.dataset.grid = String(state.showProducts);
    preview.style.setProperty('--assembly-accent', colors.at(-1) || '#5264e8');
    const font = state.brandFont.trim().toLowerCase();
    const families = {inter:'Inter, system-ui', vazirmatn:'Vazirmatn, system-ui', georgia:'Georgia, serif', helvetica:'Helvetica, sans-serif'};
    preview.style.setProperty('--assembly-type', Object.hasOwn(families,font) ? families[font] : 'inherit');
    const fit = (value, max) => {
      const chars = Array.from(value);
      return chars.length > max ? chars.slice(0,max-1).join('')+'…' : value;
    };
    const headline = preview.querySelector('[data-assembly-headline]');
    const rightToLeft = rtl();
    headline.setAttribute('direction', rightToLeft ? 'rtl' : 'ltr');
    headline.setAttribute('text-anchor', 'start');
    headline.setAttribute('x', rightToLeft ? '122' : '17');
    headline.textContent = fit(state.headline || t('Your headline','تیتر شما'), 17);
    const cta = preview.querySelector('[data-assembly-cta]');
    cta.setAttribute('direction', rightToLeft ? 'rtl' : 'ltr');
    cta.textContent = fit(state.cta || t('Shop now','خرید کنید'), 15);
    headline.removeAttribute('textLength');
    cta.removeAttribute('textLength');
    for (const [label, width] of [[headline, 108], [cta, 79]]) {
      if (label.getComputedTextLength() > width) {
        label.setAttribute('textLength', String(width));
        label.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
    }
    preview.querySelectorAll('[data-assembly-swatch]').forEach((swatch,i) => {
      swatch.style.fill = colors.at(-1-i) || ['var(--assembly-accent)','#a5acc7','#e2e4f0'][i];
    });
    const captions = {
      brand:t('Color and type shape your brand layer.','رنگ و فونت، لایهٔ هویت برند را شکل می‌دهند.'),
      layout:t('Arrange the header and product grid.','سربرگ و شبکهٔ محصولات را بچینید.'),
      content:t('See your headline and button in place.','تیتر و متن دکمه را در جای خود ببینید.'),
    };
    preview.querySelector('[data-assembly-caption]').textContent = captions[state.brandTab] || captions.brand;
  }

  function review() {
    if(state.path==='brand') {
      return `<div class="ap-brand-form">${brandCustomization()}</div>
        <aside class="ap-rail ap-assembly-rail">${assemblyCard()}${brandOrderCard()}</aside>`;
    }
    return `<div class="ap-card ap-editor">${field('email',t('Contact email','ایمیل تماس'),'email',emailAttrs)}
      ${editRow(customProduct()?t('Project','پروژه'):t('License','مجوز'),license(),'license')}${editRow(t('Setup','راه‌اندازی'),setupName(),'setup')}
      ${editRow(t('Delivery','تحویل'),customProduct()?t('Custom implementation','اجرای اختصاصی'):t('Digital access','دسترسی دیجیتال'))}</div><aside>${summary()}</aside>`;
  }
  const paymentMethods = [
    ['card','Credit or debit card','کارت اعتباری یا نقدی','card'],
    ['applepay','Apple Pay','Apple Pay','applepay'],
    ['googlepay','Google Pay','Google Pay','googlepay'],
    ['paypal','PayPal','PayPal','paypal'],
    ['wallet','Wallet','کیف پول','wallet'],
  ];
  function paymentIcon(id) {
    if(id==='card') return '<svg viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="3" width="28" height="18" rx="4"/><path d="M2 9h28M7 15h7"/></svg>';
    if(id==='wallet') return '<svg viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="3" width="28" height="19" rx="4"/><path d="M3 7h24M23 12h7v6h-7a3 3 0 0 1 0-6Z"/><circle cx="24" cy="15" r=".8" fill="currentColor"/></svg>';
    return `<img src="/concept-02/assets/payment/${id}.svg" alt="" aria-hidden="true">`;
  }
  function paymentMarks(id, fallback) {
    const services = {
      applepay: ['apple-mark','applepay'],
      googlepay: ['google-mark','googlepay'],
      paypal: ['paypal-mark','paypal-wordmark'],
    };
    const pair = services[id];
    const symbol = paymentIcon(pair ? pair[0] : fallback);
    const identity = pair ? paymentIcon(pair[1]) : id==='card'
      ? `<span class="ap-card-brands">${paymentIcon('visa')}${paymentIcon('mastercard')}</span>`
      : `<span class="ap-wallet-wordmark">${t('Wallet','کیف پول')}</span>`;
    return `<span class="ap-pay-icon ap-mark-${id}" aria-hidden="true">
      <span class="ap-pay-symbol">${symbol}</span>
      <span class="ap-pay-identity">${identity}</span>
    </span>`;
  }
  function paymentFields() {
    const method=paymentMethods.find(([id])=>id===state.paymentMethod)||paymentMethods[0];
    if(method[0]==='card') return `<div class="ap-payment-panel" id="ap-payment-panel"><div class="ap-payment-panel-head"><h3>${t('Card details','مشخصات کارت')}</h3><span class="ap-card-brands">${paymentIcon('visa')}${paymentIcon('mastercard')}</span></div>
      <p class="ap-payment-caption" id="ap-card-preview-note">${t('Field preview · Card entry opens after a secure payment provider is connected.','پیش‌نمایش فیلدها · ورود اطلاعات کارت پس از اتصال درگاه امن فعال می‌شود.')}</p>
      <fieldset class="ap-card-fields" disabled aria-describedby="ap-card-preview-note"><legend class="ap-sr-only">${t('Card details preview','پیش‌نمایش مشخصات کارت')}</legend>
        <label>${t('Card number','شماره کارت')} ${requirement(true)}<input type="text" placeholder="0000 0000 0000 0000" inputmode="numeric" autocomplete="off"></label>
        <div class="ap-payment-field-pair"><label>${t('Expiration date','تاریخ انقضا')} ${requirement(true)}<input type="text" placeholder="${esc(t('MM / YY','ماه / سال'))}" autocomplete="off"></label><label>${t('Security code','کد امنیتی')} ${requirement(true)}<input type="text" placeholder="CVV" autocomplete="off"></label></div>
        <h3 class="ap-billing-heading">${t('Billing details','اطلاعات صورتحساب')}</h3>
        <label>${t('Name on card','نام روی کارت')} ${requirement(true)}<input type="text" placeholder="${t('Full name','نام و نام خانوادگی')}" autocomplete="off"></label>
        <label>${t('Billing country or region','کشور یا منطقهٔ صورتحساب')} ${requirement(true)}<select><option>${t('Select country or region','انتخاب کشور یا منطقه')}</option></select></label>
        <label>${t('Billing address','آدرس صورتحساب')} ${requirement(true)}<input type="text" placeholder="${t('Street address','آدرس خیابان')}" autocomplete="off"></label>
        <label>${t('Apartment, suite or unit','آپارتمان، طبقه یا واحد')} ${requirement(false)}<input type="text" placeholder="${t('Address line 2','خط دوم آدرس')}" autocomplete="off"></label>
        <div class="ap-payment-field-pair"><label>${t('City','شهر')} ${requirement(true)}<input type="text" placeholder="${t('City','شهر')}" autocomplete="off"></label><label>${t('Postal code','کد پستی')} ${requirement(true)}<input type="text" placeholder="${t('Postal code','کد پستی')}" autocomplete="off"></label></div>
      </fieldset></div>`;
    return `<div class="ap-payment-panel ap-digital-payment" id="ap-payment-panel"><span class="ap-digital-mark ap-mark-${method[0]}">${paymentIcon(method[0]==='paypal'?'paypal-wordmark':method[3])}</span><h3>${t(method[1],method[2])}</h3><p>${method[0]==='wallet'?t('A connected wallet will show your available balance and request your confirmation.','پس از اتصال کیف پول، موجودی قابل استفاده و تأیید شما نمایش داده می‌شود.'):t('Authorize your payment securely with your selected provider. Availability depends on your device, region and payment provider.','پرداخت را در محیط امن سرویس انتخابی تأیید خواهید کرد. دسترسی به دستگاه، منطقه و درگاه بستگی دارد.')}</p><button type="button" class="ap-provider-button ap-provider-${method[0]}" disabled>${paymentIcon(method[0]==='paypal'?'paypal-wordmark':method[3])}<span>${t('Not connected','متصل نیست')}</span></button><small>${t('No account or payment information is requested here.','در اینجا اطلاعات حساب یا پرداخت دریافت نمی‌شود.')}</small></div>`;
  }
  function payment() {
    return `<div class="ap-payment-column"><section class="ap-card ap-payment-card"><header><span class="ap-payment-eyebrow">${t('CHECKOUT','تکمیل سفارش')}</span><h2>${t('How would you like to pay?','چطور می‌خواهید پرداخت کنید؟')}</h2><p class="ap-muted">${t('Choose your preferred payment method.','روش پرداخت دلخواهتان را انتخاب کنید.')}</p></header>
      <fieldset class="ap-payment-methods"><legend class="ap-sr-only">${t('Payment method','روش پرداخت')}</legend>${paymentMethods.map(([id,en,fa,icon])=>`<label class="ap-pay-option"><input type="radio" name="paymentMethod" value="${id}" ${state.paymentMethod===id?'checked':''} aria-controls="ap-payment-panel">${paymentMarks(id,icon)}<span>${t(en,fa)}</span><span class="ap-pay-check" aria-hidden="true"></span></label>`).join('')}</fieldset>
      <div data-payment-fields aria-live="polite">${paymentFields()}</div></section>
      <section class="ap-card ap-payment-availability"><span aria-hidden="true">ⓘ</span><div><h3>${t('Payment is not connected yet','درگاه پرداخت هنوز متصل نیست')}</h3><p>${t('You can choose a method and save an order draft. No payment will be collected. Brand setup pricing must be confirmed before purchase.','می‌توانید روش دلخواه را انتخاب و پیش‌نویس سفارش را ذخیره کنید. مبلغی دریافت نمی‌شود. هزینهٔ راه‌اندازی سفارشی پیش از خرید باید تأیید شود.')}</p><button type="button" class="ap-quiet ap-order-request-jump" data-ap-action="order-request" hidden>${t('Product enquiry','درخواست دربارهٔ محصول')}</button></div></section></div>
      <aside class="ap-rail">${summary()}<section class="ap-card ap-payment-contact"><h2>${t('Contact details','اطلاعات تماس')}</h2>${editRow(t('Contact email','ایمیل تماس'),esc(state.email),state.path==='brand'?'setup':'review')}<p class="ap-muted">${t('Digital delivery · No shipping address needed.','تحویل دیجیتال · آدرس ارسال لازم نیست.')}</p></section></aside>`;
  }
  function orderDetails() {
    const density = Number(state.density);
    const details = {
      license:state.license,
      setup:state.path,
      delivery:state.path === 'brand' && state.delivery === 'priority' ? 'priority' : 'standard',
      layout:state.layout === 'stack' ? 'stack' : 'split',
      density:[2,3,4].includes(density) ? density : 3,
      showProducts:state.showProducts,
      headline:state.headline.trim().slice(0,70),
      cta:state.cta.trim().slice(0,24),
    };
    if (state.path !== 'brand') {
      return {
        ...details,
        storeName:state.name.trim().slice(0,40),
        themeColor:hexColor(state.color) || hexColor(defaults.color),
        themeFont:storefrontFonts.some(([font]) => font === state.font) ? state.font : defaults.font,
      };
    }
    const reference = state.brandUrl.trim();
    const palette = [...new Set(state.brandColors.split(',').map(hexColor).filter(Boolean))];
    const scope = brandScopeOptions.map(([id]) => id).filter(id => state.brandScope.includes(id));
    return {
      ...details,
      ...(reference && validReference(reference) && {reference}),
      brandName:state.brandName.trim().slice(0,80),
      brandCategory:state.brandCategory.slice(0,32),
      brandCountry:state.brandCountry.slice(0,2),
      brandSize:state.brandSize.slice(0,12),
      brandGoal:state.brandGoal.slice(0,8),
      brandPages:state.brandPages.trim().slice(0,200),
      brandAssetsStatus:state.brandAssetsStatus.slice(0,8),
      brandAudience:state.brandAudience.trim().slice(0,140),
      brandColors:palette.slice(0,Math.floor(1200 / '#000000, '.length)).join(', '),
      brandFont:state.brandFont.trim().slice(0,80),
      brandNotes:state.notes.trim().slice(0,1200),
      ...(scope.length && {brandScope:scope}),
    };
  }
  function show(next) {
    releaseProductIntake?.();
    releaseProductIntake=undefined;
    releaseActionGlass?.();
    releaseActionGlass=undefined;
    brandSwitchObserver?.disconnect();
    brandLensMotion?.cancel();
    brandPanelMotion?.cancel();
    brandHeightMotion?.cancel();
    brandOutgoing?.remove();
    stage = next;
    const options = {
      self: [customProduct()?t('Set up your website','وب‌سایتتان را تنظیم کنید'):t('Set up your store','فروشگاهتان را تنظیم کنید'),selfSetup,t('Review order','مرور سفارش'),'review'],
      brand: [t('Brand setup','راه‌اندازی سفارشی'),brandSetup,t('Next','بعدی'),'review'],
      review: [t('Review your order','مرور سفارش'),review,t('Continue to payment','ادامه به پرداخت'),'payment'],
      payment: [t('Payment','پرداخت'),payment,t('Save order draft','ذخیره پیش‌نویس سفارش'),'save'],
    };
    if(next==='review' && state.path==='brand') {
      options.review=[t('Customize your brand','شخصی‌سازی برند'),review,t('Continue to payment','ادامه به پرداخت'),'payment'];
    }
    const [title,body,action,nextAction]=options[next];
    const step = next==='payment'?2:next==='review'?1:0;
    const stepCount=3;
    document.title=title+' · '+product.name+' · '+t('Yasin Store','فروشگاه یاسین');
    checkoutBody.dataset.stage=next;
    const stepNumber = numberFormat();
    checkoutBody.innerHTML = `<header class="ap-check-head"><div class="entry-actions"><button type="button" class="entry-contact ap-back" data-ap-action="back"><span aria-hidden="true">${t('←','→')}</span> ${t('Back','بازگشت')}</button></div><a class="ap-check-brand" href="${productHref()}"><img src="/concept-02/favicon/favicon.svg" width="26" height="26" alt=""><span>${esc(product.name)}</span></a><nav class="connect-progress" aria-label="${t('Checkout progress','پیشرفت سفارش')}">
      <span aria-current="step">${t('{step} of {total}', '{step} از {total}').replace('{step}', stepNumber.format(step+1)).replace('{total}', stepNumber.format(stepCount))} · ${[t('Setup','راه‌اندازی'),state.path==='brand'?t('Customize','شخصی‌سازی'):t('Review','مرور'),t('Payment','پرداخت')][step]}</span>
      <span class="ap-step-dots" aria-hidden="true">${Array.from({length:stepCount},(_,i)=>`<i data-step-state="${i===step?'current':i<step?'done':'upcoming'}"></i>`).join('')}</span></nav></header>
      <form class="ap-flow"><div class="ap-flow-title"><h1 tabindex="-1">${title}</h1><p class="ap-step-requirements">${next==='brand'?t('Brand name and contact email are required. All other details are optional.','نام برند و ایمیل تماس اجباری هستند؛ سایر اطلاعات اختیاری است.'):next==='self'?t('All customization fields are optional. You can continue with the defaults.','تمام تنظیمات اختیاری هستند؛ می‌توانید با پیش‌فرض‌ها ادامه دهید.'):next==='review'&&state.path==='brand'?t('All design preferences are optional. Share only what matters to your brand.','همهٔ ترجیحات طراحی اختیاری‌اند؛ فقط موارد مهم برای برندتان را مشخص کنید.'):next==='review'?t('A contact email is required for digital delivery.','ایمیل تماس برای تحویل دیجیتال اجباری است.'):t('Payment preview · Save your preferred method with your draft.','پیش‌نمایش پرداخت · روش دلخواه را همراه پیش‌نویس ذخیره کنید.')}</p>${next==='brand'? `<p>${t('Tell us how the template should look and work for your brand.','بگویید قالب برای برندتان چه ظاهر و عملکردی داشته باشد.')}</p>`:''}</div><div class="ap-check-grid">${body()}</div><footer class="ap-actions"><span class="ap-action-lens" aria-hidden="true"></span>
      ${next==='self'?button(t('Use defaults','تنظیمات پیش‌فرض'),'defaults'):''}
      <strong><bdi${state.path === 'self' ? ' data-ap-amount' : ''}>${customProduct()?amount():state.path==='brand'?t('Pending','در انتظار'):amount()}</bdi></strong>
      <button type="submit" class="ap-primary" data-next="${nextAction}">${action}</button></footer><p role="status" class="ap-status" tabindex="-1"></p></form>
      ${next === 'payment' ? '<div class="ap-flow ap-product-request-region" data-ap-product-request></div>' : ''}`;
    const requestContainer = checkoutBody.querySelector('[data-ap-product-request]');
    if(requestContainer&&customProduct()){
      requestContainer.innerHTML=`<section class="ap-card ap-product-intake"><h2>${t('Complete your order','تکمیل سفارش')}</h2><p class="ap-muted">${t('Continue to the dedicated website order form. Your selected design and preferences will be included. No payment is collected before confirmation.','به فرم اختصاصی ثبت سفارش وب‌سایت ادامه دهید. طرح و ترجیحات شما منتقل می‌شوند. پیش از تأیید، هزینه‌ای دریافت نمی‌شود.')}</p><a class="ap-primary ap-start" data-customer-service-order href="${esc(serviceHref())}">${t('Continue to order form','ادامه و ثبت سفارش')}</a></section>`;
      checkoutBody.querySelector('[data-ap-action="order-request"]').hidden=false;
    } else if (requestContainer) {
      import('/concept-02/product-intake.mjs?v=4').then(({mountProductIntake}) => {
        if (!requestContainer.isConnected) return;
        const locale = regional?.code ?? (document.documentElement.lang === 'fa' ? 'fa-IR' : 'en-US');
        releaseProductIntake = mountProductIntake(requestContainer, {
          slug:product.id, email:state.email, locale, translate:t,
          details:orderDetails,
        }, productSubmission);
        checkoutBody.querySelector('[data-ap-action="order-request"]').hidden = false;
      }).catch(() => {});
    }
    const actionCard=checkoutBody.querySelector('.ap-action-lens');
    if (!matchMedia('(pointer: coarse)').matches) {
      import('/concept-02/clear-glass.mjs?v=4').then(({mountClearGlass})=>{
        if(actionCard.isConnected) releaseActionGlass=mountClearGlass(actionCard);
      }).catch(()=>{});
    }
    mountPickers();
    mountBrandSwitch();
    paintPreview();
    checkoutBody.querySelector('h1').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
  function mountCheckout(item, images, root) {
    product=item;
    frames=images;
    checkoutBody=root;
    restoreStage();
    window.addEventListener('hashchange',restoreStage);
    window.addEventListener('scroll',closePickers,{capture:true,passive:true});
    window.addEventListener('resize',closePickers);
  }
  function save(status) {
    try {
      const {name,color,font,layout,density,showProducts,headline,cta,license,path,setupChoice,paymentMethod,delivery,email,notes,files,brandName,brandUrl,brandCategory,brandCountry,brandSize,brandGoal,brandPages,brandAssetsStatus,brandAudience,brandColors,brandFont,brandScope}=state;
      localStorage.setItem(savedKey, JSON.stringify({name,color,font,layout,density,showProducts,headline,cta,license,path,setupChoice,paymentMethod,delivery,email,notes,files,brandName,brandUrl,brandCategory,brandCountry,brandSize,brandGoal,brandPages,brandAssetsStatus,brandAudience,brandColors,brandFont,brandScope}));
      status.textContent=t('Draft saved on this device. Nothing was sent or charged.','پیش‌نویس روی این دستگاه ذخیره شد. اطلاعات ارسال نشد و مبلغی دریافت نشد.');
    } catch {
      status.textContent=t('This browser could not save your draft.','ذخیره پیش‌نویس در این مرورگر ممکن نبود.');
    }
  }
  document.addEventListener('submit',event=>{
    if (!event.target.matches('.ap-flow')) return;
    event.preventDefault();
    const next=event.submitter?.dataset.next;
    if(stage==='brand'||next==='payment'&&state.path==='brand') {
      const problem=brandProblem();
      if(problem) {
        if(stage!=='brand') navigate('brand');
        const field=checkoutBody.querySelector(`[name=${problem}]`);
        const messages={
          brandName:t('Enter your brand name.','نام برند را وارد کنید.'),
          email:t('Enter a valid email address.','یک نشانی ایمیل معتبر وارد کنید.'),
          brandUrl:t('Enter an HTTP or HTTPS link without a username or password.','لینک را با HTTP یا HTTPS و بدون نام کاربری یا رمز عبور وارد کنید.'),
        };
        field.setCustomValidity(messages[problem]);field.reportValidity();return;
      }
    }
    if (next==='save') {
      const status=event.target.querySelector('.ap-status');
      save(status);
      status.focus();
    }
    else if (next) navigate(next);
  });
  function updatePalette(hex, remove=false) {
    const colors=state.brandColors.split(',').map(value=>value.trim()).filter(Boolean);
    const next=colors.filter(value=>hexColor(value)!==hex);
    if(!remove) next.push(hex);
    state.brandColors=next.join(', ');
    const palette=checkoutBody.querySelector('[data-ap-palette]');
    palette.innerHTML=colorChoices();
    updateAssembly();
    remember();
    (palette.querySelector(`[data-ap-color="${hex}"]`)||checkoutBody.querySelector('.ap-custom-color'))?.focus();
  }
  document.addEventListener('pointerdown',event=>{
    const plane=event.target.closest('[data-color-plane]');
    if(!plane||event.button!==0) return;
    const sample=pointer=>{
      const rect=plane.getBoundingClientRect();
      const x=Math.min(1,Math.max(0,(pointer.clientX-rect.left)/rect.width));
      const y=Math.min(1,Math.max(0,(pointer.clientY-rect.top)/rect.height));
      const marker=plane.querySelector('[data-color-marker]');
      marker.hidden=false;
      marker.style.left=x*100+'%';
      marker.style.top=y*100+'%';
      plane.dataset.x=x; plane.dataset.y=y;
      syncCustomColor(plane.closest('dialog'),hslHex(y*360,1,1-x));
      plane.dataset.x=x;plane.dataset.y=y;
      plane.querySelector('[data-color-marker]').style.left=x*100+'%';
      plane.querySelector('[data-color-marker]').style.top=y*100+'%';
    };
    plane.setPointerCapture(event.pointerId);
    plane.onpointermove=sample;
    plane.onlostpointercapture=()=>{plane.onpointermove=null;};
    sample(event);
  });
  document.addEventListener('keydown',event=>{
    const plane=event.target.closest('[data-color-plane]');
    if(plane && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const x=Math.min(1,Math.max(0,Number(plane.dataset.x)+(event.key==='ArrowRight' ? .02 : event.key==='ArrowLeft' ? -.02 : 0)));
      const y=Math.min(1,Math.max(0,Number(plane.dataset.y)+(event.key==='ArrowDown' ? .02 : event.key==='ArrowUp' ? -.02 : 0)));
      plane.dataset.x=x;plane.dataset.y=y;
      syncCustomColor(plane.closest('dialog'),hslHex(y*360,1,1-x));
      plane.dataset.x=x;plane.dataset.y=y;
      plane.querySelector('[data-color-marker]').style.left=x*100+'%';
      plane.querySelector('[data-color-marker]').style.top=y*100+'%';
    }
    const cell=event.target.closest('[data-color-cell]');
    const offsets={ArrowRight:1,ArrowLeft:-1,ArrowDown:12,ArrowUp:-12};
    if(cell&&Object.hasOwn(offsets,event.key)) {
      event.preventDefault();
      const cells=Array.from(cell.parentElement.children);
      const next=cells[Math.max(0,Math.min(cells.length-1,cells.indexOf(cell)+offsets[event.key]))];
      cell.parentElement.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1');
      next.tabIndex=0;
      next.focus();
    }
    if(event.key==='Enter'&&event.target.matches('[data-color-hex],[data-color-number]')) {
      event.preventDefault();
      event.target.closest('dialog').querySelector('[data-ap-action="add-color"]').click();
    }
  });
  document.addEventListener('input',event=>{
    const field=event.target;
    if (event.isTrusted && field.closest('.ap-checkout form.ap-flow') && field.name && field.name !== 'paymentMethod') {
      startProductOrder(product.id);
    }
    if(field.matches('[data-color-hex],[data-color-spectrum],[data-color-channel],[data-color-number]')) {
      const dialog=field.closest('dialog');
      if(field.matches('[data-color-number]')) {
        if(field.value===''||!Number.isInteger(Number(field.value))||Number(field.value)<0||Number(field.value)>255) return;
        dialog.querySelector(`[data-color-channel="${field.dataset.colorNumber}"]`).value=field.value;
      }
      const hex=field.matches('[data-color-channel],[data-color-number]')?
        '#'+Array.from(dialog.querySelectorAll('[data-color-channel]'),slider=>Number(slider.value).toString(16).padStart(2,'0')).join('').toUpperCase():
        hexColor(field.value);
      if(hex) syncCustomColor(dialog,hex,!field.matches('[data-color-hex]'));
      return;
    }
    if (!field.closest('.ap-checkout,.ap-product') || !(field.name in state) || field.type==='file') return;
    if(['brandName','brandUrl','email'].includes(field.name)) field.setCustomValidity('');
    if(field.name==='paymentMethod') {
      if(!paymentMethods.some(([id])=>id===field.value)) return;
      state.paymentMethod=field.value;remember();
      checkoutBody.querySelector('[data-payment-fields]').innerHTML=paymentFields();
      return;
    }
    if(field.name==='path') state.setupChoice=true;
    if(field.name==='brandScope') {
      state.brandScope=Array.from(checkoutBody.querySelectorAll('[name=brandScope]:checked'),input=>input.value);
    } else {
      state[field.name]=field.type==='checkbox'?field.checked:field.value;
    }
    const productPage=main();
    if(productPage) {
      productPage.classList.toggle('ap-studio',studio());
      const start=productPage.querySelector('[data-ap-start]');
      start.textContent=buyLabel();
      start.href=checkoutHref();
    }
    remember();
    paintPreview();
  });
  document.addEventListener('change',event=>{
    const field=event.target;
    if (!field.closest('.ap-checkout') || field.type!=='file') return;
    if(field.name==='files') {
      state.files=Array.from(field.files,file=>file.name);
      checkoutBody.querySelector('[data-ap-files]').textContent=state.files.join(', ');
      remember();
    }
    if(field.name==='logo') {
      if(state.logo) URL.revokeObjectURL(state.logo);
      state.logo=field.files[0]?.type.match(/^image\/(png|jpeg|webp)$/) ? URL.createObjectURL(field.files[0]) : '';
      paintPreview();
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape') return;
    const help=event.target.closest('.ap-help');
    if(!help) return;
    help.dataset.dismissed='true';
    help.querySelector('button').setAttribute('aria-expanded','false');
  });
  document.addEventListener('focusin',event=>{
    const help=event.target.closest('.ap-help');
    if(help) delete help.dataset.dismissed;
  });
  document.addEventListener('click',event=>{
    const start=event.target.closest('[data-ap-start]');
    if(start) {
      const root=start.closest('.ap-product');
      if (event.isTrusted) startProductOrder(product.id, true);
      const selected=root.querySelector('[name=path]:checked')?.value;
      if(selected==='brand'||selected==='self') {state.path=selected;state.setupChoice=true;}
      const selectedLicense=root.querySelector('[name=license]:checked')?.value;
      if(selectedLicense==='personal'||selectedLicense==='studio') state.license=selectedLicense;
      remember();
      start.href=checkoutHref();
      return;
    }
    const helpTrigger=event.target.closest('.ap-help-trigger');
    checkoutBody?.querySelectorAll('.ap-help-trigger[aria-expanded=true]').forEach(trigger=>{
      if(trigger!==helpTrigger) trigger.setAttribute('aria-expanded','false');
    });
    if(helpTrigger) {
      const open=helpTrigger.getAttribute('aria-expanded')==='true';
      helpTrigger.setAttribute('aria-expanded',String(!open));
      helpTrigger.parentElement.dataset.dismissed=String(open);
      return;
    }
    const mode=event.target.closest('[data-color-mode]');
    if(mode) {
      const dialog=mode.closest('dialog');
      syncCustomColor(dialog,dialog.dataset.color||'#007AFF');
      dialog.querySelectorAll('[data-color-mode]').forEach(item=>item.setAttribute('aria-pressed',String(item===mode)));
      dialog.querySelectorAll('[data-color-panel]').forEach(panel=>panel.hidden=panel.dataset.colorPanel!==mode.dataset.colorMode);
      return;
    }
    const preset=event.target.closest('[data-color-preset]');
    if(preset) { syncCustomColor(preset.closest('dialog'),preset.dataset.colorPreset);return; }
    const cell=event.target.closest('[data-color-cell]');
    if(cell) {
      syncCustomColor(cell.closest('dialog'),cell.dataset.colorCell);
      cell.focus();
      return;
    }
    const swatch=event.target.closest('button[data-ap-color]');
    if(swatch) {
      updatePalette(swatch.dataset.apColor,swatch.getAttribute('aria-pressed')==='true');
      return;
    }
    const target=event.target.closest('button[data-ap-action],button[data-ap-tab],button[data-ap-device]');
    if(!target) return;
    const {apAction,apTab,apDevice}=target.dataset;
    if(apTab || apDevice) {
      const custom=stage==='review'&&state.path==='brand';
      const key=apTab?(custom?'brandTab':'tab'):'device';
      if(custom && state[key]===apTab) return;
      state[key]=apTab||apDevice;
      const track=target.parentElement;
      const previous=custom?track.querySelector('.connect-lens').getBoundingClientRect():null;
      const tabs=[...track.querySelectorAll('button')];
      const direction=custom&&tabs.indexOf(target)<tabs.findIndex(button=>button.getAttribute('aria-selected')==='true')?-1:1;
      tabs.forEach(button=>{
        button.setAttribute(custom?'aria-selected':'aria-pressed',String(button===target));
        if(custom) button.tabIndex=button===target?0:-1;
      });
      if(custom) positionBrandLens(track,previous);
      if(apTab) {
        const fields=checkoutBody.querySelector('[data-ap-editor]');
        if(custom) renderBrandPanel(fields,target,direction);
        else fields.innerHTML=editor();
      }
      remember();
      paintPreview();
      return;
    }
    switch(apAction) {
      case 'custom-color': {
        const dialog=checkoutBody.querySelector('.ap-color-dialog');
        syncCustomColor(dialog,hexColor(dialog.querySelector('[data-color-hex]').value)||'#007AFF');
        dialog.showModal();
        break;
      }
      case 'eyedropper': {
        const dialog=target.closest('dialog');
        if('EyeDropper' in window) new window.EyeDropper().open().then(result=>syncCustomColor(dialog,hexColor(result.sRGBHex))).catch(()=>{});
        break;
      }
      case 'cancel-color': target.closest('dialog').close(); break;
      case 'add-color': {
        const dialog=target.closest('dialog');
        const invalid=Array.from(dialog.querySelectorAll('[data-color-number]')).find(input=>!input.checkValidity()||input.value==='');
        if(invalid) { invalid.reportValidity();invalid.focus();break; }
        const hex=hexColor(dialog.querySelector('[data-color-hex]').value);
        if(!hex) {
          dialog.querySelector('[data-color-error]').textContent=t('Enter a six-digit HEX color.','کد HEX شش‌رقمی وارد کنید.');
          dialog.querySelector('[data-color-hex]').focus();
          break;
        }
        dialog.close();
        updatePalette(hex);
        break;
      }
      case 'kai': {
        // The initial question and reply should be about the viewed product,
        // not a generic Store conversation. Keep the service's Kai motion/dialog.
        const scope=(product.includes||[]).filter(Boolean).join(' · ');
        const description=[product.name,product.summary||product.body||productSubtitle()].filter(Boolean).join(' — ');
        const context={
          key:'product:'+product.id,name:product.name,description,
          advice:scope?scope:(product.scopeCopy||product.audienceCopy||product.summary||''),
          next:t('Choose your project','انتخاب پروژه')+' · '+t('Make it yours','روش راه‌اندازی'),
        };
        if(window.YasinCompanion)window.YasinCompanion.openCategory(context,target);
        else import('/concept-02/companion.js?v=media-alt-1').then(()=>{
          if(target.isConnected)window.YasinCompanion?.openCategory(context,target);
        }).catch(()=>{});
        break;
      }
      case 'order-request': {
        const section = checkoutBody.querySelector('[data-ap-product-request]');
        if (event.isTrusted && section?.querySelector('form')) startProductOrder(product.id);
        section?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
        section?.querySelector('h2')?.focus({preventScroll:true});
        break;
      }
      case 'back':
        if(stage==='payment') navigate('review');
        else if(stage==='review') navigate(state.path);
        else location.assign(productHref());
        break;
      case 'license': location.assign(productHref('#choose-license')); break;
      case 'setup': navigate(state.path); break;
      case 'review': navigate('review'); break;
      case 'defaults':
        if(state.logo) URL.revokeObjectURL(state.logo);
        Object.assign(state,defaults,{logo:''});
        navigate('review');
        break;
    }
  });
  window.AspectlyCheckout={product:markup,mount:mountCheckout,mountFAQ,updateProduct};
})();
