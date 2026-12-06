import {IntakeError, mountOrderQuestions, submitIntake} from './intake.mjs?v=4';
import {intakeFormText} from './intake-form-copy.mjs?v=2';

const paused = {
  en:'Online requests are unavailable for this product.',
  es:'Las solicitudes en línea para este producto no están disponibles.',
  de:'Für dieses Produkt sind Online-Anfragen derzeit nicht verfügbar.',
  ar:'الطلبات عبر الإنترنت غير متاحة لهذا المنتج.',
  fa:'ثبت آنلاین درخواست برای این محصول در دسترس نیست.',
  zh:'此产品暂不支持在线申请。',
  'zh-tw':'此產品暫不支援線上申請。',
};
const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[character]);

export function mountProductIntake(container, context, submission) {
  const {slug, email, locale, details, translate: t} = context;
  const view = container.ownerDocument.defaultView;
  const copy = key => intakeFormText(key, locale);
  const pauseText = paused[locale.toLowerCase()] || paused[locale.split('-')[0]] || paused.en;
  const events = new AbortController();
  container.innerHTML = `<section class="ap-card ap-product-intake" aria-labelledby="ap-order-request-title">
    <h2 id="ap-order-request-title" tabindex="-1">${escape(copy('product'))}</h2>
    <p class="ap-muted">${escape(copy('productPreferences'))}</p>
    <form class="ap-order-request-form">
      <fieldset class="ap-intake-fields">
        <div class="ap-brand-fields">
          <label class="ap-field"><span>${escape(t('Name','نام'))}</span><input name="requestName" maxlength="120" autocomplete="name" required></label>
          <label class="ap-field"><span>${escape(t('Contact email','ایمیل تماس'))}</span><input name="requestEmail" type="email" pattern=".+@.+[.].+" dir="ltr" maxlength="254" autocomplete="email" required value="${escape(email)}"></label>
        </div>
        <label class="ap-field"><span>${escape(t('Message','پیام'))}</span><textarea name="requestMessage" maxlength="2400" rows="4" required></textarea></label>
        <div data-product-questions></div>
        <button type="submit" class="ap-primary" disabled>${escape(copy('sendRequest'))}</button>
      </fieldset>
      <p class="ap-intake-status" role="status" aria-live="polite"></p>
    </form>
    <div class="ap-intake-receipt" hidden>
      <h3 tabindex="-1">${escape(copy('requestReceived'))}</h3>
      <p>${escape(copy('receipt'))} <bdi data-product-reference></bdi></p>
      <p>${escape(copy('reply'))}</p>
    </div>
  </section>`;
  const form = container.querySelector('form');
  const fields = form.querySelector('fieldset');
  const send = form.querySelector('[type=submit]');
  const status = form.querySelector('[role=status]');
  const questions = form.querySelector('[data-product-questions]');
  const receipt = container.querySelector('.ap-intake-receipt');
  let config, revision = 0;
  let growth;
  const growthReady = import('/concept-02/store-growth.mjs?v=1').then(module => { growth = module; }).catch(() => {});
  const trackStart = event => {
    if (event.isTrusted) void growthReady.then(() => growth?.recordProductGrowth('start', slug));
  };

  function receive(result, focus = false) {
    receipt.querySelector('[data-product-reference]').textContent = result.reference;
    form.hidden = true;
    receipt.hidden = false;
    if (focus && container.isConnected) receipt.querySelector('h3').focus();
  }

  function syncSubmit() {
    const sending = Boolean(submission.pending);
    fields.disabled = sending;
    form.toggleAttribute('aria-busy', sending);
    send.disabled = sending || !config?.enabled;
    send.textContent = copy(sending ? 'sending' : 'sendRequest');
  }

  async function refreshQuestions() {
    const render = ++revision;
    config = undefined;
    syncSubmit();
    const next = await mountOrderQuestions(questions, {kind:'product', slug, language:locale});
    if (render !== revision || events.signal.aborted) return;
    config = next;
    if (!config.enabled) status.textContent = pauseText;
    else if (status.textContent === pauseText) status.textContent = '';
    syncSubmit();
  }

  function watch(pending) {
    syncSubmit();
    pending.then(result => receive(result, !events.signal.aborted), error => {
      status.textContent = error instanceof IntakeError ? error.message : pauseText;
    }).finally(syncSubmit);
  }

  form.addEventListener('input', event => {
    event.target.setCustomValidity?.('');
    trackStart(event);
  });
  form.addEventListener('change', trackStart);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (submission.pending || submission.receipt || !config?.enabled || !form.reportValidity()) return;
    trackStart(event);
    const {requestName, requestEmail, requestMessage} = form.elements;
    for (const input of [requestName, requestMessage]) {
      if (input.value.trim()) continue;
      input.setCustomValidity(t('Enter a value.','این فیلد را کامل کنید.'));
      input.reportValidity();
      return;
    }
    const name = requestName.value.trim();
    const email = requestEmail.value.trim();
    const message = requestMessage.value.trim();
    status.textContent = '';
    try {
      const additional = config.collect();
      const pending = submitIntake({kind:'product', slug, name, email, message, locale,
        details:{...details(), ...growth?.productGrowthDetails(slug)}, ...additional})
        .then(result => { submission.receipt = result; return result; })
        .finally(() => { submission.pending = undefined; });
      submission.pending = pending;
      watch(pending);
    } catch (error) {
      status.textContent = error instanceof IntakeError ? error.message : pauseText;
    }
  });

  if (submission.receipt) receive(submission.receipt);
  else {
    const load = () => refreshQuestions().catch(() => { status.textContent = pauseText; });
    view.addEventListener('yasin-intake-config-change', load, {signal:events.signal});
    load();
    if (submission.pending) watch(submission.pending);
  }
  return () => events.abort();
}
