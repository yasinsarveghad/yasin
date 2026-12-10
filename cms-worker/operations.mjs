const kinds = new Set(['message', 'product', 'service']);
const statuses = new Set(['new', 'reviewing', 'waiting', 'confirmed', 'in-progress', 'completed', 'cancelled', 'archived']);
const payments = new Set(['not-applicable', 'unpaid', 'pending', 'partial', 'paid', 'refunded']);
const questionTypes = new Set(['text', 'textarea', 'select', 'checkbox']);
const translationKeys = ['labelAr', 'labelEs', 'labelDe', 'labelZh', 'labelZhTw'];
const slugPattern = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const baseForms = {product:{enabled:true, questions:[]}, service:{enabled:true, questions:[]}};
const categoryPrompts = {
  'e-commerce': ['What will you sell, and what do shoppers need to choose before they buy?',
    'چه محصولاتی می‌فروشید و مشتری قبل از خرید باید چه چیزهایی انتخاب کند؟',
    'ما المنتجات التي ستبيعها، وما الخيارات التي يحتاج المتسوّق إلى تحديدها قبل الشراء؟',
    '¿Qué venderás y qué opciones tendrá que elegir el cliente antes de comprar?',
    'Was möchtest du verkaufen, und was müssen Kundinnen und Kunden vor dem Kauf auswählen?',
    '你打算销售什么？顾客购买前需要选择哪些选项？', '你打算銷售什麼？顧客購買前需要選擇哪些選項？'],
  service: ['What service should the site feature, and how should customers contact or book with you?',
    'سایت روی کدام خدمت تمرکز کند و مشتری چطور با شما تماس بگیرد یا نوبت بگیرد؟',
    'ما الخدمة التي تريد إبرازها، وكيف يمكن للعملاء التواصل معك أو الحجز؟',
    '¿Qué servicio debe destacar la web y cómo podrán los clientes contactarte o reservar?',
    'Welche Leistung soll die Website hervorheben, und wie sollen Kundinnen und Kunden Kontakt aufnehmen oder buchen?',
    '网站应重点展示哪项服务？客户应如何联系或预约？', '網站應重點展示哪項服務？客戶應如何聯絡或預約？'],
  saas: ['What should visitors do after seeing your software for the first time?',
    'بازدیدکننده بعد از اولین آشنایی با نرم‌افزار شما بهتر است چه کاری انجام دهد؟',
    'ما الخطوة التي تريد من الزائر اتخاذها بعد التعرف على برنامجك لأول مرة؟',
    '¿Qué deberían hacer los visitantes tras conocer tu software por primera vez?',
    'Was sollen Besucherinnen und Besucher tun, nachdem sie deine Software zum ersten Mal gesehen haben?',
    '访客第一次了解你的软件后，你希望他们做什么？', '訪客第一次了解你的軟體後，你希望他們做什麼？'],
  free: ['What would you like to try with this template?',
    'با این قالب می‌خواهید چه چیزی را امتحان کنید؟',
    'ما الذي ترغب في تجربته باستخدام هذا القالب؟',
    '¿Qué te gustaría probar con esta plantilla?',
    'Was möchtest du mit dieser Vorlage ausprobieren?',
    '你想用这个模板尝试什么？', '你想用這個範本嘗試什麼？'],
};
const categoryForms = Object.fromEntries(Object.entries(categoryPrompts).map(([category,labels]) => [
  'product-category:' + category, {enabled:true, questions:[{
    id:category + '-context', type:'textarea', required:false, options:[],
    ...Object.fromEntries(['label','labelFa',...translationKeys].map((key,index) => [key,labels[index]])),
  }]},
]));
const defaultSettings = {
  categories: [
    {id:'e-commerce', label:'E-Commerce', labelFa:'فروشگاهی', labelAr:'التجارة الإلكترونية', labelEs:'Comercio electrónico', labelDe:'E-Commerce', labelZh:'电子商务', labelZhTw:'電子商務', active:true},
    {id:'service', label:'Service', labelFa:'خدماتی', labelAr:'الخدمات', labelEs:'Servicios', labelDe:'Dienstleistungen', labelZh:'服务', labelZhTw:'服務', active:true},
    {id:'saas', label:'SaaS', labelFa:'نرم‌افزار', labelAr:'برمجيات', labelEs:'SaaS', labelDe:'SaaS', labelZh:'软件', labelZhTw:'軟體', active:true},
    {id:'free', label:'Free', labelFa:'رایگان', labelAr:'مجاني', labelEs:'Gratis', labelDe:'Kostenlos', labelZh:'免费', labelZhTw:'免費', active:true},
  ],
  assignments:{},
  forms:{...baseForms,...categoryForms},
};
const stockProducts = new Map([
  ['aspectly-pro',['e-commerce',19]], ['shoply-pro',['e-commerce',19]],
  ['coachly',['service',19]], ['mindspring',['saas',59]], ['eldaro',['service',59]],
  ['storlypro-premium',['e-commerce',59]], ['avelio-premium',['service',19]],
  ['avelio',['saas',59]], ['yogast',['service',59]], ['coachlypro',['service',59]],
  ['storlypro',['e-commerce',19]], ['marketlypro',['saas',0]],
]);
const stockServices = [
  'websites', 'interface-design', 'ai-systems', 'dashboards', 'software',
  'mobile-apps', 'motion', 'automation', 'technical-support', 'consulting',
];
const detailLimits = {
  goal:400, scope:400, plan:80, license:80, setup:80, budget:160, timeline:160, company:254,
  brand:200, brandName:160, brandStyle:1200, brandPreferences:1200, preferences:1200,
  category:120, platform:80, intent:80, stage:160, pages:120, overview:2400,
  situation:2400, outcome:2400, features:400,
  delivery:8, brandCategory:32, brandCountry:2, brandSize:12, brandGoal:8, brandPages:200,
  brandAssetsStatus:8, brandAudience:140, brandColors:1200, brandFont:80, brandScope:8,
  layout:5, density:8, showProducts:8, headline:70, cta:24, brandNotes:1200,
  storeName:40, themeColor:7, themeFont:20,
};
export const growthSources = new Set(['google','search','guide','social','campaign','direct','referral','site']);
export function growthLanding(value) {
  return typeof value === 'string' && value.length <= 300 && /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/i.test(value) ? value : '';
}
export const growthDevices = new Set(['mobile','tablet','desktop']);
export const growthOutcomeReasons = new Set(['','budget','timing','scope','unresponsive','chose-other','other']);
const bodyLimit = 160 * 1024;
const settingsBodyLimit = 768 * 1024;
const rateWindowMs = 10 * 60 * 1000;
const rateLimit = 8;
const encoder = new TextEncoder();

