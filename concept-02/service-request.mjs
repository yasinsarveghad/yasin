import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';
import {requestOptions} from './service-request-options.mjs?v=1';

const query = new URLSearchParams(location.search);
const service = serviceCatalog.find(([id]) => id === query.get('service'));
const plan = servicePlanNames.find(([id]) => id === query.get('plan'));
const catalogHref = '/concept-02/#/services';
const backHref = service ? '/concept-02/?' + new URLSearchParams({
  service: service[0], ...(plan && {plan: plan[0]}),
}) + '#/services/' + service[0] : catalogHref;
const fa = document.documentElement.lang === 'fa';
const t = (en, per) => fa ? per : en;
const label = ([, en, per]) => t(en, per);
const root = document.querySelector('[data-service-request]');
const deliveryEndpoint = document.querySelector('meta[name="service-request-endpoint"]')?.content.trim();
const svg = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
const check = svg('<path d="m4 12 5 5L20 6"/>');
const mail = svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>');
const back = svg('<path d="m14.5 5.5-6 6.5 6 6.5"/>');
const send = svg('<path d="m3 10 18-7-7 18-2.5-8.5L3 10Zm8.5 2.5L21 3"/>');
const plus = svg('<path d="M12 5v14M5 12h14"/>');

document.documentElement.dir = fa ? 'rtl' : 'ltr';
document.title = t('Service request · Yasin', 'درخواست خدمات | یاسین');

function header(withBack) {
  return `<header class="sr-header">${withBack ? `<a class="sr-back" href="${backHref}">${back}${t('Back to plans','بازگشت به پلن‌ها')}</a>` : ''}
    <a class="sr-brand" href="/concept-02/#/home" aria-label="${t('Yasin · Home','یاسین، صفحهٔ اصلی')}"><img src="/concept-02/favicon/favicon.svg" alt="" width="32" height="32"></a>
    ${withBack ? `<span class="sr-header-label">${t('Service request','درخواست خدمات')}</span>` : ''}</header>`;
}

function activateGlass() {
  root.querySelectorAll('.entry-store').forEach(action => mountGlassAction(action).catch(() => {}));
}

function showConfirmation() {
  document.title = t('Request sent · Yasin','درخواست ارسال شد | یاسین');
  root.innerHTML = `${header(false)}<main class="sr-success" aria-labelledby="sr-success-title">
    <div class="sr-success-inner">
      <div class="sr-medallion" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path pathLength="1" d="m12 24 8 8 16-17" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div class="sr-success-message"><h1 id="sr-success-title" tabindex="-1">${t('Request sent.','درخواست ارسال شد.')}</h1>
      <p>${t('Thanks for sharing your project.','ممنون که از پروژه‌تان گفتید.')}</p></div>
      <div class="sr-consultation">${mail}<div><h2>${t('Your consultation','مشاورهٔ شما')}</h2>
      <p>${t('I’ll email you within 24 hours to discuss your project and next steps.','حداکثر تا ۲۴ ساعت آینده دربارهٔ پروژه‌تان و قدم‌های بعدی به شما ایمیل می‌زنم.')}</p></div></div>
      <div class="sr-success-action"><a class="entry-store market-glass-surface" href="${catalogHref}">${glassActionContent(t('Back to services','بازگشت به خدمات'),back)}</a></div>
    </div></main>`;
  window.scrollTo(0, 0);
  root.querySelector('h1').focus({preventScroll:true});
  activateGlass();
}

