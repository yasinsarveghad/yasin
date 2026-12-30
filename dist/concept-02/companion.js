/* Kai: bounded, private-in-memory conversation through the same-origin chat gateway. */
(()=>{'use strict';
if(document.getElementById('yasin-companion'))return;
const host=document.createElement('div');host.id='yasin-companion';document.body.append(host);const shadow=host.attachShadow({mode:'open'});
const regional=window.PortfolioRegional;
const mobile=matchMedia("(max-width:699px)"), reduced=matchMedia('(prefers-reduced-motion:reduce)');
const fa=()=>document.documentElement.lang==='fa';
const t=(en,per=en)=>regional?.t?.(en,per)??(fa()?per:en);
const format=(en,per,values)=>t(en,per).replace(/\{(\w+)\}/g, (_, name)=>values[name] ?? '');
const character=()=>window.CloudCompanions?.character(window.CloudCompanions.cast.find(x=>x.id==='kai'),'/design-system/cloud-companions/assets/')||'<img src="/design-system/cloud-companions/assets/kai.webp" alt="">';
const launcherHints={
  catalog: ['Looking for a template? Start with your platform.', 'دنبال قالب می‌گردید؟ از پلتفرمتان شروع کنید.'],
  filtered: ['Open a preview to see what the template includes.', 'پیش‌نمایش را باز کنید تا ببینید قالب چه بخش‌هایی دارد.'],
  noMatches: ['No matches? Clear one filter and try again.', 'نتیجه‌ای نیست؟ یکی از فیلترها را بردارید و دوباره امتحان کنید.'],
  product: ['Review the product details for your project.', 'جزئیات محصول را برای پروژه‌تان بررسی کنید.'],
  license: ['Review what the selected product includes.', 'موارد موجود در محصول انتخاب‌شده را بررسی کنید.'],
  services: ['Browse each service to see what you’ll get.', 'هر خدمت را باز کنید تا ببینید چه چیزی تحویل می‌گیرید.'],
  service: ['Have a project in mind? Start by checking the deliverables.', 'پروژه‌ای در ذهن دارید؟ اول خروجی‌های خدمت را بررسی کنید.'],
  plan: ['Check what’s included before requesting this plan.', 'پیش از درخواست، ببینید این پلن چه چیزهایی را پوشش می‌دهد.'],
  fallback: ['Ask Kai', 'از کای بپرسید'],
};

function pageHint() {
  const legacy=location.pathname.startsWith('/concept-02') && location.hash.startsWith('#/');
  const path=(legacy ? location.hash.slice(2) : regional?.path ?? location.pathname.replace(/^\/+|\/+$/g,''));
  if (/^(templates|store)$/.test(path)) return 'catalog';
  if (/^(templates|store)\/[^/]+$/.test(path) && !path.endsWith('/request')) return 'product';
  if (path==='services') return 'services';
  if (/^services\/[^/]+$/.test(path) && !path.endsWith('/request')) return 'service';
  return 'fallback';
}
shadow.innerHTML=`<link rel="stylesheet" href="/concept-02/companion.css?v=kai-cards-v1"><link rel="stylesheet" href="/concept-02/glass-action.css"><link rel="stylesheet" href="/concept-02/kai-cards.css?v=connect-v1"><link rel="stylesheet" href="/design-system/cloud-companions/characters.css"><div class="companion-shell"><div class="chat-scrim" aria-hidden="true"></div><section class="chat-panel" id="companion-panel" role="dialog" tabindex="-1" aria-labelledby="companion-title" inert><header class="chat-header"><span class="chat-avatar" data-name="kai" aria-hidden="true">${character()}</span><div><h2 id="companion-title">Yasin’s companion</h2><p class="chat-status"><i></i><span></span></p></div><button class="chat-icon" data-chat-reset aria-label="Start a new conversation"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button><button class="chat-icon" data-chat-close aria-label="Close chat"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><div class="chat-scroll"><div class="chat-day"></div><div class="chat-messages" role="log" aria-live="polite" aria-relevant="additions text"></div><div class="chat-suggestions"></div></div><footer class="chat-footer"><form class="chat-composer"><label class="visually-hidden" for="companion-input">Your message</label><textarea id="companion-input" rows="1" maxlength="1200" enterkeyhint="send"></textarea><button type="submit" class="chat-send" aria-label="Send message" disabled><svg viewBox="0 0 24 24"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button></form><div class="chat-footnote"></div></footer></section><span class="launcher-caption"></span><button class="chat-launcher" aria-expanded="false" aria-controls="companion-panel"><span class="launcher-gradient"></span><span class="launcher-avatar" data-name="kai" aria-hidden="true">${character()}</span></button></div>`;
const panel=shadow.querySelector('.chat-panel'),launcher=shadow.querySelector('.chat-launcher'),log=shadow.querySelector('.chat-messages'),scroll=shadow.querySelector('.chat-scroll'),form=shadow.querySelector('form'),input=shadow.querySelector('textarea'),send=shadow.querySelector('.chat-send'),suggestions=shadow.querySelector('.chat-suggestions');
const caption=shadow.querySelector('.launcher-caption');
caption.id='launcher-hint';
caption.dir='auto';
launcher.setAttribute('aria-describedby',caption.id);
let opened=false,busy=false,history=[],transcript=[],failed,activeReply,activeAction,rateUntil=0,rateTimer,lastReplyStatus,lastReplyLanguage;
let cardModule,cardModulePromise;
// A single anonymous UI preference per browser tab; never stores chat content or identifiers.
const connectSeenKey='ys-kai-connect-invite-seen';
let connectSeen=false;try{connectSeen=sessionStorage.getItem(connectSeenKey)==='1';}catch{}
function acceptCards(cards){return (Array.isArray(cards)?cards:[]).filter(card=>{if(card.type!=='connect')return true;if(connectSeen)return false;connectSeen=true;try{sessionStorage.setItem(connectSeenKey,'1');}catch{}return true;});}
function dismissConnect(id){for(const entry of transcript)if(entry.cards)entry.cards=entry.cards.filter(card=>card.type!=='connect'||card.id!==id);}
const loadCards=()=>cardModulePromise??=import('/concept-02/kai-cards.mjs?v=connect-v1').then(mod=>cardModule=mod).catch(()=>undefined);
let serviceContext, categoryContext, returnFocus, activity, statusPromise;
const MAX_MESSAGE=600, MAX_HISTORY=6, MAX_HISTORY_CHARS=2000, MAX_REPLY=4000;
const locale=()=>regional?.code||document.documentElement.lang||'en-US';
const language=()=>regional?.language||locale().toLowerCase().split('-')[0];
const copy={
  en:{note:'Kai may make mistakes. Local replies use verified guidance, not generative AI. Your messages aren’t sent to external AI providers. Avoid sensitive details.',fallback:'Public site knowledge · not AI-generated',assisted:'AI-assisted · public sources',privacy:'Privacy',retry:'Try again',unavailable:'I couldn’t connect just now. Please try again shortly.',limited:'I’m receiving too many requests. Please wait a moment before trying again.',invalid:'I couldn’t read that message. Please keep it to 600 characters and try again.',cancelled:'Reply paused. You can try again when you’re ready.',source:'Sources',max:'Please keep your message to 600 characters.',verification:'Verification is currently required. Please try another time or use the contact page.'},
  fa:{note:'کای ممکن است اشتباه کند. پاسخ محلی از راهنمایی تأییدشده استفاده می‌کند، نه هوش مصنوعی مولد. پیام‌هایتان به ارائه‌دهندگان خارجی هوش مصنوعی ارسال نمی‌شوند. اطلاعات حساس وارد نکنید.',fallback:'دانش عمومی سایت · بدون تولید هوش مصنوعی',assisted:'با کمک هوش مصنوعی · منابع عمومی',privacy:'حریم خصوصی',retry:'تلاش دوباره',unavailable:'الان نتوانستم متصل شوم. لطفاً کمی بعد دوباره امتحان کنید.',limited:'در حال حاضر درخواست‌ها زیادند. لطفاً کمی صبر کنید و دوباره امتحان کنید.',invalid:'نتوانستم این پیام را بخوانم. لطفاً پیام را در ۶۰۰ نویسه بفرستید.',cancelled:'پاسخ متوقف شد. هر زمان آماده بودید دوباره امتحان کنید.',source:'منابع',max:'لطفاً پیام را حداکثر در ۶۰۰ نویسه بنویسید.',verification:'در حال حاضر تأیید لازم است. لطفاً بعداً امتحان کنید یا از صفحهٔ تماس استفاده کنید.'},
  ar:{note:'قد يخطئ كاي. لا تُرسل رسائلك إلى مزوّدي ذكاء اصطناعي خارجيين. لا تشارك معلومات حساسة.',fallback:'معرفة الموقع العامة · غير مولّدة بالذكاء الاصطناعي',assisted:'بمساعدة الذكاء الاصطناعي · مصادر عامة',privacy:'الخصوصية',retry:'إعادة المحاولة',unavailable:'تعذّر الاتصال الآن. حاول مجددًا بعد قليل.',limited:'الطلبات كثيرة الآن. انتظر قليلًا قبل المحاولة مجددًا.',invalid:'تعذّرت قراءة الرسالة. اجعلها في حدود 600 حرف.',cancelled:'توقّف الرد. يمكنك المحاولة عندما تكون مستعدًا.',source:'المصادر',max:'اجعل رسالتك في حدود 600 حرف.',verification:'التحقق مطلوب حاليًا. حاول لاحقًا أو استخدم صفحة الاتصال.'},
  es:{note:'Kai puede equivocarse. Tus mensajes no se envían a proveedores externos de IA. Evita información sensible.',fallback:'Información pública del sitio · sin IA generativa',assisted:'Asistido por IA · fuentes públicas',privacy:'Privacidad',retry:'Reintentar',unavailable:'No pude conectarme. Inténtalo de nuevo en un momento.',limited:'Hay demasiadas solicitudes. Espera un momento e inténtalo de nuevo.',invalid:'No pude leer el mensaje. Limítalo a 600 caracteres.',cancelled:'Respuesta pausada. Puedes volver a intentarlo.',source:'Fuentes',max:'Limita tu mensaje a 600 caracteres.',verification:'Se requiere verificación. Inténtalo más tarde o usa la página de contacto.'},
  de:{note:'Kai kann Fehler machen. Deine Nachrichten werden nicht an externe KI-Anbieter gesendet. Teile keine sensiblen Daten.',fallback:'Öffentliches Webseitenwissen · nicht KI-generiert',assisted:'KI-unterstützt · öffentliche Quellen',privacy:'Datenschutz',retry:'Erneut versuchen',unavailable:'Ich konnte gerade keine Verbindung herstellen. Versuch es gleich noch einmal.',limited:'Zu viele Anfragen. Warte kurz und versuche es erneut.',invalid:'Ich konnte die Nachricht nicht lesen. Bitte höchstens 600 Zeichen.',cancelled:'Antwort pausiert. Du kannst es erneut versuchen.',source:'Quellen',max:'Bitte höchstens 600 Zeichen eingeben.',verification:'Eine Verifizierung ist erforderlich. Versuch es später oder nutze die Kontaktseite.'},
  'zh-cn':{note:'Kai 可能出错。您的消息不会发送给外部人工智能服务提供商。请勿分享敏感信息。',fallback:'网站公开信息 · 非人工智能生成',assisted:'人工智能辅助 · 公开来源',privacy:'隐私',retry:'重试',unavailable:'暂时无法连接，请稍后重试。',limited:'请求过多，请稍后再试。',invalid:'无法读取消息，请控制在 600 个字符内。',cancelled:'回复已暂停，您可以稍后重试。',source:'来源',max:'请将消息控制在 600 个字符内。',verification:'目前需要验证。请稍后再试或使用联系页面。'},
  'zh-tw':{note:'Kai 可能出錯。您的訊息不會傳送給外部人工智慧服務供應商。請勿分享敏感資訊。',fallback:'網站公開資訊 · 非人工智慧生成',assisted:'人工智慧輔助 · 公開來源',privacy:'隱私權',retry:'重試',unavailable:'暫時無法連線，請稍後重試。',limited:'請求過多，請稍後再試。',invalid:'無法讀取訊息，請控制在 600 個字元內。',cancelled:'回覆已暫停，您可以稍後重試。',source:'來源',max:'請將訊息控制在 600 個字元內。',verification:'目前需要驗證。請稍後再試或使用聯絡頁面。'}
};
const words=()=>copy[language()]||copy.en;
const roleLabels={"en":["YS AI assistant","YS AI assistant · Local reply"],"fa":["دستیار هوش مصنوعی YS","دستیار YS · پاسخ محلی"],"ar":["مساعد YS بالذكاء الاصطناعي","مساعد YS · رد محلي"],"es":["Asistente de IA de YS","Asistente YS · respuesta local"],"de":["YS KI-Assistent","YS KI-Assistent · lokale Antwort"],"fr":["Assistant IA YS","Assistant IA YS · réponse locale"],"tr":["YS yapay zekâ asistanı","YS asistanı · yerel yanıt"],"ru":["ИИ-помощник YS","Помощник YS · локальный ответ"],"zh":["YS AI 助手","YS AI 助手 · 本地回复"],"zh-cn":["YS AI 助手","YS AI 助手 · 本地回复"],"zh-tw":["YS AI 助手","YS AI 助手 · 本機回覆"],"ja":["YS AI アシスタント","YS AI アシスタント · ローカル応答"],"hi":["YS AI सहायक","YS सहायक · स्थानीय उत्तर"],"ko":["YS AI 어시스턴트","YS AI 어시스턴트 · 로컬 응답"],"pt":["Assistente de IA YS","Assistente YS · resposta local"],"it":["Assistente IA YS","Assistente IA YS · risposta locale"]};
const charCount=word=>Array.from(word).length;
const tidy=(value,max)=>typeof value==='string'?Array.from(value.trim()).slice(0,max).join(''):'';
function safeSegments(parts,whole){return Array.isArray(parts)&&parts.length>=2&&parts.length<=3&&parts.every(v=>typeof v==='string'&&v.trim()===v&&v.length>0&&charCount(v)<=320)&&parts.join('\n\n')===whole?parts:[];}
function syncReplyMode(){
  const foot=shadow.querySelector('.chat-footnote');
  const link=document.createElement('a');link.href='/privacy/';link.textContent=words().privacy;
  foot.replaceChildren(document.createTextNode(words().note+' '),link);
}
// Delete only this widget's old persisted conversation keys. New chat never reads/writes storage.
try{for(let i=sessionStorage.length-1;i>=0;i--){const key=sessionStorage.key(i);if(key==='yasin-companion-demo'||key?.startsWith('yasin-companion-demo:'))sessionStorage.removeItem(key);}}catch{}
function safeCitation(source){
  if(!source||typeof source.url!=='string'||source.url.length>500)return null;
  try{
    const url=new URL(source.url,'https://helloyasin.com/');
    if(url.protocol!=='https:'||url.hostname!=='helloyasin.com'||url.port||url.username||url.password)return null;
    // The gateway verifies real sources. Never accept arbitrary redirects, admin or API paths.
    if(!/^\/(?:[a-z]{2}(?:-[a-z0-9]{2,8})?\/)?(?:(?:services|templates|work|journal|guides|about|contact|privacy)(?:\/[a-z0-9-]+)*\/?)?$/.test(url.pathname))return null;
    if([...url.searchParams.keys()].some(k=>k!=='item')||url.searchParams.has('item')&&(!/^\/(?:[a-z]{2}(?:-[a-z0-9]{2,8})?\/)?templates\/product\/?$/.test(url.pathname)||url.searchParams.getAll('item').length!==1||!(/^[a-z0-9-]{1,100}$/).test(url.searchParams.get('item'))))return null;
    if(url.hash&&!/^#[a-z0-9-]{1,100}$/i.test(url.hash))return null;
    const title=tidy(source.title,100);return title?{title,url:url.href}:null;
  }catch{return null;}
}
function boundedHistory(){
  const chosen=[];let count=0;
  // Preserve complete user/assistant turns; never send failed or pending text.
  for(let i=history.length-2;i>=0&&chosen.length+2<=MAX_HISTORY;i-=2){
    const user=history[i],assistant=history[i+1];
    const remaining=MAX_HISTORY_CHARS-count-charCount(user.text);
    if(remaining<120)break;
    const pair=[{role:'user',content:user.text},{role:'assistant',content:tidy(assistant.text,Math.min(remaining,950))}];
    chosen.unshift(...pair);count+=pair.reduce((s,x)=>s+charCount(x.content),0);
  }
  return chosen;
}
function checkStatus(){
  if(statusPromise)return statusPromise;
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),3500);
  statusPromise=fetch('/api/kai/status',{credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal,headers:{accept:'application/json'}})
    .then(res=>res.ok?res.json():null).then(data=>data&&typeof data.enabled==='boolean'?data:null).catch(()=>null).finally(()=>{clearTimeout(timeout);statusPromise=undefined;});
  return statusPromise;
}
async function liveReply(text,controller){
  let timedOut=false;
  const timeout=setTimeout(()=>{timedOut=true;controller.abort();},18000);
  try{
    const status=await checkStatus();
    if(controller.signal.aborted)return {error:'cancelled'};
    if(status?.challengeRequired===true)return {error:'verification'};
    if(status?.enabled===false)return {error:'unavailable'};
    const res=await fetch('/api/kai/chat',{
      method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
      headers:{'content-type':'application/json','accept':'application/json'},signal:controller.signal,
      body:JSON.stringify({message:text,language:locale(),history:boundedHistory()})
    });
    const contentType=res.headers.get('content-type')||'';
    let data;
    if(contentType.includes('application/json')){
      const payload=await res.text();
      if(payload.length<=30000)try{data=JSON.parse(payload)}catch{}
    }
    if(res.status===429||data?.status==='limited'){
      const seconds=Number(data?.retryAfter??res.headers.get('retry-after'));
      return {error:'limited',retryAfter:Number.isFinite(seconds)&&seconds>0?Math.min(3600,seconds):30};
    }
    if(res.status===400||data?.status==='invalid')return {error:'invalid'};
    if(!res.ok||data?.ok!==true||!['answered','grounded_fallback','guided'].includes(data.status)||typeof data.reply!=='string'||!data.reply.trim())return {error:'unavailable'};
    const sources=Array.isArray(data.citations)?data.citations.slice(0,8).map(safeCitation).filter(Boolean):[];
    const mod=Array.isArray(data.cards)&&data.cards.length?await loadCards():undefined;
    return {text:tidy(data.reply,MAX_REPLY),status:data.status,language:typeof data.language==='string'?data.language:undefined,segments:safeSegments(data.segments,data.reply),citations:sources.filter((x,i)=>sources.findIndex(y=>y.url===x.url)===i).slice(0,4),cards:mod?.normalizeKaiCards(data.cards,locale())||[]};
  }catch{return {error:controller.signal.aborted&&!timedOut?'cancelled':'unavailable'};}
  finally{clearTimeout(timeout);}
}

const inviteKey='yasin-kai-hints';
const takesText='textarea,input:not([type="radio"]):not([type="checkbox"]):not([type="button"]):not([type="submit"]),[contenteditable="true"]';
let page, hint, inviteTimer, dismissTimer;
let shownAt=0;
const seenHints=new Set();
try {
  const saved=JSON.parse(sessionStorage.getItem(inviteKey)||'{}');
  for (const key of saved.seen ?? []) if (Object.hasOwn(launcherHints,key)) seenHints.add(key);
  if (Number.isFinite(saved.at)) shownAt=saved.at;
} catch {}

function syncCaption() {
  const text=t(...launcherHints[hint ?? pageHint()]);
  if (caption.textContent!==text) caption.textContent=text;
}

function dismissInvite() {
  clearTimeout(inviteTimer);
  clearTimeout(dismissTimer);
  host.removeAttribute('data-invite');
}

function invite(key, delay) {
  hint=key;
  syncCaption();
  clearTimeout(inviteTimer);
  if (key==='fallback' || seenHints.has(key) || seenHints.size>=3) return;
  inviteTimer=setTimeout(()=>{
    if (opened || document.hidden || innerHeight<420 || Date.now()-shownAt<18000 ||
        document.activeElement?.matches(takesText) || document.querySelector('dialog[open],.market-filter[open]')) return;
    seenHints.add(key);
    shownAt=Date.now();
    try { sessionStorage.setItem(inviteKey,JSON.stringify({seen:[...seenHints],at:shownAt})); } catch {}
    host.setAttribute('data-invite','');
    clearTimeout(dismissTimer);
    dismissTimer=setTimeout(dismissInvite,6000);
  },delay);
}

function syncPageHint() {
  const locationKey=location.pathname+(location.hash.startsWith('#/')?location.hash:'');
  if (page===locationKey) return;
  page=locationKey;
  dismissInvite();
  invite(pageHint(),4200);
}

function hintFromAction(event) {
  const target=event.target;
  if (!(target instanceof Element)) return;
  const section=pageHint();
  const filter=event.type==='click' ? target.closest('[data-filter-option],[data-collection]') : target.matches('[data-market-filter]');
  if (section==='catalog' && filter) {
    invite(document.querySelector('.market-empty:not([hidden])') ? 'noMatches' : 'filtered',500);
  } else if (section==='catalog' && event.type==='click' && target.closest('[data-market-reset]')) {
    dismissInvite();
    hint='catalog';
    syncCaption();
  } else if (section==='product' && event.type==='change' && target.matches('#choose-license input[name="license"]')) {
    invite('license',500);
  } else if (section==='service' && event.type==='click' && target.closest('[data-service-plan-switch] [role="tab"]')) {
    invite('plan',500);
  }
}
function bottom(){requestAnimationFrame(()=>scroll.scrollTo({top:scroll.scrollHeight,behavior:reduced.matches?'instant':'smooth'}));}
function message(role,text,citations=[],save=true,status,cards=[],segments=[],replyLanguage){
  const wholeText=text,parts=role==='assistant'?safeSegments(segments,text):[];
  // Each short bubble is part of the same completed turn. No timers, added
  // requests or fake typing; reset/cancel remains atomic and cards appear once.
  if(parts.length){for(const part of parts.slice(0,-1)){const preceding=document.createElement('div');preceding.className='message-row assistant';const previousBubble=document.createElement('div');previousBubble.className='chat-bubble';previousBubble.dir='auto';previousBubble.textContent=part;preceding.append(previousBubble);log.append(preceding);}text=parts.at(-1);}
  const row=document.createElement('div');row.className='message-row '+role;
  const bubble=document.createElement('div');bubble.className='chat-bubble';bubble.dir='auto';bubble.textContent=text;row.append(bubble);
  if(role==='assistant'&&['grounded_fallback','answered','guided'].includes(status)){
    lastReplyStatus=status;lastReplyLanguage=replyLanguage;shadow.querySelector('.chat-status span').textContent=activityLabel();
  }
  if(role==='assistant'&&citations.length&&!cards.some(card=>card.type==='sources')){
    const links=document.createElement('nav');links.className='chat-citations';links.setAttribute('aria-label',words().source);
    for(const source of citations){const link=document.createElement('a');link.href=source.url;link.className='chat-message-link';link.dir='auto';link.textContent=source.title+' ↗';links.append(link);}
    row.append(links);
  }
  if(role==='assistant'&&cards.length&&cardModule){
    const group=cardModule.renderKaiCards(cards,{locale:locale(),citations,action:cardAction,reply:replyFromAction,dismiss:dismissConnect,focusInput:()=>input.focus()});
    if(group.children.length){row.classList.add('has-kai-cards');row.append(group);}
  }
  log.append(row);
  if(save){transcript.push({role,text:wholeText,citations,status,cards,segments:parts,replyLanguage});transcript=transcript.slice(-24);}
  while(log.children.length>26)log.firstElementChild.remove();bottom();
}
function welcome(){message('assistant',t('A little curious? You’re in the right place. I’m Kai, the AI assistant on the YS team. What are you working on?','کمی کنجکاوید؟ جای درستی آمده‌اید. من کای‌ام، دستیار هوش مصنوعی تیم YS. روی چه کاری می‌خواید شروع کنیم؟'),[],false);}
function renderHistory(){log.replaceChildren();if(transcript.length)transcript.forEach(x=>message(x.role,x.text,x.citations,false,x.status,x.cards,x.segments,x.replyLanguage));else welcome();if(failed)showFailure(failed);renderSuggestions();}
function renderSuggestions(){suggestions.replaceChildren();const choices=categoryContext?categorySuggestions():serviceContext?serviceSuggestions():[[t('See selected work','دیدن نمونه‌کارها'),t('Show me your work','نمونه‌کارها را نشان بده'),'work'],[t('Start a project','شروع یک پروژه'),t('I want to start a project','می‌خواهم یک پروژه شروع کنم'),'contact'],[t('Find a template','انتخاب قالب'),t('Help me choose a template','برای انتخاب قالب کمک کن'),'store']];choices.forEach(([label,text,intent])=>{const b=document.createElement('button');b.type='button';b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(suggestions.children.length===0?'m12 4 8 4-8 4-8-4 8-4Zm-8 8 8 4 8-4m-16 4 8 4 8-4':suggestions.children.length===1?'M5 12h14m-6-6 6 6-6 6':'M4 5h16v14H4zM4 10h16')+'"/></svg><span></span><svg class="chat-chevron" aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>';b.querySelector('span').textContent=label;b.addEventListener('click',()=>submit(text));suggestions.append(b)});}
const contextCopy={
  en:['What’s included in {topic}?','What do I need to get started with {topic}?','What outcome can I expect from {topic}?','Which {topic} option fits my project?','Where should I start with {topic}?','Can you tell me about {topic} and what’s included?','What is {topic}, and how do I choose the right option?'],
  fa:['در خدمت «{topic}» چه چیزی تحویل می‌گیرم؟','برای شروع «{topic}» چه چیزهایی لازم است؟','از «{topic}» چه نتیجه‌ای می‌توانم انتظار داشته باشم؟','کدام گزینه از «{topic}» به پروژه‌ام می‌خورد؟','برای «{topic}» از کجا شروع کنم؟','دربارهٔ «{topic}» توضیح می‌دهی و می‌گویی چه چیزهایی تحویل می‌گیرم؟','«{topic}» چیه و چطور گزینهٔ مناسب پروژه‌ام رو انتخاب کنم؟'],
  ar:['ما الذي تتضمنه خدمة {topic}؟','ماذا أحتاج للبدء مع {topic}؟','ما النتيجة المتوقعة من {topic}؟','أي خيار في {topic} يناسب مشروعي؟','من أين أبدأ مع {topic}؟','هل يمكنك شرح {topic} وما الذي يشمله؟','ما هو {topic}، وكيف أختار الخيار المناسب؟'],
  es:['¿Qué incluye {topic}?','¿Qué necesito para empezar con {topic}?','¿Qué resultado puedo esperar de {topic}?','¿Qué opción de {topic} encaja en mi proyecto?','¿Por dónde empiezo con {topic}?','¿Puedes explicarme {topic} y qué incluye?','¿Qué es {topic} y cómo elijo la opción adecuada?'],
  de:['Was ist in {topic} enthalten?','Was brauche ich für den Einstieg in {topic}?','Welches Ergebnis kann ich von {topic} erwarten?','Welche Option für {topic} passt zu meinem Projekt?','Wie beginne ich mit {topic}?','Kannst du mir {topic} erklären und sagen, was enthalten ist?','Was ist {topic} und wie wähle ich die passende Option?'],
  'zh-cn':['{topic} 包含哪些内容？','开始使用 {topic} 需要什么？','{topic} 能带来什么结果？','{topic} 的哪个选项适合我的项目？','我应该如何开始使用 {topic}？','能介绍 {topic} 及其包含的内容吗？','什么是 {topic}，如何选择合适的选项？'],
  'zh-tw':['{topic} 包含哪些內容？','開始使用 {topic} 需要什麼？','{topic} 能帶來什麼結果？','{topic} 的哪個選項適合我的專案？','我應該如何開始使用 {topic}？','能介紹 {topic} 及其包含的內容嗎？','什麼是 {topic}，如何選擇合適的選項？']
};
const contextQuestion=(i,name)=>(contextCopy[language()]||contextCopy.en)[i].replace('{topic}',name);
function serviceSuggestions() {
  const name=t(serviceContext.name);
  return [
    [t('What’s included?', 'چه چیزی تحویل می‌گیرم؟'),contextQuestion(0,name)],
    [t('How do I start?', 'چطور شروع کنم؟'),contextQuestion(1,name)],
    [t('Expected outcome', 'نتیجهٔ مورد انتظار'),contextQuestion(2,name)],
  ];
}
function categorySuggestions() {
  const name=t(categoryContext.name);
  return [
    [t('What fits my project?', 'چه گزینه‌ای به پروژه‌ام می‌خوره؟'),contextQuestion(3,name)],
    [t('Where should I start?', 'از کجا شروع کنم؟'),contextQuestion(4,name)],
  ];
}
function activityLabel(){
  if(activity==='thinking')return t('Thinking…','در حال فکر کردن…');
  if(activity==='typing')return t('Typing…','در حال نوشتن…');
  const label=roleLabels[lastReplyLanguage]||roleLabels[language()]||roleLabels.en;
  return lastReplyStatus==='grounded_fallback'?label[1]:label[0];
}
function typing(next){
  activity=next;
  shadow.querySelector('.typing-row')?.remove();
  if(activity){
    const row=document.createElement('div');
    row.className='typing-row';
    row.setAttribute('role','status');
    row.innerHTML='<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
    if(activity==='thinking'){
      const label=document.createElement('b');
      label.textContent=activityLabel();
      row.prepend(label);
    }else{
      row.setAttribute('aria-label',activityLabel());
    }
    log.append(row);
    bottom();
  }
  shadow.querySelector('.chat-status span').textContent=activityLabel();
}
function updateComposer(){
  const limited=Date.now()<rateUntil;
  const text=input.value.trim(),tooLong=charCount(text)>MAX_MESSAGE;
  input.setCustomValidity(tooLong?words().max:'');
  send.disabled=busy||limited||!text||tooLong;
  suggestions.hidden=busy||limited;
  const retry=shadow.querySelector('.chat-retry');
  if(retry)retry.disabled=busy||limited;
}
function showFailure(problem){
  shadow.querySelector('.chat-error')?.remove();
  const row=document.createElement('div');row.className='message-row assistant chat-error';
  const bubble=document.createElement('div');bubble.className='chat-bubble';bubble.dir='auto';bubble.setAttribute('role','status');bubble.textContent=words()[problem.error]||words().unavailable;row.append(bubble);
  if(problem.error!=='invalid'&&problem.error!=='verification'){
    const retry=document.createElement('button');retry.className='chat-message-link chat-retry';retry.type='button';retry.textContent=words().retry;
    retry.disabled=busy||Date.now()<rateUntil;
    retry.addEventListener('click',()=>{if(!busy&&Date.now()>=rateUntil&&failed===problem){begin(problem.text,true);}});row.append(retry);
  }
  log.append(row);bottom();updateComposer();
}
function fail(text,result){
  failed={text,error:result.error};
  if(result.retryAfter){rateUntil=Date.now()+result.retryAfter*1000;clearTimeout(rateTimer);rateTimer=setTimeout(updateComposer,result.retryAfter*1000+50);}
  showFailure(failed);
}
function abortPending(show=true){
  const attempt=activeReply;if(!attempt)return;
  activeReply=undefined;attempt.controller.abort();busy=false;typing();
  if(show)fail(attempt.text,{error:'cancelled'});
  updateComposer();
}
function replyFromAction(answer){
  if(answer?.text)message('assistant',answer.text,answer.citations,true,answer.status,acceptCards(answer.cards),answer.segments,answer.language);
}
function abortAction(){if(!activeAction)return;const current=activeAction;activeAction=undefined;current.abort();busy=false;updateComposer();}
async function cardAction(cardId,actionId,itemId,values,confirmation){
  if(busy||Date.now()<rateUntil)return {error:'limited',retryAfter:Math.max(1,Math.ceil((rateUntil-Date.now())/1000))};
  const safeId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(x);
  const recordId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9_-]{0,99}(?::[a-z0-9][a-z0-9_-]{0,99})?$/i.test(x);
  if(!recordId(cardId)||!safeId(actionId)||itemId&&!recordId(itemId))return {error:'invalid'};
  const cleanValues={};for(const key of ['service','stage','timeline','plan','category'])if(safeId(values?.[key]))cleanValues[key]=values[key];
  const controller=new AbortController();activeAction=controller;busy=true;updateComposer();const timeout=setTimeout(()=>controller.abort(),18000);
  try{
    const response=await fetch('/api/kai/action',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{'content-type':'application/json','accept':'application/json'},signal:controller.signal,body:JSON.stringify({cardId,actionId,itemId:itemId||undefined,values:cleanValues,language:locale(),confirmation:confirmation===true})});
    if(activeAction!==controller)return {error:'cancelled'};
    const type=response.headers.get('content-type')||'';const payload=type.includes('application/json')?await response.text():'';let data;if(payload.length<=60000)try{data=JSON.parse(payload)}catch{}
    if(response.status===429||data?.status==='limited'){const secs=Math.min(3600,Math.max(1,Number(data?.retryAfter||response.headers.get('retry-after')||30)||30));rateUntil=Date.now()+secs*1000;clearTimeout(rateTimer);rateTimer=setTimeout(updateComposer,secs*1000+50);return {error:'limited',retryAfter:secs};}
    if(response.status===400||data?.status==='invalid')return {error:'invalid'};
    if(!response.ok||data?.ok!==true||!['answered','grounded_fallback','guided'].includes(data.status))return {error:'unavailable'};
    const mod=await loadCards();const citations=Array.isArray(data.citations)?data.citations.slice(0,8).map(safeCitation).filter(Boolean).slice(0,4):[];
    const nav=confirmation===true&&mod?mod.safeKaiDestination(data.navigation?.url,{request:true}):'';
    return {text:tidy(data.reply,MAX_REPLY),status:data.status,language:typeof data.language==='string'?data.language:undefined,segments:safeSegments(data.segments,data.reply),citations,cards:mod?.normalizeKaiCards(data.cards,locale())||[],navigation:nav?{url:nav,label:tidy(data.navigation?.label,100)}:undefined};
  }catch{return {error:controller.signal.aborted?'cancelled':'unavailable'};}
  finally{clearTimeout(timeout);if(activeAction===controller){activeAction=undefined;busy=false;updateComposer();}}
}
function begin(text,retry=false){
  if(busy||Date.now()<rateUntil)return;
  shadow.querySelector('.chat-error')?.remove();failed=undefined;
  if(!retry)message('user',text);
  const controller=new AbortController(),attempt={controller,text};
  activeReply=attempt;busy=true;updateComposer();typing('thinking');
  void liveReply(text,controller).then(answer=>{
    if(activeReply!==attempt)return;
    activeReply=undefined;busy=false;typing();
    if(answer.error){fail(text,answer);if(answer.error==='invalid'){input.value=text;input.style.height='auto';}}
    else{
      message('assistant',answer.text,answer.citations,true,answer.status,acceptCards(answer.cards),answer.segments,answer.language);
      history.push({role:'user',text},{role:'assistant',text:answer.text});history=history.slice(-MAX_HISTORY);
    }
    updateComposer();
  });
}
function submit(value){
  const text=(value??input.value).trim();
  if(!text||busy||Date.now()<rateUntil)return;
  if(charCount(text)>MAX_MESSAGE){input.setCustomValidity(words().max);input.reportValidity();return;}
  if(value===undefined){input.value='';input.style.height='auto';}
  begin(text);
}
function fitViewport(){
  const viewport=window.visualViewport;
  host.style.setProperty('--chat-viewport',viewport ? viewport.height+'px' : '100dvh');
  host.style.setProperty('--chat-keyboard',viewport ? Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop)+'px' : '0px');
  panel.setAttribute('aria-modal',String(mobile.matches));
}
function setOpen(next, showWelcome=true){
  if(opened===next)return;
  opened=next;
  panel.inert=!next;
  launcher.setAttribute('aria-expanded',String(next));
  host.toggleAttribute('data-open',next);
  dismissInvite();
  if(next){
    void checkStatus();void loadCards();
    if(!log.children.length && (showWelcome||history.length))renderHistory();
    panel.focus({preventScroll:true});
    bottom();
  }else {
    abortPending();abortAction();
    const target=returnFocus?.isConnected ? returnFocus : launcher;
    returnFocus=undefined;
    target.focus({preventScroll:true});
  }
}
shadow.querySelector('.chat-scrim').addEventListener('click',()=>setOpen(false));
window.visualViewport?.addEventListener('resize',fitViewport);
window.visualViewport?.addEventListener('scroll',fitViewport);
mobile.addEventListener('change',fitViewport);
fitViewport();
panel.addEventListener('keydown',event=>{
  if(event.key!=='Tab'||!mobile.matches)return;
  const controls=[...panel.querySelectorAll('button:not(:disabled),a[href],textarea:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(node=>node.getClientRects().length&&!node.closest('[inert]')&&node.tabIndex!==-1);
  const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&(shadow.activeElement===first||shadow.activeElement===panel)){
    event.preventDefault();last.focus();
  }else if(!event.shiftKey&&shadow.activeElement===last){
    event.preventDefault();first.focus();
  }
});
function sync(){const dark=document.documentElement.dataset.theme==='dark'||document.body.classList.contains('dark');host.toggleAttribute('data-dark',dark);panel.dir=regional?.dir??(fa()?'rtl':'ltr');shadow.querySelector('#companion-title').textContent=t('Kai','کای');shadow.querySelector('.chat-status span').textContent=activityLabel();const topic=categoryContext||serviceContext;shadow.querySelector('.chat-day').textContent=topic ? format('About {topic}','دربارهٔ {topic}',{topic:t(topic.name)}) : t('A little conversation, a good beginning.','یک گفت‌وگوی کوچک، یک شروع خوب.');syncReplyMode();syncCaption();launcher.setAttribute('aria-label',t('Open Yasin’s companion','باز کردن همراه یاسین'));shadow.querySelector('[data-chat-close]').setAttribute('aria-label',t('Close chat','بستن چت'));shadow.querySelector('[data-chat-reset]').setAttribute('aria-label',t('Start a new conversation','گفت‌وگوی تازه'));shadow.querySelector('.visually-hidden').textContent=t('Your message','پیام شما');input.placeholder=t('Ask Kai…','از کای بپرسید…');send.setAttribute('aria-label',t('Send message','ارسال پیام'));renderSuggestions();updateComposer();}
launcher.addEventListener('click',()=>setOpen(!opened));shadow.querySelector('[data-chat-close]').addEventListener('click',()=>setOpen(false));shadow.querySelector('[data-chat-reset]').addEventListener('click',()=>{abortPending(false);abortAction();typing();history=[];transcript=[];failed=undefined;lastReplyStatus=undefined;lastReplyLanguage=undefined;renderHistory();input.value='';input.style.height='auto';updateComposer();input.focus()});form.addEventListener('submit',e=>{e.preventDefault();submit()});input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,104)+'px';updateComposer()});input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit()}});shadow.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();setOpen(false)}});new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-theme']});new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});window.addEventListener('portfolio-theme-change',sync);sync();
function openService(service, trigger) {
  if(!service||typeof service.name!=='string')return;
  returnFocus=trigger;
  if((opened||busy) && serviceContext?.name===service.name) {
    setOpen(true,false);
    panel.focus({preventScroll:true});
    return;
  }

  serviceContext=service;
  categoryContext=undefined;
  sync();
  setOpen(true,false);
  panel.focus({preventScroll:true});

  const name=t(service.name);
  const question=contextQuestion(5,name);
  abortPending(false);if(Date.now()<rateUntil){input.value=question;updateComposer();}else submit(question);
}
function openCategory(category, trigger) {
  if(!category||typeof category.name!=='string')return;
  returnFocus=trigger;
  if ((opened||busy) && categoryContext?.key===category.key) {
    setOpen(true,false);
    panel.focus({preventScroll:true});
    return;
  }
  categoryContext=category;
  serviceContext=undefined;
  sync();
  setOpen(true,false);
  panel.focus({preventScroll:true});
  const question=contextQuestion(6,t(category.name));
  abortPending(false);if(Date.now()<rateUntil){input.value=question;updateComposer();}else submit(question);
}
window.YasinCompanion=Object.freeze({
  open(trigger) {
    if(serviceContext||categoryContext) {
      serviceContext=undefined;
      categoryContext=undefined;
      sync();
    }
    setOpen(true);
    if(trigger instanceof HTMLElement) returnFocus=trigger;
  },
  openService,
  openCategory,
  close:()=>setOpen(false),
});
document.addEventListener('click',hintFromAction);
document.addEventListener('change',hintFromAction);
document.addEventListener('focusin',event=>{
  if (event.target instanceof Element && event.target.matches(takesText)) dismissInvite();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)dismissInvite()});
window.addEventListener('pagehide',()=>{abortPending(false);abortAction();history=[];transcript=[];failed=undefined;input.value='';log.replaceChildren();});
window.addEventListener('pageshow',event=>{if(event.persisted&&opened){renderHistory();updateComposer();}});
window.addEventListener('popstate',syncPageHint);
window.addEventListener('hashchange',syncPageHint);
window.addEventListener('portfolio-route-change',syncPageHint);
syncPageHint();
})();
