import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';
import {requestOptions} from './service-request-options.mjs?v=2';
import {intakeFormText} from './intake-form-copy.mjs?v=1';
import {resolveOffer, offerMessage, offerDetails, readWebsiteDraft, offerCopy, safeReference} from './store-order-context.mjs';

const query = new URLSearchParams(location.search);
const regional = window.PortfolioRegional;
const service = findService(query.get('service'));
const plan = servicePlanNames.find(([id]) => id === query.get('plan'));
const fa = document.documentElement.lang === 'fa';
const requestedLanguage = query.get('lang');
const locale = ['en', 'fa'].includes(requestedLanguage) ? {lang: requestedLanguage} : fa ? {lang: 'fa'} : {};
const localeQuery = locale.lang ? '?lang=' + locale.lang : '';
const catalogHref = regional?.href('services') ?? '/services/' + localeQuery;
const homeHref = regional?.href() ?? '/' + localeQuery;
const hasPlans = service && service !== legacyConsultation;
const planContext = hasPlans && new URLSearchParams({service: service[0], ...(plan && {plan: plan[0]}), view: 'plans', ...locale});
const serviceBackHref = hasPlans ? (regional?.href('services/' + service[0], planContext)
  ?? ('/services/' + service[0] + '/' + (service[0] === 'mobile-apps' && locale.lang === 'fa' ? 'fa/' : '') + '?' + planContext)) : catalogHref;
const t = (en, per) => regional?.t(en, per) ?? (fa ? per : en);
const language = regional?.language ?? (fa ? 'fa' : 'en');
const copy = offerCopy(regional?.code ?? language);
const requestedOffer = query.has('offer');
let offer = null;
if (requestedOffer && service && plan) {
  try {
    // Reuse the exact Store catalog, including its disabled-product rules. It
    // is loaded only for Store-originated requests, never legacy service forms.
    if (!window.PortfolioStore) await import('./store.js?v=store-order-v1');
    if (!window.YasinCMS) await import('./cms-public.js?v=media-alt-1');
    await window.YasinCMS?.ready;
    window.PortfolioStore.refreshPublished();
    const {productPriceInfo} = await import('./store-prices.mjs');
    offer = resolveOffer(query, service[0], plan[0], id => window.PortfolioStore.product(id), productPriceInfo);
  } catch { /* An invalid or unavailable selection must not become a generic order. */ }
}
const storeHref = regional?.href('templates') ?? '/templates/' + localeQuery;
const productHref = offer && (regional?.href('templates/product', {item:offer.id})
  ?? ('/templates/product/?' + new URLSearchParams({item:offer.id, ...locale})));
const backHref = productHref || serviceBackHref;
const websiteDraft = readWebsiteDraft(offer, {getItem: key => sessionStorage.getItem(key)});
const priceLabel = offer?.price !== null && offer?.price !== undefined ? (regional?.price?.(offer.price,'USD') ?? new Intl.NumberFormat(fa?'fa-IR':'en-US',{style:'currency',currency:'USD',currencyDisplay:'code',maximumFractionDigits:0}).format(offer.price)) : '';

const intakeText = key => intakeFormText(key, language);
const label = ([, en, per]) => t(en, per);
const fill = (pattern, fields) => pattern.replace(/\{([a-z]+)\}/g, (token, key) => fields[key] ?? token);
const root = document.querySelector('[data-service-request]');
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const mailbox = 'connect@helloyasin.com';
const svg = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
const check = svg('<path d="m4 12 5 5L20 6"/>');
const mail = svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>');
const back = svg('<path d="m14.5 5.5-6 6.5 6 6.5"/>');
const send = svg('<path d="m3 10 18-7-7 18-2.5-8.5L3 10Zm8.5 2.5L21 3"/>');
const plus = svg('<path d="M12 5v14M5 12h14"/>');

document.documentElement.dir = regional?.dir ?? (fa ? 'rtl' : 'ltr');
document.title = offer ? offer.name + ' · ' + copy.step + ' · Yasin' : t('Service request · Yasin', 'درخواست خدمات | یاسین');

function header(withBack) {
  return `<header class="sr-header">${withBack ? `<a class="entry-contact entry-contact--standalone sr-back" href="${backHref}" data-request-return>${back}<span>${offer ? copy.return : hasPlans ? t('Back to plans','بازگشت به پلن‌ها') : t('Back to services','بازگشت به خدمات')}</span></a>` : ''}
    <a class="sr-brand" href="${homeHref}" aria-label="${t('Yasin · Home','یاسین، صفحهٔ اصلی')}"><img src="/concept-02/favicon/favicon.svg" alt="" width="32" height="32"></a>
    ${withBack ? `<span class="sr-header-label">${t('Service request','درخواست خدمات')}</span>` : ''}</header>`;
}

