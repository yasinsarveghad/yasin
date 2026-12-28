// Adapt a catalog product into a dedicated service request, never into a stock
// template license. Product identity and price come from the catalog, not URL copy.
const serviceForCategory = Object.freeze({automation:'automation',agent:'ai-systems',platform:'software'});
const offerPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const validMode = mode => mode === 'standard' || mode === 'custom';
const clean = (value, maximum, multiline = false) => typeof value === 'string'
  ? value.replace(multiline ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, maximum) : '';

export function safeReference(value) {
  if (typeof value !== 'string' || !value || value.length > 500) return '';
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password && url.href.length <= 500 ? url.href : '';
  } catch { return ''; }
}

export function resolveOffer(query, serviceId, planId, lookup, priceInfo) {
  const id = query.get('offer');
  if (!id || id.length > 64 || !offerPattern.test(id)) return null;
  const product = lookup(id);
  const info = priceInfo(id);
  const actualCategory = product?.external ? 'website' : product?.offering && Object.hasOwn(serviceForCategory, product.category) ? product.category : '';
  const allowedService = actualCategory === 'website' ? 'websites'
    : actualCategory === 'platform' && info?.service === 'dashboards' ? 'dashboards' : serviceForCategory[actualCategory];
  if (!product || product.id !== id || !info || info.category !== actualCategory ||
      allowedService !== serviceId || info.service !== serviceId || !['essential','professional','custom'].includes(info.tier)) return null;
  const mode = query.get('offerMode');
  if (!validMode(mode) || (mode === 'custom' ? planId !== 'custom' : planId !== info.tier)) return null;
  const rawPrice = info.priceUsd;
  const price = Number.isFinite(rawPrice) && rawPrice > 0 && rawPrice <= 1000000 ? rawPrice : null;
  return Object.freeze({
    id, service:allowedService, name:clean(product.name,120), mode,
    image:typeof product.image === 'string' && /^\/(?!\/)[^?#]*\.(?:webp|avif|png|jpe?g)$/i.test(product.image) ? product.image : '',
    reference:safeReference(product.external ? product.preview : product.sourceUrl),
    price,
  });
}

export function readWebsiteDraft(offer, storage) {
  if (!offer || offer.service !== 'websites') return null;
  try {
    const draft = JSON.parse(storage.getItem('yasin-aspectly-checkout:' + offer.id) || 'null');
    if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return null;
    const labels = [
      ['brandName','Brand name',80], ['brandCategory','Brand category',80],
      ['brandAudience','Target audience',140], ['brandColors','Brand colors',160],
      ['brandFont','Typography',80], ['brandPages','Page requirements',200],
      ['headline','Headline',70], ['cta','Call to action',24], ['name','Store name',40],
      ['color','Theme color',7], ['font','Theme font',20], ['notes','Notes',400],
    ];
    const lines = labels.flatMap(([key, label, limit]) => {
      // The legacy editor carries default self-setup values in brand drafts.
      // They are not meaningful if the visitor chose the brand route.
      if (draft.path === 'brand' && ['name','color','font'].includes(key)) return [];
      if (draft.path === 'self' && key.startsWith('brand')) return [];
      const value = clean(draft[key],limit,true);
      return value ? [label + ': ' + value] : [];
    });
    const email = clean(draft.email,180);
    return {email:/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ? email : '',
      reference:safeReference(draft.brandUrl), brief:lines.join('\n').slice(0,1600)};
  } catch { return null; }
}

export function offerMessage(offer, brief, additional = []) {
  const blocks = [];
  if (offer) {
    blocks.push('Store product: ' + offer.name + ' (' + offer.id + ')\nProject path: ' + offer.mode);
    if (offer.reference) blocks.push('Selected catalog reference: ' + offer.reference);
    if (offer.price !== null) blocks.push('Published starting price: USD ' + offer.price + ' (subject to scope; not a confirmed invoice)');
  }
  for (const [label,value] of additional) {
    const validated = clean(value,600,true);
    if (validated) blocks.push(clean(label,150) + ': ' + validated);
  }
  blocks.push(clean(brief,2400,true));
  return blocks.filter(Boolean).join('\n\n').slice(0,6000);
}

export function offerDetails(offer) {
  return offer ? {intent:'store-order', category:offer.service, overview:'Store product: ' + offer.name + ' (' + offer.id + ')', setup:offer.mode,
    ...(offer.price !== null ? {preferences:'Starting price USD ' + offer.price + '; subject to scope'} : {})} : {};
}

// Seven-language labels and category-specific prompts. Stable internal keys
// describe implementation requirements, not data or credentials.
const copy = {
  en: {product:'Selected product', step:'Configure your project', order:'Submit order request', return:'Back to product',
    standard:'Standard implementation',custom:'Customized implementation',price:'Starting price',scope:'Final scope and price are confirmed before work begins. No payment is collected now.',
    unavailable:'This product is unavailable for the selected service.',back:'Back to store',preferences:'Additional implementation details',
    websites:[['audience','Target audience and brand','Who is this website for?'],['pages','Pages and features','What pages, content or functionality do you need?']],
    automation:[['tools','Tools and trigger','Which apps, trigger or current workflow are involved?'],['rules','Rules and success criteria','What should happen automatically, and which actions require review?']],
    'ai-systems':[['knowledge','Agent knowledge and channels','What sources, channels or tools should the agent use?'],['guardrails','Actions and guardrails','What may the agent do, and where should humans approve?']],
    software:[['users','Users and roles','Who will use the platform and what roles are needed?'],['features','Data and core features','What workflows, records or integrations are required?']]},
  fa: {product:'محصول انتخاب‌شده', step:'پیکربندی پروژه', order:'ثبت درخواست سفارش', return:'بازگشت به محصول',
    standard:'پیاده‌سازی استاندارد',custom:'پیاده‌سازی شخصی‌سازی‌شده',price:'قیمت پایه',scope:'محدوده و مبلغ نهایی پیش از شروع کار تأیید می‌شود. در این مرحله پرداخت انجام نمی‌شود.',
    unavailable:'این محصول برای خدمت انتخاب‌شده در دسترس نیست.',back:'بازگشت به فروشگاه',preferences:'جزئیات تکمیلی پیاده‌سازی',
    websites:[['audience','مخاطب هدف و برند','این وب‌سایت برای چه کسانی است؟'],['pages','صفحات و امکانات','چه صفحات، محتوا یا امکاناتی نیاز دارید؟']],
    automation:[['tools','ابزارها و محرک','چه ابزارها، محرک یا فرایند فعلی درگیر هستند؟'],['rules','قواعد و معیار موفقیت','چه کارهایی خودکار شود و کدام اقدامات نیاز به بازبینی دارند؟']],
    'ai-systems':[['knowledge','منابع دانش و کانال‌های ایجنت','ایجنت باید از کدام منابع، کانال‌ها یا ابزارها استفاده کند؟'],['guardrails','اختیارات و مرزهای ایجنت','ایجنت مجاز به چه اقداماتی است و کجا به تأیید انسان نیاز دارد؟']],
    software:[['users','کاربران و نقش‌ها','چه کسانی از پلتفرم استفاده می‌کنند و چه نقش‌هایی نیاز است؟'],['features','داده‌ها و امکانات اصلی','چه فرایندها، رکوردها یا اتصال‌هایی لازم است؟']]},
  es: {product:'Producto seleccionado', step:'Configura tu proyecto',order:'Enviar solicitud de pedido',return:'Volver al producto',standard:'Implementación estándar',custom:'Implementación personalizada',price:'Precio inicial',scope:'El alcance y el precio final se confirmarán antes de comenzar. No se cobra ahora.',unavailable:'Este producto no está disponible para el servicio seleccionado.',back:'Volver a la tienda',preferences:'Detalles adicionales de implementación',
    websites:[['audience','Público y marca','¿A quién se dirige el sitio?'],['pages','Páginas y funciones','¿Qué páginas, contenidos o funcionalidades necesitas?']],
    automation:[['tools','Herramientas y activador','¿Qué aplicaciones, activadores o flujos intervienen?'],['rules','Reglas y criterios de éxito','¿Qué se automatiza y qué acciones requieren revisión?']],
    'ai-systems':[['knowledge','Conocimientos y canales','¿Qué fuentes, canales o herramientas debe usar el agente?'],['guardrails','Acciones y límites','¿Qué puede hacer y qué necesita aprobación humana?']],
    software:[['users','Usuarios y funciones','¿Quién usará la plataforma y con qué funciones?'],['features','Datos y funciones clave','¿Qué flujos, registros o integraciones se necesitan?']]},
  de: {product:'Ausgewähltes Produkt',step:'Projekt konfigurieren',order:'Bestellanfrage senden',return:'Zurück zum Produkt',standard:'Standardimplementierung',custom:'Individuelle Implementierung',price:'Startpreis',scope:'Umfang und endgültiger Preis werden vor Arbeitsbeginn bestätigt. Es wird jetzt nichts berechnet.',unavailable:'Dieses Produkt ist für die gewählte Leistung nicht verfügbar.',back:'Zurück zum Store',preferences:'Weitere Implementierungsdetails',
    websites:[['audience','Zielgruppe und Marke','An wen richtet sich die Website?'],['pages','Seiten und Funktionen','Welche Seiten, Inhalte oder Funktionen werden benötigt?']],
    automation:[['tools','Tools und Auslöser','Welche Apps, Auslöser oder Abläufe sind beteiligt?'],['rules','Regeln und Erfolgskriterien','Was soll automatisch passieren, was muss geprüft werden?']],
    'ai-systems':[['knowledge','Wissensquellen und Kanäle','Welche Quellen, Kanäle oder Tools soll der Agent nutzen?'],['guardrails','Aktionen und Grenzen','Was darf er tun und wann ist menschliche Freigabe nötig?']],
    software:[['users','Nutzer und Rollen','Wer nutzt die Plattform und welche Rollen sind nötig?'],['features','Daten und Kernfunktionen','Welche Abläufe, Datensätze oder Integrationen werden benötigt?']]},
  ar: {product:'المنتج المحدد',step:'إعداد مشروعك',order:'إرسال طلب الشراء',return:'العودة إلى المنتج',standard:'التنفيذ القياسي',custom:'التنفيذ المخصص',price:'السعر المبدئي',scope:'يتم تأكيد النطاق والسعر النهائي قبل بدء العمل. لا يتم تحصيل أي مبلغ الآن.',unavailable:'هذا المنتج غير متاح للخدمة المحددة.',back:'العودة إلى المتجر',preferences:'تفاصيل تنفيذ إضافية',
    websites:[['audience','الجمهور والعلامة التجارية','من هو الجمهور المستهدف للموقع؟'],['pages','الصفحات والميزات','ما الصفحات أو المحتوى أو الوظائف المطلوبة؟']],
    automation:[['tools','الأدوات والمحفز','ما التطبيقات أو المحفزات أو سير العمل الحالي؟'],['rules','القواعد ومعايير النجاح','ما الذي سيحدث تلقائياً وما الإجراءات التي تحتاج مراجعة؟']],
    'ai-systems':[['knowledge','معارف الوكيل وقنواته','ما المصادر والقنوات والأدوات التي يجب أن يستخدمها الوكيل؟'],['guardrails','الإجراءات والضوابط','ما الإجراءات المسموح بها ومتى يلزم اعتماد بشري؟']],
    software:[['users','المستخدمون والأدوار','من سيستخدم المنصة وما الأدوار المطلوبة؟'],['features','البيانات والميزات الأساسية','ما العمليات أو السجلات أو التكاملات المطلوبة؟']]},
  'zh-cn': {product:'所选产品',step:'配置您的项目',order:'提交订单申请',return:'返回产品',standard:'标准实施',custom:'定制实施',price:'起始价格',scope:'工作开始前将确认范围和最终价格。现在不收取费用。',unavailable:'所选服务不提供此产品。',back:'返回商店',preferences:'补充实施详情',
    websites:[['audience','目标受众和品牌','网站面向哪些用户？'],['pages','页面和功能','需要哪些页面、内容或功能？']],
    automation:[['tools','工具和触发器','涉及哪些应用、触发器或现有流程？'],['rules','规则和成功标准','哪些任务应自动执行，哪些操作需要审核？']],
    'ai-systems':[['knowledge','智能体知识和渠道','智能体应使用哪些来源、渠道或工具？'],['guardrails','操作和边界','允许智能体执行哪些操作、何时需要人工批准？']],
    software:[['users','用户和角色','谁会使用平台，需要哪些角色？'],['features','数据和核心功能','需要哪些工作流程、记录或集成？']]},
  'zh-tw': {product:'所選產品',step:'設定您的專案',order:'提交訂單申請',return:'返回產品',standard:'標準實作',custom:'客製化實作',price:'起始價格',scope:'工作開始前將確認範圍及最終價格。現在不收取費用。',unavailable:'所選服務不提供此產品。',back:'返回商店',preferences:'補充實作詳情',
    websites:[['audience','目標受眾與品牌','網站面向哪些使用者？'],['pages','頁面與功能','需要哪些頁面、內容或功能？']],
    automation:[['tools','工具與觸發器','涉及哪些應用程式、觸發器或現有流程？'],['rules','規則與成功標準','哪些任務應自動執行，哪些操作需要審查？']],
    'ai-systems':[['knowledge','AI 代理知識與管道','AI 代理應使用哪些來源、管道或工具？'],['guardrails','操作與界線','允許 AI 代理執行哪些操作、何時需要人工核准？']],
    software:[['users','使用者與角色','誰會使用平台，需要哪些角色？'],['features','資料與核心功能','需要哪些工作流程、紀錄或整合？']]},
};
export function offerCopy(locale = 'en') {
  const code = locale.toLowerCase();
  const language = /^zh-(tw|hk|hant)/.test(code) ? 'zh-tw' : /^zh/.test(code) ? 'zh-cn' : code.split('-')[0];
  return copy[language] ?? copy.en;
}
