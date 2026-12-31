import {analyticsAllowed, intakeGrowthDetails} from './store-growth.mjs?v=1';

const fallback = Object.freeze({revision:0, settings:{categories:[], assignments:{}, forms:{}, productCategories:{}}});
const labels = {
  en:['A few details about your request','Choose an option','Please answer the required questions.','The request was not confirmed. Try again, or use the email option if available.','The form has changed. Review the questions and try again.','Too many requests. Try again in a few minutes.','Check the details below and try again.'],
  fa:['چند سؤال دربارهٔ درخواست شما','یک گزینه انتخاب کنید','به سؤال‌های ضروری پاسخ بدهید.','ثبت درخواست تأیید نشد. دوباره تلاش کنید یا اگر امکانش هست از ایمیل استفاده کنید.','فرم تغییر کرده است. سؤال‌ها را بررسی کنید و دوباره تلاش کنید.','درخواست‌های زیادی فرستاده شده است. چند دقیقهٔ دیگر دوباره تلاش کنید.','اطلاعات فرم را بررسی کنید و دوباره تلاش کنید.'],
  ar:['بعض التفاصيل عن طلبك','اختر خيارًا','يرجى الإجابة عن الأسئلة المطلوبة.','لم يتم تأكيد طلبك. حاول مجددًا أو استخدم البريد الإلكتروني إن أمكن.','تم تغيير النموذج. راجع الأسئلة وحاول مجددًا.','عدد كبير من الطلبات. حاول بعد بضع دقائق.','راجع التفاصيل وحاول مجددًا.'],
  es:['Unos detalles sobre tu solicitud','Elige una opción','Responde a las preguntas obligatorias.','No se confirmó la solicitud. Vuelve a intentarlo o usa el correo si está disponible.','El formulario ha cambiado. Revisa las preguntas e inténtalo de nuevo.','Demasiadas solicitudes. Vuelve a intentarlo en unos minutos.','Revisa los datos y vuelve a intentarlo.'],
  de:['Ein paar Angaben zu deiner Anfrage','Option auswählen','Bitte beantworte die Pflichtfragen.','Deine Anfrage wurde nicht bestätigt. Versuche es erneut oder nutze die E-Mail-Option.','Das Formular wurde geändert. Prüfe die Fragen und versuche es erneut.','Zu viele Anfragen. Versuche es in ein paar Minuten erneut.','Prüfe die Angaben und versuche es erneut.'],
  'zh-cn':['关于你的申请','请选择','请回答必填问题。','申请尚未确认。请重试，或在可用时通过电子邮件联系。','表单已更新。请检查问题后重试。','请求过多。请稍后重试。','请检查填写的信息后重试。'],
  'zh-tw':['關於你的申請','請選擇','請回答必填問題。','申請尚未確認。請重試，或在可用時透過電子郵件聯絡。','表單已更新。請檢查問題後重試。','請求過多。請稍後重試。','請檢查填寫的資訊後重試。'],
};
let snapshot = fallback;
let configRequest;
const intentKeys = new Map();
const submissions = new Map();
const getLanguage = code => /^zh-(tw|hk|hant)/i.test(code) ? 'zh-tw' : /^zh/i.test(code) ? 'zh-cn' : String(code || 'en').toLowerCase().split('-')[0];
const copyFor = code => labels[getLanguage(code)] ?? labels.en;
const pausedText = {en:'Requests for this item are paused.',fa:'ثبت درخواست برای این مورد فعلاً متوقف است.',
  ar:'تم إيقاف استقبال الطلبات لهذا العنصر مؤقتًا.',es:'Las solicitudes de este artículo están en pausa.',
  de:'Anfragen für dieses Angebot sind vorübergehend pausiert.', 'zh-cn':'此项目已暂停接受申请。', 'zh-tw':'此項目已暫停接受申請。'};

function getConfig(refresh = false) {
  if (!configRequest || refresh) {
    const options = {credentials:'omit', headers:{accept:'application/json'}, signal:AbortSignal.timeout(6000)};
    if (refresh) options.cache = 'no-store';
    configRequest = fetch('/cms/intake/config', options).then(async response => {
      if (!response.ok) throw new Error('Configuration is unavailable.');
      const data = await response.json();
      if (!Number.isSafeInteger(data.revision) || !data.settings || typeof data.settings !== 'object') throw new Error('Invalid configuration.');
      snapshot = data;
      return data;
    }).catch(() => snapshot);
  }
  return configRequest;
}

