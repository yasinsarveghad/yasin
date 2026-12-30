import {normalizeInput,say,response,safeCitation,boundedJSON,safeSegments} from './kai-protocol.mjs';
import {normalizeAction,marketOf,validateCards,safeCardURL} from './kai-card-protocol.mjs';
const DAY=86400000, WINDOW=600000;
const RATE_SECRET_PREFIX='kai-rate:v1:';
const CHAT_ROUTES=new Set(['/api/kai/chat','/cms/kai/chat']);
const ACTION_ROUTE='/api/kai/action';
const STATUS_ROUTES=new Set(['/api/kai/status','/cms/kai/status']);
export function isKaiRoute(path){return CHAT_ROUTES.has(path)||STATUS_ROUTES.has(path)||path===ACTION_ROUTE;}
const enabled=env=>env.KAI_PUBLIC_ENABLED==='true'&&typeof env.KAI_CORE?.ask==='function'&&Boolean(env.DB)&&Boolean(env.KAI_RATE_SECRET||env.KAI_CONFIG_KEY||env.CMS_PUBLISH_KEY)&&Boolean(env.KAI_TURNSTILE_SITE_KEY)===Boolean(env.KAI_TURNSTILE_SECRET);
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'};
function out(body,status=200,legacy=false){
 return new Response(JSON.stringify(legacy&&body.reply?{...body,text:body.reply}:body),{status,headers:{...headers,...(body.retryAfter?{'Retry-After':String(body.retryAfter)}:{})}});
}
function sameOrigin(request,env){
 try{
 const target=new URL(request.url),expected=new URL(env.SITE_ORIGIN||'https://helloyasin.com');
 if(target.origin!==expected.origin||request.headers.get('origin')!==expected.origin)return false;
 const sec=request.headers.get('sec-fetch-site');return !sec||sec==='same-origin';
 }catch{return false;}
}
const err=(lang,status)=>response(lang,status,say(lang,status),[],status==='limited'?{retryAfter:600}:{});
async function rateLimit(env,ip,now,action=false){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.KAI_RATE_SECRET||env.KAI_CONFIG_KEY||env.CMS_PUBLISH_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(RATE_SECRET_PREFIX+ip)));
 const bucket=(action?'action:':'')+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 const result=await env.DB.prepare(
 'INSERT INTO cms_kai_rate (id,bucket,created_at) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM cms_kai_rate WHERE created_at > ? AND '+(action?"bucket LIKE 'action:%'":"bucket NOT LIKE 'action:%'")+') < ? AND (SELECT COUNT(*) FROM cms_kai_rate WHERE bucket = ? AND created_at > ?) < ?'
 ).bind(crypto.randomUUID(),bucket,now,now-DAY,action?200:40,bucket,now-WINDOW,action?20:5).run();
 return result?.success!==false&&result?.meta?.changes===1;
}
async function verifyTurnstile(token,request,env,fetchImpl){
 if(!env.KAI_TURNSTILE_SECRET)return true;
 if(typeof token!=='string'||!token||token.length>2048)return false;
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),4000);
 try{
 const result=await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',redirect:'error',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({secret:env.KAI_TURNSTILE_SECRET,response:token}),signal:controller.signal});
 if(!result.ok)return false;
 const body=await boundedJSON(result,32768);
 return body.success===true&&body.hostname===new URL(request.url).hostname&&body.action==='kai-chat';
 }catch{return false;}finally{clearTimeout(timeout);}
}
function validateReply(result,lang,market,confirmation=false){
 if(!result||!['answered','grounded_fallback','guided','unavailable','invalid','limited'].includes(result.status)||typeof result.reply!=='string'||!result.reply.trim()||Array.from(result.reply).length>2100||!Array.isArray(result.citations)||result.citations.length>3)return err(lang,'unavailable');
 const citations=[];for(const c of result.citations){const url=safeCitation(c?.url);if(!url||typeof c.title!=='string'||!c.title.trim()||c.title.length>180)return err(lang,'unavailable');citations.push({url,title:c.title});}
 const cards=validateCards(result.cards,market),segments=safeSegments(result.segments,result.reply);
 const nav=confirmation&&result.navigation&&safeCardURL(result.navigation.url,{request:true});
 return response(lang,result.status,result.reply,citations,{...(result.status==='limited'?{retryAfter:600}:{}),...(cards.length?{cards}:{}),...(segments?{segments}:{}),...(nav&&typeof result.navigation.label==='string'&&result.navigation.label.length<=140?{navigation:{url:nav,label:result.navigation.label}}:{})});
}
export function createKaiGateway({fetchImpl=fetch,now=Date.now}={}){
 return async function kaiGateway(request,env,context){
 const path=new URL(request.url).pathname,legacy=path.startsWith('/cms/kai/'),action=path===ACTION_ROUTE;
 if(!isKaiRoute(path))return null;
 if(STATUS_ROUTES.has(path)){
  if(request.method!=='GET')return out(err('en','invalid'),405,legacy);
  const on=enabled(env),challengeRequired=on&&Boolean(env.KAI_TURNSTILE_SITE_KEY);
  return out({enabled:on,challengeRequired,...(challengeRequired?{turnstileSiteKey:env.KAI_TURNSTILE_SITE_KEY}:{})});
 }
 if(request.method!=='POST')return out(err('en','invalid'),405,legacy);
 if(!sameOrigin(request,env))return out(err('en','invalid'),403,legacy);
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return out(err('en','invalid'),415,legacy);
 let body,input;
 try{body=await boundedJSON(request);input=action?normalizeAction(body):normalizeInput(body);if(!action){const market=marketOf(body.language||body.locale);if(market)input.market=market;}}catch{return out(err('en','invalid'),400,legacy);}
 const lang=input.language;
 if(!enabled(env))return out(err(lang,'unavailable'),503,legacy);
 const ip=request.headers.get('CF-Connecting-IP');
 if(!ip||ip.length>64||!/^[:.0-9a-f]+$/i.test(ip))return out(err(lang,'unavailable'),503,legacy);
 if(!await verifyTurnstile(body.turnstileToken,request,env,fetchImpl))return out(err(lang,'invalid'),403,legacy);
 try{
 const t=now();
 if(!await rateLimit(env,ip,t,action))return out(err(lang,'limited'),429,legacy);
 const cleanup=env.DB.prepare('DELETE FROM cms_kai_rate WHERE created_at <= ?').bind(t-DAY).run().catch(()=>{});
 if(context?.waitUntil)context.waitUntil(cleanup);else await cleanup;
 if(action&&typeof env.KAI_CORE.act!=='function')return out(err(lang,'unavailable'),503,legacy);
 const result=validateReply(await (action?env.KAI_CORE.act(input):env.KAI_CORE.ask(input)),lang,input.market,action&&input.confirmation===true);
 return out(result,result.status==='unavailable'?503:result.status==='invalid'?400:result.status==='limited'?429:200,legacy);
 }catch{return out(err(lang,'unavailable'),503,legacy);}
 };
}
export const kaiGateway=createKaiGateway();
