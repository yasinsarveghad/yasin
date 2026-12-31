import {normalizeInput,say,response} from '../cms-worker/kai-protocol.mjs';
import {normalizeAction,marketOf,marketExcerpt,SERVICES,PLANS,CATEGORIES,STAGES,TIMELINES,validateCards,safeCardURL} from '../cms-worker/kai-card-protocol.mjs';
import {retrieveKaiKnowledge,getKaiCatalogItem,getKaiCatalogItems} from './knowledge.mjs';
const ROOT='https://helloyasin.com';
const text=(v,n)=>Array.from(String(v??'')).slice(0,n).join('');
const copy={
 en:{products:'Products',services:'Services',journal:'Journal',work:'Case studies',categories:'Explore by category',recommend:'Recommended public options',compare:'Compare these options',sources:'Official sources',project:'Plan your project',plans:'Choose your plan',review:'Review your project request',ready:'Your draft is ready',contact:'Talk to Yasin',draft:'Nothing is sent or paid in Kai. Review and submit using the official site form.',scope:'Starting estimate only; final scope, price, hosting and third-party costs confirmed separately.',open:'Open',order:'Review request',next:'Continue',confirm:'Confirm and prepare',edit:'Edit selection',see:'See results',choose:'Choose an option',category:'Category',price:'Starting estimate (USD)',description:'Public scope',service:'Service',stage:'Project stage',timeline:'Timeline',goal:'Project goal',essential:'Essential',professional:'Professional',custom:'Custom',exploring:'Exploring',planning:'Planning',readyStage:'Ready to start',flexible:'Flexible',soon:'Soon',fixed:'Fixed deadline',website:'Websites',agent:'AI agents',automation:'Automation',platform:'Platforms',standard:'Standard implementation',customMode:'Customized implementation',nextStep:'Next step',form:'Open official request form',reviewText:'Choose and review your project requirements. Only the service and plan carry into the official form; add the project details there before sending.',noPrice:'By scope',select:'Select a service or plan.'},
 fa:{products:'محصولات',services:'خدمات',journal:'ژورنال',work:'نمونه‌کارها',categories:'جستجو بر اساس دسته',recommend:'گزینه‌های پیشنهادی',compare:'مقایسه گزینه‌ها',sources:'منابع رسمی',project:'برنامه‌ریزی پروژه شما',plans:'انتخاب پلن',review:'بررسی درخواست پروژه',ready:'پیش‌نویس آماده است',contact:'گفتگو با یاسین',draft:'در کای چیزی ارسال یا پرداخت نمی‌شود. فرم رسمی سایت را بررسی و تکمیل کنید.',scope:'فقط برآورد اولیه؛ محدوده، مبلغ نهایی، هاست و هزینه‌های ابزار جداگانه تأیید می‌شوند.',open:'مشاهده',order:'بررسی درخواست',next:'ادامه',confirm:'تأیید و آماده‌سازی',edit:'ویرایش انتخاب',see:'مشاهده نتیجه',choose:'انتخاب گزینه',category:'دسته',price:'برآورد اولیه (دلار)',description:'محدوده عمومی',service:'خدمت',stage:'مرحله پروژه',timeline:'زمان‌بندی',goal:'هدف پروژه',essential:'پایه',professional:'حرفه‌ای',custom:'سفارشی',exploring:'در حال بررسی',planning:'برنامه‌ریزی',readyStage:'آماده شروع',flexible:'انعطاف‌پذیر',soon:'به‌زودی',fixed:'زمان قطعی',website:'وب‌سایت‌ها',agent:'ایجنت هوش مصنوعی',automation:'اتوماسیون',platform:'پلتفرم‌ها',standard:'پیاده‌سازی استاندارد',customMode:'پیاده‌سازی سفارشی',nextStep:'مرحله بعدی',form:'باز کردن فرم رسمی درخواست',reviewText:'نیازهای پروژه را انتخاب و بررسی کنید. فقط خدمت و پلن به فرم رسمی منتقل می‌شوند؛ جزئیات پروژه را قبل از ارسال در آنجا وارد کنید.',noPrice:'بر اساس محدوده',select:'خدمت یا پلن را انتخاب کنید.'},
 ar:{products:'المنتجات',services:'الخدمات',journal:'المقالات',work:'دراسات الحالة',categories:'تصفح حسب الفئة',recommend:'خيارات مقترحة',compare:'قارن الخيارات',sources:'المصادر الرسمية',project:'خطط لمشروعك',plans:'اختر الخطة',review:'راجع طلب المشروع',ready:'المسودة جاهزة',contact:'تواصل مع ياسين',draft:'لم يتم إرسال أو دفع أي شيء في كاي.',scope:'السعر والنطاق النهائيان يؤكدان بشكل منفصل.',open:'عرض',order:'مراجعة الطلب',next:'متابعة',confirm:'تأكيد وإعداد',edit:'تعديل',see:'عرض النتائج',choose:'اختر خيارًا',category:'الفئة',price:'سعر مبدئي (USD)',description:'النطاق',service:'الخدمة',stage:'مرحلة المشروع',timeline:'الوقت',goal:'الهدف',essential:'أساسية',professional:'احترافية',custom:'مخصصة',exploring:'استكشاف',planning:'تخطيط',readyStage:'جاهز',flexible:'مرن',soon:'قريبًا',fixed:'موعد محدد',website:'مواقع الويب',agent:'وكلاء الذكاء الاصطناعي',automation:'الأتمتة',platform:'المنصات',standard:'تنفيذ قياسي',customMode:'تنفيذ مخصص',nextStep:'التالي',form:'افتح نموذج الطلب',noPrice:'حسب النطاق'},
 es:{products:'Productos',services:'Servicios',journal:'Artículos',work:'Casos',categories:'Explorar por categoría',recommend:'Opciones recomendadas',compare:'Comparar opciones',sources:'Fuentes oficiales',project:'Planifica tu proyecto',plans:'Elige un plan',review:'Revisa tu solicitud',ready:'Borrador listo',contact:'Contacta a Yasin',draft:'No se envía ni paga nada en Kai.',scope:'El alcance y precio final se confirman por separado.',open:'Ver',order:'Revisar solicitud',next:'Continuar',confirm:'Confirmar y preparar',edit:'Editar',see:'Ver resultados',choose:'Elige una opción',category:'Categoría',price:'Precio inicial (USD)',service:'Servicio',stage:'Etapa',timeline:'Plazo',goal:'Objetivo',essential:'Esencial',professional:'Profesional',custom:'Personalizado',exploring:'Exploración',planning:'Planificación',readyStage:'Listo',flexible:'Flexible',soon:'Pronto',fixed:'Plazo fijo',website:'Sitios web',agent:'Agentes de IA',automation:'Automatización',platform:'Plataformas',standard:'Implementación estándar',customMode:'Implementación personalizada',nextStep:'Siguiente paso',form:'Abrir formulario oficial',noPrice:'Según alcance'},
 de:{products:'Produkte',services:'Services',journal:'Artikel',work:'Fallstudien',categories:'Nach Kategorie entdecken',recommend:'Empfohlene Optionen',compare:'Optionen vergleichen',sources:'Offizielle Quellen',project:'Plane dein Projekt',plans:'Plan auswählen',review:'Anfrage prüfen',ready:'Entwurf bereit',contact:'Yasin kontaktieren',draft:'In Kai wird nichts gesendet oder bezahlt.',scope:'Endgültiger Umfang und Preis werden separat bestätigt.',open:'Ansehen',order:'Anfrage prüfen',next:'Weiter',confirm:'Bestätigen und vorbereiten',edit:'Ändern',see:'Ergebnisse ansehen',choose:'Option auswählen',category:'Kategorie',price:'Startpreis (USD)',service:'Service',stage:'Projektphase',timeline:'Zeitplan',goal:'Ziel',essential:'Essential',professional:'Professional',custom:'Individuell',exploring:'Erkunden',planning:'Planung',readyStage:'Startbereit',flexible:'Flexibel',soon:'Bald',fixed:'Fester Termin',website:'Websites',agent:'KI-Agenten',automation:'Automatisierung',platform:'Plattformen',standard:'Standardimplementierung',customMode:'Individuelle Implementierung',nextStep:'Nächster Schritt',form:'Offizielles Formular öffnen',noPrice:'Nach Umfang'},
 'zh-cn':{products:'产品',services:'服务',journal:'文章',work:'案例',categories:'按类别浏览',recommend:'推荐选项',compare:'比较选项',sources:'官方来源',project:'规划项目',plans:'选择方案',review:'检查请求',ready:'草稿已准备',contact:'联系 Yasin',draft:'Kai 不会发送请求或付款。',scope:'最终范围与价格另行确认。',open:'查看',order:'检查请求',next:'继续',confirm:'确认并准备',edit:'编辑',see:'查看结果',choose:'选择选项',category:'类别',price:'起始估价 (USD)',service:'服务',stage:'项目阶段',timeline:'时间表',goal:'目标',essential:'基础',professional:'专业',custom:'定制',exploring:'探索',planning:'规划',readyStage:'准备开始',flexible:'灵活',soon:'尽快',fixed:'固定期限',website:'网站',agent:'AI 代理',automation:'自动化',platform:'平台',standard:'标准实施',customMode:'定制实施',nextStep:'下一步',form:'打开官方申请表',noPrice:'按范围'},
 'zh-tw':{products:'產品',services:'服務',journal:'文章',work:'案例',categories:'依類別瀏覽',recommend:'推薦選項',compare:'比較選項',sources:'官方來源',project:'規劃專案',plans:'選擇方案',review:'檢查請求',ready:'草稿已準備',contact:'聯絡 Yasin',draft:'Kai 不會送出請求或付款。',scope:'最終範圍與價格另行確認。',open:'查看',order:'檢查請求',next:'繼續',confirm:'確認並準備',edit:'編輯',see:'查看結果',choose:'選擇選項',category:'類別',price:'起始估價 (USD)',service:'服務',stage:'專案階段',timeline:'時間表',goal:'目標',essential:'基礎',professional:'專業',custom:'客製',exploring:'探索',planning:'規劃',readyStage:'準備開始',flexible:'彈性',soon:'儘快',fixed:'固定期限',website:'網站',agent:'AI 代理',automation:'自動化',platform:'平台',standard:'標準實作',customMode:'客製實作',nextStep:'下一步',form:'開啟官方申請表',noPrice:'依範圍'}
};
const w=lang=>({...copy.en,...copy[lang]});
const marketPath=(lang,market)=>market||({fa:'fa-ir',ar:'ar-ae',es:'es-es',de:'de-de','zh-cn':'zh-cn','zh-tw':'zh-tw'}[lang]||'en-us');
const siteURL=(lang,market,path)=>ROOT+'/'+marketPath(lang,market)+'/'+path;
const itemKind=k=>k.startsWith('product-')?'product':k==='case-study'?'case':['service','article','guide'].includes(k)?k:'source';
const act=(id,label,kind,extra={})=>({id,label,kind,...extra});
function catalogItem(doc,market){if(!doc)return null;return {id:doc.id,kind:itemKind(doc.kind),title:text(doc.title,140),description:text(marketExcerpt(doc.excerpt,market),380),url:doc.url,meta:text(doc.niche||doc.categoryLabel||'',140),...(doc.image?{image:{url:doc.image,alt:text(doc.imageAlt,160)}}:{}),...(market==='en-us'&&doc.startingEstimate?{price:{currency:'USD',starting:doc.startingEstimate.amount,label:'Starting estimate'}}:{})};}
const cardsItems=(docs,market)=>docs.slice(0,6).map(d=>catalogItem(d,market)).filter(Boolean);
const card=(type,id,title,items=[],extra={})=>({type,id,title,items,...extra});
const pick=(id,lang)=>getKaiCatalogItem(id,lang);
const opts=(ids,t)=>ids.map(id=>({id,label:t[id]||id}));
const categories=['automation','agent','website','platform'];
function individual(doc,lang,market){const t=w(lang),i=catalogItem(doc,market);if(!i||!['product','service','article','case'].includes(i.kind))return null;const actions=[act('open-item',t.open,'open',{itemId:i.id,url:i.url})];if(i.kind==='product')actions.push(act('review-order',t.order,'review',{itemId:i.id}));if(i.kind==='service')actions.push(act('choose-plan',t.plans,'continue',{itemId:i.id}));return card(i.kind,'catalog:'+i.id.replace(':','-'),i.title,[i],{subtitle:i.meta,actions,...(i.kind==='product'?{disclaimer:t.scope}:{})});}
function sources(docs,lang,market){const t=w(lang);return card('sources','official-sources',t.sources,cardsItems(docs,market));}
function quick(lang,market){const t=w(lang);return card('actions','discovery-actions',t.categories,[],{actions:[['show-products','products','templates/'],['show-services','services','services/'],['show-journal','journal','journal/'],['show-work','work','work/']].map(([id,k,path])=>act(id,t[k],'filter'))});}
function filtered(category,lang,market){const t=w(lang);let d;if(categories.includes(category))d=getKaiCatalogItems({kind:'product',category,lang,limit:6});else d=getKaiCatalogItems({kind:({products:'product',services:'service',journal:'article',work:'case'})[category],lang,limit:6});
 if(!d.length)return [];
 const group=card('carousel','carousel-'+category,t[category]||t.products,cardsItems(d,market));
 if(categories.includes(category))return [card('filter','category-filter',t.categories,cardsItems(d.slice(0,2),market),{choices:opts(categories,t),selected:category,actions:[act('filter-category',t.see,'filter')]}),group];
 if(['products','services','journal'].includes(category))return [card('filter','browse-lens',t.categories,cardsItems(d.slice(0,2),market),{choices:opts(['products','services','journal'],t),selected:category,actions:[act('filter-category',t.see,'filter')]}),group];
 return [group,quick(lang,market)];
}
function comparison(docs,lang,market){const t=w(lang),items=cardsItems(docs,market);if(items.length<2)return null;const rows=[{label:t.category,values:docs.slice(0,6).map(d=>text(d.categoryLabel||d.category,180))}];if(market==='en-us'&&docs.some(d=>d.startingEstimate))rows.push({label:t.price,values:docs.slice(0,6).map(d=>d.startingEstimate?'USD '+d.startingEstimate.amount.toLocaleString('en-US'):t.noPrice)});return card('comparison','compare-options',t.compare,items,{rows,disclaimer:t.scope});}
function brief(lang,market,service,plan){const t=w(lang);const options=SERVICES.filter(s=>!service||s===service).map(s=>({id:s,label:text(pick('service:'+s,lang)?.title||s,100)}));return card('projectBrief','project-brief'+(plan?'-'+plan:''),t.project,[],{meta:t.project,subtitle:t[plan||'custom']+' · '+t.choose,description:t.reviewText||t.draft,fields:[{key:'service',label:t.service,kind:'select',required:true,options},{key:'stage',label:t.stage,kind:'select',required:true,options:[{id:'exploring',label:t.exploring},{id:'planning',label:t.planning},{id:'ready',label:t.readyStage}]},{key:'timeline',label:t.timeline,kind:'select',required:true,options:opts(TIMELINES,t)},{key:'goal',label:t.goal,kind:'textarea',required:true}],disclaimer:t.draft,actions:[act('confirm-project',t.confirm,'confirm')]});}
function plans(doc,lang,market){const t=w(lang),i=catalogItem(doc,market);if(!i||i.kind!=='service')return null;return card('plan','service-plans',t.plans,[i],{choices:opts(PLANS,t),disclaimer:t.scope,actions:[act('select-plan',t.next,'continue',{itemId:i.id})]});}
function order(doc,lang,market,mode='standard'){const t=w(lang),i=catalogItem(doc,market);if(!i||i.kind!=='product'||!SERVICES.includes(doc.purchaseService)||!PLANS.includes(doc.purchaseTier))return null;const rows=[{label:t.products,values:[i.title]},{label:t.category,values:[mode==='custom'?t.customMode:t.standard]},{label:t.plans,values:[t[mode==='custom'?'custom':doc.purchaseTier]]}];if(i.price)rows.push({label:t.price,values:['USD '+i.price.starting.toLocaleString('en-US')]});rows.push({label:t.nextStep,values:[t.form]});return card('orderReview','order-'+mode,t.review,[i],{rows,actions:[act('review-order',t.edit,'review',{itemId:i.id}),act('confirm-order',t.confirm,'confirm',{itemId:i.id})],disclaimer:t.draft+' '+t.scope});}
function orderOptions(doc,lang,market){const t=w(lang),i=catalogItem(doc,market);return card('plan','order-scope',t.plans,[i],{choices:[{id:'standard',label:t.standard},{id:'custom',label:t.customMode}],disclaimer:t.scope,actions:[act('continue-plan',t.next,'continue',{itemId:i.id})]});}
function handoff(lang,market){const t=w(lang);return card('handoff','explicit-contact',t.contact,[],{disclaimer:t.draft,actions:[act('handoff-contact',t.contact,'open',{url:siteURL(lang,market,'contact/')})]});}
function connectInvite(lang,market){
 const copy={
 en:['Let’s discuss your project.','Choose the next step that works for you.','Quick contact','Send a short question directly to Yasin.','Project consultation','Explain your goal and explore the best next step.','Open Connect'],
 fa:['درباره پروژه‌ات صحبت کنیم.','مسیر مناسب برای گام بعدی را انتخاب کن.','ارتباط سریع','یک سوال کوتاه را مستقیماً با یاسین مطرح کن.','مشاوره پروژه','هدفت را توضیح بده تا مسیر بعدی را بررسی کنیم.','باز کردن ارتباط'],
 ar:['لنتحدث عن مشروعك.','اختر الخطوة التالية المناسبة لك.','تواصل سريع','أرسل سؤالاً قصيراً مباشرة إلى ياسين.','استشارة مشروع','اشرح هدفك واستكشف الخطوة التالية.','فتح التواصل'],
 es:['Hablemos de tu proyecto.','Elige el siguiente paso que más te convenga.','Contacto rápido','Envía una pregunta breve directamente a Yasin.','Consulta de proyecto','Explica tu objetivo y explora el siguiente paso.','Abrir contacto'],
 de:['Lass uns über dein Projekt sprechen.','Wähle den nächsten passenden Schritt.','Schnellkontakt','Stelle Yasin direkt eine kurze Frage.','Projektberatung','Beschreibe dein Ziel und finde den nächsten Schritt.','Kontakt öffnen'],
 'zh-cn':['聊聊你的项目。','选择适合你的下一步。','快速联系','直接向 Yasin 提出简短问题。','项目咨询','说明目标并探索下一步。','打开联系页面'],
 'zh-tw':['聊聊你的專案。','選擇適合你的下一步。','快速聯絡','直接向 Yasin 提出簡短問題。','專案諮詢','說明目標並探索下一步。','開啟聯絡頁面']};
 const t=copy[lang]||copy.en;return card('connect','proactive-connect',t[0],[],{description:t[1],selected:'project-consultation',choices:[{id:'quick-contact',label:t[2],description:t[3]},{id:'project-consultation',label:t[4],description:t[5]}],actions:[act('open-connect',t[6],'open',{value:'quick-contact',url:siteURL(lang,market,'contact/?mode=quick')}),act('open-connect',t[6],'open',{value:'project-consultation',url:siteURL(lang,market,'contact/?mode=project')})]});}

