import {mountConnectSwitchLens} from './connect-switch.mjs?v=stable-tabs';
import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';
import {intakeFormText} from './intake-form-copy.mjs?v=1';

const address = 'connect@helloyasin.com';
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 12h15m-6-6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const mail = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>';
const send = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="m21 3-5 18-4-9-9-4 18-5ZM12 12l9-9"/></svg>';
const receiptIcon = '<svg viewBox="0 0 72 72" aria-hidden="true"><circle class="connect-halo" cx="36" cy="36" r="33"/><circle class="connect-ring" cx="36" cy="36" r="28"/><path class="connect-tick" pathLength="1" d="m23 36 9 9 17-19"/></svg>';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const name = ['name', ['Name','نام'], 'text', ['Your name','نام شما']];
const email = ['email', ['Email','ایمیل'], 'email', ['you@company.com','you@company.com']];
const quickFields = [name, email, ['message', ['Message','پیام'], 'textarea', ['Write your message…','پیامتان را بنویسید…']]];
const chooseService = ['Help me choose a service','برای انتخاب خدمت کمک می‌خواهم'];
const projectSteps = [
  {label:['Project','پروژه'], edit:'ویرایش پروژه', title:['Tell me about the project.','از پروژه‌تان بگویید.'], fields:[
    ['service',['Service','خدمت'],'radio',[
      ...serviceCatalog.map(([, en, fa]) => [en, fa]),
      chooseService,
    ]],
    ['overview',['Project overview','معرفی پروژه'],'textarea',['What would you like to build?','دوست دارید چه چیزی بسازید؟']],
  ]},
  {label:['Goals','هدف‌ها'], edit:'ویرایش هدف‌ها', title:['Define the goals.','هدف‌ها را مشخص کنید.'], fields:[
    ['situation',['Current situation','وضعیت فعلی'],'textarea',['What happens today?','الان کار چطور پیش می‌رود؟']],
    ['outcome',['Desired outcome','نتیجهٔ موردنظر'],'textarea',['What should work better?','چه چیزی باید بهتر شود؟']],
  ]},
  {label:['Scope','محدوده'], edit:'ویرایش محدوده', title:['Set the project scope.','محدودهٔ پروژه را مشخص کنید.'], fields:[
    ['company',['Company or project','نام شرکت یا پروژه'],'text',['Your company or project','شرکت یا پروژهٔ شما'],true],
    ['stage',['Project stage','مرحلهٔ پروژه'],'select',[
      ['Exploring an idea','در حال بررسی یک ایده'],
      ['Improving an existing system','در حال بهبود یک سیستم فعلی'],
      ['Ready to start','آمادهٔ شروع'],
    ]],
    ['timeline',['Timeline','زمان‌بندی'],'select',[
      ['Flexible / let’s discuss','زمان انعطاف‌پذیر است'],
      ['Within a month','تا یک ماه آینده'],
      ['In 1–3 months','۱ تا ۳ ماه آینده'],
      ['Later','بعدتر'],
    ]],
    ['budget',['Budget','بودجه'],'select',[
      ['Not sure yet','هنوز مشخص نیست'],
      ['Under $2,500','کمتر از ۲٬۵۰۰ دلار'],
      ['$2,500–$5,000','۲٬۵۰۰ تا ۵٬۰۰۰ دلار'],
      ['$5,000–$10,000','۵٬۰۰۰ تا ۱۰٬۰۰۰ دلار'],
      ['$10,000+','۱۰٬۰۰۰ دلار یا بیشتر'],
    ],true],
    ['reference',['Reference link','لینک مرجع'],'url',['https://','https://'],true],
  ]},
  {label:['Review','بازبینی'], title:['Review and send.','بازبینی و ارسال'], fields:[name,email]},
];
const persianNumber = new Intl.NumberFormat('fa');
const submitButton = (label, icon) => `<button class="entry-store market-glass-surface connect-primary" type="submit">${glassActionContent(label, icon)}</button>`;
const button = (label, action, value = '') => `<button class="entry-contact entry-contact--standalone connect-secondary" type="button" data-${action}="${value}">${label}</button>`;