root.addEventListener('click', event => {
  const link = event.target.closest('[data-request-return]');
  if (!link || !hasPlans || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey) return;
  const nav = window.navigation;
  const previous = nav?.entries()[nav.currentEntry?.index - 1];
  if (!previous?.url) return;
  const expected = new URL(link.href);
  const actual = new URL(previous.url);
  if (actual.origin !== expected.origin || actual.pathname !== expected.pathname ||
      actual.hash !== expected.hash || [...(offer ? ['item'] : ['service', 'plan'])].some(key =>
        actual.searchParams.get(key) !== expected.searchParams.get(key))) return;
  event.preventDefault();
  history.back();
});

function activateGlass() {
  root.querySelectorAll('.entry-store').forEach(action => mountGlassAction(action).catch(() => {}));
}

function showConfirmation(requestReference) {
  document.title = t('Request sent · Yasin','درخواست ارسال شد | یاسین');
  if (regional) regional.title = document.title;
  root.innerHTML = `${header(false)}<main class="sr-success" aria-labelledby="sr-success-title">
    <div class="sr-success-inner">
      <div class="sr-medallion" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path pathLength="1" d="m12 24 8 8 16-17" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div class="sr-success-message"><h1 id="sr-success-title" tabindex="-1">${intakeText('requestReceived')}</h1>
      <p>${intakeText('receipt')} <bdi>${escape(requestReference)}</bdi></p></div>
      <div class="sr-consultation">${mail}<div><h2>${t('Your consultation','مشاورهٔ شما')}</h2>
      <p>${intakeText('reply')}</p></div></div>
      <div class="sr-success-action"><a class="entry-store market-glass-surface" href="${offer ? storeHref : catalogHref}">${glassActionContent(offer ? copy.back : t('Back to services','بازگشت به خدمات'),back)}</a></div>
    </div></main>`;
  window.scrollTo(0, 0);
  root.querySelector('h1').focus({preventScroll:true});
  activateGlass();
}