class OperationsError extends Error {
  constructor(message, status = 400, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function json(value, status = 200, headers = {}) {
  return Response.json(value, {status, headers:{
    'cache-control':'no-store', 'x-content-type-options':'nosniff', ...headers,
  }});
}

function invalid(field) {
  throw new OperationsError('Check ' + field + '.', 400, 'invalid_input');
}

function object(value, field) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(field);
  return value;
}

function text(value, limit, field, {required = false, multiline = false} = {}) {
  const control = multiline ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u : /[\u0000-\u001f\u007f]/u;
  if (value == null && !required) return '';
  if (typeof value !== 'string' || value.length > limit || control.test(value)) invalid(field);
  const result = value.trim();
  if (required && !result) invalid(field);
  return result;
}

async function readJson(request, limit = bodyLimit) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
    throw new OperationsError('Send JSON content.', 415);
  }
  if (Number(request.headers.get('content-length')) > limit) throw new OperationsError('Request is too large.', 413);
  const reader = request.body?.getReader();
  if (!reader) invalid('request body');
  const decoder = new TextDecoder('utf-8', {fatal:true});
  let size = 0, raw = '';
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new OperationsError('Request is too large.', 413);
    }
    try {
      raw += decoder.decode(value, {stream:true});
    } catch {
      invalid('request body');
    }
  }
  let input;
  try {
    input = JSON.parse(raw + decoder.decode());
  } catch {
    invalid('request body');
  }
  return object(input, 'request body');
}

function slug(value, field, required = false) {
  const normalized = text(value, 64, field, {required});
  if (normalized && !slugPattern.test(normalized)) invalid(field);
  return normalized;
}

const flag = (value, field, fallback) => {
  if (value === undefined) return fallback;
  if (typeof value !== 'boolean') invalid(field);
  return value;
};

function array(value, max, field) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > max) invalid(field);
  return value;
}

function distinct(items, field) {
  if (new Set(items.map(item => item.id)).size !== items.length) invalid(field);
  return items;
}

function labelFields(value, field) {
  const translations = Object.fromEntries(translationKeys
    .map(key => [key, text(value[key], 160, field + ' translation')]).filter(([, label]) => label));
  return {
    id:slug(value.id, field + ' ID', true),
    label:text(value.label, 160, field + ' label', {required:true}),
    labelFa:text(value.labelFa, 160, field + ' Persian label'),
    ...translations,
  };
}