function renderForm() {
  const options = requestOptions[service[0]];
  const artwork = ['fold', 'ribbon', 'arc'][servicePlanNames.indexOf(plan)];
  const choice = (key, type, option) => `<label class="sr-choice"><input type="${type}" name="${key}" value="${option[0]}"${type === 'radio' ? ' required' : ''}><span>${type === 'checkbox' ? `<i>${check}</i>` : ''}${label(option)}</span></label>`;
  const optional = `<small>${t('Optional','اختیاری')}</small>`;
  const required = `<small>${t('Required','اجباری')}</small>`;
  root.innerHTML = `${header(true)}
  <main class="sr-layout">
    <div class="sr-primary">
      <div class="sr-intro"><h1>${t('Tell me about your project','از پروژه‌تان بگویید')}</h1>
      <p>${t('Share what you have in mind. I’ll reply by email.','بگویید چه چیزی در ذهن دارید. از طریق ایمیل پاسخ می‌دهم.')}</p></div>
      <form class="sr-form" aria-labelledby="sr-form-title">
        <h2 class="sr-visually-hidden" id="sr-form-title">${t('Project details','جزئیات پروژه')}</h2>
        <fieldset><legend>${t('Project goal','هدف پروژه')} ${required}</legend><div class="sr-choices sr-goals">${options.goals.map(option => choice('goal','radio',option)).join('')}</div></fieldset>
        <fieldset><legend>${t('What should be included?','چه چیزهایی لازم دارید؟')} ${optional}</legend><div class="sr-choices sr-scopes">${options.scope.map(option => choice('scope','checkbox',option)).join('')}</div></fieldset>
        <label class="sr-field"><span>${t('About your project','دربارهٔ پروژه')} ${required}</span><textarea name="brief" required maxlength="2400" rows="3" placeholder="${t('What are you building?','می‌خواهید چه چیزی بسازید؟')}"></textarea></label>
        <div class="sr-pair">
          <label class="sr-field"><span>${t('Name','نام')} ${required}</span><input name="name" autocomplete="name" required maxlength="100"></label>
          <label class="sr-field"><span>${t('Email','ایمیل')} ${required}</span><input name="email" dir="ltr" type="email" autocomplete="email" required maxlength="254"></label>
        </div>
        <details class="sr-reference"><summary>${plus}${t('Add a reference link','افزودن لینک مرجع')}</summary>
          <label class="sr-field"><span>${t('Reference link','لینک مرجع')} ${optional}</span><input name="reference" type="url" dir="ltr" inputmode="url" maxlength="500" placeholder="https://"></label>
        </details>
        <div class="sr-actions">
          <button class="entry-store market-glass-surface" type="submit">${glassActionContent(t(deliveryEndpoint ? 'Send request' : 'Continue to email',deliveryEndpoint ? 'ارسال درخواست' : 'ادامه در برنامهٔ ایمیل'),send)}</button>
          <p>${deliveryEndpoint ? t('I’ll use your email to reply.','پاسخ را به ایمیل شما می‌فرستم.') : t('Review and send the draft in your email app.','پیش‌نویس را در برنامهٔ ایمیل بازبینی و ارسال کنید.')}</p>
        </div>
        <p class="sr-status" role="status" aria-live="polite"></p>
      </form>
    </div>
    <aside class="sr-aside" aria-labelledby="sr-summary-title">
      <h2 id="sr-summary-title">${t('Your request','درخواست شما')}</h2>
      <div class="sr-summary">
        <div class="sr-art" aria-hidden="true"><img src="/concept-02/work-assets/plan-art/${artwork}.webp" alt=""></div>
        <div class="sr-summary-body"><div class="sr-summary-head"><div><h3>${label(service)}</h3><p>${t(label(plan) + ' plan','پلن ' + label(plan))}</p></div>
          <a href="${backHref}">${t('Change','تغییر')}</a></div>
          <dl aria-live="polite"><div><dt>${t('Goal','هدف')}</dt><dd data-summary="goal"></dd></div>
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
  const reference = form.elements.reference;
  let pending = false;
  let requestId;
  let lastPayload;

  function syncSummary() {
    const fields = new FormData(form);
    for (const [key, choices] of [['goal', options.goals], ['scope', options.scope]]) {
      const values = fields.getAll(key);
      const summary = choices.filter(([id]) => values.includes(id)).map(label).join(t(' · ','، '));
      root.querySelector(`[data-summary="${key}"]`).textContent = summary || t('Not selected yet','هنوز انتخاب نشده');
    }
  }

  function validateText() {
    [brief, name].forEach(field => field.setCustomValidity(field.value && !field.value.trim() ? t('Enter a value.','این فیلد را کامل کنید.') : ''));
    const url = reference.value;
    reference.setCustomValidity(url && !/^https?:\/\//i.test(url) ? t('Use a link that starts with https:// or http://.','لینک را با https:// یا http:// وارد کنید.') : '');
  }

  form.addEventListener('change', syncSummary);
  form.addEventListener('input', validateText);
  reference.addEventListener('invalid', () => { reference.closest('details').open = true; });
  form.querySelector('.sr-reference').addEventListener('toggle', event => {
    if (event.currentTarget.open && document.activeElement === event.currentTarget.querySelector('summary')) reference.focus();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    validateText();
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const payload = {
      service: service[0], plan: plan[0], language: fa ? 'fa' : 'en',
      name: name.value.trim(), email: fields.get('email').trim(), brief: brief.value.trim(),
      goal: fields.get('goal'), scope: fields.getAll('scope'), reference: reference.value.trim(),
    };

    if (!deliveryEndpoint) {
      const scope = options.scope.filter(([id]) => payload.scope.includes(id)).map(label).join(', ');
      const goal = options.goals.find(([id]) => id === payload.goal);
      const body = `Service: ${service[1]}\nPlan: ${plan[1]}\nGoal: ${goal[1]}\nScope: ${scope}\n\n${payload.brief}\n\nName: ${payload.name}\nEmail: ${payload.email}${payload.reference ? '\nReference: ' + payload.reference : ''}`;
      location.href = 'mailto:viyako.designs@gmail.com?subject=' + encodeURIComponent('Service request: ' + service[1]) + '&body=' + encodeURIComponent(body);
      status.textContent = t('Send the draft from your email app to complete your request.','برای تکمیل درخواست، پیش‌نویس را از برنامهٔ ایمیل بفرستید.');
      return;
    }

    const button = form.querySelector('[type="submit"]');
    const buttonLabel = button.querySelector('.entry-store-icon + span');
    const serialized = JSON.stringify(payload);
    if (serialized !== lastPayload) requestId = crypto.randomUUID();
    lastPayload = serialized;
    pending = true;
    button.disabled = true;
    form.setAttribute('aria-busy','true');
    status.textContent = '';
    buttonLabel.textContent = t('Sending…','در حال ارسال…');

    try {
      const response = await fetch(deliveryEndpoint, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({...payload, requestId}),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok || (await response.json()).accepted !== true) throw new Error('Request not accepted');
      showConfirmation();
    } catch {
      status.textContent = t('We couldn’t confirm delivery. Try again.','ارسال تأیید نشد. دوباره تلاش کنید.');
    } finally {
      pending = false;
      button.disabled = false;
      form.removeAttribute('aria-busy');
      buttonLabel.textContent = t('Send request','ارسال درخواست');
    }
  });

  syncSummary();
  activateGlass();
}

if (service && plan) {
  renderForm();
} else {
  root.innerHTML = `${header(false)}<main class="sr-success"><div class="sr-success-inner">
    <h1>${t('Choose a service plan','یک پلن خدمات انتخاب کنید')}</h1>
    <a class="entry-store market-glass-surface" href="${catalogHref}">${glassActionContent(t('Back to services','بازگشت به خدمات'),back)}</a>
  </div></main>`;
  activateGlass();
}
