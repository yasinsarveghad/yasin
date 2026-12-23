// Narrow public-only overlay: keep the currently deployed handler and every
// non-Journal request, binding and non-fetch handler delegated unchanged.
import {editorialResponse,matchEditorialPath} from '../cms-worker/editorial.mjs';
import {articlePublication} from './studio.mjs';
import {mountArticleCharts,plotSVG,journalGallery} from '../dashboard/ui/article-blocks.js';
function reader(root,gallery){
 const article=root.querySelector('.journal-post'),body=article?.querySelector('.cms-editorial-copy');
 if(!body)return;
 // Local, fixed-vocabulary events only. No URL, text, identifiers or transport.
 function report(name,detail){article.dispatchEvent(new CustomEvent(name,{bubbles:true,detail}))}
 for(const host of body.querySelectorAll('.cms-editorial-gallery'))gallery(host,action=>report('gallery_interact',{action}));
 body.addEventListener('change',e=>{if(e.target.closest('[data-chart-controls]'))report('chart_interact',{action:'edit'})});
 body.addEventListener('click',e=>{if(e.target.closest('[data-chart-reset]'))report('chart_interact',{action:'reset'})});
 const headings=Array.from(body.querySelectorAll('h2,h3')).filter(h=>!h.closest('nav')&&h.textContent.trim());
 const long=body.textContent.length>4000;
 if(!long)return;
 const progress=document.createElement('progress');progress.max=100;progress.className='ys-depth';progress.setAttribute('aria-hidden','true');article.prepend(progress);
 const thresholds=[25,50,75,90];
 let pending=false;
 function update(){
  pending=false;const box=body.getBoundingClientRect();
  progress.value=Math.max(0,Math.min(100,100*(innerHeight-box.top)/Math.max(1,box.height)));
  while(thresholds.length&&progress.value>=thresholds[0])report('article_depth',{depth_percent:thresholds.shift()});
 }
 function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
 if(headings.length>=3&&!body.querySelector('nav')){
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
  if(url.pathname==='/cms/article-interactions.js' && request.method==='GET')
   return new Response('('+mountArticleCharts.toString()+')(document,'+plotSVG.toString()+');('+reader.toString()+')(document,'+journalGallery.toString()+');',{headers:{'content-type':'text/javascript; charset=utf-8','cache-control':'public, max-age=300','x-content-type-options':'nosniff'}});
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
