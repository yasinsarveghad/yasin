// Existing admin Worker remains responsible for authorization, routing, data, and every write.
const ROOT='https://admin.helloyasin.com';
const navHeadings=[
 ['Customer operations','overview-operations-heading'],
 ['Editorial content','overview-editorial-heading'],
];
function textResponse(response,text,type){
 const headers=new Headers(response.headers);
 for(const key of ['content-length','content-encoding','etag','last-modified'])headers.delete(key);
 if(type)headers.set('content-type',type);
 headers.set('cache-control','private, no-store');
 return new Response(text,{status:response.status,statusText:response.statusText,headers});
}
function shell(html){
 if(!html.includes('</head>')||!html.includes('data-admin-nav'))return html;
 if(!html.includes('/dashboard-shell.css'))html=html.replace('</head>','<link rel="stylesheet" href="/dashboard-shell.css?v=1"></head>');
 for(const [label,id] of navHeadings)html=html.replace('aria-label="'+label+'">','aria-labelledby="'+id+'"><h2 class="overview-route-heading" id="'+id+'">'+label+'</h2>');
 return html.replace('/admin.css?v=site-settings-1','/admin.css?v=dashboard-polish-1').replace('/__studio/assets/admin.css?v=site-settings-1','/__studio/assets/admin.css?v=dashboard-polish-1');
}
export function dashboardAppearance(original,assets){
 return {...original,async fetch(request,env,ctx){
  const u=new URL(request.url);
  if(u.origin!==ROOT||!['GET','HEAD'].includes(request.method))return original.fetch(request,env,ctx);
  if(u.pathname==='/dashboard-shell.css'){
   const baseline=await original.fetch(new Request(ROOT+'/admin.css',request),env,ctx);
   if(!baseline.ok)return baseline;
   return textResponse(baseline,request.method==='HEAD'?null:assets.shellCSS,'text/css; charset=utf-8');
  }
  const response=await original.fetch(request,env,ctx);
  if(!response.ok||request.method==='HEAD')return response;
  const type=response.headers.get('content-type')||'';
  if(['/', '/__studio','/__studio/'].includes(u.pathname)&&type.includes('text/html')){
   const html=await response.clone().text(),patched=shell(html);
   return patched===html?response:textResponse(response,patched);
  }
  const editorAsset={'/__studio/assets/admin.css':'adminCSS','/__studio/assets/article-blocks.js':'articleBlocks'}[u.pathname];
  if(editorAsset&&assets[editorAsset]){
   // Do not change any unrelated JS, login, APIs, attachments or access decisions.
   return textResponse(response,assets[editorAsset],editorAsset==='adminCSS'?'text/css; charset=utf-8':'application/javascript; charset=utf-8');
  }
  return response;
 }};
}