function mount(card) {
  const events = new AbortController();
  const {signal} = events;
  const drafts = {quick:{}, project:{}};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const query = new URLSearchParams(location.search);
  const regional = window.PortfolioRegional;
  const isContact = regional?.path === 'contact' || /\/contact\/?$/.test(location.pathname) || location.hash === '#/contact';
  const selectedService = isContact && typeof findService === 'function' ? findService(query.get('service')) : null;
  const collaboration = isContact && query.get('intent') === 'collaboration';
  // A design reference is context for the existing custom website service, not an item for resale.
  let referenceTitle = '';
  let referenceMode = '';
  if (isContact && selectedService?.[0] === 'websites') {
    try {
      const ref = new URL(query.get('reference') || '');
      if (ref.protocol === 'https:' && !ref.username && !ref.password && ref.href.length <= 480) {
        drafts.project.reference = ref.href;
        referenceTitle = (query.get('design') || '').trim().slice(0, 100);
        const mode = query.get('referenceMode');
        if (mode === 'brand' || mode === 'reference') referenceMode = mode;
      }
    } catch {}
  }
  // Productized service concepts are routed as service requests, with validated context rather than a nonexistent stock product.
  const offerId = isContact && ['ai-systems','automation','software','dashboards'].includes(selectedService?.[0]) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(query.get('offer')||'') ? query.get('offer') : '';
  const offerName = offerId && offerId.length<=80 ? (query.get('offerName')||'').trim().slice(0,100) : '';
  const offerMode = offerName && ['standard','custom'].includes(query.get('offerMode')) ? query.get('offerMode') : '';
  if(offerMode && selectedService?.[0]==='automation') {
    try { const ref=new URL(query.get('reference')||'');if(ref.protocol==='https:'&&!ref.username&&!ref.password&&ref.href.length<=480&&(ref.hostname==='n8n.io'||ref.hostname==='www.n8n.io'))drafts.project.reference=ref.href; } catch {}
  }
  const requestedProduct = isContact ? query.get('product') : null;
  const product = requestedProduct && requestedProduct.length <= 96 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestedProduct) ? requestedProduct : null;
  let growth;
  const growthReady = product && import('./store-growth.mjs?v=1').then(module => { growth = module; }).catch(() => {});
  const trackProductStart = event => {
    if (growthReady && event.isTrusted && mode === 'project') {
      void growthReady.then(() => growth?.recordProductGrowth('start', product));
    }
  };
  const tier = selectedService && servicePlanNames.find(([id]) => id === query.get('plan'));
  let fa = document.documentElement.lang === 'fa';
  const t = (en, per) => regional?.t(en, per) ?? (fa ? per : en);
  const language = () => regional?.language ?? document.documentElement.lang ?? 'en';
  const intakeText = key => intakeFormText(key, language());
  if (referenceMode) drafts.project.outcome = referenceMode === 'brand'
    ? t('Custom brand adaptation, using the selected design as inspiration.','طراحی اختصاصی متناسب با برند، با الهام از طرح انتخاب‌شده.')
    : t('An independently coded website following the selected visual direction.','وب‌سایتی مستقل و کدنویسی‌شده با مسیر بصری انتخاب‌شده.');
  if(offerMode) {
    drafts.project.overview=t('Selected product concept: ','کانسپت محصول انتخاب‌شده: ')+offerName;
    drafts.project.outcome=offerMode==='custom'?t('Tailor the implementation to our business requirements.','پیاده‌سازی را با نیازهای کسب‌وکار ما تطبیق دهید.'):t('Implement the selected product concept after defining scope.','پس از تعیین محدوده، کانسپت محصول انتخاب‌شده را پیاده‌سازی کنید.');
  }
  const contextLabel = () => product ? productTitle() || intakeText('product')
    : collaboration ? t('Direct collaboration','همکاری مستقیم')
    : selectedService ? [...([selectedService, tier].filter(Boolean).map(([, en, per]) => t(en, per))),referenceTitle,offerName].filter(Boolean).join(' · ') : '';
  function productTitle() {
    const title = window.YasinCMS?.document?.('products', product)?.title;
    return typeof title === 'string' ? title.trim() : '';
  }
  let projectContext = contextLabel();
  const steps = product || selectedService ? [
    {...projectSteps[0], fields:projectSteps[0].fields.filter(([key]) => key !== 'service')},
    ...projectSteps.slice(1),
  ] : projectSteps;
  const requestedMode = isContact && query.getAll('mode').length===1 && ['quick','project'].includes(query.get('mode')) ? query.get('mode') : null;
  let mode = projectContext ? 'project' : requestedMode || 'quick', step = 0, editing = false, ready = false;
  let pending = false, receipt, questions;
  let revision = 0, motion, heightMotion, glassCleanup, outgoing;
  card.className = 'connect-card';
  card.innerHTML = `${projectContext ? `<p class="connect-selected-plan">${escape(projectContext)}</p>` : ''}<div class="connect-switch" role="tablist">
    <span class="connect-lens" aria-hidden="true"></span>
    <button type="button" id="connect-quick" role="tab" data-mode="quick" aria-controls="connect-panel"></button>
    <button type="button" id="connect-project" role="tab" data-mode="project" aria-controls="connect-panel"></button>
  </div><div class="connect-viewport"><div id="connect-panel" role="tabpanel"></div></div>`;
  const viewport = card.querySelector('.connect-viewport');
  const panel = card.querySelector('#connect-panel');
  const tabs = [...card.querySelectorAll('[role=tab]')];
  const track = card.querySelector('.connect-switch');
  const switchLens = mountConnectSwitchLens(track,()=>tabs.find(tab=>tab.dataset.mode===mode));
  const fields = () => mode === 'quick' ? quickFields : steps[step].fields;
  const title = text => `<h2 tabindex="-1">${text}</h2>`;
  const back = () => t('Back','بازگشت');
  const openEmail = () => t('Open email app','باز کردن برنامهٔ ایمیل');
  const format = number => fa ? persianNumber.format(number) : number;

  function order() {
    if (mode !== 'project') return null;
    if (product) return {kind: 'product', slug: product};
    const service = selectedService ?? serviceCatalog.find(([, en]) => en === drafts.project.service);
    return service ? {kind: 'service', slug: service[0]} : null;
  }

  function connectQuestions(intake) {
    const slot = panel.querySelector('[data-connect-order-questions]');
    const item = order();
    if (!slot || !item) return null;
    const key = [item.kind, item.slug, language()].join('/');
    if (questions?.key !== key || questions.failed) {
      const container = document.createElement('div');
      const state = {key, container, failed: false, hidden: true};
      slot.replaceChildren(container);
      slot.hidden = true;
      state.promise = (intake ?? import('./intake.mjs?v=4')).then(module => module.mountOrderQuestions(container, {...item, language: language()}))
        .then(configuration => {
          state.hidden = !container.childNodes.length;
          if (container.parentNode) container.parentNode.hidden = state.hidden;
          return configuration;
        })
        .catch(() => {
          state.failed = true;
          return null;
        });
      questions = state;
    } else if (questions.container.parentNode !== slot) {
      slot.replaceChildren(questions.container);
      slot.hidden = questions.hidden;
    }
    return questions.promise;
  }

  function localizeHeader() {
    track.setAttribute('aria-label', t('Contact options','گزینه‌های ارتباط'));
    tabs[0].textContent = t('Quick contact','تماس سریع');
    tabs[1].textContent = t('Project consultation','مشاورهٔ پروژه');
    const context = card.querySelector('.connect-selected-plan');
    if (context) context.textContent = projectContext;
  }
  if (product) window.addEventListener('yasin-cms-ready', () => {
    projectContext = contextLabel();
    localizeHeader();
  }, {signal});

  function field([key,label,type,detail,optional]) {
    const value = drafts[mode][key] ?? '';
    const rules = `name="${key}"${optional ? '' : ' required'}`;
    const error = `<small class="connect-error" id="connect-error-${key}" hidden></small>`;
    if (type === 'radio') return `<fieldset class="connect-services"><legend>${t(...label)}</legend><div>${detail.map(([en, per],i) => `<label><input type="radio" name="${key}" value="${escape(en)}"${i === 0 ? ' required' : ''}${en === value ? ' checked' : ''}><span>${escape(t(en,per))}</span></label>`).join('')}</div>${error}</fieldset>`;
    let control;
    if (type === 'select') control = `<select ${rules}>${detail.map(([en,per]) => `<option value="${escape(en)}"${en === value ? ' selected' : ''}>${escape(t(en,per))}</option>`).join('')}</select>`;
    else if (type === 'textarea') control = `<textarea ${rules} rows="4" maxlength="2400" placeholder="${escape(t(...detail))}">${escape(value)}</textarea>`;
    else control = `<input ${rules} type="${type}"${(regional?.dir === 'rtl' || fa) && (type === 'url' || type === 'email') ? ' dir="ltr"' : ''} maxlength="${type === 'url' ? 500 : key === 'name' ? 100 : 254}" autocomplete="${key === 'name' || key === 'email' ? key : 'off'}" placeholder="${escape(t(...detail))}" value="${escape(value)}">`;
    return `<label class="connect-field"><span>${t(...label)}${optional ? ` <small>${t('(optional)','(اختیاری)')}</small>` : ''}</span>${control}${error}</label>`;
  }

  function fieldMarkup() {
    if (mode === 'quick' || step === 3) return `<div class="connect-pair">${field(name)}${field(email)}</div>${mode === 'quick' ? field(quickFields[2]) : ''}`;
    return fields().map(field).join('');
  }

  function displayValue([key,,type,detail]) {
    const value = drafts[mode][key];
    if (type !== 'select' && type !== 'radio') return value;
    const label = detail.find(([en]) => en === value);
    return label ? t(...label) : value;
  }

  function draft() {
    const definitions = mode === 'quick' ? quickFields : [name,email,...steps.slice(0,3).flatMap(item => item.fields)];
    const context = mode === 'project' && projectContext ? t('Request: ','درخواست: ') + projectContext + '\n\n' : '';
    const body = context + definitions.filter(([key]) => drafts[mode][key]).map(definition => t(...definition[1]) + ': ' + displayValue(definition)).join('\n\n');
    const subject = mode === 'quick' ? t('Portfolio enquiry','درخواست ارتباط با یاسین سروقد') : t('Project consultation','مشاورهٔ پروژه');
    return {body, url:`mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`};
  }

  function render({direction=1, focus=false, initial=false} = {}) {
    const previousLens = card.dataset.mode && card.dataset.mode !== mode ? switchLens.bounds() : null;
    const current = ++revision;
    const height = viewport.getBoundingClientRect().height;
    motion?.cancel();
    heightMotion?.cancel();
    outgoing?.remove();
    if (!initial && !reduce.matches && height) {
      outgoing = panel.cloneNode(true);
      outgoing.removeAttribute('id');
      outgoing.inert = true;
      outgoing.setAttribute('aria-hidden','true');
      outgoing.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
      outgoing.classList.add('connect-outgoing');
      viewport.append(outgoing);
      const previous = outgoing;
      previous.animate([{opacity:1},{opacity:0,translate:`0 ${-direction * 5}px`}],{duration:160,fill:'forwards'}).finished.then(() => previous.remove()).catch(() => {});
    }
    glassCleanup?.();
    glassCleanup = undefined;
    card.dataset.mode = mode;
    tabs.forEach(tab => {
      const active = tab.dataset.mode === mode;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    if (initial || previousLens) switchLens.position(previousLens);
    panel.setAttribute('aria-labelledby', 'connect-' + mode);

    if (receipt) {
      panel.innerHTML = `<div class="connect-ready">
        ${receiptIcon}
        ${title(intakeText(mode === 'quick' ? 'messageReceived' : 'requestReceived'))}
        <p>${intakeText('reply')}</p><p>${intakeText('receipt')} <bdi>${escape(receipt.reference)}</bdi></p>
        ${button(intakeText('another'),'again')}</div>`;
    } else if (ready) {
      panel.innerHTML = `<div class="connect-ready">
        ${title(mode === 'quick' ? t('Message ready.','پیام آماده است.') : t('Project brief ready.','شرح پروژه آماده است.'))}
        <p>${t('Send the draft from your email app.','پیش‌نویس را از برنامهٔ ایمیل خود ارسال کنید.')}</p><div class="connect-actions">
        <a class="entry-store market-glass-surface connect-primary" href="${escape(draft().url)}">${glassActionContent(openEmail(), mail)}</a>${button(t('Copy draft','کپی پیش‌نویس'),'copy')}${button(back(),'return')}</div>
        <small role="status" data-copy-status></small></div>`;
    } else {
      const project = mode === 'project';
      const [stepLabel, persianStepLabel] = steps[step].label;
      const progress = project ? `<div class="connect-progress"><span>${t(`${step + 1} of ${steps.length} · ${stepLabel}`, `${format(step + 1)} از ${format(steps.length)} · ${persianStepLabel}`)}</span><span class="connect-bars" aria-hidden="true">${steps.map((_,i) => `<i${i <= step ? ' class="filled"' : ''}></i>`).join('')}</span></div>` : '';
      const review = project && step === 3 ? `<dl class="connect-review">${steps.slice(0,3).map(({label,edit,fields},i) => {
        const values = fields.filter(([key]) => drafts.project[key]).map(definition => escape(displayValue(definition)));
        return `<div><dt>${t(...label)}</dt><dd>${values.join(' · ')}</dd>${button(t('Edit '+label[0].toLowerCase(),edit),'edit',i)}</div>`;
      }).join('')}</dl>` : '';
      const finalStep = !project || step === 3;
      const label = !project ? intakeText('sendMessage')
        : editing ? t('Update brief','به‌روزرسانی شرح پروژه')
        : step < 3 ? t('Next','ادامه') : intakeText('sendRequest');
      panel.innerHTML = `<form method="post" novalidate>${progress}${title(project ? t(...steps[step].title) : t('Send a message.','پیام بفرستید.'))}${review}${fieldMarkup()}
        ${project && finalStep && order() ? '<div data-connect-order-questions></div>' : ''}
        <div class="connect-actions${project ? ' connect-step-actions' : ''}">${project && (step || editing) ? button(back(),'back') : ''}${submitButton(label, project && step < 3 && !editing ? arrow : send)}
        ${finalStep ? button(intakeText('prepareEmail'),'prepare-email') : ''}</div>
        ${finalStep ? '<small class="connect-hint connect-intake-status" data-intake-status role="status" aria-live="polite"></small>' : ''}</form>`;
      connectQuestions();
    }
    const glass = panel.querySelector('.connect-primary');
    if (glass) mountGlassAction(glass).then(cleanup => {
      if (revision === current && card.isConnected) glassCleanup = cleanup;
      else cleanup?.();
    }).catch(() => {});
    if (!reduce.matches) {
      motion = panel.animate([{opacity:0,translate:`0 ${direction * 8}px`},{opacity:1,translate:'0 0'}],{duration:initial ? 360 : 300,easing:'cubic-bezier(.22,1,.36,1)'});
      if (height) heightMotion = viewport.animate([{height:height+'px'},{height:panel.offsetHeight+'px'}],{duration:360,easing:'cubic-bezier(.22,1,.36,1)'});
    }
    if (focus) panel.querySelector('h2').focus({preventScroll:true});
  }

  function save(form) {
    const formData = new FormData(form);
    for (const [key] of fields()) drafts[mode][key] = String(formData.get(key) ?? '').trim();
  }
  function validate(form) {
    let first;
    for (const [key,label] of fields()) {
      const input = form.querySelector('[name="' + key + '"]');
      const group = input.type === 'radio';
      const blank = group ? !form.querySelector('[name=service]:checked') : input.required && !input.value.trim();
      const error = panel.querySelector('#connect-error-' + key);
      const invalid = blank || !input.validity.valid;
      error.hidden = !invalid;
      if (!invalid) {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
        continue;
      }
      first ??= input;
      input.setAttribute('aria-invalid','true');
      input.setAttribute('aria-describedby',error.id);
      if (blank) {
        error.textContent = group ? t('Choose a service to continue.','برای ادامه یک خدمت انتخاب کنید.') : t('Please complete this field.','این فیلد را پر کنید.');
      } else {
        const message = {email:'یک نشانی ایمیل معتبر وارد کنید.',reference:'یک لینک معتبر وارد کنید.'};
        error.textContent = t('Enter a valid ' + label[0].toLowerCase() + '.', message[key] ?? 'مقدار واردشده را بررسی کنید.');
      }
    }
    first?.focus();
    return !first;
  }

  function switchMode(next) {
    if (pending || next === mode) return;
    const form = panel.querySelector('form');
    if (form) save(form);
    editing = false;
    mode = next;
    ready = false;
    receipt = null;
    render({direction:mode === 'quick' ? -1 : 1});
  }
  card.addEventListener('keydown', event => {
    if (!tabs.includes(event.target) || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const tab = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs[1] : tabs.find(item => item !== event.target);
    switchMode(tab.dataset.mode);
    tab.focus();
  }, {signal});
  card.addEventListener('input', event => {
    const input = event.target;
    if (!input.form || !panel.contains(input) || !fields().some(([key]) => key === input.name)) return;
    trackProductStart(event);
    save(input.form);
    if (input.name === 'service' && questions) {
      const next = order();
      if (!next || questions.key !== [next.kind, next.slug, language()].join('/')) questions = null;
    }
    const error = panel.querySelector('#connect-error-' + input.name);
    if (error) error.hidden = true;
    input.form.querySelectorAll('[name="' + input.name + '"]').forEach(control => {
      control.removeAttribute('aria-invalid');
      control.removeAttribute('aria-describedby');
    });
  }, {signal});
  card.addEventListener('click', async event => {
    const control = event.target.closest('button');
    if (!control || pending) return;
    if (control.dataset.mode) switchMode(control.dataset.mode);
    if (control.hasAttribute('data-edit')) {
      step = Number(control.dataset.edit);
      editing = true;
      render({direction:-1,focus:true});
    }
    if (control.hasAttribute('data-back')) {
      const form = control.closest('form');
      if (form) save(form);
      step = editing ? 3 : step-1;
      editing = false;
      render({direction:-1,focus:true});
    }
    if (control.hasAttribute('data-return')) {
      ready = false;
      render({direction:-1,focus:true});
    }
    if (control.hasAttribute('data-again')) {
      receipt = null;
      render({direction:-1,focus:true});
    }
    if (control.hasAttribute('data-prepare-email')) {
      const form = control.closest('form');
      if (!validate(form)) return;
      save(form);
      ready = true;
      render({focus:true});
    }
    if (control.hasAttribute('data-copy')) {
      const status = panel.querySelector('[data-copy-status]');
      try {
        await navigator.clipboard.writeText(draft().body);
        status.textContent = t('Draft copied.','پیش‌نویس کپی شد.');
      } catch {
        status.textContent = t('Could not copy. Open the email draft to continue.','کپی نشد. برای ادامه پیش‌نویس را در برنامهٔ ایمیل باز کنید.');
      }
    }
  }, {signal});
  card.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    if (pending || !panel.contains(form) || !validate(form)) return;
    trackProductStart(event);
    save(form);
    if (mode === 'project' && step < 3) {
      step = editing ? 3 : step+1;
      editing = false;
      render({focus:true});
      return;
    }

    const submit = form.querySelector('[type=submit]');
    const submitLabel = submit.querySelector('.entry-store-icon + span');
    const originalLabel = submitLabel.textContent;
    const status = form.querySelector('[data-intake-status]');
    const controls = [...tabs, ...form.querySelectorAll('button:enabled')];
    pending = true;
    form.setAttribute('aria-busy','true');
    controls.forEach(control => { control.disabled = true; });
    submitLabel.textContent = intakeText('sending');
    status.textContent = '';
    const intake = import('./intake.mjs?v=4');
    const configuredQuestions = connectQuestions(intake);
    try {
      const {submitIntake} = await intake;
      const questionForm = configuredQuestions && await configuredQuestions;
      if (signal.aborted) return;
      if (configuredQuestions && !questionForm) throw new Error('Questions unavailable');
      if (questionForm?.enabled === false) {
        status.textContent = intakeText('paused');
        return;
      }
      let supplemental = {};
      try { if (questionForm) supplemental = questionForm.collect(); }
      catch {
        status.textContent = intakeText('completeQuestions');
        return;
      }
      if (!validate(form)) return;
      save(form);
      const data = drafts[mode];
      const item = order() ?? {kind:'message', slug:''};
      const details = {};
      if (mode === 'project') {
        for (const key of ['situation','outcome','company','stage','timeline','budget','reference']) {
          if (data[key]) details[key] = data[key];
        }
        if (tier && item.kind === 'service') details.plan = tier[0];
        if (collaboration) details.intent = 'collaboration';
        if (item.kind === 'product') Object.assign(details, growth?.productGrowthDetails(item.slug));
        if (item.kind === 'message' && data.service === chooseService[0]) {
          if (collaboration) details.goal = 'choose-service';
          else details.intent = 'choose-service';
        }
      }
      const inputs = form.querySelectorAll('input:enabled, textarea:enabled, select:enabled');
      controls.push(...inputs);
      inputs.forEach(input => { input.disabled = true; });
      const accepted = await submitIntake({...item, name:data.name, email:data.email, message:data.message ?? data.overview,
        locale:regional?.code ?? (fa ? 'fa-IR' : 'en-US'), sourcePath:location.pathname, details, ...supplemental});
      if (signal.aborted) return;
      receipt = accepted;
      drafts[mode] = {};
      if (mode === 'project') {
        questions = null;
        step = 0;
      }
      render({focus:true});
    } catch (error) {
      if (signal.aborted) return;
      status.textContent = error.name === 'IntakeError' ? error.message : intakeText('failed');
    } finally {
      pending = false;
      form.removeAttribute('aria-busy');
      controls.forEach(control => { control.disabled = false; });
      submitLabel.textContent = originalLabel;
    }
  }, {signal});
  window.addEventListener('yasin-intake-config-change', () => {
    questions = null;
    connectQuestions();
  }, {signal});
  const localeObserver = new MutationObserver(() => {
    const next = document.documentElement.lang === 'fa';
    if (fa === next) return;
    const form = panel.querySelector('form');
    if (form && !pending) save(form);
    fa = next;
    projectContext = contextLabel();
    localizeHeader();
    if (!pending) render({initial:true});
  });
  localeObserver.observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  localizeHeader();
  render({initial:true});
  return () => {
    revision++;
    events.abort();
    localeObserver.disconnect();
    switchLens.destroy();
    glassCleanup?.();
    motion?.cancel();
    heightMotion?.cancel();
    outgoing?.remove();
  };
}

