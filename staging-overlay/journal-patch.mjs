// Narrow public-only overlay: keep the currently deployed handler and every
// non-Journal request, binding and non-fetch handler delegated unchanged.
import {editorialResponse,matchEditorialPath} from '../cms-worker/editorial.mjs';
import {articlePublication} from './studio.mjs';
import {mountArticleCharts,plotSVG,journalGallery,mountArticleInteractions,mountDataReference,mountEditorialReference,mountProcessReference} from '../dashboard/ui/article-blocks.js';
function reader(root,gallery){
 const article=root.querySelector('.journal-post'),body=article?.querySelector('.cms-editorial-copy');
 if(!body)return;
 // Only internally generated enums and counters. Never forward event objects or URLs.
 function report(name,detail){
  try {
   const z=globalThis.zaraz;
   if(location.origin==='https://helloyasin.com' && /^\/(?:[a-z]{2}-[a-z]{2}\/)?journal\/[a-z0-9-]+\/$/.test(location.pathname)
      && navigator.globalPrivacyControl!==true && z?.consent?.getAll?.()?.tEtQ===true){
    Promise.resolve(z.track(name,{...detail})).catch(()=>{});
   }
  }catch{} // Consent unavailable or revoked: drop the event, never enqueue.
  article.dispatchEvent(new CustomEvent(name,{bubbles:true,detail}));
 }
 for(const host of body.querySelectorAll('.cms-editorial-gallery'))gallery(host,action=>report('gallery_interact',{action}));
 body.addEventListener('change',e=>{if(e.target.closest('[data-chart-controls]'))report('chart_interact',{action:'edit'})});
 body.addEventListener('click',e=>{if(e.target.closest('[data-chart-reset]'))report('chart_interact',{action:'reset'})});
 const headings=Array.from(body.querySelectorAll('h2,h3')).filter(h=>!h.closest('nav')&&h.textContent.trim());
 const long=body.textContent.length>4000;
 let active=0,last=performance.now(),until=0;
 function activity(e){if(e.isTrusted)until=performance.now()+15000}
 const signals=['scroll','pointerdown','keydown'];
 function stop(){clearInterval(timer);for(const key of signals)removeEventListener(key,activity)}
 for(const key of signals)addEventListener(key,activity,{passive:true});
 const timer=setInterval(()=>{
  const now=performance.now();
  if(!document.hidden&&document.hasFocus()&&now<=until)active+=Math.min(1000,now-last);
  last=now;
  if(active>=30000){
   const box=body.getBoundingClientRect();
   if(innerHeight-box.top>=.25*box.height){stop();report('article_engaged',{active_seconds:30})}
  }
 },1000);
 addEventListener('pagehide',stop,{once:true});
 const progress=document.createElement('progress');progress.max=100;progress.className='ys-depth';progress.setAttribute('aria-hidden','true');if(long)article.prepend(progress);
 const thresholds=[25,50,75,90];
 let pending=false;
 function update(){
  pending=false;const box=body.getBoundingClientRect();
  progress.value=Math.max(0,Math.min(100,100*(innerHeight-box.top)/Math.max(1,box.height)));
  while(thresholds.length&&progress.value>=thresholds[0])report('article_depth',{depth_percent:thresholds.shift()});
 }
 function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
 if(long&&headings.length>=3&&!body.querySelector('nav')){
  const nav=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('ol');
  nav.className='ys-index';
  summary.textContent=({fa:'در این مقاله',ar:'في هذا المقال',es:'En este artículo',de:'In diesem Artikel',zh:'本文目录'})[article.lang.split('-')[0]]||'In this article';
  headings.forEach((h,i)=>{
   if(!h.id)h.id='ys-section-'+(i+1);
   const a=document.createElement('a'),li=document.createElement('li');
   a.href='#'+encodeURIComponent(h.id);a.textContent=h.textContent;h.tabIndex=-1;
   a.onclick=()=>{report('toc_select',{section_id:i+1});h.focus({preventScroll:true})};li.append(a);list.append(li);
  });
  nav.append(summary,list);body.prepend(nav);
 }
 queue();
}
export function journalPatch(original, publication) {
 return {...original,async fetch(request,env,ctx){
  const url=new URL(request.url);
  if(url.pathname==='/cms/article-interactions.js' && ['GET','HEAD'].includes(request.method))
   return new Response(request.method==='HEAD'?null:'('+mountArticleCharts.toString()+')(document,'+plotSVG.toString()+');('+reader.toString()+')(document,'+journalGallery.toString()+');('+mountArticleInteractions.toString()+')(document);('+mountDataReference.toString()+')(document);('+mountEditorialReference.toString()+')(document);('+mountProcessReference.toString()+')(document);',{headers:{'content-type':'text/javascript; charset=utf-8','cache-control':'public, max-age=300','x-content-type-options':'nosniff'}});
  // Preserve the deployed public collection response and augment only derived reading times.
  if(publication && url.pathname==='/cms/content' && request.method==='GET'){
   const baseline=await original.fetch(request,env,ctx);
   if(!baseline.ok||!baseline.headers.get('content-type')?.includes('application/json'))return baseline;
   try{
    const payload=await baseline.clone().json();
    if(!Array.isArray(payload.items)||!payload.items.some(x=>x.kind==='articles'&&x.data))return baseline;
    const updated=await publication.fetch(request,env,ctx);
    if(!updated.ok)return baseline;
    const data=await updated.json();
    const byArticle=new Map((data.items||[]).filter(x=>x.kind==='articles').map(x=>[x.slug,x.data?.readMinutes]));
    let changed=false;
    for(const row of payload.items){
     if(row.kind!=='articles'||!row.data)continue;
     const raw=byArticle.get(row.slug);
     if(!raw||typeof raw!=='object')continue;
     const minutes=Object.fromEntries(Object.entries(raw).filter(([lang,num])=>['en','fa','es','de','ar','zh-cn','zh-tw'].includes(lang)&&Number.isSafeInteger(num)&&num>0&&num<=1440));
     if(!Object.keys(minutes).length)continue;
     row.data.readMinutes=minutes;changed=true;
    }
    if(!changed)return baseline;
    const headers=new Headers(baseline.headers);for(const key of ['content-length','content-encoding','etag','last-modified'])headers.delete(key);
    return new Response(JSON.stringify(payload),{status:baseline.status,statusText:baseline.statusText,headers});
   }catch{return baseline;}
  }
  if(publication && url.pathname==='/cms/content' && request.method==='PUT' && await articlePublication(request))
   return publication.fetch(request,env,ctx);
  const page=matchEditorialPath(url.pathname);
  if(page?.kind==='articles' && (request.method==='GET'||request.method==='HEAD')) {
   const response=await editorialResponse(request,env,url);
   if(response)return response;
  }
  return original.fetch(request,env,ctx);
 }};
}