export const ready = getConfig();
export const configuration = () => snapshot;

const localeLabels = {fa:'labelFa',ar:'labelAr',es:'labelEs',de:'labelDe','zh-cn':'labelZh','zh-tw':'labelZhTw'};
const localized = (item, language) => {
  const locale = getLanguage(language);
  return item[localeLabels[locale]] || (locale === 'zh-tw' && item.labelZh) || item.label;
};
const supported = new Set(['text','textarea','select','checkbox']);

export function effectiveOrderForm(config, kind, slug) {
  const settings = config.settings ?? {};
  const forms = settings.forms ?? {};
  const categoryId = kind === 'product' ? settings.productCategories?.[slug] ?? '' : '';
  const categoryForm = categoryId && forms['product-category:' + categoryId];
  const globalForm = forms[kind];
  const itemForm = forms[kind + ':' + slug];
  return {enabled: globalForm?.enabled !== false && categoryForm?.enabled !== false && itemForm?.enabled !== false,
    questions: itemForm?.questions ?? categoryForm?.questions ?? globalForm?.questions ?? []};
}

export class IntakeError extends Error {
  constructor(message, status = 0, code = '') { super(message); this.name = 'IntakeError'; this.status = status; this.code = code; }
}

export async function mountOrderQuestions(container, {kind,slug = '',language = 'en'}) {
  await ready;
  const {revision,settings} = snapshot;
  const form = effectiveOrderForm({settings}, kind, slug);
  const categoryId = kind === 'product' ? settings.productCategories?.[slug] ?? '' : undefined;
  const context = {configurationRevision:revision, ...(categoryId !== undefined ? {categoryId} : {})};
  const category = categoryId && settings.categories?.find(item => item.id === categoryId);
  const copy = copyFor(language);
  const doc = container.ownerDocument;
  if (!doc.getElementById('yasin-intake-styles')) {
    const styles = doc.createElement('link');
    styles.id = 'yasin-intake-styles';
    styles.rel = 'stylesheet';
    styles.href = '/concept-02/intake.css?v=1';
    doc.head.append(styles);
  }
  const fields = [];
  const formKey = kind + ':' + slug;
  const previous = container.dataset.intakeFor === formKey
    ? new Map(Array.from(container.querySelectorAll('[data-intake-question]'), input => [input.dataset.intakeQuestion, input]))
    : new Map();
  container.dataset.intakeFor = formKey;
  container.replaceChildren();
  if (!form.enabled || !Array.isArray(form.questions) || !form.questions.length) {
    return {enabled:form.enabled, collect:() => ({answers:{}, ...context})};
  }
  const group = doc.createElement('fieldset');
  group.className = 'intake-questions';
  const legend = doc.createElement('legend');
  legend.textContent = category ? copy[0] + ' · ' + localized(category, language) : copy[0];
  group.append(legend);
  for (const question of form.questions) {
    if (!question || !supported.has(question.type) || !/^[a-z0-9-]{1,64}$/.test(question.id)) continue;
    const label = doc.createElement('label');
    label.className = question.type === 'checkbox' ? 'intake-question intake-question--check' : 'intake-question';
    const caption = doc.createElement('span');
    caption.textContent = localized(question, language);
    const input = doc.createElement(question.type === 'textarea' ? 'textarea' : question.type === 'select' ? 'select' : 'input');
    if (question.type === 'textarea') input.rows = 3;
    if (question.type === 'checkbox' || question.type === 'text') input.type = question.type;
    if (question.type === 'textarea' || question.type === 'text') input.maxLength = question.type === 'textarea' ? 2400 : 500;
    input.required = question.required === true;
    input.dataset.intakeQuestion = question.id;
    input.dir = 'auto';
    if (question.type === 'select') {
      const prompt = doc.createElement('option');
      prompt.value = '';
      prompt.textContent = copy[1];
      input.append(prompt);
      for (const option of question.options ?? []) {
        if (!option || typeof option.id !== 'string') continue;
        const element = doc.createElement('option');
        element.value = option.id;
        element.textContent = localized(option, language);
        input.append(element);
      }
    }
    const previousInput = previous.get(question.id);
    if (previousInput?.type === input.type) {
      if (input.type === 'checkbox') input.checked = previousInput.checked;
      else if (input.type !== 'select-one' || Array.from(input.options).some(option => option.value === previousInput.value)) {
        input.value = previousInput.value;
      }
    }
    if (question.type === 'checkbox') label.append(input, caption);
    else label.append(caption, input);
    group.append(label);
    fields.push(input);
  }
  if (fields.length) container.append(group);
  return {enabled:form.enabled, collect() {
    const answers = {};
    for (const input of fields) {
      if (!input.reportValidity() || (input.required && input.type !== 'checkbox' && !input.value.trim())) throw new IntakeError(copy[2], 422);
      if (input.type === 'checkbox') answers[input.dataset.intakeQuestion] = input.checked;
      else if (input.value.trim()) answers[input.dataset.intakeQuestion] = input.value.trim();
    }
    return {answers, ...context};
  }};
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])]));
  return value;
}