function renderForm() {
  const options = requestOptions[service[0]];
  const artwork = ['fold', 'ribbon', 'arc'][servicePlanNames.indexOf(plan)];
  const planSummary = fill(t('{plan} plan', 'پلن {plan}'), {plan: label(plan)});
  const choice = (key, type, option) => `<label class="sr-choice"><input type="${type}" name="${key}" value="${option[0]}"${type === 'radio' ? ' required' : ''}><span>${type === 'checkbox' ? `<i>${check}</i>` : ''}${label(option)}</span></label>`;
  const optional = `<small>${t('Optional','اختیاری')}</small>`;
  const required = `<small>${t('Required','اجباری')}</small>`;
  const extraQuestions = offer ? copy[offer.service === 'dashboards' ? 'software' : offer.service] ?? [] : [];
  const extraMarkup = extraQuestions.length ? `<fieldset class="sr-offer-questions"><legend>${escape(copy.preferences)} ${optional}</legend>
    ${extraQuestions.map(([key,title,placeholder])=>`<label class="sr-field"><span>${escape(title)}</span><textarea name="offer-${key}" rows="2" maxlength="600" placeholder="${escape(placeholder)}"></textarea></label>`).join('')}</fieldset>` : '';
  const productCard = offer ? `<div class="sr-selected-product">
    ${offer.image ? `<img src="${escape(offer.image)}" alt="" width="72" height="96" decoding="async">` : ''}
    <div><span>${escape(copy.product)}</span><strong><bdi>${escape(offer.name)}</bdi></strong>
      <p>${escape(copy[offer.mode])}</p>
      ${priceLabel ? `<p class="sr-starting-price">${escape(copy.price)} <bdi>${escape(priceLabel)}</bdi></p>` : ''}
    </div></div><p class="sr-offer-price-note">${escape(copy.scope)}</p>` : '';

  root.innerHTML = `${header(true)}
  <main class="sr-layout">
    <div class="sr-primary">
      <div class="sr-intro"><h1>${offer ? escape(copy.step) : t('Tell me about your project','از پروژه‌تان بگویید')}</h1>
      ${offer ? `<p class="sr-selected-intro"><strong><bdi>${escape(offer.name)}</bdi></strong> · ${escape(copy[offer.mode])}${priceLabel ? ` · ${escape(copy.price)} <bdi>${escape(priceLabel)}</bdi>` : ''}</p>` : `<p>${t('Share what you have in mind. I’ll reply by email.','بگویید چه چیزی در ذهن دارید. از طریق ایمیل پاسخ می‌دهم.')}</p>`}</div>
      <form class="sr-form" method="post" aria-labelledby="sr-form-title">
        <h2 class="sr-visually-hidden" id="sr-form-title">${t('Project details','جزئیات پروژه')}</h2>
        <fieldset><legend>${t('Project goal','هدف پروژه')} ${required}</legend><div class="sr-choices sr-goals">${options.goals.map(option => choice('goal','radio',option)).join('')}</div></fieldset>
        <fieldset><legend>${t('What should be included?','چه چیزهایی لازم دارید؟')} ${optional}</legend><div class="sr-choices sr-scopes">${options.scope.map(option => choice('scope','checkbox',option)).join('')}</div></fieldset>
        ${extraMarkup}
        <label class="sr-field"><span>${t('About your project','دربارهٔ پروژه')} ${required}</span><textarea name="brief" required maxlength="2400" rows="3" placeholder="${t('What should work better? Share an example if you can.','چه چیزی باید بهتر شود؟ اگر می‌توانید، یک مثال بزنید.')}"></textarea></label>
        <div class="sr-pair">
          <label class="sr-field"><span>${t('Name','نام')} ${required}</span><input name="name" autocomplete="name" required maxlength="100"></label>
          <label class="sr-field"><span>${t('Email','ایمیل')} ${required}</span><input name="email" dir="ltr" type="email" autocomplete="email" required maxlength="254"></label>
        </div>
        <details class="sr-reference"><summary>${plus}${t('Add a reference link','افزودن لینک مرجع')}</summary>
          <label class="sr-field"><span>${t('Reference link','لینک مرجع')} ${optional}</span><input name="reference" type="url" dir="ltr" inputmode="url" maxlength="500" placeholder="https://"></label>
        </details>
        <details class="sr-reference"><summary>${plus}${intakeText('timingAndBudget')}</summary>
          <div class="sr-pair">
            <label class="sr-field"><span>${intakeText('timeline')} ${optional}</span><input name="timeline" maxlength="160"></label>
            <label class="sr-field"><span>${intakeText('budget')} ${optional}</span><input name="budget" maxlength="160"></label>
          </div>
        </details>
        <div data-service-order-questions></div>
        <div class="sr-actions">
          <button class="entry-store market-glass-surface" type="submit">${glassActionContent(offer ? copy.order : intakeText('sendRequest'),send)}</button>
          <button class="entry-contact entry-contact--standalone sr-email-fallback" type="button" data-prepare-draft>${intakeText('prepareEmail')}</button>
        </div>
        <div class="sr-draft" hidden>
          <div class="sr-draft-actions"><a data-draft-email>${t('Open email app','باز کردن برنامهٔ ایمیل')}</a>
          <button type="button" data-copy-draft>${t('Copy draft','کپی پیش‌نویس')}</button></div>
          <p>${t('Email','ایمیل')} <bdi>${mailbox}</bdi></p>
          <label class="sr-field" hidden><span>${t('Select and copy the draft, then paste it into your email.','پیش‌نویس را انتخاب و کپی کنید و در ایمیل خود بچسبانید.')}</span>
          <textarea data-draft-text readonly dir="auto" rows="4"></textarea></label>
        </div>
        <p class="sr-status" role="status" aria-live="polite"></p>
      </form>
    </div>
    <aside class="sr-aside" aria-labelledby="sr-summary-title">
      <h2 id="sr-summary-title">${t('Your request','درخواست شما')}</h2>
      <div class="sr-summary">
        <div class="sr-art" aria-hidden="true"><img src="/concept-02/work-assets/plan-art/${artwork}.webp" alt=""></div>
        <div class="sr-summary-body"><div class="sr-summary-head"><div><h3>${label(service)}</h3><p>${planSummary}</p></div>
          <a href="${backHref}" data-request-return>${t('Change','تغییر')}</a></div>
          ${productCard}<dl aria-live="polite"><div><dt>${t('Goal','هدف')}</dt><dd data-summary="goal"></dd></div>
          <div><dt>${t('Scope','محدوده')}</dt><dd data-summary="scope"></dd></div></dl>
        </div>
      </div>
      <section class="sr-next"><h2>${t('What happens next','قدم بعدی چیست؟')}</h2>
      <ul><li>${check}${t('I’ll review your brief','درخواستتان را بررسی می‌کنم')}</li>
      <li>${mail}${t('You’ll get a reply with next steps','قدم‌های بعدی را از طریق ایمیل دریافت می‌کنید')}</li></ul></section>
    </aside>
  </main>`;

  const form = root.querySelector('form');
  const status = form.querySelector('.sr-status');
  const brief = form.elements.brief;
  const name = form.elements.name;
  const email = form.elements.email;
  const reference = form.elements.reference;
  if (offer) {
    // Prefill selected catalog source and website editor data from the same
    // tab only. No private customization fields are exposed through the URL.
    reference.value = websiteDraft?.reference || offer.reference || '';
    if (reference.value) reference.closest('details').open = true;
    if (websiteDraft?.brief) brief.value = websiteDraft.brief;
    if (websiteDraft?.email) email.value = websiteDraft.email;
  }
  const firstGoal = form.querySelector('input[name="goal"]');
  const draft = form.querySelector('.sr-draft');
  const draftEmail = draft?.querySelector('[data-draft-email]');
  const draftText = draft?.querySelector('[data-draft-text]');
  const questionSlot = form.querySelector('[data-service-order-questions]');
  const intake = import('./intake.mjs?v=4');
  let questionMount;
  let pending = false;

  function mountQuestions() {
    questionMount = intake.then(module => module.mountOrderQuestions(questionSlot, {
      kind:'service', slug:service[0], language,
    })).catch(() => null);
  }
  mountQuestions();
  window.addEventListener('yasin-intake-config-change', () => {
    if (form.isConnected) mountQuestions();
  });

  function setStatus(message = '', error = false) {
    status.textContent = message;
    status.toggleAttribute('data-error', error);
  }

  function syncSummary() {
    const fields = new FormData(form);
    for (const [key, choices] of [['goal', options.goals], ['scope', options.scope]]) {
      const values = fields.getAll(key);
      const summary = choices.filter(([id]) => values.includes(id)).map(label).join(t(' · ','، '));
      const output = root.querySelector(`[data-summary="${key}"]`);
      const text = summary || t('Not selected yet','هنوز انتخاب نشده');
      if (output.textContent !== text) output.textContent = text;
    }
  }

  function validateText() {
    [brief, name].forEach(field => field.setCustomValidity(!field.value.trim() && (field.value || regional) ? t('Enter a value.','این فیلد را کامل کنید.') : ''));
    if (regional) {
      email.setCustomValidity(email.validity.valueMissing ? t('Enter a value.','این فیلد را کامل کنید.')
        : email.validity.typeMismatch ? t('Enter a valid email address.','یک نشانی ایمیل معتبر وارد کنید.') : '');
      firstGoal.setCustomValidity(firstGoal.validity.valueMissing ? t('Choose a project goal.','هدف پروژه را انتخاب کنید.') : '');
    }
    const url = reference.value;
    reference.setCustomValidity(url && (!safeReference(url) || (regional && reference.validity.typeMismatch))
      ? t('Use a link that starts with https:// or http://.','یک لینک معتبر که با https:// یا http:// شروع می‌شود وارد کنید.') : '');
  }

  function onEdit() {
    validateText();
    if (draft && !draft.hidden) {
      draft.hidden = true;
      draftEmail.removeAttribute('href');
      draftText.value = '';
      setStatus();
    }
  }

  form.addEventListener('change', event => {
    onEdit();
    if (event.target.name === 'goal' || event.target.name === 'scope') syncSummary();
  });
  form.addEventListener('input', onEdit);
  draft?.querySelector('[data-copy-draft]').addEventListener('click', async () => {
    const text = draftText.value;
    try {
      await navigator.clipboard.writeText(text);
      if (!draft.hidden && draftText.value === text) setStatus(t('Draft copied.','پیش‌نویس کپی شد.'));
    } catch {
      if (draft.hidden || draftText.value !== text) return;
      draftText.closest('label').hidden = false;
      draftText.focus();
      draftText.select();
    }
  });
  reference.addEventListener('invalid', () => { reference.closest('details').open = true; });
  reference.closest('details').addEventListener('toggle', event => {
    if (event.currentTarget.open && document.activeElement === event.currentTarget.querySelector('summary')) reference.focus();
  });

  function validateBase() {
    validateText();
    return [...form.elements].every(input => input.hasAttribute('data-intake-question') || input.reportValidity());
  }

  function formValues() {
    const fields = new FormData(form);
    return {
      name: name.value.trim(), email: fields.get('email').trim(), brief: brief.value.trim(),
      goal: fields.get('goal'), scope: fields.getAll('scope'), reference: reference.value.trim(),
      budget: fields.get('budget').trim(), timeline: fields.get('timeline').trim(),
      additional: extraQuestions.map(([key,title]) => [title, String(fields.get('offer-' + key) || '').trim()]),
    };
  }

  form.querySelector('[data-prepare-draft]').addEventListener('click', () => {
    if (pending || !validateBase()) return;
    const data = formValues();
    const selectedScope = options.scope.filter(([id]) => data.scope.includes(id)).map(label);
    const scope = regional ? new Intl.ListFormat(regional.code).format(selectedScope) : selectedScope.join(fa ? '، ' : ', ');
    const goal = options.goals.find(([id]) => id === data.goal);
    const body = [
      `${t('Service','خدمت')}: ${label(service)}`,
      `${t('Plan','پلن')}: ${label(plan)}`,
      `${t('Goal','هدف')}: ${goal ? label(goal) : ''}`,
      `${t('Scope','محدوده')}: ${scope}`,
      '', (offer ? offerMessage(offer, data.brief, data.additional) : data.brief), '',
      `${t('Name','نام')}: ${data.name}`,
      `${t('Email','ایمیل')}: ${data.email}`,
      ...(data.reference ? [`${t('Reference','مرجع')}: ${data.reference}`] : []),
      ...(data.timeline ? [`${intakeText('timeline')}: ${data.timeline}`] : []),
      ...(data.budget ? [`${intakeText('budget')}: ${data.budget}`] : []),
    ].join('\n').replace(/\r?\n/g, '\r\n');
    const subject = fill(t('Service request for {service}','درخواست خدمت {service}'), {service:label(service)});
    draftText.value = subject + '\n\n' + body;
    draftText.closest('label').hidden = true;
    draftEmail.href = `mailto:${mailbox}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    draft.hidden = false;
    setStatus(t('Send the draft from your email app to complete your request.','برای تکمیل درخواست، پیش‌نویس را از برنامهٔ ایمیل بفرستید.'));
    draftEmail.focus();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || !validateBase()) return;
    const button = form.querySelector('[type="submit"]');
    const buttonLabel = button.querySelector('.entry-store-icon + span');
    const controls = [...form.querySelectorAll('button:enabled')];
    pending = true;
    controls.forEach(control => { control.disabled = true; });
    form.setAttribute('aria-busy','true');
    draft.hidden = true;
    setStatus();
    buttonLabel.textContent = intakeText('sending');
    try {
      const {submitIntake} = await intake;
      const questionForm = await questionMount;
      if (!questionForm) throw new Error('Questions unavailable');
      if (!questionForm.enabled) {
        setStatus(intakeText('paused'), true);
        return;
      }
      let supplemental;
      try { supplemental = questionForm.collect(); }
      catch {
        setStatus(intakeText('completeQuestions'), true);
        return;
      }
      if (!validateBase()) return;
      const data = formValues();
      const details = {goal:data.goal, scope:data.scope, plan:plan[0], ...offerDetails(offer)};
      for (const key of ['reference','budget','timeline']) if (data[key]) details[key] = data[key];
      const inputs = form.querySelectorAll('input:enabled, textarea:enabled, select:enabled');
      controls.push(...inputs);
      inputs.forEach(input => { input.disabled = true; });
      const accepted = await submitIntake({
        kind:'service', slug:service[0], name:data.name, email:data.email, message:(offer ? offerMessage(offer, data.brief, data.additional) : data.brief),
        locale:regional?.code ?? (fa ? 'fa-IR' : 'en-US'), sourcePath:location.pathname, details, ...supplemental,
      });
      showConfirmation(accepted.reference);
    } catch (error) {
      setStatus(error.name === 'IntakeError' ? error.message : intakeText('failed'), true);
    } finally {
      pending = false;
      controls.forEach(control => { control.disabled = false; });
      form.removeAttribute('aria-busy');
      buttonLabel.textContent = offer ? copy.order : intakeText('sendRequest');
    }
  });

  syncSummary();
  if (regional) validateText();
  activateGlass();
}

if (service && plan && (!requestedOffer || offer)) {
  renderForm();
} else {
  root.innerHTML = `${header(false)}<main class="sr-success"><div class="sr-success-inner">
    <h1>${requestedOffer ? escape(copy.unavailable) : t('Choose a service plan','یک پلن خدمات انتخاب کنید')}</h1>
    <a class="entry-store market-glass-surface" href="${requestedOffer ? storeHref : catalogHref}">${glassActionContent(requestedOffer ? copy.back : t('Back to services','بازگشت به خدمات'),back)}</a>
  </div></main>`;
  activateGlass();
}
