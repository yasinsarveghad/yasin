// The visual component is separate from consent storage. Cloudflare Zaraz owns the
// consent cookie and all tracking gates. Never write a consent cookie ourselves.
export const PURPOSE = 'tEtQ';
export const COOKIE = 'zaraz-consent';
const CSS = '/concept-02/cookie-consent.css?v=ys-cookie-v4';
// A first-party essential preference, not a consent cookie or analytics identifier.
// Only an explicit rejection may be remembered while Zaraz/cookies are unavailable.
export const REJECT_PENDING = 'ys-cookie-reject-pending';

export const COPY = {
  en: {title:'We use cookies',intro:'We use optional analytics to understand visits and improve this website. Analytics are off until you choose.',accept:'Accept all',reject:'Reject all',privacy:'Privacy policy',settings:'Cookie settings',unavailable:'The analytics preference could not be saved yet. Please try again.'},
  fa: {title:'ما از کوکی‌ها استفاده می‌کنیم',intro:'از تحلیل اختیاری برای شناخت بازدیدها و بهبود این وب‌سایت استفاده می‌کنیم. تحلیل داده‌ها تا انتخاب شما غیرفعال است.',accept:'پذیرش همه',reject:'رد همه',privacy:'سیاست حریم خصوصی',settings:'تنظیمات کوکی',unavailable:'ترجیح تحلیل داده هنوز ذخیره نشده است. لطفاً دوباره تلاش کنید.'},
  ar: {title:'نستخدم ملفات تعريف الارتباط',intro:'نستخدم التحليلات الاختيارية لفهم الزيارات وتحسين هذا الموقع. تبقى التحليلات معطّلة حتى تختار.',accept:'قبول الكل',reject:'رفض الكل',privacy:'سياسة الخصوصية',settings:'إعدادات ملفات الارتباط',unavailable:'لم يتم حفظ تفضيل التحليلات بعد. يرجى المحاولة مرة أخرى.'},
  de: {title:'Wir verwenden Cookies',intro:'Wir verwenden optionale Analysen, um Besuche zu verstehen und diese Website zu verbessern. Analysen bleiben deaktiviert, bis Sie sich entscheiden.',accept:'Alle akzeptieren',reject:'Alle ablehnen',privacy:'Datenschutz',settings:'Cookie-Einstellungen',unavailable:'Die Analytik-Einstellung konnte noch nicht gespeichert werden. Bitte versuchen Sie es erneut.'},
  es: {title:'Utilizamos cookies',intro:'Utilizamos analíticas opcionales para comprender las visitas y mejorar este sitio web. Permanecen desactivadas hasta que elijas.',accept:'Aceptar todas',reject:'Rechazar todas',privacy:'Privacidad',settings:'Ajustes de cookies',unavailable:'Aún no se ha podido guardar la preferencia de analítica. Inténtalo de nuevo.'},
  'zh-cn': {title:'我们使用 Cookie',intro:'我们使用可选的分析功能来了解访问情况并改进网站。在您作出选择之前，分析功能保持关闭。',accept:'全部接受',reject:'全部拒绝',privacy:'隐私政策',settings:'Cookie 设置',unavailable:'分析偏好暂时无法保存，请重试。'},
  'zh-tw': {title:'我們使用 Cookie',intro:'我們使用選用的分析功能來了解造訪情況並改善網站。在您作出選擇之前，分析功能保持關閉。',accept:'全部接受',reject:'全部拒絕',privacy:'隱私政策',settings:'Cookie 設定',unavailable:'分析偏好暫時無法儲存，請重試。'},
};

export function languageFor(value = '') {
  const language = String(value).toLowerCase().replace('_','-');
  if (language === 'zh-tw' || language.startsWith('zh-hant')) return 'zh-tw';
  if (language.startsWith('zh')) return 'zh-cn';
  const base = language.split('-')[0];
  return Object.hasOwn(COPY,base) ? base : 'en';
}

export function readConsentMap(cookieString = '') {
  for (const raw of String(cookieString).split(';')) {
    const part = raw.trim();
    if (!part.startsWith(COOKIE + '=')) continue;
    try {
      let value = part.slice(COOKIE.length + 1);
      if (value.includes('%')) value = decodeURIComponent(value);
      const parsed = JSON.parse(value);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        && Object.values(parsed).every(v => typeof v === 'boolean')) return parsed;
    } catch {}
  }
  return undefined;
}