function cleanSettings(value) {
  const input = object(value, 'settings');
  const categories = distinct(array(input.categories, 32, 'categories').map(category => {
    object(category, 'category');
    return {...labelFields(category, 'category'), active:flag(category.active, 'category active', true)};
  }), 'category IDs');
  const categoryIDs = new Set(categories.map(category => category.id));
  const assignments = Object.entries(object(input.assignments ?? {}, 'assignments'));
  if (assignments.length > 200) invalid('assignments');
  const bySlug = Object.fromEntries(assignments.map(([id, assignment]) => {
    slug(id, 'product assignment', true);
    object(assignment, 'product assignment');
    const categoryId = slug(assignment.categoryId, 'assigned category');
    if (categoryId && !categoryIDs.has(categoryId)) invalid('assigned category');
    return [id, {categoryId, type:text(assignment.type, 64, 'product type')}];
  }).filter(([, assignment]) => assignment.categoryId || assignment.type));

  const forms = Object.entries(object(input.forms ?? {}, 'forms'));
  if (forms.length > 100) invalid('forms');
  const byForm = {...baseForms, ...Object.fromEntries(forms.map(([id, form]) => {
    const [kind, source, ...suffix] = id.split(':');
    const itemScope = ['product', 'service'].includes(kind) && (source === undefined || slugPattern.test(source));
    const categoryScope = kind === 'product-category' && categoryIDs.has(source);
    if (suffix.length || !(itemScope || categoryScope)) invalid('form ID');
    object(form, 'form');
    const questions = distinct(array(form.questions, 12, 'questions').map(question => {
      object(question, 'question');
      if (!questionTypes.has(question.type)) invalid('question type');
      const options = distinct(array(question.options, 16, 'question options').map(option =>
        labelFields(object(option, 'option'), 'option')), 'option IDs');
      if (question.type === 'select' ? !options.length : options.length) invalid('question options');
      return {...labelFields(question, 'question'), type:question.type, required:flag(question.required, 'question required', false), options};
    }), 'question IDs');
    return [id, {enabled:flag(form.enabled, 'form enabled', true), questions}];
  }))};
  return {categories, assignments:bySlug, forms:byForm};
}

async function readSettings(db) {
  const row = await db.prepare('SELECT revision, settings FROM cms_operations_settings WHERE id = 1').first();
  return row ? {revision:row.revision, settings:JSON.parse(row.settings)} : {revision:0, settings:defaultSettings};
}

async function publicCatalog(db) {
  const visible = {product:new Set(stockProducts.keys()), service:new Set(stockServices)};
  const productData = new Map();
  const {results} = await db.prepare(
    "SELECT kind, slug, json_extract(data, '$.enabled') AS enabled, " +
    "json_extract(data, '$.category') AS category, json_extract(data, '$.price') AS price " +
    "FROM cms_published WHERE kind IN ('products', 'services') AND data IS NOT NULL",
  ).all();
  for (const {kind, slug:recordSlug, enabled, category, price} of results) {
    const records = visible[kind === 'products' ? 'product' : 'service'];
    if (enabled === 0) records.delete(recordSlug);
    else {
      records.add(recordSlug);
      if (kind === 'products') productData.set(recordSlug,{category,price});
    }
  }
  return {...visible, productData};
}

export async function isAvailableProduct(db, id) {
  const record = await db.prepare(
    "SELECT json_extract(data, '$.enabled') AS enabled FROM cms_published WHERE kind = 'products' AND slug = ? AND data IS NOT NULL",
  ).bind(id).first();
  return record ? record.enabled !== 0 : stockProducts.has(id);
}

function productCategory(settings, available, id) {
  const savedCategory = available.productData.get(id)?.category;
  const active = settings.categories.filter(category => category.active);
  const exact = active.find(category => category.id === savedCategory);
  if (exact) return exact;
  const assigned = active.find(category => category.id === settings.assignments[id]?.categoryId);
  if (assigned) return assigned;
  const legacy = typeof savedCategory === 'string' ? savedCategory.toLowerCase() : '';
  return active.find(category => category.id === legacy || category.label.toLowerCase() === legacy) ??
    active.find(category => category.id === stockProducts.get(id)?.[0]);
}

function publicSettings(settings, available) {
  const categories = settings.categories.filter(category => category.active);
  const active = new Set(categories.map(category => category.id));
  const assignments = Object.fromEntries(Object.entries(settings.assignments)
    .filter(([id, assignment]) => available.product.has(id) && (active.has(assignment.categoryId) || assignment.type))
    .map(([id, assignment]) => [id, active.has(assignment.categoryId) ? assignment : {categoryId:'',type:assignment.type}]));
  const productCategories = Object.fromEntries([...available.product]
    .map(id => [id,productCategory(settings, available, id)?.id]).filter(([, category]) => category));
  const forms = Object.fromEntries(Object.entries(settings.forms).filter(([id]) => {
    const [kind, source] = id.split(':');
    if (kind === 'product-category') return active.has(source);
    return !source || available[kind].has(source);
  }));
  return {categories, assignments, forms, productCategories};
}