const main = document.querySelector('main, #main');
const placeholder = '[data-connect-card]:empty';
const mounted = new Map();

function mountPlaceholder(card) {
  if (!card.matches(placeholder) || !main.contains(card)) return;
  mounted.get(card)?.();
  mounted.set(card, mount(card));
}

function updateCards(records) {
  if (records.some(record => record.removedNodes.length)) {
    for (const [card, dispose] of mounted) {
      if (card.isConnected) continue;
      dispose();
      mounted.delete(card);
    }
  }
  for (const {target, addedNodes} of records) {
    if (target.matches?.(placeholder)) mountPlaceholder(target);
    for (const node of addedNodes) {
      if (node.nodeType !== Node.ELEMENT_NODE || !node.isConnected) continue;
      mountPlaceholder(node);
      node.querySelectorAll(placeholder).forEach(mountPlaceholder);
    }
  }
}

function start() {
  if (!main) return;
  new MutationObserver(updateCards).observe(main,{childList:true,subtree:true});
  main.querySelectorAll(placeholder).forEach(mountPlaceholder);
}
if (window.PortfolioHome && !performance.getEntriesByName('framer-hydration-effects-end').length) {
  const hydration = new PerformanceObserver(entries => {
    if (!entries.getEntriesByName('framer-hydration-effects-end').length) return;
    hydration.disconnect();
    start();
  });
  hydration.observe({type: 'mark', buffered: true});
} else start();