export function readConsentChoice(cookieString = '') {
  const values=readConsentMap(cookieString);
  return values && Object.hasOwn(values,PURPOSE) ? values[PURPOSE] : undefined;
}

export function validEngine(api) {
  if (!api?.APIReady || typeof api.set !== 'function' || typeof api.get !== 'function'
    || typeof api.sendQueuedEvents !== 'function') return false;
  const purposes = api.purposes;
  if (!purposes || Object.keys(purposes).length !== 1 || !Object.hasOwn(purposes,PURPOSE)) return false;
  const name = purposes[PURPOSE]?.name;
  return (typeof name === 'string' ? name : name?.en) === 'Analytics';
}

export function mountCookieConsent(win = window, doc = document) {
  // Embedded previews inherit the top-level page's consent and never show a second notice.
  if (win.top && win.top !== win.self) return;
  if (win.__ysCookieConsentMounted) return win.__ysCookieConsentMounted;
  const root = doc.documentElement;
  let card, error, accept, reject, footerObserver, footerWaitObserver, nativeObserver, watchedFooter;
  let cssReady = false, cssFailed = false, pending = false, reopen = false, initialized = false;
  let raf = 0, launcherObserver, layoutObserver, launcherTargets = [];
  let unavailable = false, lastLang = '', acceptedPending = false, rejectPending = false, rejectAttemptedEngine = null, rejectCompletionPending = false;
  let lastFocus = null;
  const locale = () => languageFor(lastFocus?.dataset?.ysCookieLang || (win.location.pathname.replace(/\/$/,'') === '/privacy' && win.location.hash === '#fa' ? 'fa' : '') || win.PortfolioRegional?.language || root.lang || root.dataset.market || win.location.pathname.split('/')[1]);
  const copy = () => COPY[locale()];
  const engine = () => win.zaraz?.consent;
  const cookies = () => { try { return doc.cookie || ''; } catch { return ''; } };
  const choice = () => readConsentChoice(cookies());
  try { rejectPending=win.localStorage.getItem(REJECT_PENDING)==='1'; } catch {}
  function rememberRejection() {
    rejectPending=true;rejectAttemptedEngine=null;
    try { win.localStorage.setItem(REJECT_PENDING,'1'); } catch {}
  }
  function clearRejection() {
    rejectPending=false;rejectAttemptedEngine=null;
    try { win.localStorage.removeItem(REJECT_PENDING); } catch {}
  }
  function persisted(api,value) {
    try { return choice()===value && api.get(PURPOSE)===value; } catch { return false; }
  }
  function confirmAcceptance(api) {
    if (!acceptedPending || !persisted(api,true)) return false;
    acceptedPending=false;
    clearRejection();
    try { api.sendQueuedEvents(); } catch {}
    return true;
  }
  // If an explicit reject happened before the engine loaded, reconcile it as
  // soon as the real API becomes available. Never write the consent cookie.
  function reconcileRejection(api) {
    if (!rejectPending) return false;
    try {
      if (!persisted(api,false) && rejectAttemptedEngine!==api) {
        rejectAttemptedEngine=api;api.set({[PURPOSE]:false});
      }
    } catch {}
    if (persisted(api,false)) clearRejection();
    try { return choice()!==true && api.get(PURPOSE)!==true; } catch { return false; }
  }
  const el = (tag, cls, text) => {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function action(value) {
    const button = el('button','ys-cookie-choice');
    button.type = 'button';button.dataset.choice = String(value);
    const wrap = el('span','ys-cookie-wrap'), roll = el('span','ys-cookie-roll');
    roll.append(el('span'),el('span'));
    roll.lastElementChild.setAttribute('aria-hidden','true');
    wrap.append(roll);button.append(wrap);
    button.addEventListener('click',() => choose(value));
    return button;
  }
  function updateCopy() {
    if (!card) return;
    const lang = locale(), words = COPY[lang];
    if (lang === lastLang) return;
    lastLang = lang;card.lang = lang;card.dir = ['fa','ar'].includes(lang) ? 'rtl' : 'ltr';
    card.querySelector('#ys-cookie-title').textContent = words.title;
    card.querySelector('.ys-cookie-intro').textContent = words.intro;
    const privacy = card.querySelector('.ys-cookie-policy');privacy.textContent = words.privacy;
    privacy.href = '/privacy/' + (lang === 'fa' ? '#fa' : '');
    for (const [button,label] of [[accept,words.accept],[reject,words.reject]]) {
      button.setAttribute('aria-label',label);
      for (const span of button.querySelectorAll('.ys-cookie-roll span')) span.textContent = label;
    }
    error.textContent = words.unavailable;
    for (const button of doc.querySelectorAll('[data-ys-cookie-settings]')) button.textContent = COPY[languageFor(button.dataset.ysCookieLang || lang)].settings;
  }
  function createCard() {
    if (card || !doc.body) return;
    card = el('aside');card.id='ys-cookie-consent';card.hidden=true;
    card.setAttribute('role','region');card.setAttribute('aria-labelledby','ys-cookie-title');
    const head = el('header','ys-cookie-head');
    const dot = el('span','ys-cookie-dot');dot.setAttribute('aria-hidden','true');
    const title = el('h2');title.id='ys-cookie-title';
    const privacy = el('a','ys-cookie-policy');
    head.append(dot,title,privacy);
    const desc = el('p','ys-cookie-intro');desc.id='ys-cookie-intro';
    card.setAttribute('aria-describedby',desc.id);
    const actions = el('div','ys-cookie-actions');
    accept = action(true);reject = action(false);
    actions.append(accept,reject);
    error = el('p','ys-cookie-error');error.id='ys-cookie-error';error.hidden=true;
    error.setAttribute('role','status');
    card.append(head,desc,actions,error);doc.body.append(card);
    updateCopy();
    // Only an explicit footer reopen restores focus on completion. Do not steal
    // focus when the first-visit notice appears, and don't trap keyboard input.
  }
  function setUnavailable(value) {
    unavailable=value;
    if (!card) return;
    error.hidden=!value;
    // A denied or temporarily blocked analytics script must never strand the
    // user behind disabled buttons. Accept retries the genuine API; Reject can
    // always decline optional analytics, even when storage is unavailable.
    accept.disabled=pending;reject.disabled=pending;
    card.setAttribute('aria-busy',String(pending));
  }
  function show({focus = false} = {}) {
    if (!cssReady || !doc.body) return false;
    createCard();updateCopy();
    card.hidden=false;setUnavailable(unavailable);
    scheduleClearance();
    if (focus) accept.focus({preventScroll:true});
    return true;
  }
  function hide() {
    if (card) card.hidden=true;
    reopen=false;
    if (lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
    lastFocus=null;
  }
  // With the provisioned single-purpose configuration, closing the native
  // dialog is only a display change. Consent remains untouched until a click.
  function closeNative(api) {
    if (!api?.modal) return;
    try { api.modal=false; } catch {}
  }
  function fallback() {
    const api=engine();
    const map=readConsentMap(cookies());
    const missing=Object.keys(api?.purposes || {[PURPOSE]:true}).some(id=>!map || !Object.hasOwn(map,id));
    if (api?.APIReady && (reopen || missing)) {
      if (card) card.hidden=true;
      try { if (!api.modal) api.modal=true; } catch {}
    }
  }
  function sync() {
    if (!doc.body) return;
    const api=engine();
    if (!api?.APIReady) {
      if (cssReady && rejectPending && choice()!==true && !reopen) {hide();return;}
      if (cssReady && (reopen || choice() === undefined || rejectPending) && unavailable) show();
      return;
    }
    if (!validEngine(api) || cssFailed) {fallback();return;}
    if (!cssReady || pending) return;
    // A late persistence event after a real, explicit Accept can complete that
    // same action; API-unavailable Accept is never queued or auto-applied.
    if (confirmAcceptance(api)) {closeNative(api);setUnavailable(false);hide();return;}
    if (acceptedPending) {setUnavailable(true);show();return;}
    // Apply a remembered rejection before dismissing any native notice. Do not
    // imply that an existing granted cookie was revoked if the API failed.
    const hadRejection=rejectPending;
    const declined=hadRejection && reconcileRejection(api);
    if (declined && (!reopen || rejectCompletionPending)) {rejectCompletionPending=false;initialized=true;closeNative(api);setUnavailable(false);hide();return;}
    if (hadRejection && !declined) {setUnavailable(true);show();return;}
    setUnavailable(false);
    // Zaraz dispatches Ready before creating its initial auto modal. A microtask
    // sees that native modal before the next paint and closes it only after the
    // real replacement is visible and connected.
    if (api.modal && (initialized || choice() === undefined)) reopen = true;
    initialized=true;
    if (choice() === undefined || reopen) {
      if (show()) closeNative(api);
    } else {
      hide();closeNative(api);
    }
  }
  function scheduleSync() {win.queueMicrotask(sync);}
  function choose(value) {
    if (pending) return;
    const api=engine(), previous=choice();
    if (!value) {
      // A reject only clears/denies optional analytics; it never grants
      // permission or sends queued events.
      acceptedPending=false;rejectCompletionPending=true;
      rememberRejection();
      let declined=choice()!==true;
      if (validEngine(api)) {
        pending=true;setUnavailable(false);
        declined=reconcileRejection(api);
        pending=false;
      }
      if (declined) {
        rejectCompletionPending=false;
        closeNative(validEngine(api)?api:null);setUnavailable(false);hide();
      } else {
        // Previously granted permission: cannot claim successful revocation
        // while the real cookie is still true. Keep an honest retry state.
        setUnavailable(true);
      }
      return;
    }
    if (!validEngine(api)) {setUnavailable(true);return;}
    rejectCompletionPending=false;
    pending=true;setUnavailable(false);
    try {
      // Repeating an already stored choice must not dispatch another pageview.
      if (previous !== true || api.get(PURPOSE)!==true) {
        acceptedPending=previous!==true;
        api.set({[PURPOSE]:true});
      }
    } catch {acceptedPending=false;}
    pending=false;
    if (!persisted(api,true)) {setUnavailable(true);return;}
    if (!confirmAcceptance(api)) clearRejection();
    closeNative(api);setUnavailable(false);hide();
  }
  function open(event) {
    lastFocus=event?.currentTarget || doc.activeElement;
    reopen=true;
    const api=engine();
    if (api?.APIReady && (!validEngine(api) || cssFailed)) {fallback();return;}
    if (cssReady) {
      setUnavailable(!validEngine(api));
      if (show({focus:true}) && validEngine(api)) closeNative(api);
    }
    scheduleSync();
  }
  const controller={open};
  win.__ysCookieConsentMounted=controller;

  function footerTarget() {
    return doc.querySelector('[data-yasin-footer]') || doc.querySelector('footer.regional-footer') || doc.querySelector('footer');
  }
  function placeSettings(target=footerTarget()) {
    if (!target || target.querySelector('[data-ys-cookie-settings]')) return;
    const button=el('button','ys-cookie-settings',copy().settings);
    button.type='button';button.dataset.ysCookieSettings='';button.addEventListener('click',open);
    const privacy=[...target.querySelectorAll('a[href]')].find(a => /\/privacy(?:\/|$|#|\?)/i.test(a.getAttribute('href')) || /privacy-policy/.test(a.getAttribute('href')));
    if (privacy?.parentElement?.tagName==='LI') {
      const li=el('li');li.append(button);privacy.parentElement.insertAdjacentElement('afterend',li);
    } else if (privacy) privacy.insertAdjacentElement('afterend',button);
    else (target.querySelector('nav') || target).append(button);
  }
  function watchFooter() {
    const target=footerTarget();
    watchedFooter=target;
    if (target) {
      footerWaitObserver?.disconnect();footerWaitObserver=null;
      placeSettings(target);
      footerObserver?.disconnect();
      footerObserver=new win.MutationObserver(() => placeSettings(target));
      footerObserver.observe(target,{childList:true,subtree:true});
    } else if (win.location.pathname.replace(/\/$/,'') === '/privacy') {
      const area=doc.querySelector('main') || doc.querySelector('body');
      const existing=[...area?.querySelectorAll('[data-ys-cookie-settings]') || []];
      for(const button of existing) {button.addEventListener('click',open);}
      if (area && !existing.length) {
        const button=el('button','ys-cookie-settings',copy().settings);button.type='button';button.dataset.ysCookieSettings='';
        button.addEventListener('click',open);area.append(button);
      }
    } else if (!footerWaitObserver && doc.body) {
      // Legacy footer can be mounted later. Stop scanning once found.
      footerWaitObserver=new win.MutationObserver(() => {if (footerTarget()) watchFooter();});
      footerWaitObserver.observe(doc.body,{childList:true,subtree:true});
      win.setTimeout(() => footerWaitObserver?.disconnect(),10000);
    }
  }
  function targets() {
    const dock=doc.getElementById('portfolio-navigation')?.shadowRoot?.querySelector('.liquid-nav')
      || doc.querySelector('.liquid-nav[data-dock]');
    const kai=doc.getElementById('yasin-companion')?.shadowRoot?.querySelector('.chat-launcher');
    return [dock,kai].filter(Boolean);
  }
  function scheduleClearance() {
    if (!raf) raf=win.requestAnimationFrame(updateClearance);
  }
  function updateClearance() {
    raf=0;if(!card || card.hidden)return;
    const next=targets();
    if (next.length!==launcherTargets.length || next.some((node,i)=>node!==launcherTargets[i])) {
      launcherTargets=next;layoutObserver?.disconnect();launcherObserver?.disconnect();
      for(const node of next) {
        layoutObserver?.observe(node);
        launcherObserver?.observe(node,{attributes:true,attributeFilter:['data-expanded','data-open','style','class']});
      }
    }
    const bounds=card.getBoundingClientRect();let bottom=0;
    for (const node of next) {
      const r=node.getBoundingClientRect();
      if (r.width<=0 || r.height<=0 || r.bottom<=0 || r.top>=win.innerHeight
        || r.left>=bounds.right+8 || r.right<=bounds.left-8 || r.top<win.innerHeight*.45) continue;
      const style=win.getComputedStyle(node);
      if(style.visibility==='hidden'||style.display==='none')continue;
      bottom=Math.max(bottom,win.innerHeight-r.top+10);
    }
    card.style.setProperty('--ys-cookie-clearance',Math.min(bottom,Math.max(0,win.innerHeight-180))+'px');
  }
  function start() {
    if (!doc.body) return;
    watchFooter();
    nativeObserver=new win.MutationObserver(records => {
      if (records.some(record => [...record.addedNodes].some(node => node.nodeType===1 && node.matches?.('.cf_modal_container')))) scheduleSync();
      // A server-rendered or hydrated footer can replace its entire host.
      // Keep a single controller attached to the actual current footer.
      if (footerTarget()!==watchedFooter) watchFooter();
      // Dock/Kai hosts may mount after the first consent paint.
      if (records.some(record => [...record.addedNodes].some(node => node.nodeType===1 && node.matches?.('#portfolio-navigation,#yasin-companion,.liquid-nav[data-dock]')))) scheduleClearance();
    });
    nativeObserver.observe(doc.body,{childList:true});
    launcherObserver=new win.MutationObserver(scheduleClearance);
    if(win.ResizeObserver)layoutObserver=new win.ResizeObserver(scheduleClearance);
    win.addEventListener('resize',scheduleClearance,{passive:true});
    win.addEventListener('scroll',scheduleClearance,{passive:true});
    win.addEventListener('load',scheduleClearance,{once:true});
    win.addEventListener('portfolio-context-change',scheduleClearance);
    win.visualViewport?.addEventListener('resize',scheduleClearance,{passive:true});
    new win.MutationObserver(updateCopy).observe(root,{attributes:true,attributeFilter:['lang','dir','data-market']});
    sync();
  }
  doc.addEventListener('zarazConsentAPIReady',scheduleSync);
  doc.addEventListener('zarazConsentChoicesUpdated',() => {
    if (!pending) {reopen=false;scheduleSync();}
  });
  doc.addEventListener('visibilitychange',scheduleSync);
  win.addEventListener('pageshow',scheduleSync);
  win.addEventListener('hashchange',updateCopy);
  // Load the approved styles before suppressing the native consent UI. If the
  // stylesheet fails, keep the genuine native engine as a safe fallback.
  const link=el('link');link.rel='stylesheet';link.href=CSS;link.dataset.ysCookieStyles='';
  link.addEventListener('load',() => {cssReady=true;scheduleSync();if(unavailable&&(reopen||choice()===undefined)&&!(rejectPending&&choice()!==true&&!reopen))show();},{once:true});
  link.addEventListener('error',() => {cssFailed=true;fallback();},{once:true});
  doc.head.append(link);
  if (doc.body) start();else doc.addEventListener('DOMContentLoaded',start,{once:true});
  win.setTimeout(() => {
    if (!engine()?.APIReady && (reopen || choice()===undefined || rejectPending)) {
      setUnavailable(true);
      if(cssReady && !(rejectPending && choice()!==true && !reopen))show();
    }
  },8000);
  return controller;
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') mountCookieConsent();