async function addrFingerprint(value) {
  const bytes = await crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify(value)));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

function validRevision(value, required = true) {
  if (value === undefined && !required) return;
  if (!Number.isSafeInteger(value) || value < 0) invalid('revision');
  return value;
}

function email(value) {
  const address = text(value, 254, 'email', {required:true});
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(address)) invalid('email');
  return address.toLowerCase();
}

function safeLocale(value) {
  const code = text(value, 24, 'language') || 'en';
  try {
    return Intl.getCanonicalLocales(code)[0];
  } catch {
    invalid('language');
  }
}

function sourcePath(value) {
  const source = text(value, 1024, 'source');
  if (!source) return '';
  if (!source.startsWith('/') || source.startsWith('//') || /[\\]/.test(source)) invalid('source');
  try {
    return new URL(source, 'https://cms.invalid').pathname;
  } catch {
    invalid('source');
  }
}

function referenceURL(value) {
  const source = text(value, 600, 'reference');
  if (!source) return '';
  try {
    const result = new URL(source);
    if (['https:', 'http:'].includes(result.protocol) && !result.username && !result.password) return result.href;
  } catch {
    // An invalid reference cannot leave a script or credentials in the dashboard.
  }
  invalid('reference');
}

function cleanDetails(value) {
  if (value == null) return {};
  const input = object(value, 'details');
  const result = {};
  const scalar = (candidate, max, key) => {
    if (typeof candidate === 'boolean') return candidate;
    if (Number.isSafeInteger(candidate) && Math.abs(candidate) <= 1000000) return candidate;
    return text(candidate, max, key, {multiline:max >= 1200 || key === 'scope'});
  };
  for (const [key, limit] of Object.entries(detailLimits)) {
    const item = input[key];
    if (item == null || item === '') continue;
    result[key] = Array.isArray(item) ? array(item, 12, key).map(value => scalar(value, limit, key)) : scalar(item, limit, key);
  }
  if (input.reference) result.reference = referenceURL(input.reference);
  if (input.quantity != null && input.quantity !== '') {
    const quantity = typeof input.quantity === 'string' && /^\d{1,4}$/.test(input.quantity) ? Number(input.quantity) : input.quantity;
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000) invalid('quantity');
    result.quantity = quantity;
  }
  return result;
}

function normalizedAnswers(input) {
  if (input == null) return [];
  const pairs = Array.isArray(input) ? input.map(answer => {
    object(answer, 'answer');
    return [answer.id, answer.value];
  }) : Object.entries(object(input, 'answers'));
  if (pairs.length > 12) invalid('answers');
  const records = pairs.map(([id, value]) => {
    slug(id, 'answer ID', true);
    if (typeof value !== 'boolean') value = text(value, 2400, 'answer', {multiline:true});
    return {id, value};
  });
  return distinct(records, 'answer IDs').sort((left, right) => left.id.localeCompare(right.id));
}

function answersFor(answers, settings, {kind, slug, locale}, enforce = true, categoryId = '') {
  const base = settings.forms[kind], override = slug && settings.forms[kind + ':' + slug];
  const category = categoryId && settings.forms['product-category:' + categoryId];
  const enabled = base?.enabled !== false && category?.enabled !== false && override?.enabled !== false;
  if (enforce && !enabled) throw new OperationsError('Requests for this item are paused.', 409, 'form_unavailable');
  const questions = override?.questions ?? category?.questions ?? base?.questions ?? [];
  const submitted = new Map(answers.map(({id, value}) => [id, value]));
  if (answers.some(answer => !questions.some(question => question.id === answer.id))) invalid('additional answers');
  const language = locale.toLowerCase().split('-')[0];
  const localeLabels = {fa:'labelFa',ar:'labelAr',es:'labelEs',de:'labelDe',zh:'labelZh'};
  const traditional = /^zh-(tw|hk|hant)(-|$)/i.test(locale);
  const localLabel = item => (traditional && item.labelZhTw) || item[localeLabels[language]] || item.label;
  return questions.flatMap(question => {
    const id = question.id;
    const supplied = submitted.has(id);
    const input = submitted.get(id);
    const label = localLabel(question);
    if (!supplied || input === '') {
      if (enforce && question.required) invalid(label);
      return [];
    }
    const answer = {id, label, value:input};
    if (question.type === 'checkbox') {
      if (typeof input !== 'boolean' || enforce && question.required && !input) invalid(label);
    } else if (typeof input !== 'string') {
      invalid(label);
    } else if (question.type === 'select') {
      const option = question.options.find(option => option.id === input);
      if (!option) invalid(label);
      answer.display = localLabel(option);
    } else {
      text(input, question.type === 'text' ? 500 : 2400, label, {multiline:question.type === 'textarea'});
    }
    return [answer];
  });
}