const productOf=(docs)=>docs.filter(d=>itemKind(d.kind)==='product');
const serviceOf=(docs)=>docs.filter(d=>d.kind==='service');
const is=(rx,s)=>rx.test(s);
function categoryOf(query){if(/(?:workflow automation|automation|workflow|اتوماسیون|گردش.?کار|automatización|automatisierung|自动化|自動化)/iu.test(query))return'automation';if(/(?:ai agents?|assistant|ایجنت|دستیار|agentes de ia|ki-agenten)/iu.test(query))return'agent';if(/(?:websites?|templates?|وب.?سایت|قالب|sitios web)/iu.test(query))return'website';if(/(?:platforms?|web apps?|پلتفرم|وب.?اپ|plataformas)/iu.test(query))return'platform';return null;}
export function cardsForQuery(raw,result){
 let input;try{input=normalizeInput(raw);}catch{return[];}
 const lang=input.language,market=marketOf(raw.market||raw.language),t=w(lang),q=input.message;
 if(!result?.ok||result.reply===say(lang,'private'))return [];
 if(typeof result.recommendedId==='string'&&['guided','answered','grounded_fallback'].includes(result.status)){
  const item=pick(result.recommendedId,lang);
  if(item&&result.citations?.some(c=>c.url===item.url))return validateCards([individual(item,lang,market)].filter(Boolean),market);
 }
 const projectIntent=/(?:start (?:a|my) project|project brief|build (?:my|a)|پروژه.*(?:شروع|بساز|درخواست)|شروع.*پروژه|planificar proyecto)/iu.test(q);
 // A privacy refusal or unsupported query never opens a commercial flow.
 const hasEvidence=Array.isArray(result.citations)&&result.citations.length>0;
 if(!hasEvidence){if(projectIntent&&/(?:project|پروژه|proyecto)/iu.test(q))return validateCards([connectInvite(lang,market)],market);return /^(?:hello|hi|hey|سلام|درود|hola|hallo|你好|您好|مرحبا)[\s!?.؟。]*$/iu.test(q)?validateCards([quick(lang,market)],market):[];}
 const docs=retrieveKaiKnowledge({query:q,lang,limit:5,history:input.history}).map(d=>pick(d.id,lang)).filter(Boolean);
 const products=productOf(docs),services=serviceOf(docs);
 if(/(?:talk to (?:yasin|a human|someone)|contact yasin|human support|تماس با یاسین|با یاسین صحبت|با انسان صحبت|hablar con yasin|mit yasin sprechen)/iu.test(q))return validateCards([handoff(lang,market)],market);
 if(/(?:compare|versus|\bvs\b|مقایسه|تفاوت|comparar|vergleichen|比较|比較)/iu.test(q)&&products.length>=2)return validateCards([comparison(products.slice(0,3),lang,market),sources(docs,lang,market)].filter(Boolean),market);
 if(/(?:order|buy|purchase|سفارش|خرید|pedir|comprar|bestellen|购买|購買)/iu.test(q)&&products.length&&q.toLowerCase().includes(products[0].title.toLowerCase()))return validateCards([order(products[0],lang,market),sources(docs,lang,market)].filter(Boolean),market);
 if(projectIntent)return validateCards([brief(lang,market,services.length===1?services[0].id.split(':')[1]:null),connectInvite(lang,market)],market);
 if(/(?:plan|tier|پلن|تعرفه|套餐|方案)/iu.test(q)&&services.length===1)return validateCards([plans(services[0],lang,market),sources(docs,lang,market)].filter(Boolean),market);
 if(/(?:show|browse|explore|list|what products|محصولات.*(?:بده|ببین|نشون)|لیست|نمایش|عرض|ver productos|zeige)/iu.test(q)){
 const category=categoryOf(q);if(category)return validateCards(filtered(category,lang,market),market);
 if(/(?:products|محصولات|productos)/iu.test(q))return validateCards(filtered('products',lang,market),market);
 }
 const specific=docs.filter(d=>['product','service','article','case'].includes(itemKind(d.kind)));
 if(/(?:recommend|best|suggest|پیشنهاد|بهترین|recomiend|empfehl)/iu.test(q)&&specific.length>1)return validateCards([card('recommendation','recommended-options',t.recommend,cardsItems(specific.slice(0,3),market),{disclaimer:t.scope}),sources(docs,lang,market)],market);
 const first=specific[0];return validateCards([first&&individual(first,lang,market),sources(docs,lang,market)].filter(Boolean),market);
}
function ok(lang,market,reply,cards=[],navigation){return {...response(lang,'guided',reply),cards:validateCards(cards,market),...(navigation?{navigation}:{})};}
function invalid(lang='en'){return response(lang,'invalid',say(lang,'invalid'));}
function requestDestination(lang,market,service,plan,doc,mode){if(!SERVICES.includes(service)||!PLANS.includes(plan))return null;const url=new URL(siteURL(lang,market,'services/request/'));url.searchParams.set('service',service);url.searchParams.set('plan',plan);if(doc){url.searchParams.set('offer',doc.id.split(':')[1]);url.searchParams.set('offerName',text(doc.title,140));url.searchParams.set('offerMode',mode);}return safeCardURL(url.href,{request:true});}
export function handleKaiAction(raw){
 let a;try{a=normalizeAction(raw);}catch{return invalid();}
 const {actionId:id,cardId,itemId,values,language:lang,market,confirmation}=a,t=w(lang);
 const doc=itemId?pick(itemId,lang):null;
 if(itemId&&!doc)return invalid(lang);
 if(['show-products','show-services','show-journal','show-work'].includes(id)){const category=id.slice(5);return ok(lang,market,t[category],filtered(category,lang,market));}
 if(id==='filter-category'||id==='open-category'){if(!CATEGORIES.includes(values.category))return invalid(lang);return ok(lang,market,t.see,filtered(values.category,lang,market));}
 if(id==='ask-about-item'||id==='open-item'||id==='open-source'){if(!doc)return invalid(lang);const i=individual(doc,lang,market);return ok(lang,market,doc.title,i?[i]:[sources([doc],lang,market)]);}
 if(id==='compare-items'){if(!doc)return invalid(lang);const candidate=getKaiCatalogItems({kind:itemKind(doc.kind),category:doc.category,lang,limit:3}).filter(d=>d.id!==doc.id);const c=comparison([doc,...candidate].slice(0,3),lang,market);return c?ok(lang,market,t.compare,[c]):invalid(lang);}
 if(id==='handoff-contact'||id==='open-connect')return ok(lang,market,t.contact,[handoff(lang,market)]);
 if(id==='start-project'||id==='review-project')return ok(lang,market,t.project,[brief(lang,market,doc?.kind==='service'?doc.id.split(':')[1]:undefined,values.plan)]);
 if(id==='choose-plan'){if(doc?.kind!=='service')return invalid(lang);return ok(lang,market,t.plans,[plans(doc,lang,market)]);}
 if(id==='select-plan'||id==='continue-plan'){
  if(!doc||(!PLANS.includes(values.plan)&&values.plan!=='standard'))return invalid(lang);
  if(doc.kind==='service'&&PLANS.includes(values.plan))return ok(lang,market,t.project,[brief(lang,market,doc.id.split(':')[1],values.plan)]);
  if(itemKind(doc.kind)==='product'&&(values.plan==='standard'||values.plan==='custom'))return ok(lang,market,t.review,[order(doc,lang,market,values.plan==='custom'?'custom':'standard')]);
  return invalid(lang);
 }
 if(id==='review-order'){if(!doc||itemKind(doc.kind)!=='product')return invalid(lang);return ok(lang,market,t.review,[cardId.startsWith('order-')?orderOptions(doc,lang,market):order(doc,lang,market)]);}
 if(id==='confirm-order'){
  if(!confirmation||!doc||itemKind(doc.kind)!=='product'||!['order-standard','order-custom'].includes(cardId))return invalid(lang);
  const mode=cardId==='order-custom'?'custom':'standard',plan=mode==='custom'?'custom':doc.purchaseTier;
  const url=requestDestination(lang,market,doc.purchaseService,plan,doc,mode);if(!url)return invalid(lang);
  return ok(lang,market,t.ready,[card('confirmation','draft-ready',t.ready,[],{disclaimer:t.draft})],{url,label:t.form});
 }
 if(id==='confirm-project'){
  if(!confirmation||!SERVICES.includes(values.service)||!pick('service:'+values.service,lang)||!STAGES.includes(values.stage)||!TIMELINES.includes(values.timeline)||!/^(?:project-brief)(?:-(?:essential|professional|custom))?$/.test(cardId))return invalid(lang);
  const plan=PLANS.includes(cardId.slice('project-brief-'.length))?cardId.slice('project-brief-'.length):'custom';
  const url=requestDestination(lang,market,values.service,plan);if(!url)return invalid(lang);
  return ok(lang,market,t.ready,[card('confirmation','draft-ready',t.ready,[],{disclaimer:t.draft})],{url,label:t.form});
 }
 return invalid(lang);
}
