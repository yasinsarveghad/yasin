import {mountConnectSwitchLens} from './connect-switch.mjs';

// Presentation only: cards must come from the same-origin trusted gateway.
// Reject unsupported URL schemes, unbounded text, unknown kinds and invalid IDs.
const TYPES=new Set(['product','service','article','case','recommendation','comparison','sources','filter','plan','carousel','projectBrief','orderReview','confirmation','handoff','actions','connect']);
const KINDS=new Set(['product','service','article','case','guide','source']);
const ACTIONS=new Set(['open','filter','continue','review','confirm']);
const ACTION_IDS=new Set(['open-item','filter-category','compare-items','start-project','review-project','review-order','confirm-order','confirm-project','handoff-contact','choose-plan','select-plan','continue-plan','open-connect','ask-about-item','open-category','show-products','show-services','show-journal','show-work','open-source']);
const FIELDS=new Set(['service','stage','timeline','goal','plan','category','scope','product']);
const connectWords={
en:{eyebrow:'Kai recommends · Connect',type:'Contact type',open:'Open Connect',trust:'Nothing is sent until you choose to submit.'},
fa:{eyebrow:'پیشنهاد کای · ارتباط',type:'نوع ارتباط',open:'باز کردن ارتباط',trust:'هیچ اطلاعاتی تا زمانی که خودتان ارسال نکنید، فرستاده نمی‌شود.'},
ar:{eyebrow:'اقتراح كاي · تواصل',type:'نوع التواصل',open:'فتح التواصل',trust:'لن يُرسل شيء حتى تختار الإرسال.'},
es:{eyebrow:'Kai recomienda · Contacto',type:'Tipo de contacto',open:'Abrir contacto',trust:'No se envía nada hasta que decidas enviarlo.'},
de:{eyebrow:'Kai empfiehlt · Kontakt',type:'Kontaktart',open:'Kontakt öffnen',trust:'Nichts wird gesendet, bis du es selbst absendest.'},
'zh-cn':{eyebrow:'Kai 推荐 · 联系',type:'联系方式',open:'打开联系页面',trust:'只有您选择提交后才会发送内容。'},
'zh-tw':{eyebrow:'Kai 推薦 · 聯絡',type:'聯絡方式',open:'開啟聯絡頁面',trust:'只有您選擇送出後才會傳送內容。'}
};
const connectCopy=locale=>connectWords[locale.toLowerCase()]||connectWords[locale.split('-')[0].toLowerCase()]||connectWords.en;
const connectModes={'quick-contact':'quick','project-consultation':'project'};
function connectActions(actions,choices){
  if(choices.length!==2||new Set(choices.map(c=>c.id)).size!==2||!choices.every(c=>Object.hasOwn(connectModes,c.id)))return [];
  const valid=actions.filter(a=>a.kind==='open'&&['open-connect','handoff-contact'].includes(a.id)&&Object.hasOwn(connectModes,a.value)&&a.url&&new URL(a.url).searchParams.get('mode')===connectModes[a.value]);
  return choices.every(c=>valid.some(a=>a.value===c.id))?valid:[];
}
const safeId=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(v)?v:'';
const safeRecordId=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,99}(?::[a-z0-9][a-z0-9_-]{0,99})?$/i.test(v)?v:'';
const text=(v,max=300)=>typeof v==='string'?Array.from(v.trim()).slice(0,max).join(''):'';
const list=(v,max=6)=>Array.isArray(v)?v.slice(0,max):[];
const site='https://helloyasin.com';
export function safeKaiDestination(value,{request=false}={}){
  if(typeof value!=='string'||value.length>500)return '';
  try{
    const u=new URL(value,site+'/');
    if(u.origin!==site||u.username||u.password)return '';
    if(!/^\/(?:[a-z]{2}(?:-[a-z0-9]{2,8})?\/)?(?:(?:services|templates|work|journal|guides|about|contact|privacy|project-request|connect)(?:\/[a-z0-9-]+)*\/?)?$/.test(u.pathname))return '';
    const contactMode=u.searchParams.has('mode');
    if(contactMode){if(request||!/^\/[a-z]{2}(?:-[a-z0-9]{2,8})?\/contact\/?$/.test(u.pathname)||[...u.searchParams.keys()].length!==1||u.hash||!['quick','project'].includes(u.searchParams.get('mode')))return '';return u.href;}
    const allowed=request?new Set(['item','service','product','plan','category','scope','stage','timeline','offer','offerName','offerMode']):new Set(['item']);
    for(const k of u.searchParams.keys()){const v=u.searchParams.get(k);if(!allowed.has(k)||u.searchParams.getAll(k).length!==1)return '';if(k==='offerName'){if(!v||v.length>140||/[<>\x00-\x1f]/.test(v))return '';}else if(k==='offerMode'){if(!['standard','custom'].includes(v))return '';}else if(!safeId(v))return '';}
    if(request&&['offer','offerName','offerMode','service','plan'].some(k=>u.searchParams.has(k))&&!/\/services\/request\/?$/.test(u.pathname))return '';
    if(!request&&u.searchParams.has('item')&&!/\/templates\/product\/?$/.test(u.pathname))return '';
    if(u.hash&&!/^#[a-z0-9-]{1,100}$/i.test(u.hash))return '';
    return u.href;
  }catch{return '';}
}
export function safeKaiImage(value){
  if(typeof value!=='string'||value.length>700)return '';
  try{
    const u=new URL(value,site+'/');
    if(u.origin!==site||u.username||u.password||u.hash)return '';
    if(!/^\/(?:concept-02|design-system|templates|services|journal|work|guides|sidefolio|cloud-companions)\/[a-z0-9_/.-]+\.(?:webp|png|jpe?g|avif|svg)$/i.test(u.pathname)||u.pathname.includes('..'))return '';
    if([...u.searchParams.keys()].some(k=>k!=='v'||!safeId(u.searchParams.get(k))))return '';
    return u.pathname+u.search;
  }catch{return '';}
}
function choice(raw){
  const id=safeId(raw?.id||raw?.value),label=text(raw?.label,100);
  return id&&label?{id,label,description:text(raw.description,160)}:null;
}
function item(raw,locale){
  const id=safeRecordId(raw?.id),kind=raw?.kind,title=text(raw?.title,140),url=safeKaiDestination(raw?.url);
  if(!id||!KINDS.has(kind)||!title||!url)return null;
  const imageURL=safeKaiImage(raw.image?.url);
  const image=imageURL?{url:imageURL,alt:text(raw.image?.alt,160)||title}:null;
  // The boards explicitly avoid showing a US price in Persian/other markets.
  const price=locale?.toLowerCase()==='en-us'&&raw.price?.currency==='USD'&&Number.isFinite(raw.price.starting)&&raw.price.starting>=0&&raw.price.starting<=100000000?{currency:'USD',starting:raw.price.starting,label:text(raw.price.label,50)}:null;
  return {id,kind,title,url,image,price,description:text(raw.description,380),meta:text(raw.meta,140)};
}
function action(raw,itemIds){
  const id=safeId(raw?.id),label=text(raw?.label,100),kind=raw?.kind;
  if(!id||!label||!ACTIONS.has(kind)||!ACTION_IDS.has(id))return null;
  const itemId=safeRecordId(raw.itemId),value=safeId(raw.value),url=safeKaiDestination(raw.url,{request:false});
  if(itemId&&!itemIds.has(itemId))return null;
  // Open is the only action allowed to navigate directly; confirmation must return verified navigation.
  if(kind==='open'&&!url&&!itemId)return null;
  return {id,label,kind,itemId,value,url:kind==='open'?url:''};
}
function field(raw){
  const key=safeId(raw?.key),label=text(raw?.label,100);
  if(!FIELDS.has(key)||!label||!['text','select','textarea','number'].includes(raw.kind))return null;
  const options=list(raw.options,12).map(choice).filter(Boolean);
  if(raw.kind==='select'&&!options.length)return null;
  return {key,label,kind:raw.kind,required:raw.required===true,options,placeholder:text(raw.placeholder,120)};
}
export function normalizeKaiCards(value,locale='en-US'){
  const seen=new Set();
  return list(value,3).map(raw=>{
    const id=safeRecordId(raw?.id),type=raw?.type,title=text(raw?.title,140);
    if(!id||seen.has(id)||!TYPES.has(type)||!title)return null;seen.add(id);
    const items=list(raw.items,6).map(v=>item(v,locale)).filter(Boolean);
    const itemIds=new Set(items.map(v=>v.id));
    const choices=list(raw.choices,8).map(choice).filter(Boolean);
    const selected=safeId(raw.selected);
    const rows=list(raw.rows,8).map(v=>({label:text(v?.label,100),values:list(v?.values,6).map(x=>text(x,180))})).filter(v=>v.label&&v.values.length);
    let actions=list(raw.actions,8).map(v=>action(v,itemIds)).filter(a=>a&&(a.kind!=='confirm'||['projectBrief','orderReview'].includes(type)));
    if(type==='connect'){actions=connectActions(actions,choices);if(!actions.length)return null;}
    return{id,type,title,subtitle:text(raw.subtitle,160),description:text(raw.description,500),meta:text(raw.meta,160),disclaimer:text(raw.disclaimer,500),items,actions,fields:list(raw.fields,8).map(field).filter(Boolean),choices,selected:choices.some(x=>x.id===selected)?selected:'',rows,sourceIds:list(raw.sourceIds,8).map(safeRecordId).filter(Boolean)};
  }).filter(Boolean);
}
const icons={arrow:'M5 12h14m-6-6 6 6-6 6',bag:'M5 8h14l1 13H4L5 8Zm4 0V5a3 3 0 0 1 6 0v3',book:'M12 6c-4-3-7-3-9-2v15c3-1 6 0 9 2m0-15c4-3 7-3 9-2v15c-3-1-6 0-9 2V6',spark:'m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6L12 3Z',layers:'m12 4 8 4-8 4-8-4 8-4Zm-8 8 8 4 8-4m-16 4 8 4 8-4',external:'M7 17 17 7M7 7h10v10',chev:'m6 9 6 6 6-6',check:'m5 12 4 4 10-10',loader:'M12 3a9 9 0 0 1 9 9',alert:'M12 3 2.5 20h19L12 3Zm0 6v5m0 3h.01',info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5m0-8h.01',mail:'M4 6h16v12H4zM4 7l8 6 8-6',compare:'M4 5h7v14H4zm9 0h7v14h-7z',shield:'m12 3 8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6l8-3Z'};
const translations={
en:{view:'View product',service:'Explore service',article:'Read article',case:'See case study',sources:'Official sources',from:'From',next:'Continue',back:'Back',edit:'Edit details',confirm:'Confirm request',open:'Open request form',review:'Review your request',required:'This field is required.',draft:'Draft only. Nothing is sent or paid in Kai.',private:'Your goal stays in this chat. Add it to the site form if you choose to send a request.',pending:'Preparing your request…',ready:'Draft ready',readyText:'Continue to the official request form. Nothing has been sent yet.',error:'Kai is temporarily busy',retry:'Try again',previous:'Previous',forward:'Next',details:'Explore matches',select:'Select an option',sourceDetail:'helloyasin.com · Official reference',keep:'Keep chatting',see:'See results',scope:'Scope and quote confirmed separately.'},
fa:{view:'مشاهده محصول',service:'مشاهده سرویس',article:'خواندن مقاله',case:'مشاهده نمونه‌کار',sources:'منابع رسمی',from:'از',next:'ادامه',back:'بازگشت',edit:'ویرایش جزئیات',confirm:'تأیید درخواست',open:'باز کردن فرم درخواست',review:'بررسی درخواست',required:'این فیلد ضروری است.',draft:'فقط پیش‌نویس؛ چیزی ارسال یا پرداخت نمی‌شود.',private:'هدفتان فقط در این گفت‌وگو می‌ماند؛ در صورت تمایل در فرم سایت وارد کنید.',pending:'در حال آماده‌سازی درخواست…',ready:'پیش‌نویس آماده است',readyText:'به فرم رسمی درخواست بروید. هنوز چیزی ارسال نشده است.',error:'کای موقتاً مشغول است',retry:'تلاش دوباره',previous:'قبلی',forward:'بعدی',details:'مشاهده گزینه‌ها',select:'یک گزینه انتخاب کنید',sourceDetail:'helloyasin.com · منبع رسمی',keep:'ادامه گفت‌وگو',see:'مشاهده نتیجه',scope:'محدوده و قیمت جداگانه تأیید می‌شود.'},
ar:{view:'عرض المنتج',service:'استكشف الخدمة',article:'اقرأ المقال',case:'عرض دراسة الحالة',sources:'المصادر الرسمية',from:'من',next:'متابعة',back:'رجوع',edit:'تعديل التفاصيل',confirm:'تأكيد الطلب',open:'فتح نموذج الطلب',review:'راجع طلبك',required:'هذا الحقل مطلوب.',draft:'مسودة فقط. لم يُرسل أو يُدفع شيء في كاي.',private:'يبقى هدفك في هذه المحادثة. أضفه إلى نموذج الموقع إذا أردت.',pending:'جارٍ إعداد الطلب…',ready:'المسودة جاهزة',readyText:'انتقل إلى نموذج الطلب الرسمي. لم يُرسل شيء بعد.',error:'كاي مشغول مؤقتًا',retry:'إعادة المحاولة',previous:'السابق',forward:'التالي',details:'استكشف الخيارات',select:'اختر خيارًا',sourceDetail:'helloyasin.com · مصدر رسمي',keep:'متابعة المحادثة',see:'عرض النتائج',scope:'يُؤكَّد النطاق والسعر بشكل منفصل.'},
es:{view:'Ver producto',service:'Explorar servicio',article:'Leer artículo',case:'Ver caso',sources:'Fuentes oficiales',from:'Desde',next:'Continuar',back:'Volver',edit:'Editar detalles',confirm:'Confirmar solicitud',open:'Abrir formulario',review:'Revisar solicitud',required:'Este campo es obligatorio.',draft:'Solo borrador. Kai no envía ni cobra nada.',private:'Tu objetivo permanece en este chat. Añádelo al formulario del sitio si quieres.',pending:'Preparando solicitud…',ready:'Borrador listo',readyText:'Continúa al formulario oficial. Aún no se ha enviado nada.',error:'Kai está ocupado temporalmente',retry:'Reintentar',previous:'Anterior',forward:'Siguiente',details:'Explorar opciones',select:'Seleccionar opción',sourceDetail:'helloyasin.com · Fuente oficial',keep:'Seguir conversando',see:'Ver resultados',scope:'El alcance y el presupuesto se confirman por separado.'},
de:{view:'Produkt ansehen',service:'Service erkunden',article:'Artikel lesen',case:'Fallstudie ansehen',sources:'Offizielle Quellen',from:'Ab',next:'Weiter',back:'Zurück',edit:'Details ändern',confirm:'Anfrage bestätigen',open:'Anfrageformular öffnen',review:'Anfrage prüfen',required:'Dieses Feld ist erforderlich.',draft:'Nur ein Entwurf. Kai versendet nichts und löst keine Zahlung aus.',private:'Dein Ziel bleibt im Chat. Trage es bei Bedarf im Website-Formular ein.',pending:'Anfrage wird vorbereitet…',ready:'Entwurf bereit',readyText:'Weiter zum offiziellen Formular. Es wurde noch nichts gesendet.',error:'Kai ist vorübergehend beschäftigt',retry:'Erneut versuchen',previous:'Zurück',forward:'Weiter',details:'Optionen erkunden',select:'Option auswählen',sourceDetail:'helloyasin.com · Offizielle Quelle',keep:'Weiter chatten',see:'Ergebnisse ansehen',scope:'Umfang und Angebot werden separat bestätigt.'},
'zh-cn':{view:'查看产品',service:'探索服务',article:'阅读文章',case:'查看案例',sources:'官方来源',from:'起',next:'继续',back:'返回',edit:'编辑详情',confirm:'确认请求',open:'打开申请表',review:'检查请求',required:'此字段为必填项。',draft:'仅草稿。Kai 不发送请求或付款。',private:'您的目标只保留在此对话中。如有需要，请在网站表单填写。',pending:'正在准备请求…',ready:'草稿已准备',readyText:'继续至官方表单。尚未发送任何内容。',error:'Kai 暂时忙碌',retry:'重试',previous:'上一项',forward:'下一项',details:'探索选项',select:'选择选项',sourceDetail:'helloyasin.com · 官方来源',keep:'继续聊天',see:'查看结果',scope:'范围和报价另行确认。'},
'zh-tw':{view:'查看產品',service:'探索服務',article:'閱讀文章',case:'查看案例',sources:'官方來源',from:'起',next:'繼續',back:'返回',edit:'編輯詳情',confirm:'確認請求',open:'開啟申請表',review:'檢查請求',required:'此欄位為必填項目。',draft:'僅草稿。Kai 不會送出請求或付款。',private:'您的目標只保留在此對話中。如有需要，請在網站表單填寫。',pending:'正在準備請求…',ready:'草稿已準備',readyText:'繼續至官方表單。尚未送出任何內容。',error:'Kai 暫時忙碌',retry:'重試',previous:'上一項',forward:'下一項',details:'探索選項',select:'選擇選項',sourceDetail:'helloyasin.com · 官方來源',keep:'繼續聊天',see:'查看結果',scope:'範圍及報價另行確認。'}
};
const quotaText={en:'Please wait before trying again.',fa:'لطفاً کمی صبر کنید و دوباره امتحان کنید.',ar:'انتظر قليلًا قبل المحاولة مجددًا.',es:'Espera antes de reintentar.',de:'Warte vor dem nächsten Versuch.', 'zh-cn':'请稍后再试。','zh-tw':'請稍後再試。'};
const words=locale=>translations[locale.toLowerCase()]||translations[locale.split('-')[0].toLowerCase()]||translations.en;
const iconType=kind=>({product:'bag',service:'layers',article:'book',guide:'book',case:'external'})[kind]||'arrow';
const kindColor=kind=>({product:'#20a58b',service:'#a275cd',article:'#9696a0',case:'#398ed6',guide:'#9696a0'})[kind]||'#9696a0';
const make=(tag,cls,value)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=value;return node;};
function icon(name){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',icons[name]||icons.arrow);svg.append(p);return svg;}
function img(item){const node=make('img');node.src=item.image.url;node.alt=item.image.alt;node.loading='lazy';node.decoding='async';return node;}
function actionPill(label,{primary=true,kind='arrow',href,click}={}){
  const n=make(href?'a':'button',primary?'entry-store market-glass-surface':'entry-contact');if(href)n.href=href;else n.type='button';
  if(primary){const wrap=make('span','entry-store-icon');wrap.append(icon(kind));n.append(wrap,make('span','kai-action-label',label));const stars=make('span','entry-starfield');stars.setAttribute('aria-hidden','true');
    [[12,18,4,-.6],[32,76,3,-.2],[51,25,4,-.7],[72,73,3,-.5],[87,21,4,-.9],[94,55,2,-.1]].forEach(([x,y,size,delay])=>{const i=make('i');i.style.setProperty('--x',x+'%');i.style.setProperty('--y',y+'%');i.style.setProperty('--size',size+'px');i.style.setProperty('--delay',delay+'s');stars.append(i);});n.append(stars);
  }else n.textContent=label;
  if(click)n.addEventListener('click',click);return n;
}
function actionsRow(...nodes){const row=make('div','kai-actions');row.append(...nodes.filter(Boolean));return row;}
function notice(value,type='info'){const n=make('div','kai-notice');n.append(icon(type),make('span','',value));return n;}
function titleBlock(card){const n=make('div','kai-card-content');if(card.meta||card.subtitle)n.append(make('div','kai-card-meta',card.meta||card.subtitle));n.append(make('h3','',card.title));if(card.description)n.append(make('p','',card.description));return n;}
function priceNode(price,language){if(!price)return null;const node=make('div','kai-price');node.append(make('small','',words(language).from+' '),document.createTextNode('USD '+new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(price.starting)));return node;}
function linkLabel(item,w){return w[item.kind==='product'?'view':item.kind==='guide'?'article':item.kind]||w.details;}
function coverItem(item,card,w,language){
  const cover=make('div','kai-cover '+item.kind);
  if(item.image)cover.append(img(item));else cover.append(icon(iconType(item.kind)));
  if(item.id==='product:workflow-inbox-classifier'&&item.image){
    const labels={
      en:['EMAIL WORKFLOW','From inbox','to labels.','3-step automation'],
      fa:['گردش‌کار ایمیل','از صندوق ورودی','تا برچسب‌ها.','اتوماسیون سه‌مرحله‌ای'],
      ar:['سير عمل البريد','من الوارد','إلى التصنيفات.','أتمتة من 3 خطوات'],
      es:['FLUJO DE CORREO','De bandeja de entrada','a etiquetas.','Automatización en 3 pasos'],
      de:['E-MAIL-WORKFLOW','Vom Posteingang','zu Labels.','3-Schritte-Automation'],
      'zh-cn':['邮件工作流','从收件箱','到标签。','三步自动化'],
      'zh-tw':['郵件工作流程','從收件匣','到標籤。','三步自動化']
    };
    const copy=labels[language.toLowerCase()]||labels[language.split('-')[0].toLowerCase()]||labels.en;
    const note=make('div','kai-workflow-note');note.append(make('span','',copy[0]));
    const title=make('b');title.append(document.createTextNode(copy[1]),document.createElement('br'),document.createTextNode(copy[2]));note.append(title,make('small','',copy[3]));cover.append(note);cover.classList.add('illustrated');
  }
  const label=make('span','kai-cover-label'),dot=make('i');dot.style.setProperty('--kai-cat',kindColor(item.kind));label.append(dot,make('span','',card.subtitle||item.meta||item.kind));cover.append(label);
  const content=make('div','kai-card-content');if(card.meta)content.append(make('div','kai-card-meta',card.meta));content.append(make('h3','',item.title));if(item.description||card.description)content.append(make('p','',item.description||card.description));const p=priceNode(item.price,language);if(p)content.append(p);return {cover,content};
}
function mediaRow(item,language){
  const row=make('a','kai-media-row');row.href=item.url;if(item.image)row.append(img(item));else{const placeholder=make('span','kai-media-icon');placeholder.append(icon(iconType(item.kind)));row.append(placeholder);}
  const detail=make('span','kai-media-detail');detail.append(make('b','',item.title));if(item.meta||item.description)detail.append(make('small','',item.meta||item.description));row.append(detail);
  if(item.price)row.append(make('span','kai-cost','USD '+new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(item.price.starting)));return row;
}
function statusCard(kind,title,desc){const n=make('div','kai-status '+kind);n.setAttribute('role','status');const mark=make('span','kai-status-mark');mark.append(icon(kind==='pending'?'loader':kind==='success'?'check':'alert'));const b=make('div','kai-status-body');b.append(make('h4','',title),make('p','',desc));n.append(mark,b);return {node:n,body:b};}
function choiceGroup(card,selected,onSelect,mode){
  const box=make('div',mode==='plan'?'kai-choices':'kai-chips');
  for(const c of card.choices){const b=make('button',mode==='plan'?'kai-choice':'kai-chip');b.type='button';b.setAttribute('aria-pressed',String(c.id===selected));
    if(mode==='plan'){const desc=make('span');desc.append(make('b','',c.label));if(c.description)desc.append(make('small','',c.description));b.append(desc,c.id===selected?icon('check'):make('i'));}
    else b.textContent=c.label;
    b.addEventListener('click',()=>{onSelect(c.id);for(const button of box.querySelectorAll('button')){const active=button===b;button.setAttribute('aria-pressed',String(active));if(mode==='plan'){button.lastElementChild.remove();button.append(active?icon('check'):make('i'));}}});box.append(b);
  }return box;
}
function lensGroup(choices,selected,onSelect,ariaLabel){
  const track=make('div','kai-connect-switch');track.setAttribute('role','tablist');if(ariaLabel)track.setAttribute('aria-label',ariaLabel);const lens=make('span','connect-lens');lens.setAttribute('aria-hidden','true');track.append(lens);
  const tabs=choices.map(c=>{const b=make('button','',c.label);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(c.id===selected));b.tabIndex=c.id===selected?0:-1;track.append(b);return b;});
  queueMicrotask(()=>{if(!track.isConnected)return;const mounted=mountConnectSwitchLens(track,()=>tabs.find(t=>t.getAttribute('aria-selected')==='true'));const change=index=>{const previous=mounted.bounds();tabs.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1;});onSelect(choices[index].id);mounted.position(previous);};tabs.forEach((b,i)=>{b.addEventListener('click',()=>change(i));b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const rtl=getComputedStyle(track).direction==='rtl';const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?(rtl?-1:1):(rtl?1:-1))+tabs.length)%tabs.length;change(next);tabs[next].focus();});});mounted.position();});
  return track;
}
function sourceDisclosure(sources,w){
  const box=make('div','kai-references'),trigger=make('button','kai-refs-trigger');trigger.type='button';trigger.setAttribute('aria-expanded','false');trigger.append(icon('book'),make('span','',w.sources+' · '+sources.length),icon('chev'));
  const body=make('div','kai-refs-body'),inner=make('div','kai-refs-inner');body.inert=true;for(const s of sources){const a=make('a','kai-sourceitem');a.href=s.url;const mark=make('span','kai-source-icon');mark.append(icon(iconType(s.kind)));const d=make('span','kai-media-detail');d.append(make('b','',s.title),make('small','',w.sourceDetail));a.append(mark,d,icon('external'));inner.append(a);}body.append(inner);box.append(trigger,body);
  trigger.addEventListener('click',()=>{const open=trigger.getAttribute('aria-expanded')!=='true';trigger.setAttribute('aria-expanded',String(open));body.inert=!open;box.toggleAttribute('data-open',open);});return box;
}
function carousel(card,w){
  const frame=make('div','kai-carousel');frame.tabIndex=0;frame.setAttribute('role','group');frame.setAttribute('aria-label',card.title);
  const strip=make('div','kai-carousel-strip');const items=card.items.map(item=>{const slide=make('div','kai-carousel-slide');if(item.image)slide.append(img(item));else slide.append(icon(iconType(item.kind)));return slide;});strip.append(...items);frame.append(strip);
  const detail=make('div','kai-carousel-detail'),name=make('span'),counter=make('span','kai-counter'),prev=make('button','kai-carousel-btn'),next=make('button','kai-carousel-btn');prev.type=next.type='button';prev.setAttribute('aria-label',w.previous);next.setAttribute('aria-label',w.forward);prev.append(icon('arrow'));next.append(icon('arrow'));const dots=make('div','kai-carousel-dots');const nav=make('span','kai-carousel-nav');nav.append(prev,dots,next);detail.append(name,nav);const link=actionPill(w.details,{kind:'external',href:card.items[0].url});const linkLabelNode=link.querySelector('.kai-action-label');let index=0,start=0,offset=0,drag=false;
  function set(i,animate=true){index=Math.max(0,Math.min(card.items.length-1,i));const rtl=getComputedStyle(frame).direction==='rtl';const step=items[0].offsetWidth+8;strip.style.transition=animate?'':'none';strip.style.transform='translateX('+((rtl?1:-1)*index*step)+'px)';name.textContent=card.items[index].title;counter.textContent=(index+1)+' / '+card.items.length;counter.setAttribute('aria-live','polite');link.href=card.items[index].url;linkLabelNode.textContent=linkLabel(card.items[index],w);prev.disabled=index===0;next.disabled=index===card.items.length-1;dots.replaceChildren(...card.items.map((_,i)=>make('i',i===index?'active':'')));items.forEach((el,i)=>el.setAttribute('aria-hidden',String(i!==index)));}
  frame.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag=true;start=e.clientX;offset=0;frame.setPointerCapture(e.pointerId);strip.style.transition='none';});
  frame.addEventListener('pointermove',e=>{if(!drag)return;offset=e.clientX-start;const step=items[0].offsetWidth+8,rtl=getComputedStyle(frame).direction==='rtl';strip.style.transform='translateX('+((rtl?1:-1)*index*step+offset)+'px)';});
  function release(e){if(!drag)return;drag=false;const rtl=getComputedStyle(frame).direction==='rtl';if(Math.abs(offset)>40)set(index+(offset>0?(rtl?1:-1):(rtl?-1:1)));else set(index);}
  frame.addEventListener('pointerup',release);frame.addEventListener('pointercancel',()=>{drag=false;set(index);});prev.onclick=()=>set(index-1);next.onclick=()=>set(index+1);
  frame.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const rtl=getComputedStyle(frame).direction==='rtl';set(e.key==='Home'?0:e.key==='End'?card.items.length-1:index+(e.key==='ArrowRight'?(rtl?-1:1):(rtl?1:-1)));});
  queueMicrotask(()=>set(0,false));return {frame,detail,link,counter};
}
function projectForm(card,w,env,node){
  let values=Object.create(null),step=1;
  const form=make('form','kai-project-form');form.noValidate=true;
  const heading=make('div','kai-card-meta'),progress=make('span','kai-progress'),stage=make('div','kai-form-stage'),buttons=make('div','kai-form-buttons');heading.append(make('span','kai-step'),progress);form.append(heading,stage,buttons);node.append(form);
  function fieldNode(f){const wrap=make('div','kai-form-field'),label=make('label','',f.label),id='kai-field-'+card.id+'-'+f.key+'-'+Math.random().toString(36).slice(2,8);label.htmlFor=id;let input;
    if(f.kind==='select'){input=make('select','kai-field');const blank=make('option','',w.select);blank.value='';input.append(blank);f.options.forEach(c=>{const o=make('option','',c.label);o.value=c.id;input.append(o);});}
    else {input=make(f.kind==='textarea'||f.key==='goal'?'textarea':'input','kai-field');if(input.tagName==='INPUT')input.type=f.kind==='number'?'number':'text';input.maxLength=500;input.placeholder=f.placeholder||'';if(input.tagName==='TEXTAREA')input.rows=3;}
    input.id=id;input.name=f.key;input.required=f.required;input.value=values[f.key]||'';const error=make('span','kai-validation-error');error.id=id+'-error';input.setAttribute('aria-describedby',error.id);wrap.append(label,input,error);
    input.addEventListener('input',()=>{values[f.key]=input.value;input.removeAttribute('aria-invalid');error.textContent='';});return wrap;
  }
  function render(){heading.firstElementChild.textContent=card.meta?card.meta+' · '+step+' / 2':step+' / 2';progress.replaceChildren(make('i','on'),make('i',step===2?'on':''));stage.replaceChildren();buttons.replaceChildren();
    if(step===1){const fields=make('div','kai-fields');card.fields.forEach(f=>{const wrap=fieldNode(f);if(f.key==='goal'||f.key==='service')wrap.classList.add('wide');fields.append(wrap);});stage.append(fields);if(card.fields.some(f=>f.key==='goal'))stage.append(notice(w.private,'shield'));buttons.append(actionsRow(actionPill(w.next,{click:()=>{if(!validate())return;step=2;render();stage.querySelector('h3')?.focus();}})));}
    else {const title=make('h3','',w.review);title.tabIndex=-1;const summary=make('div','kai-summary');for(const f of card.fields){if(!values[f.key])continue;const row=make('div');const label=f.options.find(x=>x.id===values[f.key])?.label||values[f.key];row.append(make('span','',f.label),make('b','',label));summary.append(row);}stage.append(title,summary,notice(w.draft,'shield'));const confirm=card.actions.find(a=>a.kind==='confirm')||card.actions.find(a=>a.id==='confirm-project');buttons.append(actionsRow(actionPill(w.edit,{primary:false,click:()=>{step=1;render();stage.querySelector('input,select,textarea')?.focus();}}),confirm?actionPill(confirm.label||w.confirm,{kind:'check',click:()=>{const safe={};for(const f of card.fields)if(f.kind==='select'&&f.key!=='goal'&&f.options.some(x=>x.id===values[f.key]))safe[f.key]=values[f.key];env.perform(card,confirm,safe,true,node);}}):null));}
    stage.animate?.([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:300,easing:'cubic-bezier(.22,.85,.2,1)'});
  }
  function validate(){let valid=true,first;for(const input of form.querySelectorAll('.kai-field')){if(input.required&&!input.value.trim()){input.setAttribute('aria-invalid','true');input.nextElementSibling.textContent=w.required;valid=false;first??=input;}values[input.name]=input.value;}first?.focus();return valid;}
  form.addEventListener('submit',e=>{e.preventDefault();if(step===1&&validate()){step=2;render();}});render();
}
export function renderKaiCards(cards,env){
  const group=make('div','kai-card-group'),w=words(env.locale||'en-US');
  function renderedAction(card,a,node,values={},confirmation=false){
    if(!a)return null;
    const target=card.items.find(x=>x.id===a.itemId);
    if(a.kind==='open'){const href=a.url||target?.url;return href?actionPill(a.label,{kind:iconType(target?.kind),href}):null;}
    return actionPill(a.label,{kind:a.kind==='confirm'?'check':'arrow',click:()=>perform(card,a,values,confirmation,node)});
  }
  const perform=async(card,action,values,confirmation,node)=>{
    if(node.dataset.pending==='true'||node.dataset.completed==='true')return;
    node.dataset.pending='true';
    const controls=[...node.querySelectorAll('button,input,select,textarea')].filter(x=>!x.disabled);controls.forEach(x=>x.disabled=true);
    let previous=node.querySelector('.kai-action-state');previous?.remove();
    const pending=statusCard('pending',w.pending,w.draft);pending.node.classList.add('kai-action-state');node.append(pending.node);
    const answer=await env.action(card.id,action.id,action.itemId||'',values,confirmation).catch(()=>({error:'unavailable'}));
    if(!node.isConnected)return;
    node.dataset.pending='false';pending.node.remove();controls.forEach(x=>x.disabled=false);
    if(answer?.error){const err=statusCard('error',w.error,answer.error==='limited'?(quotaText[env.locale.toLowerCase()]||quotaText[env.locale.split('-')[0].toLowerCase()]||quotaText.en):w.draft);err.node.classList.add('kai-action-state');const retry=actionPill(w.retry,{primary:false,click:()=>perform(card,action,values,confirmation,node)});if(answer.error==='limited'){retry.disabled=true;setTimeout(()=>{if(retry.isConnected)retry.disabled=false;},Math.max(1,Math.min(3600,answer.retryAfter||30))*1000);}err.body.append(retry);node.append(err.node);return;}
    if(answer?.navigation&&confirmation){const url=safeKaiDestination(answer.navigation.url,{request:true});if(url){node.dataset.completed='true';controls.forEach(x=>x.disabled=true);const done=statusCard('success',w.ready,w.readyText);done.node.classList.add('kai-action-state');done.body.append(actionPill(text(answer.navigation.label,100)||w.open,{kind:'external',href:url}));node.append(done.node);return;}}
    env.reply(answer);
  };
  const localEnv={...env,perform};
  for(const card of cards){
    const node=make('article','kai-card '+card.type);node.dataset.cardId=card.id;node.dataset.cardType=card.type;node.setAttribute('aria-label',card.title);
    const item=card.items[0];
    if(['product','service','article','case'].includes(card.type)&&item){
      const {cover,content}=coverItem(item,card,w,env.locale);node.append(cover,content);
      const direct=card.actions.find(a=>a.kind==='open'&&(!a.itemId||a.itemId===item.id));
      const primary=actionPill(direct?.label||linkLabel(item,w),{kind:iconType(item.kind),href:direct?.url||item.url});
      const second=card.actions.find(a=>a!==direct&&a.kind!=='confirm');
      const secondary=second?renderedAction(card,second,node):null;
      if(secondary)secondary.classList.add('secondary-action');
      content.append(actionsRow(secondary,primary));if(card.disclaimer)content.append(notice(card.disclaimer));
    }else if(card.type==='carousel'&&card.items.length){
      const title=titleBlock(card),{frame,detail,link,counter}=carousel(card,w);node.append(title);node.append(counter,frame,detail,actionsRow(link));
    }else if(card.type==='sources'){
      node.append(titleBlock(card));const refs=card.items.length?card.items:env.citations||[];if(refs.length)node.append(sourceDisclosure(refs,w));if(card.actions.length)node.append(actionsRow(...card.actions.map(a=>renderedAction(card,a,node))));
    }else if(card.type==='actions'){
      const chips=make('div','kai-chips');for(const a of card.actions){const b=renderedAction(card,a,node);if(b){b.classList.add('kai-chip');b.classList.remove('entry-store','market-glass-surface','entry-contact');chips.append(b);}}node.append(chips);
    }else if(card.type==='filter'||card.type==='plan'){
      node.append(titleBlock(card));let selected=card.selected||card.choices[0]?.id||'';const initial=selected;
      const choose=value=>{selected=value;if(card.type==='filter')node.querySelectorAll('.kai-media-row').forEach(row=>row.hidden=value!==initial);};
      const useLens=card.type==='filter'&&card.choices.length<=3&&card.choices.every(x=>['products','services','journal'].includes(x.id));
      if(card.choices.length)node.append(useLens?lensGroup(card.choices,selected,choose):choiceGroup(card,selected,choose,card.type==='plan'?'plan':'filter'));
      card.items.forEach(i=>node.append(mediaRow(i,env.locale)));
      if(card.disclaimer)node.append(notice(card.disclaimer));
      const act=card.actions.find(a=>a.kind==='filter'||a.kind==='continue'||a.kind==='review');
      if(act)node.append(actionsRow(actionPill(act.label,{click:()=>{if(selected)perform(card,act,{[card.type==='plan'?'plan':'category']:selected},false,node);}})));
    }else if(card.type==='projectBrief'){
      node.append(titleBlock(card));projectForm(card,w,localEnv,node);
    }else if(card.type==='orderReview'||card.type==='confirmation'){
      node.append(titleBlock(card));const summary=make('div','kai-summary');
      card.rows.forEach(r=>{const row=make('div');row.append(make('span','',r.label),make('b','',r.values.join(' · ')));summary.append(row);});if(!card.rows.length)card.items.forEach(i=>summary.append(mediaRow(i,env.locale)));node.append(summary,notice(card.disclaimer||w.draft,'shield'));
      const confirm=card.actions.find(a=>a.kind==='confirm'),edit=card.actions.find(a=>a.kind==='review'||a.kind==='continue');
      if(card.type==='orderReview'&&confirm){const review=actionPill(edit?.label||w.edit,{primary:false,click:()=>{if(edit)perform(card,edit,{},false,node);else env.focusInput();}});node.append(actionsRow(review,actionPill(confirm.label||w.confirm,{kind:'check',click:()=>perform(card,confirm,{},true,node)})));}
      else if(card.type==='confirmation')card.actions.filter(a=>a.kind==='open').forEach(a=>node.append(actionsRow(renderedAction(card,a,node))));
    }else if(card.type==='connect'){
      // Contextual, one-per-session invitation; no action request and no automatic navigation.
      const cc=connectCopy(env.locale||'en-US');
      const eyebrow=make('div','kai-connect-eyebrow'),dot=make('i','kai-connect-dot');dot.setAttribute('aria-hidden','true');eyebrow.append(dot,make('span','',card.meta||cc.eyebrow));
      const intro=make('div','kai-connect-intro'),mascot=make('img');mascot.src='/design-system/cloud-companions/assets/kai.webp';mascot.alt='';const title=make('div');title.append(make('h3','',card.title));if(card.description||card.subtitle)title.append(make('p','',card.description||card.subtitle));intro.append(mascot,title);
      const selected=card.selected||card.choices[0].id,option=make('p','kai-connect-optioncopy',card.choices.find(c=>c.id===selected)?.description||'');
      const first=card.actions.find(a=>a.value===selected);const primary=actionPill(first.label||cc.open,{kind:'arrow',href:first.url});
      const primaryLabel=primary.querySelector('.kai-action-label');
      const change=id=>{const choice=card.choices.find(c=>c.id===id),a=card.actions.find(a=>a.value===id);if(!choice||!a)return;option.textContent=choice.description||'';primary.href=a.url;primaryLabel.textContent=a.label||cc.open;};
      const lens=lensGroup(card.choices,selected,change,cc.type);const region=make('div','kai-connect-stateframe');region.append(lens,option);
      const keep=actionPill(w.keep,{primary:false,click:()=>{env.dismiss?.(card.id);node.remove();if(!group.children.length){const row=group.parentElement;group.remove();row?.classList.remove('has-kai-cards');}env.focusInput();}});
      const trust=make('div','kai-connect-trust');trust.append(icon('shield'),make('span','',card.disclaimer||cc.trust));node.append(eyebrow,intro,region,actionsRow(primary,keep),trust);
    }else if(card.type==='handoff'){
      const invite=make('div','kai-invite'),mascot=make('img');mascot.src='/design-system/cloud-companions/assets/kai.webp';mascot.alt='';invite.append(mascot);node.append(invite,titleBlock(card),notice(card.disclaimer||w.draft,'mail'));const a=card.actions.find(x=>x.kind==='open');if(a)node.append(actionsRow(actionPill(w.keep,{primary:false,click:()=>env.focusInput()}),renderedAction(card,a,node)));
    }else if(['recommendation','comparison'].includes(card.type)){
      node.append(titleBlock(card));card.items.forEach(i=>node.append(mediaRow(i,env.locale)));if(card.rows.length){const table=make('div','kai-summary');card.rows.forEach(r=>{const line=make('div');line.append(make('span','',r.label),make('b','',r.values.join(' · ')));table.append(line);});node.append(table);}if(card.disclaimer)node.append(notice(card.disclaimer));node.append(actionsRow(...card.actions.map(a=>renderedAction(card,a,node))));
    }else continue;
    group.append(node);
  }
  return group;
}