function cleanIntake(input) {
  if (!kinds.has(input.kind)) invalid('request type');
  const selected = slug(input.slug, 'item');
  if (selected && input.kind === 'message') invalid('item');
  return {
    kind:input.kind, slug:selected,
    name:text(input.name, 120, 'name', {required:true}), email:email(input.email),
    message:text(input.message, 6000, 'message', {required:true, multiline:true}),
    locale:safeLocale(input.locale), sourcePath:sourcePath(input.sourcePath),
    details:cleanDetails(input.details), answers:normalizedAnswers(input.answers),
  };
}

function addProductContext(intake, available, category) {
  const {license, setup, brandName} = intake.details;
  if ((setup !== undefined || license !== undefined) &&
    (!['brand', 'self'].includes(setup) || !['personal','studio'].includes(license))) invalid('license or setup');
  if (setup === 'brand' && (typeof brandName !== 'string' || !brandName)) invalid('brand name');
  if (category) intake.details.productCategory = category.label;
  const published = available.productData.get(intake.slug)?.price;
  const base = typeof published === 'number' && Number.isFinite(published) && published >= 0 ? published : stockProducts.get(intake.slug)?.[1];
  if (typeof base === 'number') {
    intake.details.priceAtRequest = {amount:Math.round((base + (license === 'studio' ? 40 : 0)) * 100) / 100,currency:'USD'};
  }
}

function date(value, field = 'due date') {
  const day = text(value, 10, field);
  if (!day) return null;
  const parsed = new Date(day + 'T00:00:00.000Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) invalid(field);
  return day;
}

function quote(value) {
  if (value == null || value === '') return null;
  const input = typeof value === 'number' ? {amount:value, currency:'USD'} : object(value, 'quote');
  const amount = input.amount;
  const currency = text(input.currency ?? 'USD', 3, 'quote currency', {required:true}).toUpperCase();
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0 || amount > 10000000 || !/^[A-Z]{3}$/.test(currency)) invalid('quote');
  return {amount:Math.round(amount * 100) / 100, currency};
}

function received(value) {
  if (value == null) return null;
  const field = 'payment received';
  const input = object(value, field);
  const amount = input.amount;
  const currency = text(input.currency, 3, 'payment currency', {required:true}).toUpperCase();
  const paidDate = date(input.date, 'payment date');
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0 || amount > 10000000 ||
    !/^[A-Z]{3}$/.test(currency) || !paidDate || paidDate > new Date().toISOString().slice(0, 10)) invalid(field);
  return {amount:Math.round(amount * 100) / 100, currency, date:paidDate};
}

function workflow(input, current = {}, kind) {
  const own = name => Object.hasOwn(input, name);
  const result = {
    status: own('status') ? input.status : current.status ?? 'new',
    notes: own('notes') ? text(input.notes, 8000, 'notes', {multiline:true}) : current.notes ?? '',
    quote: own('quote') ? quote(input.quote) : current.quote ?? null,
    dueDate: own('dueDate') ? date(input.dueDate) : current.dueDate ?? null,
    paymentStatus: own('paymentStatus') ? input.paymentStatus : current.paymentStatus ?? 'not-applicable',
    paymentReceived:kind === 'message' ? null : own('paymentReceived') ? received(input.paymentReceived) : current.paymentReceived ?? null,
    outcomeReason:kind === 'message' ? '' : own('outcomeReason') ? input.outcomeReason : current.outcomeReason ?? '',
  };
  if (!statuses.has(result.status)) invalid('status');
  if (!payments.has(result.paymentStatus)) invalid('payment status');
  if (!growthOutcomeReasons.has(result.outcomeReason)) invalid('order outcome');
  return result;
}

function toItem(row) {
  return {
    id:row.id, reference:row.reference, kind:row.kind, slug:row.slug, name:row.name, email:row.email,
    message:row.message, locale:row.locale, sourcePath:row.source_path,
    details:JSON.parse(row.details), answers:JSON.parse(row.answers),
    status:row.status, notes:row.notes, quote:JSON.parse(row.quote), dueDate:row.due_date,
    paymentStatus:row.payment_status, createdAt:row.created_at, updatedAt:row.updated_at, revision:row.revision,
    paymentReceived:JSON.parse(row.payment_received ?? 'null'), outcomeReason:row.outcome_reason ?? '',
  };
}

const findItem = (db, id) => db.prepare('SELECT * FROM cms_operations WHERE id = ?').bind(id).first();

function idempotencyKey(request, scope, required) {
  const value = request.headers.get('idempotency-key');
  if (!value && !required) return null;
  if (!uuidPattern.test(value ?? '')) invalid('request identifier');
  return scope + ':' + value.toLowerCase();
}

