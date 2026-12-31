// Temporary isolated loopback Store/Services performance experiment. No production requests.
import {createServer} from 'node:http';
import {readFile,stat,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {withSiteOrigin} from './site-origin.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const root=resolve('dist'),out=process.env.QA_OUTPUT||resolve('qa-evidence');
await mkdir(out,{recursive:true});
const markets=['en-us','fa-ir'];
const cases=[
 {market:'en-us',page:'services',width:390,height:844,theme:'light',runs:2},
 {market:'en-us',page:'services',width:1365,height:900,theme:'light',runs:1},
 {market:'fa-ir',page:'services',width:390,height:844,theme:'dark',runs:1}
];
const preload='<link rel="preload" as="image" href="/concept-02/assets/services-light-hero-mobile.webp" media="(max-width: 699px)" fetchpriority="high">';
const reserveMain='<style id="qa-store-initial-main">body.market-store-page{--store-entry-reserve:calc(72px + env(safe-area-inset-top,0px))}body.market-store-page #store:not(:has(>.ys-market)){min-block-size:calc(100vh - var(--store-entry-reserve));min-block-size:calc(100svh - var(--store-entry-reserve))}@media(max-width:719px){body.market-store-page{--store-entry-reserve:calc(64px + env(safe-area-inset-top,0px))}}</style>';
const reserveHeader='<style id="qa-store-initial-nav">body.market-store-page:not(.entry-navigation-ready)::before{content:"";display:block;block-size:var(--store-entry-reserve)}</style>';
const variantsFor=p=>p==='templates'?['baseline','main-reserve','main-nav-reserve']:['baseline','viewport-preload'];
const paths=new Map();
for(const m of markets)for(const p of ['templates','services']){
 const route='/'+m+'/'+p+'/',base=withSiteOrigin(await readFile(join(root,m,p,'index.html'),'utf8'),'https://helloyasin.com');
 if(p==='templates'&&!/<main id="store">\s*<noscript>/.test(base))throw Error('Unexpected Store initial shell: '+route);
 if(p==='services'&&(base.includes('av-services-hero-photo')||base.includes(preload)))throw Error('Unexpected Services SSR/preload: '+route);
 for(const kind of variantsFor(p)){
  const tag=kind==='main-reserve'?reserveMain:kind==='main-nav-reserve'?reserveMain+reserveHeader:kind==='mobile-preload'?preload:'';
  let html=base;
  if(kind==='viewport-preload'){
    const viewport=html.match(/<meta\s+name="viewport"[^>]*>/gi);
    if(viewport?.length!==1)throw Error('Expected exactly one existing viewport meta: '+route);
    html=html.replace(viewport[0],'').replace(/<head(?:\s[^>]*)?>/i,x=>x+viewport[0]+preload);
  }else html=html.replace(/<head(?:\s[^>]*)?>/i,x=>x+tag);
  const bytes=Buffer.from(html);
  paths.set(kind+route,{bytes,gz:gzipSync(bytes)});
 }
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff','.otf':'font/otf','.mp4':'video/mp4','.webm':'video/webm','.ico':'image/x-icon','.ttf':'font/ttf','.wasm':'application/wasm'};
function localServer(kind){return createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1'),p=decodeURIComponent(u.pathname);
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
 if(p==='/cms/content'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end('{"items":[]}');}
 if(/^\/(api|cms)\//.test(p)){res.writeHead(404,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end('{}');}
 let body,type,packed;const h=paths.get(kind+p);
 if(h){body=h.bytes;packed=h.gz;type=mime['.html'];}
 else{let f=resolve(root,'.'+p);if(f!==root&&!f.startsWith(root+sep))throw Error('Path outside root');if((await stat(f)).isDirectory())f=join(f,'index.html');type=mime[extname(f).toLowerCase()]||'application/octet-stream';body=await readFile(f);if(/^text\/|^application\/json|image\/svg/.test(type)&&body.length>2048)packed=gzipSync(body);}
 const headers={'Content-Type':type,'Cache-Control':'no-store','Accept-Ranges':'bytes'};let status=200;
 if(req.headers.range&&/^bytes=\d+-\d*$/.test(req.headers.range)){const [start,end]=req.headers.range.slice(6).split('-');const a=Number(start),b=Math.min(end?Number(end):body.length-1,body.length-1);if(a>=body.length||a>b){res.writeHead(416,{'Content-Range':`bytes */${body.length}`});return res.end();}headers['Content-Range']=`bytes ${a}-${b}/${body.length}`;body=body.subarray(a,b+1);status=206;}
 else if(packed&&/\bgzip\b/.test(req.headers['accept-encoding']||'')){body=packed;headers['Content-Encoding']='gzip';headers.Vary='Accept-Encoding';}
 headers['Content-Length']=String(body.length);res.writeHead(status,headers);res.end(req.method==='HEAD'?undefined:body);
 }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Local resource unavailable');}});}
const servers={},urls={};
for(const v of ['baseline','main-reserve','main-nav-reserve','viewport-preload']){const s=servers[v]=localServer(v);await new Promise((r,j)=>s.listen(0,'127.0.0.1',r).once('error',j));urls[v]='http://127.0.0.1:'+s.address().port;}
const results=[];let browser;
try{browser=await chromium.launch({headless:true});console.log('Browser runner '+browser.version());
 for(const c of cases)for(let run=0;run<c.runs;run++)for(const variant of(run%2?[...variantsFor(c.page)].reverse():variantsFor(c.page))){
  const origin=urls[variant],mobile=c.width<700,context=await browser.newContext({viewport:{width:c.width,height:c.height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,colorScheme:c.theme,locale:c.market,serviceWorkers:'block'});
  const failed=[],blocked=new Set(),pageErrors=[],requests=[];
  await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.protocol==='data:'||u.protocol==='blob:'||u.origin===origin){if(!['GET','HEAD'].includes(route.request().method()))return route.abort();return route.continue();}blocked.add(u.hostname);return route.abort();});
  await context.addInitScript(({theme})=>{
   try{localStorage.setItem('yasin-portfolio-theme',theme);}catch{}
   const m=window.__metrics={lcp:[],shifts:[],longTasks:[],samples:[]};
   const describe=n=>n?.nodeType===1?[n.localName,n.id,typeof n.className==='string'?n.className.slice(0,120):''].filter(Boolean).join(' '):'node unavailable';
   try{new PerformanceObserver(list=>{for(const e of list.getEntries())m.lcp.push({t:e.startTime,element:describe(e.element),url:e.url});}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)m.shifts.push({t:e.startTime,value:e.value,sources:e.sources?.map(s=>({node:describe(s.node),previous:[s.previousRect.x,s.previousRect.y,s.previousRect.width,s.previousRect.height],current:[s.currentRect.x,s.currentRect.y,s.currentRect.width,s.currentRect.height]}))});}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())m.longTasks.push(e.duration);}).observe({type:'longtask',buffered:true});}catch{}
   let last='';const timer=setInterval(()=>{const main=document.querySelector('#store,#content'),hero=document.querySelector('.market-hero,.av-services-hero'),footer=document.querySelector('.ys-footer'),header=document.querySelector('.entry-navigation');const rect=e=>e?[Math.round(e.getBoundingClientRect().top),Math.round(e.getBoundingClientRect().height)]:null;const sample={main:rect(main),hero:rect(hero),footer:rect(footer),header:rect(header),bodyHeight:document.body?.scrollHeight,entryReady:document.body?.classList.contains('entry-navigation-ready')};const s=JSON.stringify(sample);if(s!==last){m.samples.push({t:Math.round(performance.now()),...sample});last=s;}if(performance.now()>7000)clearInterval(timer);},100);
  },{theme:c.theme});
  const page=await context.newPage();const cdp=await context.newCDPSession(page);
  if(mobile){await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});}
  page.on('request',r=>{if(r.url().startsWith(origin)&&/services-light-hero|catalog-banner/.test(r.url()))requests.push({url:new URL(r.url()).pathname,kind:r.resourceType()});});
  page.on('pageerror',e=>pageErrors.push(String(e).slice(0,400)));page.on('requestfailed',r=>{if(r.url().startsWith(origin))failed.push(new URL(r.url()).pathname);});
  const resp=await page.goto(origin+'/'+c.market+'/'+c.page+'/',{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForTimeout(7500);
  const metrics=await page.evaluate(()=>{const m=window.__metrics;let max=0,session=0,start=0,last=0;for(const e of m.shifts){if(e.t-last>1000||e.t-start>=5000){session=e.value;start=e.t;}else session+=e.value;last=e.t;max=Math.max(max,session);}const nav=performance.getEntriesByType('navigation')[0];const hero=document.querySelector('.market-hero,.av-services-hero'),h=hero?.getBoundingClientRect();const serviceImage=document.querySelector('.av-services-hero-photo');return {...m,cls:max,totalShifts:m.shifts.reduce((s,e)=>s+e.value,0),paint:Object.fromEntries(performance.getEntriesByType('paint').map(e=>[e.name,e.startTime])),resources:performance.getEntriesByType('resource').filter(e=>/services-light-hero|catalog-banner/.test(e.name)).map(e=>({path:new URL(e.name).pathname,start:e.startTime,finish:e.responseEnd,transfer:e.transferSize,initiator:e.initiatorType})),nav:{dom:nav?.domContentLoadedEventEnd,load:nav?.loadEventEnd},lang:document.documentElement.lang,dir:document.documentElement.dir,theme:document.documentElement.dataset.theme,viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,hero:h?[h.x,h.y,h.width,h.height]:null,heroText:hero?.querySelector('h1')?.textContent.trim(),serviceCurrentSrc:serviceImage?.currentSrc?new URL(serviceImage.currentSrc).pathname:null,storeCards:document.querySelectorAll('.market-card').length,serviceCards:document.querySelectorAll('[data-service-group]').length,firstProduct:document.querySelector('.market-card-link')?.getAttribute('href')};});
  // Read-only visual/filter responsiveness after taking interaction-free metrics; never submit.
  let filter=null;if(c.page==='services'){const btn=page.locator('button[data-service-filter="design"]');if(await btn.count()===1){await btn.click();filter=await page.locator('[data-service-group]:not([hidden])').count();}}
  if(run===0){await page.screenshot({path:join(out,`${c.market}-${c.page}-${c.width}-${variant}.png`),animations:'disabled'});}
  const row={case:c,variant,run:run+1,status:resp?.status(),metrics,requests,filter,failed:failed.slice(0,20),blocked:[...blocked],pageErrors:pageErrors.slice(0,8)};results.push(row);
  console.log(JSON.stringify({market:c.market,page:c.page,width:c.width,variant,run:run+1,status:row.status,cls:metrics.cls,total:metrics.totalShifts,lcp:metrics.lcp.at(-1),paint:metrics.paint,hero:metrics.hero,serviceCurrentSrc:metrics.serviceCurrentSrc,storeCards:metrics.storeCards,serviceCards:metrics.serviceCards,filter,scrollWidth:metrics.scrollWidth,requests,firstShifts:metrics.shifts.slice(0,3),failed:failed.length,pageErrors:pageErrors.length}));
  await writeFile(join(out,'comparison.json'),JSON.stringify({browser:browser.version(),throttling:'mobile CDP latency150ms/down200000Bps/up93750Bps/CPU4; desktop unthrottled; external denied; cache disabled; local static source',results},null,2));await context.close();
 }}
finally{await browser?.close();for(const s of Object.values(servers))s.closeAllConnections?.(),s.close();}
if(results.length!==cases.reduce((n,c)=>n+c.runs*variantsFor(c.page).length,0))throw Error('Incomplete browser run');
