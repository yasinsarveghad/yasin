import {mountConnectSwitchLens} from './connect-switch.mjs?v=stable-tabs';
import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';

const address = 'viyako.designs@gmail.com';
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 12h15m-6-6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const mail = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>';
const send = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="m21 3-5 18-4-9-9-4 18-5ZM12 12l9-9"/></svg>';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const name = ['name', 'Name', 'text', 'Your name'];
const email = ['email', 'Email', 'email', 'you@company.com'];
const quickFields = [name, email, ['message', 'Message', 'textarea', 'Write your message…']];
const projectSteps = [
  {label:'Project', title:'Tell me about the project.', fields:[
    ['service','Service','radio',['AI system','Workflow automation','Website design','API integration','Help me define the scope']],
    ['overview','Project overview','textarea','What would you like to build?'],
  ]},
  {label:'Goals', title:'Define the goals.', fields:[
    ['situation','Current situation','textarea','What happens today?'],
    ['outcome','Desired outcome','textarea','What should work better?'],
  ]},
  {label:'Scope', title:'Set the project scope.', fields:[
    ['company','Company or project','text','Your company or project',true],
    ['stage','Project stage','select',['Exploring an idea','Improving an existing system','Ready to start']],
    ['timeline','Timeline','select',['Flexible / let’s discuss','Within a month','In 1–3 months','Later']],
    ['budget','Budget','select',['Not sure yet','Under $2,500','$2,500–$5,000','$5,000–$10,000','$10,000+'],true],
    ['reference','Reference link','url','https://',true],
  ]},
  {label:'Review', title:'Review and send.', fields:[name,email]},
];
const submitButton = (label, icon) => `<button class="entry-store market-glass-surface connect-primary" type="submit">${glassActionContent(label, icon)}</button>`;
const button = (label, action, value = '') => `<button class="entry-contact entry-contact--standalone connect-secondary" type="button" data-${action}="${value}">${label}</button>`;