function acknowledgement(row) {
  return {id:row.id, reference:row.reference};
}

async function replay(db, key, fingerprint) {
  if (!key) return null;
  const found = await db.prepare('SELECT * FROM cms_operations WHERE idempotency_key = ?').bind(key).first();
  if (found && found.fingerprint !== fingerprint) {
    throw new OperationsError('This identifier already belongs to a different request.', 409, 'idempotency_conflict');
  }
  return found;
}

async function limitIntake(request, env, intake) {
  const secret = env.CMS_PUBLISH_KEY;
  if (typeof secret !== 'string' || secret.length < 32) throw new OperationsError('Request intake is currently unavailable.', 503);
  const window = Math.floor(Date.now() / rateWindowMs);
  const ip = request.headers.get('cf-connecting-ip')?.slice(0, 64);
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
  const token = encoder.encode('intake-rate:' + window + ':' + (ip || intake.email));
  const digest = await crypto.subtle.sign('HMAC', key, token);
  const bucket = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  await env.DB.prepare('DELETE FROM cms_intake_rate WHERE window < ?').bind(window - 144).run();
  const result = await env.DB.prepare(
    'INSERT INTO cms_intake_rate (bucket, window, total) VALUES (?, ?, 1) ' +
    'ON CONFLICT (bucket, window) DO UPDATE SET total = total + 1 WHERE total < ?',
  ).bind(bucket, window, rateLimit).run();
  if (!result.meta.changes) throw new OperationsError('Too many requests. Try again in a few minutes.', 429, 'rate_limited');
}

async function addItem(db, intake, tracking, key, fingerprint, settingsRevision = null) {
  const id = crypto.randomUUID();
  const reference = 'YS-' + id.replaceAll('-', '').slice(0, 12).toUpperCase();
  const now = new Date().toISOString();
  const values = [
    id, reference, key, fingerprint, intake.kind, intake.slug, intake.name, intake.email, intake.message,
    intake.locale, intake.sourcePath, JSON.stringify(intake.details), JSON.stringify(intake.answers),
    tracking.status, tracking.notes, tracking.quote ? JSON.stringify(tracking.quote) : null, tracking.dueDate,
    tracking.paymentStatus, now, now, tracking.paymentReceived ? JSON.stringify(tracking.paymentReceived) : null, tracking.outcomeReason,
  ];
  const inserted = await db.prepare(
    'INSERT INTO cms_operations (id, reference, idempotency_key, fingerprint, kind, slug, name, email, message, locale, ' +
    'source_path, details, answers, status, notes, quote, due_date, payment_status, created_at, updated_at, payment_received, outcome_reason) ' +
    'SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ' +
    'WHERE ? IS NULL OR ? = COALESCE((SELECT revision FROM cms_operations_settings WHERE id = 1), 0) ' +
    'ON CONFLICT (idempotency_key) DO NOTHING',
  ).bind(...values, settingsRevision, settingsRevision).run();
  if (inserted.meta.changes) return {created:true, row:await findItem(db, id)};
  const prior = await replay(db, key, fingerprint);
  if (prior) return {created:false, row:prior};
  throw new OperationsError('The form changed. Reload it and review your answers.', 409, 'configuration_changed');
}

function configurationsMatch(supplied, current) {
  if (supplied !== undefined && supplied !== current) {
    throw new OperationsError('The form changed. Reload it and review your answers.', 409, 'configuration_changed');
  }
}

async function recordIntake(request, env, url) {
  if (request.headers.get('origin') !== url.origin) throw new OperationsError('Submit from the website.', 403);
  const key = idempotencyKey(request, 'public', true);
  const input = await readJson(request);
  if (text(input.website, 200, 'request')) invalid('request');
  const intake = cleanIntake(input);
  const fingerprint = await addrFingerprint(intake);
  const prior = await replay(env.DB, key, fingerprint);
  if (prior) return json(acknowledgement(prior));

  let revision = null;
  if (intake.kind !== 'message') {
    if (!intake.slug) invalid('item');
    const [snapshot, available] = await Promise.all([readSettings(env.DB), publicCatalog(env.DB)]);
    if (!available[intake.kind].has(intake.slug)) throw new OperationsError('This item is unavailable.', 404, 'item_unavailable');
    configurationsMatch(validRevision(input.configurationRevision, false), snapshot.revision);
    const category = intake.kind === 'product' ? productCategory(snapshot.settings, available, intake.slug) : undefined;
    if (intake.kind === 'product' && Object.hasOwn(input, 'categoryId') && input.categoryId !== (category?.id ?? '')) {
      throw new OperationsError('The product category changed. Review the form and try again.', 409, 'configuration_changed');
    }
    intake.answers = answersFor(intake.answers, snapshot.settings, intake, true, category?.id);
    if (intake.kind === 'product') addProductContext(intake, available, category);
    revision = snapshot.revision;
  } else if (intake.answers.length) {
    invalid('additional answers');
  }

  try {
    await limitIntake(request, env, intake);
  } catch (error) {
    if (error.status === 429) {
      const completed = await replay(env.DB, key, fingerprint);
      if (completed) return json(acknowledgement(completed));
    }
    throw error;
  }
  if (growthSources.has(input.details?.growthSource)) intake.details.growthSource = input.details.growthSource;
  if (growthDevices.has(input.details?.growthDevice)) intake.details.growthDevice = input.details.growthDevice;
  const landing = growthLanding(input.details?.growthLanding);
  if (landing) intake.details.growthLanding = landing;
  const result = await addItem(env.DB, intake, workflow({}), key, fingerprint, revision);
  return json(acknowledgement(result.row), result.created ? 201 : 200);
}

