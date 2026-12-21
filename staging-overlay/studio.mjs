import {mountArticleCharts} from '../dashboard/ui/article-blocks.js';
import {matchEditorialPath} from '../cms-worker/editorial.mjs';
import {getSiteOrigin} from '../dashboard/worker/site-origin.mjs';

// Evaluation only: both explicit switches and a non-production origin are required.
function enabled(request, env) {
  try {
    const actual=new URL(request.url), expected=new URL(env.STUDIO_OVERLAY_ORIGIN);
    if (expected.protocol!=='https:' || expected.origin!==env.STUDIO_OVERLAY_ORIGIN || actual.origin!==expected.origin) return false;
    if (env.STUDIO_OVERLAY==='production') return env.STUDIO_ROLE==='admin' ? expected.origin==='https://admin.helloyasin.com' : env.STUDIO_ROLE==='public' && expected.origin==='https://helloyasin.com';
    return env.STUDIO_OVERLAY==='staging' && expected.hostname!=='helloyasin.com' && !expected.hostname.endsWith('.helloyasin.com');
  } catch { return false; }
}
// Inspect only bounded publication bodies before deciding which existing handler owns them.
export async function articlePublication(request) {
  const limit=768*1024;
  if (Number(request.headers.get('content-length'))>limit || !request.body) return false;
  const reader=request.clone().body.getReader();const decoder=new TextDecoder();let size=0,text='';
  try {for (;;) {const {done,value}=await reader.read();if(done) break;size+=value.byteLength;
    if(size>limit){void reader.cancel();return false;}text+=decoder.decode(value,{stream:true});}
    text+=decoder.decode();return JSON.parse(text)?.kind==='articles';
  } catch {return false;}
}
const editorFiles=new Set(['admin.js','admin.css','articles.js','article-blocks.js','service-price-seed.mjs','service-price-editor.mjs','service-prices.mjs','site-settings.js']);
async function editorAsset(request,env,path) {
  if (!env.STUDIO_ASSETS) return new Response('Studio assets unavailable',{status:503});
  const name=path.slice('/__studio/assets/'.length);
  if (!editorFiles.has(name)) return new Response('Not found',{status:404});
  return env.STUDIO_ASSETS.fetch(new Request(new URL('/'+name,request.url),request));
}
export function studioAdminOverlay(original,studio) {
  return {...original,async fetch(request,env,ctx) {
    const url=new URL(request.url),path=url.pathname;
    if (!enabled(request,env)) return original.fetch(request,env,ctx);
    if ((path==='/__studio' || path==='/__studio/') && ['GET','HEAD'].includes(request.method)) {
      if (!env.STUDIO_ASSETS) return new Response('Studio assets unavailable',{status:503});
      const response=await env.STUDIO_ASSETS.fetch(new Request(new URL('/index.html',url),request));
      if (!response.ok) return response;
      const html=(await response.text()).replace('/admin.css?', '/__studio/assets/admin.css?').replace('/admin.js?', '/__studio/assets/admin.js?').replaceAll('__SITE_ORIGIN__',getSiteOrigin(env.SITE_ORIGIN));
      const headers=new Headers(response.headers);headers.delete('content-length');headers.delete('content-encoding');headers.delete('etag');headers.set('content-type','text/html; charset=utf-8');headers.set('cache-control','private, no-store');headers.set('x-robots-tag','noindex, nofollow');headers.set('x-content-type-options','nosniff');headers.set('referrer-policy','no-referrer');headers.set('content-security-policy',"default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' https:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
      return new Response(html,{status:response.status,headers});
    }
    if (path.startsWith('/__studio/assets/') && ['GET','HEAD'].includes(request.method)) return editorAsset(request,env,path);
    if (env.STUDIO_OVERLAY==='production' && path==='/api/content' && request.method==='GET') {
      const response=await original.fetch(request,env,ctx);
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return response;
      try {const data=await response.clone().json();data.structuredPublicationAvailable=env.SITE_ORIGIN==='https://helloyasin.com';const headers=new Headers(response.headers);headers.delete('content-length');headers.delete('etag');return new Response(JSON.stringify(data),{status:response.status,statusText:response.statusText,headers});} catch {return response;}
    }
    if (path.startsWith('/api/content/articles/') || (env.STUDIO_OVERLAY==='staging' && (path==='/api/content' || path==='/api/media' || path.startsWith('/media/')))) return studio.fetch(request,env,ctx);
    return original.fetch(request,env,ctx);
  }};
}
export function studioPublicOverlay(original,studio) {
  return {...original,async fetch(request,env,ctx) {
    if (!enabled(request,env)) return original.fetch(request,env,ctx);
    const url=new URL(request.url), path=url.pathname;
    if (path==='/cms/article-interactions.js' && request.method==='GET') return new Response('('+mountArticleCharts.toString()+')(document);',{headers:{'content-type':'text/javascript; charset=utf-8','cache-control':'public, max-age=300','x-content-type-options':'nosniff'}});
    if (env.STUDIO_OVERLAY==='staging' && path.startsWith('/cms/media/')) return studio.fetch(request,env,ctx);
    if (path==='/cms/content' && request.method==='GET') {
      const response=await original.fetch(request,env,ctx);
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return response;
      try {
        const payload=await response.clone().json();let changed=false;
        for (const item of payload.items??[]) if(item.kind==='articles' && item.data) {
          for(const copy of [item.data,...Object.values(item.data.localizations??{})]) if(copy && Object.hasOwn(copy,'structuredBody')) {delete copy.structuredBody;changed=true;}
        }
        if (!changed) return response;
        const headers=new Headers(response.headers);headers.delete('content-length');headers.delete('content-encoding');headers.delete('etag');
        return new Response(JSON.stringify(payload),{status:response.status,statusText:response.statusText,headers});
      } catch { return response; }
    }
    if (path==='/cms/content' && request.method==='PUT') {
      if (await articlePublication(request)) return studio.fetch(request,env,ctx);
      return original.fetch(request,env,ctx);
    }
    const page=matchEditorialPath(path);
    if (page?.kind==='articles' && ['GET','HEAD'].includes(request.method)) {
      try { const row=await env.DB.prepare("SELECT data FROM cms_editorial_published WHERE kind = ? AND slug = ? AND data IS NOT NULL").bind('articles',page.slug).first();
        const data=row?.data?JSON.parse(row.data):null;
        if (data && [data,...Object.values(data.localizations??{})].some(copy=>copy?.structuredBody?.blocks?.length)) return studio.fetch(request,env,ctx);
      } catch { /* Preserve the original route on lookup errors. */ }
    }
    return original.fetch(request,env,ctx);
  }};
}
