import {languageOf,safeCitation} from './kai-protocol.mjs';
export const CARD_TYPES=new Set(['product','service','article','case','recommendation','comparison','sources','filter','plan','carousel','projectBrief','orderReview','confirmation','handoff','actions','connect']);
const ACTION_IDS=new Set(['open-item','filter-category','compare-items','start-project','review-project','review-order','confirm-order','confirm-project','handoff-contact','choose-plan','select-plan','continue-plan','open-connect','ask-about-item','open-category','show-products','show-services','show-journal','show-work','open-source']);
const KINDS=new Set(['product','service','article','case','guide','source']);
const ACT_KINDS=new Set(['open','filter','continue','review','confirm']);
const FIELDS=new Set(['service','stage','timeline','goal','plan','category','scope','product']);
export const MARKETS=new Set(['en-us','en-gb','en-ca','en-au','en-ae','es-es','es-mx','es-co','es-cl','es-ar','de-de','de-at','de-ch','zh-cn','zh-tw','fa-ir','ar-ae','ar-sa','ar-qa','ar-kw']);
export const SERVICES=['websites','interface-design','ai-systems','dashboards','software','mobile-apps','motion','automation','technical-support'];
export const PLANS=['essential','professional','custom'];
export const CATEGORIES=['website','agent','automation','platform','products','services','journal','work'];
export const STAGES=['exploring','planning','ready'];
export const TIMELINES=['flexible','soon','fixed'];
export const SCOPES=['standard','custom'];
const ID=/^[a-z0-9][a-z0-9_-]{0,99}(?::[a-z0-9][a-z0-9_-]{0,99})?$/;
const SLUG=/^[a-z0-9][a-z0-9_-]{0,99}$/;
const txt=(v,n)=>typeof v==='string'&&v.trim()&&Array.from(v).length<=n&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(v)?v:null;
export const marketOf=value=>typeof value==='string'&&MARKETS.has(value.toLowerCase())?value.toLowerCase():undefined;
export function normalizeAction(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!ACTION_IDS.has(raw.actionId)||!ID.test(raw.cardId||''))throw Error('invalid');
 if(Object.keys(raw).some(k=>!['actionId','cardId','itemId','values','language','market','confirmation','turnstileToken'].includes(k)))throw Error('invalid');
 const itemId=raw.itemId||'';if(itemId&&!ID.test(itemId))throw Error('invalid');
 const values=raw.values??{};if(!values||typeof values!=='object'||Array.isArray(values))throw Error('invalid');
 const allowed={service:SERVICES,plan:raw.actionId==='continue-plan'?[...PLANS,'standard']:PLANS,category:CATEGORIES,stage:STAGES,timeline:TIMELINES,scope:SCOPES};
 const clean={};for(const [k,v] of Object.entries(values)){if(!Object.hasOwn(allowed,k)||!allowed[k].includes(v))throw Error('invalid');clean[k]=v;}
 // Only selected non-identifying enums can cross the gateway. No free text.
 const confirms=['confirm-order','confirm-project'];
 if(confirms.includes(raw.actionId)!==(raw.confirmation===true))throw Error('invalid');
 if(raw.confirmation!==undefined&&typeof raw.confirmation!=='boolean')throw Error('invalid');
 const language=languageOf('',typeof raw.language==='string'?raw.language:'en');
 return {actionId:raw.actionId,cardId:raw.cardId,itemId,values:clean,language,market:marketOf(raw.market||raw.language),confirmation:raw.confirmation===true};
}
export function safeCardURL(value,{request=false}={}){
 const safe=safeCitation(value);if(!safe)return null;
 try{const u=new URL(safe);if(u.origin!=='https://helloyasin.com'||!/^\/(?:[a-z]{2}(?:-[a-z0-9]{2,8})?\/)?(?:(?:services|templates|work|journal|guides|about|contact|privacy)(?:\/[a-z0-9-]+)*\/?)?$/.test(u.pathname))return null;
 const allowed=request?new Set(['item','service','plan','offer','offerName','offerMode']):new Set(['item','mode']);
 for(const [k,v] of u.searchParams){if(!allowed.has(k)||u.searchParams.getAll(k).length!==1)return null;if(k==='offerName'){if(!txt(v,140)||/[<>]/.test(v))return null;}else if(!SLUG.test(v))return null;}
 if(request&&['service','plan','offer','offerName','offerMode'].some(k=>u.searchParams.has(k))&&!/\/services\/request\/?$/.test(u.pathname))return null;
 if(u.searchParams.has('mode')&&(request||!/^\/[a-z]{2}(?:-[a-z0-9]{2,8})?\/contact\/?$/.test(u.pathname)||!['quick','project'].includes(u.searchParams.get('mode'))||u.searchParams.size!==1))return null;
 if(!request&&u.searchParams.has('item')&&!/\/templates\/product\/?$/.test(u.pathname))return null;
 return u.href;}catch{return null;}
}
function safeImage(v){try{const u=new URL(v);return u.origin==='https://helloyasin.com'&&!u.hash&&!u.search&&!u.username&&!u.password&&/^\/(?:concept-02\/(?:assets\/home-featured|store-assets\/offerings|service-artwork|work-assets\/cases)|journal\/assets)\/[a-z0-9-]+\.webp$/.test(u.pathname)?u.href:null;}catch{return null;}}
function choice(v){return v&&SLUG.test(v.id||v.value||'')&&txt(v.label,100)?{id:v.id||v.value,label:v.label,...(txt(v.description,160)?{description:v.description}:{})}:null;}
function item(v,market){if(!v||!ID.test(v.id||'')||!KINDS.has(v.kind)||!txt(v.title,140)||!safeCardURL(v.url))return null;const image=safeImage(v.image?.url);return {id:v.id,kind:v.kind,title:v.title,url:safeCardURL(v.url),...(txt(v.description,380)?{description:v.description}:{}),...(txt(v.meta,140)?{meta:v.meta}:{}),...(image&&txt(v.image.alt,160)?{image:{url:image,alt:v.image.alt}}:{}),...(market==='en-us'&&v.price?.currency==='USD'&&Number.isSafeInteger(v.price.starting)&&v.price.starting>0&&v.price.starting<=1000000?{price:{currency:'USD',starting:v.price.starting,label:txt(v.price.label,50)||'Starting estimate'}}:{})};}
const limited=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
export function validateCards(value,market){
 const cards=[],seen=new Set();for(const raw of limited(value,3)){if(!raw||!ID.test(raw.id||'')||seen.has(raw.id)||!CARD_TYPES.has(raw.type)||!txt(raw.title,140))continue;seen.add(raw.id);const items=limited(raw.items,6).map(v=>item(v,market)).filter(Boolean);const ids=new Set(items.map(v=>v.id));const card={id:raw.id,type:raw.type,title:raw.title,items};
 for(const [k,n] of [['subtitle',160],['description',500],['meta',160],['disclaimer',500]])if(txt(raw[k],n))card[k]=raw[k];
 const choices=limited(raw.choices,8).map(choice).filter(Boolean);if(choices.length)card.choices=choices;if(choices.some(x=>x.id===raw.selected))card.selected=raw.selected;
 const actions=[];for(const a of limited(raw.actions,8)){if(!a||!ACTION_IDS.has(a.id)||!ACT_KINDS.has(a.kind)||!txt(a.label,100))continue;if(a.itemId&&!ids.has(a.itemId))continue;if(a.kind==='confirm'&&!['projectBrief','orderReview'].includes(raw.type))continue;const url=a.kind==='open'?safeCardURL(a.url):null;if(a.kind==='open'&&!url&&!a.itemId)continue;actions.push({id:a.id,label:a.label,kind:a.kind,...(a.itemId?{itemId:a.itemId}:{}),...(SLUG.test(a.value||'')?{value:a.value}:{}),...(url?{url}:{})});}if(raw.type==='connect'){const expected={'quick-contact':'quick','project-consultation':'project'};if(choices.length!==2||new Set(choices.map(c=>c.id)).size!==2||choices.some(c=>!expected[c.id])||actions.length!==2||new Set(actions.map(a=>a.value)).size!==2||actions.some(a=>a.kind!=='open'||!['open-connect','handoff-contact'].includes(a.id)||!expected[a.value]||!a.url||new URL(a.url).searchParams.get('mode')!==expected[a.value]))continue;}if(actions.length)card.actions=actions;
 const fields=[];for(const f of limited(raw.fields,8)){if(!f||!FIELDS.has(f.key)||!txt(f.label,100)||!['text','select','textarea','number'].includes(f.kind))continue;const opts=limited(f.options,12).map(choice).filter(Boolean);if(f.kind==='select'&&!opts.length)continue;fields.push({key:f.key,label:f.label,kind:f.kind,required:f.required===true,...(opts.length?{options:opts}:{}),...(txt(f.placeholder,120)?{placeholder:f.placeholder}:{})});}if(fields.length)card.fields=fields;
 const rows=limited(raw.rows,8).filter(r=>txt(r?.label,100)&&Array.isArray(r.values)&&r.values.length&&r.values.length<=6&&r.values.every(v=>txt(v,180))).map(r=>({label:r.label,values:r.values}));if(rows.length)card.rows=rows;
 const refs=limited(raw.sourceIds,8).filter(id=>ID.test(id));if(refs.length)card.sourceIds=refs;cards.push(card);
 }return cards;
}

// PriceBook values are verified international USD starting estimates, not local-market quotes.
// Only the explicitly selected US market gets the estimate in a card/reply.
export function marketExcerpt(value,market){
 if(typeof value!=='string')return '';
 if(market==='en-us')return value;
 return value.replace(/\s+(?:Published starting implementation estimate|Starting estimate):\s*USD\s+[\d,]+[\s\S]*$/iu,'').replace(/\s+برآورد شروع(?: پیاده‌سازی)?:\s*USD\s+[\d,]+[\s\S]*$/u,'').trim();
}