async function manualCreate(request, db) {
  const input = await readJson(request);
  const intake = cleanIntake(input);
  const tracking = workflow(input, {}, intake.kind);
  const key = idempotencyKey(request, 'admin', false);
  const {paymentReceived, outcomeReason, ...existingTracking} = tracking;
  const intentTracking = {...existingTracking, ...(paymentReceived && {paymentReceived}), ...(outcomeReason && {outcomeReason})};
  const fingerprint = key ? await addrFingerprint({intake, tracking:intentTracking}) : null;
  const prior = await replay(db, key, fingerprint);
  if (prior) return json({item:toItem(prior)});
  if (intake.answers.length) {
    const [{settings}, available] = await Promise.all([readSettings(db), publicCatalog(db)]);
    const category = intake.kind === 'product' ? productCategory(settings, available, intake.slug) : undefined;
    intake.answers = answersFor(intake.answers, settings, intake, false, category?.id);
  }
  const created = await addItem(db, intake, tracking, key, fingerprint);
  return json({item:toItem(created.row)}, created.created ? 201 : 200);
}

function cursorFor(row) {
  return btoa(row.created_at + '|' + row.id).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function parseCursor(value) {
  if (!value) return [];
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(value)) invalid('cursor');
  let components;
  try {
    components = atob(value.replaceAll('-', '+').replaceAll('_', '/')).split('|');
  } catch {
    invalid('cursor');
  }
  const [createdAt, id] = components;
  if (components.length !== 2 || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(createdAt) || !uuidPattern.test(id)) invalid('cursor');
  return components;
}

async function listItems(db, params) {
  const status = params.get('status'), kind = params.get('kind');
  const q = text(params.get('q'), 120, 'search');
  const requestedLimit = params.get('limit');
  if (requestedLimit && !/^\d{1,3}$/.test(requestedLimit)) invalid('page size');
  const limit = Math.min(100, Math.max(1, Number(requestedLimit || 24)));
  const where = [], binds = [];
  for (const [value, column, options] of [[status,'status',statuses], [kind,'kind',kinds]]) {
    if (!value || value === 'all') continue;
    if (!options.has(value)) invalid(column);
    where.push(column + ' = ?');
    binds.push(value);
  }
  if (q) {
    const escaped = '%' + q.replace(/[\\%_]/g, '\\$&') + '%';
    where.push("(reference LIKE ? ESCAPE '\\' OR name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR slug LIKE ? ESCAPE '\\')");
    binds.push(escaped, escaped, escaped, escaped);
  }
  const [created, id] = parseCursor(params.get('cursor'));
  if (created) {
    where.push('(created_at < ? OR (created_at = ? AND id < ?))');
    binds.push(created, created, id);
  }
  const query = 'SELECT * FROM cms_operations' + (where.length ? ' WHERE ' + where.join(' AND ') : '') +
    ' ORDER BY created_at DESC, id DESC LIMIT ?';
  const {results} = await db.prepare(query).bind(...binds, limit + 1).all();
  const nextCursor = results.length > limit ? cursorFor(results[limit - 1]) : null;
  return json({items:results.slice(0, limit).map(toItem), nextCursor});
}

