// Narrow public-only overlay: keep the currently deployed handler and every
// non-Journal request, binding and non-fetch handler delegated unchanged.
import {editorialResponse,matchEditorialPath} from '../cms-worker/editorial.mjs';
import {articlePublication} from './studio.mjs';
import {mountArticleCharts,plotSVG} from '../dashboard/ui/article-blocks.js';
export function journalPatch(original, publication) {
 return {...original,async fetch(request,env,ctx){
  const url=new URL(request.url);
  if(url.pathname==='/cms/article-interactions.js' && request.method==='GET')
   return new Response('('+mountArticleCharts.toString()+')(document,'+plotSVG.toString()+');',{headers:{'content-type':'text/javascript; charset=utf-8','cache-control':'public, max-age=300','x-content-type-options':'nosniff'}});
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
