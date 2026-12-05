import {categories, shared, previewFields} from './project-request-schema.mjs';
import {previewCard, previewState} from './project-request-preview.mjs?v=aligned-components';
import {mountClearGlass} from './clear-glass.mjs?v=4';

const root = document.querySelector('[data-project-request]');
const params = new URLSearchParams(location.search);
const selected = params.get('category');
const category = Object.hasOwn(categories,selected) ? selected : null;
const catalog = '/templates/#project-categories';
const contact = 'viyako.designs@gmail.com';
const t = (en,fa) => document.documentElement.lang==='fa' ? fa : en;
const escape = value => String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const present = (question,values) => !question.when || question.when(values);
const required = (question,values) => typeof question.required==='function' ? question.required(values) : Boolean(question.required);
const allQuestions = definition => [...shared,...definition.first,...definition.tabs.flatMap(tab=>tab.fields)];

try {
  const lang = params.get('lang');
  if (['fa','en'].includes(lang)) localStorage.setItem('yasin-portfolio-language',lang);
  document.documentElement.lang=localStorage.getItem('yasin-portfolio-language')==='fa' ? 'fa' : 'en';
  const theme=localStorage.getItem('yasin-portfolio-theme');
  document.documentElement.dataset.theme=theme==='dark' || (!theme && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
} catch {
  document.documentElement.lang=params.get('lang')==='fa'?'fa':'en';
}
document.documentElement.dir=document.documentElement.lang==='fa'?'rtl':'ltr';

function formQuestion(question) {
  const {id,type,label,hint,options,limit=type==='textarea'?1000:220} = question;
  const controlId='pr-'+id;
  const hintId=controlId+'-hint';
  const errorId=controlId+'-error';
  const description=[hint ? hintId : '',errorId].filter(Boolean).join(' ');
  const attrs=`name="${id}" id="${controlId}" aria-describedby="${description}"`;
  const title=`<span>${t(...label)}</span><span class="ap-field-tag" data-requirement></span>`;
  const help=hint ? `<small id="${hintId}" class="pr-help">${t(...hint)}</small>` : '';
  const error=`<small id="${errorId}" class="pr-field-error" data-field-error hidden></small>`;
  if (type==='checks') {
    return `<fieldset class="pr-fieldset" data-question="${id}" aria-describedby="${description}">
      <legend class="ap-field-title">${title}</legend>${help}
      <div class="pr-choices">${options.map(({id:value,label:caption})=>`<label class="ap-choice"><input type="checkbox" name="${id}" value="${value}" aria-describedby="${description}"><span>${t(...caption)}</span></label>`).join('')}</div>${error}
    </fieldset>`;
  }
  const control=type==='textarea'
    ? `<textarea ${attrs} rows="3" maxlength="${limit}"></textarea>`
    : type==='select'
      ? `<select ${attrs}><option value="">${t('Choose an option','یک گزینه انتخاب کنید')}</option>${options.map(item=>`<option value="${item.id}">${t(...item.label)}</option>`).join('')}</select>`
      : `<input ${attrs} type="${type}" maxlength="${limit}" ${type==='email'?'autocomplete="email" dir="ltr"':type==='url'?'inputmode="url" dir="ltr"':''}>`;
  return `<div class="ap-field" data-question="${id}"><label for="${controlId}" class="ap-field-title">${title}</label>${help}${control}${error}</div>`;
}

function mount(id) {
  const definition=categories[id];
  const questions=allQuestions(definition);
  const byId=new Map(questions.map(question=>[question.id,question]));
  const key='yasin-project-request-v1:'+id;
  const values=Object.create(null);
  const map=previewFields[id];
  let step=0, tabIndex=0, sim='', releaseGlass, lensMotion, panelMotion;
  let editing=false;
  let blocks=new Map();
  let focusedLayer='', hoveredLayer='';
  let motionTimer=0;
  try {
    const draft=JSON.parse(sessionStorage.getItem(key) || '{}');
    for (const {id,type,options,limit=type==='textarea'?1000:220} of questions) {
      const value=draft?.[id];
      if (type==='checks') values[id]=Array.isArray(value) ? options.map(o=>o.id).filter(id=>value.includes(id)) : [];
      else if (type==='select') values[id]=options.some(o=>o.id===value) ? value : '';
      else values[id]=typeof value==='string' ? value.slice(0,limit) : '';
    }
  } catch {}
  const remember = () => {
    try { sessionStorage.setItem(key,JSON.stringify(values)); } catch {}
  };
  const label = (id) => {
    const question=byId.get(id);
    const value=values[id];
    if (!question || !present(question,values)) return '';
    const choices=question.options;
    if (Array.isArray(value)) return choices.filter(o=>value.includes(o.id)).map(o=>t(...o.label)).join(' · ');
    if (choices && typeof value==='string') {
      const match=choices.find(o=>o.id===value);
      return match ? t(...match.label) : '';
    }
    return value?.trim() || '';
  };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const capped = (value,n) => [...value].length>n ? [...value].slice(0,n-1).join('')+'…' : value;
  const enabled = list => list.filter(q=>present(q,values));
  function animateRoute(preview) {
    delete preview.dataset.pulse;
    clearTimeout(motionTimer);
    if (!reduced()) {
      // Restart the CSS pulse even when the same route is previewed twice in succession.
      preview.getBoundingClientRect();
      preview.dataset.pulse='true';
      motionTimer=window.setTimeout(()=>delete preview.dataset.pulse,720);
    }
  }

  function syncPreview(pulse=false) {
    const preview=root.querySelector('.pr-preview');
    if (!preview) return;
    let model=previewState(id,values,label,t,sim);
    if (sim && (!model.controls || (sim==='exception' && !model.pieces.exception))) {
      sim='';
      model=previewState(id,values,label,t,sim);
    }
    preview.dataset.layer=focusedLayer || hoveredLayer;
    preview.dataset.sim=sim;
    preview.toggleAttribute('data-locked',model.locked);
    preview.querySelectorAll('[data-piece]').forEach(piece=>{
      const active=piece.dataset.piece;
      piece.toggleAttribute('data-ready',Boolean(model.pieces[active]));
      piece.toggleAttribute('data-highlight',preview.dataset.layer===active);
    });
    preview.querySelectorAll('[data-svg-label]').forEach(node=>{
      const value=model.labels[node.dataset.svgLabel] || '';
      const width=node.dataset.svgLabel==='access'?8:node.dataset.svgLabel==='gate'?9:13;
      node.textContent=capped(value,width);
      node.setAttribute('direction',document.documentElement.dir);
    });
    preview.querySelector('[data-caption]').textContent=model.caption;
    const controls=preview.querySelector('[data-preview-actions]');
    controls.hidden=!model.controls;
    const exception=controls.querySelector('[data-sim=exception]');
    if (exception) exception.hidden=!model.pieces.exception;
    controls.querySelector('[aria-expanded]')?.setAttribute('aria-expanded',String(sim==='question'));
    controls.querySelectorAll('[aria-pressed]').forEach(button=>{
      const before=id==='platform'?'operator':'normal';
      button.setAttribute('aria-pressed',String(button.dataset.sim===(sim || before)));
    });
    const status=preview.querySelector('[data-sim-status]');
    status.hidden=!model.status;
    if (status.textContent!==model.status) status.textContent=model.status;
    const summary=preview.querySelector('[data-preview-summary]');
    if (!summary.children.length) {
      summary.innerHTML=model.summary.map(([key])=>`<div><dt>${escape(key)}</dt><dd dir="auto"></dd></div>`).join('');
    }
    summary.querySelectorAll('dd').forEach((answer,index)=>{
      const value=model.summary[index][1];
      if (answer.textContent!==value) answer.textContent=value;
    });
    if (pulse) animateRoute(preview);
  }

  function syncFields() {
    for (const [question,block] of blocks) {
      const visible=present(question,values);
      const must=required(question,values);
      block.hidden=!visible;
      block.querySelector('[data-requirement]').textContent=must ? t('Required','اجباری') : t('Optional','اختیاری');
      block.querySelector('[data-requirement]').classList.toggle('is-required',must);
      block.querySelectorAll('input,select,textarea').forEach(control=>{
        control.disabled=!visible;
        if (question.type==='checks') {
          control.checked=values[question.id]?.includes(control.value) || false;
        } else control.required=must && visible;
      });
      if (!visible) clearError(block);
    }
  }

  function clearError(block) {
    block.removeAttribute('data-invalid');
    const error=block.querySelector('[data-field-error]');
    error.hidden=true;
    error.textContent='';
    block.querySelectorAll('[aria-invalid]').forEach(control=>control.removeAttribute('aria-invalid'));
  }

  function showTab(next,moveFocus=false) {
    tabIndex=next;
    const buttons=[...root.querySelectorAll('[data-tab]')];
    buttons.forEach((button,index)=>{
      button.setAttribute('aria-selected',String(index===next));
      button.tabIndex=index===next ? 0 : -1;
      const panel=root.querySelector('#'+button.getAttribute('aria-controls'));
      panel.hidden=index!==next;
    });
    const track=root.querySelector('[data-request-tabs]');
    const active=buttons[next];
    const lens=track.querySelector('.connect-lens');
    const previous=lens.getBoundingClientRect();
    lensMotion?.cancel();
    lens.style.left=active.offsetLeft+'px';
    lens.style.width=active.offsetWidth+'px';
    if (moveFocus && previous.width && !reduced() && typeof lens.animate==='function') {
      lensMotion=lens.animate([
        {transform:`translateX(${previous.left-lens.getBoundingClientRect().left}px)`,width:previous.width+'px'},
        {transform:'translateX(0)',width:active.offsetWidth+'px'},
      ],{duration:310,easing:'cubic-bezier(.22,1,.36,1)'});
    }
    const panel=root.querySelector('#'+active.getAttribute('aria-controls'));
    if (moveFocus) {
      panelMotion?.cancel();
      if (!reduced()) panelMotion=panel.animate?.([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
      active.focus({preventScroll:true});
      focusedLayer=map[definition.tabs[next].fields[0].id] || '';
      syncPreview();
    }
  }

  const validate = list => enabled(list).find(q=>{
    const value=values[q.id];
    if (q.type==='checks') return required(q,values) && !value?.length;
    if (required(q,values) && !value?.trim()) return true;
    if (value?.trim() && q.type==='url') {
      try { return !['http:','https:'].includes(new URL(value.trim()).protocol); } catch { return true; }
    }
    const control=blocks.get(q)?.querySelector('input,select,textarea');
    if (control) return !control.validity.valid;
    if (!value?.trim()) return false;
    if (q.type==='email') return !/^[^@\s]+@[^@\s]+$/.test(value.trim());
    return false;
  });
  function focusInvalid(question) {
    if (step===1) {
      const index=definition.tabs.findIndex(tab=>tab.fields.includes(question));
      if (index>=0) showTab(index);
    }
    const block=blocks.get(question);
    if (!block) return;
    block.dataset.invalid='';
    const control=block.querySelector('input,select,textarea');
    const hint=block.querySelector('[data-field-error]');
    hint.textContent=control.validity.typeMismatch || (question.type==='url' && control.value)
      ? (question.type==='email' ? t('Enter a valid email address.','ایمیل معتبر وارد کنید.') : t('Enter a complete URL.','آدرس کامل وارد کنید.'))
      : t('Complete this field to continue.','برای ادامه این فیلد را تکمیل کنید.');
    hint.hidden=false;
    control.setAttribute('aria-invalid','true');
    control.focus();
  }

  function titleMarkup(title) {
    return `<div class="ap-flow-title pr-title"><h1 tabindex="-1">${title}</h1><p>${step===2
      ? (message().long
        ? t('This brief is long. Copy it, then paste it into your email draft.','این شرح طولانی است. آن را کپی کنید و در پیش‌نویس ایمیل بچسبانید.')
        : t('Review your answers, then open your email app to send them.','پاسخ‌ها را مرور کنید، سپس در برنامهٔ ایمیل آن‌ها را ارسال کنید.'))
      : t('Complete the required fields. You can come back and edit your answers.','فیلدهای اجباری را تکمیل کنید. می‌توانید برگردید و پاسخ‌ها را ویرایش کنید.')}</p>
      <button type="button" class="ap-quiet pr-preview-jump" data-preview-jump>${t('See live preview','دیدن پیش‌نمایش زنده')}</button></div>`;
  }
  function reviewGroups() {
    return [
      {label:definition.titles[0],fields:definition.first,step:0},
      {label:['Project & contact','پروژه و تماس'],fields:shared,step:0,contact:true},
      ...definition.tabs.map((tab,index)=>({...tab,step:1,index})),
    ].map(group=>({...group,answers:enabled(group.fields).map(question=>[t(...question.label),label(question.id)]).filter(([,answer])=>answer)}));
  }
  function reviewMarkup() {
    const details=reviewGroups().filter(group=>group.answers.length);
    return `<div class="ap-brand-form">${details.map(group=>`<section class="ap-card ap-brand-section pr-review-group">
      <header><h2>${t(...group.label)}</h2><button type="button" class="ap-quiet" data-edit-step="${group.step}" data-edit-tab="${group.index ?? 0}" ${group.contact ? 'data-edit-contact' : ''}>${t('Edit','ویرایش')}<span class="ap-sr-only"> ${t(...group.label)}</span></button></header>
      <dl>${group.answers.map(([key,val])=>`<div><dt>${escape(key)}</dt><dd dir="auto">${escape(val)}</dd></div>`).join('')}</dl>
    </section>`).join('')}</div>`;
  }

  function message() {
    const subject=t('Project request','درخواست پروژه')+' · '+label('project');
    const body=[t(...definition.name),...reviewGroups().filter(g=>g.answers.length).flatMap(group=>['',t(...group.label),
      ...group.answers.map(([key,val])=>key+': '+val)])].join('\n');
    const base='mailto:'+contact+'?subject='+encodeURIComponent(subject);
    const email=base+'&body='+encodeURIComponent(body.replace(/\n/g,'\r\n'));
    const long=email.length>7000;
    return {email:long ? base : email,body,long};
  }

  function markup() {
    const name=t(...definition.name);
    const titles=definition.titles.map(title=>t(...title)).concat(t('Review your request','درخواستتان را مرور کنید'));
    const labels=[t('Brief','شرح پروژه'),t('Customize','شخصی‌سازی'),t('Review','مرور')];
    const main=step===0
      ? `<div class="ap-brand-form"><section class="ap-card ap-brand-section"><h2>${t('Project brief','شرح پروژه')}</h2>${definition.first.map(formQuestion).join('')}</section>
         <section class="ap-card ap-brand-section" id="pr-contact"><h2 tabindex="-1">${t('Project & contact','پروژه و تماس')}</h2>${shared.map(formQuestion).join('')}</section></div>`
      : step===1 ? `<section class="ap-card ap-brand-section pr-customizer"><h2 id="pr-preferences">${t('Project preferences','ترجیحات پروژه')}</h2>
         <div class="connect-switch" data-brand-switch data-request-tabs role="tablist" aria-labelledby="pr-preferences"><span class="connect-lens" aria-hidden="true"></span>
         ${definition.tabs.map((tab,i)=>`<button type="button" role="tab" id="pr-tab-${tab.id}" data-tab="${i}" aria-selected="false" tabindex="-1" aria-controls="pr-panel-${tab.id}">${t(...tab.label)}</button>`).join('')}</div>
         ${definition.tabs.map(tab=>`<div class="pr-tab-panel" id="pr-panel-${tab.id}" role="tabpanel" aria-labelledby="pr-tab-${tab.id}" hidden>${tab.fields.map(formQuestion).join('')}</div>`).join('')}
       </section>` : reviewMarkup();
    const dots=labels.map((_,i)=>`<i data-step-state="${i===step?'current':i<step?'done':'upcoming'}"></i>`).join('');
    const action=step===2
      ? `<button type="button" class="ap-quiet" data-copy-request>${t('Copy request','کپی درخواست')}</button>
         <a class="ap-primary" data-mail-request href="${escape(message().email)}">${t('Open email app','باز کردن برنامهٔ ایمیل')}</a>`
      : `<button type="submit" class="ap-primary">${editing ? t('Return to review','بازگشت به مرور') : step===0?t('Continue to preferences','ادامه به ترجیحات'):t('Review request','مرور درخواست')}</button>`;
    return `<header class="ap-check-head"><div class="entry-actions">${step>0 || editing
      ? `<button class="entry-contact ap-back" type="button" data-request-back><span aria-hidden="true">${t('←','→')}</span> ${t('Back','بازگشت')}</button>`
      : `<a class="entry-contact ap-back" href="${catalog}"><span aria-hidden="true">${t('←','→')}</span> ${t('Back','بازگشت')}</a>`}</div>
      <a class="ap-check-brand" href="${catalog}"><img src="/concept-02/favicon/favicon.svg" width="26" height="26" alt=""><span>${name}</span></a>
      <nav class="connect-progress" aria-label="${t('Request progress','پیشرفت درخواست')}"><span aria-current="step">${step+1} ${t('of','از')} 3 · ${labels[step]}</span><span class="ap-step-dots" aria-hidden="true">${dots}</span></nav></header>
      <form class="ap-flow" novalidate>${titleMarkup(titles[step])}<div class="ap-check-grid">${main}<aside class="ap-rail pr-rail">${previewCard(id,t)}
      <section class="ap-card pr-next"><h2>${t('What happens next?','قدم بعد چیست؟')}</h2><p>${t('Share your brief by email so we can confirm scope and pricing.','شرح پروژه را ایمیل کنید تا محدوده و هزینه را بررسی کنیم.')}</p></section></aside></div>
      <footer class="ap-actions"><span class="ap-action-lens" aria-hidden="true"></span>${action}</footer><p role="status" class="ap-status" tabindex="-1"></p>
      ${step===2 ? `<div class="ap-card pr-copy-fallback" data-copy-fallback hidden><label for="pr-copy-text">${t('Copy your request text','متن درخواست را کپی کنید')}</label><textarea id="pr-copy-text" readonly rows="7"></textarea></div>` : ''}</form>`;
  }

  function render(focus=false) {
    releaseGlass?.();
    lensMotion?.cancel();
    panelMotion?.cancel();
    clearTimeout(motionTimer);
    focusedLayer=hoveredLayer='';
    root.dataset.step=String(step);
    document.title=t(...definition.name)+' · '+t('Project request','درخواست پروژه')+' · Yasin Store';
    root.innerHTML=markup();
    blocks=new Map([...root.querySelectorAll('[data-question]')].map(block=>[byId.get(block.dataset.question),block]));
    for (const [question,block] of blocks) {
      if (question.type!=='checks') block.querySelector('input,select,textarea').value=values[question.id] ?? '';
    }
    syncFields();
    if (step===1) showTab(tabIndex);
    syncPreview();
    releaseGlass=mountClearGlass(root.querySelector('.ap-action-lens'));
    if (focus) {
      root.querySelector('h1').focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }

  const steps=['brief','customize','review'];
  function go(next,index=0,replace=false,focus=true) {
    const old=step;
    step=next;
    tabIndex=index;
    const hash='#'+steps[step];
    if (location.hash!==hash) history[replace?'replaceState':'pushState'](null,'',hash);
    render(focus || old!==next);
  }
  function restore(focus=false) {
    const route=steps.indexOf(location.hash.slice(1));
    editing=false;
    if (route<1 || validate([...definition.first,...shared])) { go(0,0,true,focus); return; }
    if (route===2 && validate(definition.tabs.flatMap(tab=>tab.fields))) { go(1,0,true,focus); return; }
    go(route,tabIndex,true,focus);
  }

  function recordInput(event) {
    const control=event.target;
    const question=byId.get(control.name);
    const block=blocks.get(question);
    if (!block || !present(question,values)) return;
    clearError(block);
    if (question.type==='checks') {
      const checked=[...block.querySelectorAll('input:checked')].map(input=>input.value);
      values[question.id]=control.value==='unknown'&&control.checked ? ['unknown'] : checked.filter(id=>id!=='unknown');
    } else {
      if (values[question.id]===control.value) return;
      values[question.id]=control.value;
    }
    remember();
    syncFields();
    syncPreview(control.tagName==='SELECT' || control.type==='checkbox');
  }
  root.addEventListener('input',recordInput);
  // Some autofill providers and select controls only emit change.
  root.addEventListener('change',event=>{
    if (event.target.type!=='checkbox') recordInput(event);
  });
  function layerOf(target) {
    return map[target.closest('[data-question]')?.dataset.question] || '';
  }
  root.addEventListener('focusin',event=>{
    focusedLayer=layerOf(event.target);
    syncPreview();
  });
  root.addEventListener('focusout',event=>{
    if (event.target.closest('[data-question]')?.contains(event.relatedTarget)) return;
    focusedLayer=event.relatedTarget && root.contains(event.relatedTarget) ? layerOf(event.relatedTarget) : '';
    syncPreview();
  });
  root.addEventListener('pointerover',event=>{
    if (event.pointerType==='touch') return;
    const next=layerOf(event.target);
    if (next===hoveredLayer) return;
    hoveredLayer=next;
    syncPreview();
  });
  root.addEventListener('pointerleave',()=>{
    hoveredLayer='';
    syncPreview();
  });

  root.addEventListener('submit',event=>{
    event.preventDefault();
    if (step===2) return;
    const first=[...definition.first,...shared];
    const list=step===0 ? first : definition.tabs.flatMap(tab=>tab.fields);
    const invalid=validate(list);
    if (invalid) { focusInvalid(invalid); return; }
    if (step===1) {
      const missing=validate(first);
      if (missing) { go(0); focusInvalid(missing); return; }
    }
    if (editing && step===0) {
      const missing=validate(definition.tabs.flatMap(tab=>tab.fields));
      if (missing) {
        go(1,definition.tabs.findIndex(tab=>tab.fields.includes(missing)),true);
        focusInvalid(missing);
        return;
      }
    }
    const returning=editing;
    editing=false;
    go(returning?2:step+1,0,returning);
  });

  root.addEventListener('click',async event=>{
    const target=event.target.closest('button,a[data-mail-request]');
    if (!target) return;
    if ('requestBack' in target.dataset) {
      if (editing) root.querySelector('.ap-flow').requestSubmit();
      else go(step-1,tabIndex);
    }
    if ('previewJump' in target.dataset) root.querySelector('#pr-preview-title').focus();
    if ('formJump' in target.dataset) root.querySelector('h1').focus();
    if ('tab' in target.dataset) showTab(Number(target.dataset.tab),true);
    if ('editStep' in target.dataset) {
      editing=true;
      go(Number(target.dataset.editStep),Number(target.dataset.editTab),true);
      if ('editContact' in target.dataset) root.querySelector('#pr-contact h2').focus();
    }
    if ('sim' in target.dataset) {
      sim=target.dataset.sim==='question' && sim==='question' ? '' : target.dataset.sim;
      syncPreview(true);
    }
    if ('copyRequest' in target.dataset) {
      const status=root.querySelector('.ap-status');
      try {
        await navigator.clipboard.writeText(message().body);
        status.textContent=t('Request copied.','درخواست کپی شد.');
      } catch {
        if (!status.isConnected) return;
        const fallback=root.querySelector('[data-copy-fallback]');
        fallback.hidden=false;
        const text=fallback.querySelector('textarea');
        text.value=message().body;
        text.focus();
        text.select();
        return;
      }
      if (status.isConnected) status.focus();
    }
  });
  root.addEventListener('keydown',event=>{
    if (!event.target.matches('[data-tab]') || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const end=definition.tabs.length-1;
    const rtl=document.documentElement.dir==='rtl' ? -1 : 1;
    const offset=(event.key==='ArrowRight'?1:-1)*rtl;
    showTab(event.key==='Home'?0:event.key==='End'?end:(tabIndex+offset+end+1)%(end+1),true);
  });
  window.addEventListener('hashchange',()=>restore());
  window.addEventListener('resize',()=>{if(step===1) showTab(tabIndex);});
  restore();
}

if (category) mount(category);
else {
  root.innerHTML=`<section class="ap-flow"><h1>${t('Choose a project category','دستهٔ پروژه را انتخاب کنید')}</h1>
    <div class="ap-card pr-categories">${Object.entries(categories).map(([id,{name}])=>`<a href="?category=${id}">${t(...name)}</a>`).join('')}<a href="${catalog}">${t('Website templates','قالب‌های وب‌سایت')}</a></div></section>`;
}