async function singleItem(request, db, id) {
  const current = uuidPattern.test(id) && await findItem(db, id);
  if (!current) throw new OperationsError('Request not found.', 404);
  const item = toItem(current);
  if (request.method === 'GET') {
    const {results} = await db.prepare(
      'SELECT revision, event, status, payment_status, created_at FROM cms_operations_activity WHERE operation_id = ? ORDER BY revision DESC LIMIT 30',
    ).bind(id).all();
    const activity = results.map(row => ({
      revision:row.revision, event:row.event, status:row.status, paymentStatus:row.payment_status, createdAt:row.created_at,
    }));
    return json({item, activity});
  }
  const input = await readJson(request);
  const revision = validRevision(input.revision);
  const conflict = () => new OperationsError('This request changed. Reload it and try again.', 409, 'revision_conflict');
  if (revision !== item.revision) throw conflict();
  const updated = workflow(input, item, item.kind);
  const name = Object.hasOwn(input, 'name') ? text(input.name, 120, 'name', {required:true}) : item.name;
  const address = Object.hasOwn(input, 'email') ? email(input.email) : item.email;
  const message = Object.hasOwn(input, 'message') ? text(input.message, 6000, 'message', {required:true, multiline:true}) : item.message;
  const details = Object.hasOwn(input, 'details') ? cleanDetails(input.details) : item.details;
  for (const key of ['productCategory','priceAtRequest','growthSource','growthDevice','growthLanding']) {
    if (Object.hasOwn(item.details,key)) details[key] = item.details[key];
  }
  const result = await db.prepare(
    'UPDATE cms_operations SET name = ?, email = ?, message = ?, details = ?, status = ?, notes = ?, quote = ?, ' +
    'due_date = ?, payment_status = ?, payment_received = ?, outcome_reason = ?, updated_at = ?, revision = revision + 1 WHERE id = ? AND revision = ?',
  ).bind(name, address, message, JSON.stringify(details), updated.status, updated.notes,
    updated.quote ? JSON.stringify(updated.quote) : null, updated.dueDate, updated.paymentStatus,
    updated.paymentReceived ? JSON.stringify(updated.paymentReceived) : null, updated.outcomeReason,
    new Date().toISOString(), id, revision).run();
  if (!result.meta.changes) throw conflict();
  return json({item:toItem(await findItem(db, id))});
}

async function changeSettings(request, db) {
  const input = await readJson(request, settingsBodyLimit);
  const revision = validRevision(input.revision);
  const settings = cleanSettings(input.settings);
  const next = revision + 1;
  if (!Number.isSafeInteger(next)) invalid('revision');
  const serialized = JSON.stringify(settings);
  const result = revision === 0
    ? await db.prepare('INSERT OR IGNORE INTO cms_operations_settings (id, revision, settings) VALUES (1, ?, ?)').bind(next, serialized).run()
    : await db.prepare('UPDATE cms_operations_settings SET revision = ?, settings = ? WHERE id = 1 AND revision = ?').bind(next, serialized, revision).run();
  if (!result.meta.changes) throw new OperationsError('Settings changed. Reload them and try again.', 409, 'revision_conflict');
  return json({revision:next, settings});
}

const unavailable = allow => json({error:'Method not allowed.'}, 405, {allow});

export async function operationsRoute(request, env, url, {authorized}) {
  const path = url.pathname;
  const isConfig = path === '/cms/intake/config';
  const isIntake = path === '/cms/intake';
  const isOperations = path === '/cms/operations';
  const isSettings = path === '/cms/operations/settings';
  const id = /^\/cms\/operations\/([^/]+)$/.exec(path)?.[1];
  if (!isConfig && !isIntake && !isOperations && !id) return null;
  const method = request.method;
  try {
    if (isConfig) {
      if (method !== 'GET') return unavailable('GET');
      const [snapshot, available] = await Promise.all([readSettings(env.DB), publicCatalog(env.DB)]);
      return json({revision:snapshot.revision, settings:publicSettings(snapshot.settings, available)}, 200, {'cache-control':'public, max-age=30'});
    }
    if (isIntake) return method === 'POST' ? await recordIntake(request, env, url) : unavailable('POST');
    if (!await authorized(request, env)) return json({error:'Authorization required.'}, 401, {'www-authenticate':'Bearer'});
    if (isSettings) {
      if (method === 'GET') return json(await readSettings(env.DB));
      if (method === 'PUT') return await changeSettings(request, env.DB);
      return unavailable('GET, PUT');
    }
    if (isOperations) {
      if (method === 'GET') return await listItems(env.DB, url.searchParams);
      if (method === 'POST') return await manualCreate(request, env.DB);
      return unavailable('GET, POST');
    }
    if (!['GET', 'PATCH'].includes(method)) return unavailable('GET, PATCH');
    return await singleItem(request, env.DB, id.toLowerCase());
  } catch (error) {
    if (error instanceof OperationsError) {
      const response = {error:error.message};
      if (error.code) response.code = error.code;
      return json(response, error.status, error.status === 429 ? {'retry-after':String(rateWindowMs / 1000)} : {});
    }
    console.error('Operations storage unavailable', method, isConfig ? 'configuration' : isIntake ? 'intake' : 'admin');
    return json({error:'Request storage is currently unavailable.'}, 503);
  }
}