async function idempotencyKey(body) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body)));
  const fingerprint = Array.from(digest, byte => byte.toString(16).padStart(2,'0')).join('');
  const storageKey = 'yasin-intake:' + fingerprint;
  let key = intentKeys.get(fingerprint);
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
    if (!key && saved && Date.now() - saved.created < 86400000 && /^[a-f0-9-]{36}$/i.test(saved.key)) key = saved.key;
  } catch {}
  key ??= crypto.randomUUID();
  if (intentKeys.size >= 40) intentKeys.delete(intentKeys.keys().next().value);
  intentKeys.set(fingerprint,key);
  try {
    if (sessionStorage.length < 80 || sessionStorage.getItem(storageKey)) sessionStorage.setItem(storageKey, JSON.stringify({key,created:Date.now()}));
  } catch {}
  return {key, clear() {
    intentKeys.delete(fingerprint);
    try { sessionStorage.removeItem(storageKey); } catch {}
  }};
}

async function sendIntake(body, intentBody, language) {
  const copy = copyFor(language);
  try {
    const intent = await idempotencyKey(intentBody);
    const response = await fetch('/cms/intake', {
      method:'POST', credentials:'omit', signal:AbortSignal.timeout(12000),
      headers:{'content-type':'application/json', 'idempotency-key':intent.key, accept:'application/json'}, body,
    });
    const data = await response.json().catch(() => null);
    if (response.ok && typeof data?.id === 'string' && typeof data.reference === 'string') {
      intent.clear();
      // Only a newly accepted request counts, not a repeated idempotent receipt.
      // Analytics is optional: never send contact data or let tracking break intake.
      if (response.status === 201 && analyticsAllowed()) {
        try {
          const result = globalThis.window?.zaraz?.track?.('generate_lead');
          Promise.resolve(result).catch(() => {});
        } catch {}
      }
      return data;
    }
    if (response.status === 409) {
      if (data?.code === 'configuration_changed' || data?.code === 'form_unavailable') {
        void getConfig(true).then(() => globalThis.window?.dispatchEvent(new Event('yasin-intake-config-change')));
      }
      if (data?.code === 'form_unavailable') throw new IntakeError(pausedText[getLanguage(language)] ?? pausedText.en, 409, data.code);
      if (data?.code === 'idempotency_conflict') intent.clear();
      throw new IntakeError(data?.code === 'configuration_changed' ? copy[4] : copy[3], 409, data?.code);
    }
    if (response.status === 429) throw new IntakeError(copy[5], 429);
    if ([400,422].includes(response.status)) throw new IntakeError(copy[6], response.status);
    throw new IntakeError(copy[3],response.status);
  } catch (error) {
    if (error instanceof IntakeError) throw error;
    throw new IntakeError(copy[3]);
  }
}

export function submitIntake(payload) {
  const tracking = intakeGrowthDetails();
  const input = {...payload, sourcePath:payload.sourcePath ?? location.pathname,
    details:{...tracking, ...payload.details},
  };
  if (!analyticsAllowed()) {
    delete input.details.growthSource;
    delete input.details.growthDevice;
    delete input.details.growthLanding;
  }
  const body = JSON.stringify(stable(input));
  if (!submissions.has(body)) {
    const {configurationRevision, categoryId, ...intent} = input;
    if (intent.details) {
      const {growthSource,growthDevice,growthLanding,...requestDetails} = intent.details;
      intent.details = requestDetails;
    }
    submissions.set(body, sendIntake(body, JSON.stringify(stable(intent)), payload.locale).finally(() => submissions.delete(body)));
  }
  return submissions.get(body);
}

if (typeof window !== 'undefined') window.YasinIntake = Object.freeze({ready, configuration, mountOrderQuestions, submitIntake});