function mount(card) {
  const drafts = {quick:{}, project:{}};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const query = new URLSearchParams(location.search);
  const fromPlan = location.hash==='#/contact' && typeof serviceCatalog!=='undefined'
    ? serviceCatalog.find(item=>item[0]===query.get('service')) : null;
  const tier = fromPlan && servicePlanNames.find(plan=>plan[0]===query.get('plan'));
  const fa = document.documentElement.lang==='fa';
  const planName = tier ? fromPlan[fa?2:1]+' · '+tier[fa?2:1] : '';
  const steps = tier ? [
    {...projectSteps[0],fields:projectSteps[0].fields.filter(([key])=>key!=='service')},
    ...projectSteps.slice(1),
  ] : projectSteps;
  let mode = planName ? 'project' : 'quick', step = 0, editing = false, ready = false;
  let revision = 0, motion, heightMotion, glassCleanup, outgoing;
  card.className = 'connect-card';
  card.innerHTML = `${planName ? `<p class="connect-selected-plan">${escape(planName)}</p>` : ''}<div class="connect-switch" role="tablist" aria-label="Contact options">
    <span class="connect-lens" aria-hidden="true"></span>
    <button type="button" id="connect-quick" role="tab" data-mode="quick" aria-controls="connect-panel">Quick contact</button>
    <button type="button" id="connect-project" role="tab" data-mode="project" aria-controls="connect-panel">Project consultation</button>
  </div><div class="connect-viewport"><div id="connect-panel" role="tabpanel"></div></div>`;
  const viewport = card.querySelector('.connect-viewport');
  const panel = card.querySelector('#connect-panel');
  const tabs = [...card.querySelectorAll('[role=tab]')];
  const track = card.querySelector('.connect-switch');
  const switchLens = mountConnectSwitchLens(track,()=>tabs.find(tab=>tab.dataset.mode===mode));
  const fields = () => mode === 'quick' ? quickFields : steps[step].fields;
  const title = text => `<h2 tabindex="-1">${text}</h2>`;

  function field([key,label,type,detail,optional]) {
    const value = drafts[mode][key] ?? '';
    const rules = `name="${key}"${optional ? '' : ' required'}`;
    const error = `<small class="connect-error" id="connect-error-${key}" hidden></small>`;
    if (type === 'radio') return `<fieldset class="connect-services"><legend>${label}</legend><div>${detail.map((item,i) => `<label><input type="radio" name="${key}" value="${escape(item)}"${i === 0 ? ' required' : ''}${item === value ? ' checked' : ''}><span>${escape(item)}</span></label>`).join('')}</div>${error}</fieldset>`;
    let control;
    if (type === 'select') control = `<select ${rules}>${detail.map(item => `<option${item === value ? ' selected' : ''}>${escape(item)}</option>`).join('')}</select>`;
    else if (type === 'textarea') control = `<textarea ${rules} rows="4" maxlength="2400" placeholder="${detail}">${escape(value)}</textarea>`;
    else control = `<input ${rules} type="${type}" maxlength="${type === 'url' ? 500 : 254}" autocomplete="${key === 'name' || key === 'email' ? key : 'off'}" placeholder="${detail}" value="${escape(value)}">`;
    return `<label class="connect-field"><span>${label}${optional ? ' <small>(optional)</small>' : ''}</span>${control}${error}</label>`;
  }

  function fieldMarkup() {
    if (mode === 'quick' || step === 3) return `<div class="connect-pair">${field(name)}${field(email)}</div>${mode === 'quick' ? field(quickFields[2]) : ''}`;
    return fields().map(field).join('');
  }

  function draft() {
    const definitions = mode === 'quick' ? quickFields : [name,email,...steps.slice(0,3).flatMap(item => item.fields)];
    const body = (planName ? 'Selected plan: '+planName+'\n\n' : '') + definitions.filter(([key]) => drafts[mode][key]).map(([key,label]) => label + ': ' + drafts[mode][key]).join('\n\n');
    const subject = mode === 'quick' ? 'Portfolio enquiry' : 'Project consultation';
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

    if (ready) {
      panel.innerHTML = `<div class="connect-ready">
        <svg viewBox="0 0 72 72" aria-hidden="true"><circle class="connect-halo" cx="36" cy="36" r="33"/><circle class="connect-ring" cx="36" cy="36" r="28"/><path class="connect-tick" pathLength="1" d="m23 36 9 9 17-19"/></svg>
        ${title(mode === 'quick' ? 'Message ready.' : 'Project brief ready.')}
        <p>Send the draft from your email app.</p><div class="connect-actions">
        <a class="entry-store market-glass-surface connect-primary" href="${escape(draft().url)}">${glassActionContent('Open email app', mail)}</a>${button('Copy draft','copy')}${button('Back','return')}</div>
        <small role="status" data-copy-status></small></div>`;
    } else {
      const project = mode === 'project';
      const progress = project ? `<div class="connect-progress"><span>${step+1} of 4 · ${steps[step].label}</span><span class="connect-bars" aria-hidden="true">${steps.map((_,i) => `<i${i <= step ? ' class="filled"' : ''}></i>`).join('')}</span></div>` : '';
      const review = project && step === 3 ? `<dl class="connect-review">${steps.slice(0,3).map(({label,fields},i) => `<div><dt>${label}</dt><dd>${fields.filter(([key]) => drafts.project[key]).map(([key]) => escape(drafts.project[key])).join(' · ')}</dd>${button('Edit '+label.toLowerCase(),'edit',i)}</div>`).join('')}</dl>` : '';
      const label = !project ? 'Prepare message' : editing ? 'Update brief' : step < 3 ? 'Next' : 'Prepare project brief';
      panel.innerHTML = `<form novalidate>${progress}${title(project ? steps[step].title : 'Send a message.')}${review}${fieldMarkup()}
        <div class="connect-actions${project ? ' connect-step-actions' : ''}">${project && (step || editing) ? button('Back','back') : ''}${submitButton(label, project && step < 3 && !editing ? arrow : send)}
        ${project ? '' : `<a class="entry-contact entry-contact--standalone connect-secondary" data-direct href="${escape(draft().url)}">Open email app</a>`}</div>
        ${!project || step === 3 ? '<small class="connect-hint">Review the draft, then send it from your email app.</small>' : ''}</form>`;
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
    for (const [key,value] of new FormData(form)) drafts[mode][key] = value.trim();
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
      error.textContent = blank ? (group ? 'Choose a service to continue.' : 'Please complete this field.') : 'Enter a valid ' + label.toLowerCase() + '.';
    }
    first?.focus();
    return !first;
  }

  function switchMode(next) {
    if (next === mode) return;
    const form = panel.querySelector('form');
    if (form) save(form);
    editing = false;
    mode = next;
    ready = false;
    render({direction:mode === 'quick' ? -1 : 1});
  }
  card.addEventListener('keydown', event => {
    if (!tabs.includes(event.target) || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const tab = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs[1] : tabs.find(item => item !== event.target);
    switchMode(tab.dataset.mode);
    tab.focus();
  });
  card.addEventListener('input', event => {
    const input = event.target;
    if (!input.form || !panel.contains(input)) return;
    save(input.form);
    const error = panel.querySelector('#connect-error-' + input.name);
    if (error) error.hidden = true;
    input.form.querySelectorAll('[name="' + input.name + '"]').forEach(control => {
      control.removeAttribute('aria-invalid');
      control.removeAttribute('aria-describedby');
    });
    const direct = panel.querySelector('[data-direct]');
    if (direct) direct.href = draft().url;
  });
  card.addEventListener('click', async event => {
    const direct = event.target.closest('[data-direct]');
    if (direct) {
      const form = direct.closest('form');
      if (!validate(form)) event.preventDefault();
      else {
        save(form);
        direct.href = draft().url;
      }
      return;
    }
    const control = event.target.closest('button');
    if (!control) return;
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
    if (control.hasAttribute('data-copy')) {
      const status = panel.querySelector('[data-copy-status]');
      try {
        await navigator.clipboard.writeText(draft().body);
        status.textContent = 'Draft copied.';
      } catch {
        status.textContent = 'Could not copy. Open the email draft to continue.';
      }
    }
  });
  card.addEventListener('submit', event => {
    event.preventDefault();
    if (!validate(event.target)) return;
    save(event.target);
    if (mode === 'project' && step < 3) {
      step = editing ? 3 : step+1;
      editing = false;
    } else {
      ready = true;
    }
    render({focus:true});
  });
  const lifecycle = new MutationObserver(() => {
    if (card.isConnected) return;
    lifecycle.disconnect();
    switchLens.destroy();
    glassCleanup?.();
  });
  lifecycle.observe(main, {childList:true, subtree:true});
  render({initial:true});
}

const main = document.querySelector('main, #main');
function mountCurrent() {
  main?.querySelectorAll('[data-connect-card]:empty').forEach(mount);
}
function start() {
  if (!main) return;
  new MutationObserver(mountCurrent).observe(main,{childList:true,subtree:true});
  mountCurrent();
}
if (window.PortfolioHome && !performance.getEntriesByName('framer-hydration-effects-end').length) {
  const hydration = new PerformanceObserver(entries => {
    if (!entries.getEntriesByName('framer-hydration-effects-end').length) return;
    hydration.disconnect();
    start();
  });
  hydration.observe({type: 'mark', buffered: true});
} else start();
