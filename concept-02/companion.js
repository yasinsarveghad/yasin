/* Kai uses built-in answers unless live replies are enabled. */
(()=>{'use strict';
if(document.getElementById('yasin-companion'))return;
const host=document.createElement('div');host.id='yasin-companion';document.body.append(host);const shadow=host.attachShadow({mode:'open'});
const regional=window.PortfolioRegional;
const mobile=matchMedia("(max-width:699px)"), reduced=matchMedia('(prefers-reduced-motion:reduce)');
const fa=()=>document.documentElement.lang==='fa';
const t=(en,per=en)=>regional?.t?.(en,per)??(fa()?per:en);
const format=(en,per,values)=>t(en,per).replace(/\{(\w+)\}/g, (_, name)=>values[name] ?? '');
const historyKey='yasin-companion-demo'+(regional&&regional.language!=='en'?':'+regional.language:'');
const routeURL=route=>regional?.href(route==='store'?'templates':route)??'/concept-02/index.html#/'+route;
const character=()=>window.CloudCompanions?.character(window.CloudCompanions.cast.find(x=>x.id==='kai'),'/design-system/cloud-companions/assets/')||'<img src="/design-system/cloud-companions/assets/kai.webp" alt="">';
const launcherHints={
  catalog: ['Looking for a template? Start with your platform.', 'دنبال قالب می‌گردید؟ از پلتفرمتان شروع کنید.'],
  filtered: ['Open a preview to see what the template includes.', 'پیش‌نمایش را باز کنید تا ببینید قالب چه بخش‌هایی دارد.'],
  noMatches: ['No matches? Clear one filter and try again.', 'نتیجه‌ای نیست؟ یکی از فیلترها را بردارید و دوباره امتحان کنید.'],
  product: ['Check which license fits the projects you have in mind.', 'ببینید کدام مجوز برای پروژه‌هایتان مناسب‌تر است.'],
  license: ['Personal covers one project. Studio covers multiple.', 'مجوز شخصی برای یک پروژه است و استودیو برای چند پروژه.'],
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
shadow.innerHTML=`<link rel="stylesheet" href="/concept-02/companion.css?v=context-hints-223"><link rel="stylesheet" href="/design-system/cloud-companions/characters.css"><div class="companion-shell"><div class="chat-scrim" aria-hidden="true"></div><section class="chat-panel" id="companion-panel" role="dialog" tabindex="-1" aria-labelledby="companion-title" inert><header class="chat-header"><span class="chat-avatar" data-name="kai" aria-hidden="true">${character()}</span><div><h2 id="companion-title">Yasin’s companion</h2><p class="chat-status"><i></i><span></span></p></div><button class="chat-icon" data-chat-reset aria-label="Start a new conversation"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button><button class="chat-icon" data-chat-close aria-label="Close chat"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><div class="chat-scroll"><div class="chat-day"></div><div class="chat-messages" role="log" aria-live="polite" aria-relevant="additions text"></div><div class="chat-suggestions"></div></div><footer class="chat-footer"><form class="chat-composer"><label class="visually-hidden" for="companion-input">Your message</label><textarea id="companion-input" rows="1" maxlength="2000" enterkeyhint="send"></textarea><button type="submit" class="chat-send" aria-label="Send message" disabled><svg viewBox="0 0 24 24"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button></form><div class="chat-footnote"></div></footer></section><span class="launcher-caption"></span><button class="chat-launcher" aria-expanded="false" aria-controls="companion-panel"><span class="launcher-gradient"></span><span class="launcher-avatar" data-name="kai" aria-hidden="true">${character()}</span></button></div>`;
const panel=shadow.querySelector('.chat-panel'),launcher=shadow.querySelector('.chat-launcher'),log=shadow.querySelector('.chat-messages'),scroll=shadow.querySelector('.chat-scroll'),form=shadow.querySelector('form'),input=shadow.querySelector('textarea'),send=shadow.querySelector('.chat-send'),suggestions=shadow.querySelector('.chat-suggestions');
const caption=shadow.querySelector('.launcher-caption');
caption.id='launcher-hint';
caption.dir='auto';
launcher.setAttribute('aria-describedby',caption.id);
let opened=false,busy=false,timer,history=[];
let liveStatus, liveReplies=false, activeReply;
const liveNotes={
  en:'Live replies send your typed message to OpenAI. Avoid sharing sensitive information.',
  fa:'برای پاسخ زنده، پیام تایپ‌شده به OpenAI ارسال می‌شود. اطلاعات حساس وارد نکنید.',
  ar:'تُرسل رسالتك المكتوبة إلى OpenAI للردّ المباشر. لا تشارك معلومات حساسة.',
  es:'Las respuestas en directo envían tu mensaje a OpenAI. Evita compartir información sensible.',
  de:'Für Live-Antworten wird deine Nachricht an OpenAI gesendet. Teile keine sensiblen Daten.',
  'zh-cn':'实时回复会将您输入的消息发送给 OpenAI。请勿分享敏感信息。',
  'zh-tw':'即時回覆會將您輸入的訊息傳送給 OpenAI。請勿分享敏感資訊。',
};
function syncReplyMode(){
  shadow.querySelector('.chat-footnote').textContent=liveReplies
    ? liveNotes[regional?.language || (fa()?'fa':'en')] || liveNotes.en
    : t('Demo guide · messages stay in this browser session','راهنمای نمونه · پیام‌ها در همین نشست مرورگر می‌مانند');
}
function checkLiveReplies(){
  liveStatus ??= fetch('/cms/kai/status',{credentials:'omit',signal:AbortSignal.timeout(2200)})
    .then(res=>res.ok?res.json():null).then(data=>{
      liveReplies=data?.enabled===true;
      syncReplyMode();
    }).catch(()=>{});
}
function liveReply(text, controller){
  const locale=regional?.code ?? (fa()?'fa-IR':'en-US');
  return fetch('/cms/kai/chat',{
    method:'POST',credentials:'omit',headers:{'content-type':'application/json'},
    signal:AbortSignal.any([controller.signal,AbortSignal.timeout(8000)]),body:JSON.stringify({message:text,locale}),
  }).then(res=>res.ok?res.json():null)
    .then(data=>typeof data?.text==='string' && data.text.trim()?{text:data.text.slice(0,2000)}:undefined)
    .catch(()=>undefined);
}
let serviceContext, categoryContext, returnFocus, activity, queuedIntro;try{history=JSON.parse(sessionStorage.getItem(historyKey)||'[]');if(!Array.isArray(history))history=[];history=history.filter(x=>x&&['user','assistant'].includes(x.role)&&typeof x.text==='string').slice(-24).map(x=>({role:x.role,text:x.text.slice(0,2000),route:['store','work','contact'].includes(x.route)?x.route:undefined}))}catch{}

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
function persist(){try{sessionStorage.setItem(historyKey,JSON.stringify(history.slice(-24)))}catch{}}
function message(role,text,route,save=true){const row=document.createElement('div');row.className='message-row '+role;const bubble=document.createElement('div');bubble.className='chat-bubble';bubble.dir='auto';bubble.textContent=text;row.append(bubble);if(route){const link=document.createElement('a');link.href=routeURL(route);link.className='chat-message-link';link.textContent=route==='store'?t('Explore the collection ↗','مشاهده فروشگاه ↗'):route==='work'?t('See selected work ↗','مشاهده نمونه‌کارها ↗'):t('Prepare a project inquiry ↗','آماده‌کردن درخواست پروژه ↗');row.append(link)}log.append(row);if(save){history.push({role,text,route});history=history.slice(-24);persist()}if(log.children.length>30)log.firstElementChild.remove();bottom();}
function welcome(){if(categoryContext){message('assistant',categoryOverview(categoryContext),null,false);return}if(serviceContext){message('assistant',serviceOverview(serviceContext),null,false);return}message('assistant',t('A little curious? You’re in the right place. I’m Kai, Yasin’s companion. What would you like to explore?','کمی کنجکاوید؟ جای درستی آمده‌اید. من کای هستم، همراه یاسین. دوست دارید از کجا شروع کنیم؟'),null,false);}
function renderHistory(){log.replaceChildren();if(history.length)history.forEach(x=>message(x.role,x.text,x.route,false));else welcome();renderSuggestions();}
function renderSuggestions(){suggestions.replaceChildren();const choices=categoryContext?categorySuggestions():serviceContext?serviceSuggestions():[[t('See selected work','دیدن نمونه‌کارها'),t('Show me your work','نمونه‌کارها را نشان بده'),'work'],[t('Start a project','شروع یک پروژه'),t('I want to start a project','می‌خواهم یک پروژه شروع کنم'),'contact'],[t('Find a template','انتخاب قالب'),t('Help me choose a template','برای انتخاب قالب کمک کن'),'store']];choices.forEach(([label,text,intent])=>{const b=document.createElement('button');b.type='button';b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(suggestions.children.length===0?'m12 4 8 4-8 4-8-4 8-4Zm-8 8 8 4 8-4m-16 4 8 4 8-4':suggestions.children.length===1?'M5 12h14m-6-6 6 6-6 6':'M4 5h16v14H4zM4 10h16')+'"/></svg><span></span><svg class="chat-chevron" aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>';b.querySelector('span').textContent=label;b.addEventListener('click',()=>submit(text,undefined,intent));suggestions.append(b)});}
function serviceOverview(service) {
  return format(
    '{service} is part of {group}. {description} Ask me what’s included or what you’ll need to get started.',
    '«{service}» در دستهٔ «{group}» قرار دارد. {description} می‌توانید دربارهٔ خروجی‌ها یا چیزهایی که برای شروع لازم است بپرسید.',
    {service:t(service.name), group:t(service.group), description:t(service.description)});
}
function serviceSuggestions() {
  return [
    [t('What’s included?', 'چه چیزی تحویل می‌گیرم؟'), t('What’s included in this service?', 'چه چیزی در این خدمت تحویل می‌گیرم؟'), 'deliverables'],
    [t('How do I start?', 'چطور شروع کنم؟'), t('What do I need to get started?', 'برای شروع چه چیزهایی لازم است؟'), 'start'],
    [t('Expected outcome', 'نتیجهٔ مورد انتظار'), t('What outcome can I expect?', 'چه نتیجه‌ای می‌توانم انتظار داشته باشم؟'), 'outcome'],
  ];
}
function serviceResponse(question, service, intent) {
  const name=t(service.name);
  if (/price|cost|budget|time|how long|quote|precio|presupuesto|plazo|preis|kosten|dauer|قیمت|هزینه|بودجه|زمان|چقدر|سعر|تكلفة|الميزانية|مدة|价格|價格|报价|報價|多少錢|多少钱|多久/.test(question)) {
    return {text:format(
      'Pricing and timing for {service} depend on the scope. Share your goal and constraints with Yasin so you can discuss both.',
      'هزینه و زمان «{service}» به محدودهٔ پروژه بستگی دارد. هدف و محدودیت‌هایتان را با یاسین در میان بگذارید تا دربارهٔ هر دو صحبت کنید.',
      {service:name}),route:'contact'};
  }
  if (intent==='start'||/get started|start|need|prepare|empez|iniciar|einstieg|anfangen|شروع|آماده|لازم|أبدأ|للبدء|开始|開始|准备|準備/.test(question)) {
    return {text:format(
      'For {service}, start with {first} and {second}.',
      'برای شروع «{service}» این موارد را آماده کنید: {first} و {second}.',
      {service:name, first:t(service.brief[0]), second:t(service.brief[1])}),route:'contact'};
  }
  if (intent==='outcome'||/outcome|expect|result|resultado|ergebnis|هدف|نتیجه|نتيجة|成果|结果|結果/.test(question)) {
    const outcome=format('The intended outcome is {outcome}.', 'نتیجهٔ مورد انتظار {outcome} است.', {outcome:t(service.brief[2])});
    return {text:t(service.description)+' '+outcome};
  }
  if (intent==='deliverables'||/includ|deliver|what do i get|incluy|entreg|enthalten|خروجی|تحویل|شامل|تتضم|مخرجات|包含|包括/.test(question)) {
    return {text:format(
      '{service} includes {deliverables}.', 'خروجی‌های «{service}» شامل {deliverables} است.',
      {service:name, deliverables:service.deliverables.map(item=>t(item)).join(fa()||regional?.language==='ar'?'، ':', ')})};
  }
  return {text:serviceOverview(service)};
}
function categoryOverview(category) {
  return [category.description,category.advice,category.next].map(phrase=>t(phrase)).join(' ');
}
function categorySuggestions() {
  return [
    t('What fits my project?', 'چه گزینه‌ای به پروژه‌ام می‌خوره؟'),
    t('Where should I start?', 'از کجا شروع کنم؟'),
  ].map(question=>[question,question]);
}
function categoryResponse(question, category) {
  if (category.key === 'website') {
    if (/webflow/i.test(question)) return t(
      'For a Webflow storefront, start with Shoply Pro. For a service site or portfolio, look at Avelio Premium.',
      'برای فروشگاه Webflow، ابتدا Shoply Pro رو ببین. برای سایت خدماتی یا نمونه‌کار، Avelio Premium رو بررسی کن.'
    );
    if (/figma|فیگما/i.test(question)) return t(
      'If you want to customize the design in Figma, compare Eldaro and CoachlyPro. Both are service-site layouts.',
      'اگه می‌خوای چیدمان رو در Figma شخصی‌سازی کنی، Eldaro و CoachlyPro رو مقایسه کن. هر دو برای سایت خدماتی هستن.'
    );
    if (/software|saas|نرم‌افزار|نرم افزار/i.test(question)) return t(
      'MindSpring is a Framer option for a software landing page. Compare it with Avelio if you want another Framer layout.',
      'MindSpring یک گزینهٔ Framer برای معرفی نرم‌افزاره. برای مقایسهٔ چیدمان، Avelio رو هم ببین.'
    );
  }
  if (category.key === 'agent' && /support|faq|knowledge|پشتیبانی|پرتکرار|دانش/i.test(question)) return t(
    'Start with a support assistant connected to your help articles. Collect five typical questions, test the answers, and send uncertain cases to a person.',
    'با دستیار پشتیبانی متصل به راهنمای محصول شروع کن. پنج سؤال معمول جمع کن، جواب‌ها رو بسنج و سؤال‌های مبهم رو به پشتیبان ارجاع بده.'
  );
  if (category.key === 'automation' && /crm|form|فرم|درخواست/i.test(question)) return t(
    'Start with a form-to-CRM workflow. Validate the required fields, check for an existing record, and send incomplete entries to a review queue.',
    'از یک گردش‌کار فرم به CRM شروع کن. فیلدهای ضروری رو بررسی کن، جلوی ثبت تکراری رو بگیر و درخواست‌های ناقص رو برای بررسی بفرست.'
  );
  if (category.key === 'platform' && /dashboard|internal|approval|داشبورد|داخلی|تأیید|تایید/i.test(question)) return t(
    'For an internal tool, prototype one workflow first. List what operators need to view or change, and where a manager needs to approve something.',
    'برای ابزار داخلی، اول نمونهٔ تعاملی یک گردش‌کار رو بساز. مشخص کن اپراتورها چه چیزهایی رو می‌بینن یا تغییر می‌دن و مدیر کجا باید تأیید بده.'
  );
  return [category.advice,category.next].map(phrase=>t(phrase)).join(' ');
}
function response(q, service, category, intent){
  if(category)return {text:categoryResponse(q,category)};
  if(service)return serviceResponse(q.toLowerCase(),service,intent);
const s=q.toLowerCase();if(intent==='store'||(!intent&&/template|store|shop|price|buy|order|plantilla|tienda|vorlag|onlineshop|قالب|فروشگاه|خرید|سفارش|قیمت|متجر|شراء|模板|範本|商店|购买|購買/.test(s)))return{text:t('The collection brings together website templates and design resources. You can filter by platform, explore a full product page and prepare an order draft. It’s a preview for now — payment and delivery aren’t connected.','در فروشگاه می‌توانید قالب‌ها را بر اساس پلتفرم فیلتر کنید، جزئیات کامل محصول را ببینید و پیش‌نویس سفارش بسازید. فعلاً نسخه نمایشی است؛ پرداخت و تحویل فایل هنوز متصل نیست.'),route:'store'};if(intent==='contact'||(!intent&&/contact|project|collabor|hire|service|proyect|kontakt|projekt|leistung|پروژه|همکاری|تماس|سرویس|خدمات|مشروع|تواصل|خدمة|项目|專案|联系|聯絡|服务|服務/.test(s)))return{text:t('Yasin works on AI systems, workflow automation, APIs and thoughtful web interfaces. Tell him what you’re building, what needs to work better and your timeframe. The contact page helps you prepare that inquiry.','تمرکز یاسین روی سیستم‌های هوش مصنوعی، اتوماسیون، اتصال API و رابط‌های وب است. برای شروع، بگویید چه می‌سازید، کدام بخش نیاز به بهبود دارد و چه زمانی در نظر دارید. صفحه تماس به آماده‌کردن درخواست کمک می‌کند.'),route:'contact'};if(intent==='work'||(!intent&&/work|portfolio|example|portafolio|trabajo|beispiel|نمونه|کارها|أعمال|作品|案例/.test(s)))return{text:t('Explore Yasin’s work in AI operations, automation, assistants, websites, business systems and API integrations.','نمونه‌کارهای یاسین را در زمینهٔ عملیات هوش مصنوعی، اتوماسیون، دستیارها، وب‌سایت‌ها، سیستم‌های کسب‌وکار و اتصال API ببینید.'),route:'work'};if(/yasin|about|who|über yasin|یاسین|درباره|کیست|تخصص|ياسين|关于|關於/.test(s))return{text:t('Yasin Sarveghad designs and develops AI systems, workflow automation and digital products. You can explore his projects and discuss yours on the contact page.','یاسین سروقد سیستم‌های هوش مصنوعی، اتوماسیون گردش‌کار و محصولات دیجیتال را طراحی و توسعه می‌دهد. می‌توانید نمونه‌کارهایش را ببینید و از صفحهٔ تماس دربارهٔ پروژهٔ خودتان گفت‌وگو کنید.'),route:'work'};if(/hello|hi\b|hey|hola|hallo|سلام|درود|مرحب|你好|您好/.test(s))return{text:t('Hello! Lovely to have you here. We can explore Yasin’s work, find a template or talk through how to start a project.','سلام! خوش آمدید. می‌توانیم نمونه‌کارهای یاسین را ببینیم، یک قالب پیدا کنیم یا درباره شروع پروژه صحبت کنیم.')};return{text:t('I’m a local preview guide, so I can help with Yasin’s background, the portfolio, templates and starting a project. I don’t have a live AI connection yet. Which of those would be useful?','من فعلاً یک راهنمای نمونه محلی هستم؛ می‌توانم درباره یاسین، نمونه‌کارها، قالب‌ها و شروع پروژه راهنمایی کنم. هنوز به مدل هوش مصنوعی متصل نیستم. کدام بخش برایتان مفید است؟')};}
function activityLabel(){
  if(activity==='thinking')return t('Thinking…','در حال فکر کردن…');
  if(activity==='typing')return t('Typing…','در حال نوشتن…');
  return t('Yasin’s site guide','راهنمای سایت یاسین');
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
function submit(value, introReply, intent){
  const text=(value??input.value).trim().slice(0,2000);
  if(!text||busy)return;
  const service=serviceContext;
  const category=categoryContext;
  busy=true;
  if(!introReply){
    input.value='';
    input.style.height='auto';
  }
  send.disabled=true;
  suggestions.hidden=true;

  function finish(liveAnswer){
    typing();
    const reply=liveAnswer ?? (introReply ? {text:introReply} : response(text,service,category,intent));
    message('assistant',reply.text,reply.route);
    busy=false;
    const next=queuedIntro;
    queuedIntro=undefined;
    if(next){
      next();
      return;
    }
    send.disabled=!input.value.trim();
    suggestions.hidden=false;
  }

  if(introReply){
    timer=setTimeout(()=>{
      message('user',text);
      timer=setTimeout(()=>{
        typing('thinking');
        timer=setTimeout(finish,reduced.matches?500:1050);
      },reduced.matches?0:220);
    },reduced.matches?0:260);
  }else{
    message('user',text);
    typing('typing');
    if(liveReplies && value===undefined && text.length<=500){
      const controller=new AbortController();
      activeReply=controller;
      void liveReply(text,controller).then(answer=>{
        if(activeReply!==controller) return;
        activeReply=undefined;
        finish(answer);
      });
    }else timer=setTimeout(finish,reduced.matches?150:1050+Math.min(text.length*4,500));
  }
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
    checkLiveReplies();
    if(!log.children.length && (showWelcome||history.length))renderHistory();
    panel.focus({preventScroll:true});
    bottom();
  }else {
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
  const controls=[...panel.querySelectorAll('button:not(:disabled),a[href],textarea')].filter(node=>node.getClientRects().length);
  const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&(shadow.activeElement===first||shadow.activeElement===panel)){
    event.preventDefault();last.focus();
  }else if(!event.shiftKey&&shadow.activeElement===last){
    event.preventDefault();first.focus();
  }
});
function sync(){const dark=document.documentElement.dataset.theme==='dark'||document.body.classList.contains('dark');host.toggleAttribute('data-dark',dark);panel.dir=regional?.dir??(fa()?'rtl':'ltr');shadow.querySelector('#companion-title').textContent=t('Kai','کای');shadow.querySelector('.chat-status span').textContent=activityLabel();const topic=categoryContext||serviceContext;shadow.querySelector('.chat-day').textContent=topic ? format('About {topic}','دربارهٔ {topic}',{topic:t(topic.name)}) : t('A little conversation, a good beginning.','یک گفت‌وگوی کوچک، یک شروع خوب.');syncReplyMode();syncCaption();launcher.setAttribute('aria-label',t('Open Yasin’s companion','باز کردن همراه یاسین'));shadow.querySelector('[data-chat-close]').setAttribute('aria-label',t('Close chat','بستن چت'));shadow.querySelector('[data-chat-reset]').setAttribute('aria-label',t('Start a new conversation','گفت‌وگوی تازه'));shadow.querySelector('.visually-hidden').textContent=t('Your message','پیام شما');input.placeholder=t('Ask Kai…','از کای بپرسید…');send.setAttribute('aria-label',t('Send message','ارسال پیام'));renderSuggestions();}
launcher.addEventListener('click',()=>setOpen(!opened));shadow.querySelector('[data-chat-close]').addEventListener('click',()=>setOpen(false));shadow.querySelector('[data-chat-reset]').addEventListener('click',()=>{clearTimeout(timer);activeReply?.abort();activeReply=undefined;queuedIntro=undefined;busy=false;typing();history=[];persist();renderHistory();input.value='';send.disabled=true;input.focus()});form.addEventListener('submit',e=>{e.preventDefault();submit()});input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,104)+'px';send.disabled=busy||!input.value.trim()});input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit()}});shadow.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();setOpen(false)}});new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-theme']});new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});window.addEventListener('portfolio-theme-change',sync);sync();
function openService(service, trigger) {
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
  const question=format(
    'Can you tell me about {service} and what’s included?',
    'دربارهٔ «{service}» توضیح می‌دهی و می‌گویی چه چیزهایی تحویل می‌گیرم؟',
    {service:name});
  const reply=format(
    '{service} is part of {group}. {description} The service includes {deliverables}.',
    '«{service}» در دستهٔ «{group}» قرار دارد. {description} خروجی‌های این خدمت شامل {deliverables} است.',
    {service:name,group:t(service.group),description:t(service.description),
      deliverables:service.deliverables.map(item=>t(item)).join(fa()||regional?.language==='ar'?'، ':', ')});
  if(busy)queuedIntro=()=>submit(question,reply);
  else submit(question,reply);
}
function openCategory(category, trigger) {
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
  const question=format(
    'What is {category}, and how do I choose the right option?',
    '«{category}» چیه و چطور گزینهٔ مناسب پروژه‌ام رو انتخاب کنم؟',
    {category:t(category.name)});
  const reply=categoryOverview(category);
  if(busy)queuedIntro=()=>submit(question,reply);
  else submit(question,reply);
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
window.addEventListener('popstate',syncPageHint);
window.addEventListener('hashchange',syncPageHint);
window.addEventListener('portfolio-route-change',syncPageHint);
syncPageHint();
})();
