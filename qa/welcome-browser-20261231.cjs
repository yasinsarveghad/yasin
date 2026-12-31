const { chromium } = require(process.env.YS_PLAYWRIGHT_MODULE);
const assert = require('node:assert/strict');
const root = 'http://127.0.0.1:4185';
const key = 'yasin-welcome-signature-session-v1';
async function context(browser,viewport,mode='light',reducedMotion='no-preference') {
 const ctx=await browser.newContext({viewport,colorScheme:mode,reducedMotion,
   isMobile:viewport.width<600,hasTouch:viewport.width<600});
 // Never contact production or third-party services, never emit analytics/conversions/orders.
 await ctx.route('**/*',async route=>{
  const req=route.request();const url=new URL(req.url());
  if(url.origin!==root||!['GET','HEAD'].includes(req.method()))return route.abort();
  if(url.pathname.startsWith('/cms/')||url.pathname.startsWith('/api/'))return route.fulfill({status:404,contentType:'application/json',body:'{}'});
  if(url.pathname==='/cdn-cgi/trace')return route.fulfill({status:200,contentType:'text/plain',body:'loc=US\n'});
  return route.continue();
 });
 await ctx.addInitScript(()=>{
  // Historical localStorage marker should not suppress new session playback.
  localStorage.setItem('yasin-welcome-signature-v2','1');
 });
 return ctx;
}
async function assertCurtain(page,viewport,mode) {
 const curtain=page.locator('.welcome-curtain');
 await curtain.waitFor({state:'attached',timeout:7500});
 const s=await curtain.evaluate(el=>{
  const css=getComputedStyle(el), svg=el.querySelector('svg'), r=svg.getBoundingClientRect();
  return{paths:svg.querySelectorAll('path').length,aria:el.getAttribute('aria-hidden'),pointer:css.pointerEvents,
    bg:css.backgroundColor,z:css.zIndex,x:r.x,y:r.y,w:r.width,h:r.height,vw:innerWidth,vh:innerHeight,overflow:getComputedStyle(document.documentElement).overflow,
    containsFocus:el.contains(document.activeElement)};
 });
 assert.equal(s.paths,4);assert.equal(s.aria,'true');assert.equal(s.pointer,'none');assert.equal(s.z,'20005');
 assert.equal(s.containsFocus,false);assert.ok(s.w>0&&s.h>0&&s.x>=0&&s.y>=0&&s.x+s.w<=s.vw+1&&s.y+s.h<=s.vh+1,JSON.stringify(s));
 assert.notEqual(s.overflow,'hidden');assert.equal(s.bg,mode==='dark'?'rgb(28, 28, 30)':'rgb(245, 245, 247)');
 assert.equal(await page.evaluate(k=>sessionStorage.getItem(k),key),'1');
 return s;
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 const rows=[];
 try{
  for(const spec of [
   {width:1440,height:900,locale:'en-us',mode:'light'},
   {width:768,height:1024,locale:'fa-ir',mode:'dark'},
   {width:390,height:844,locale:'ar-ae',mode:'light'},
   {width:320,height:700,locale:'de-de',mode:'dark'},
  ]){
   const viewport={width:spec.width,height:spec.height};
   const ctx=await context(browser,viewport,spec.mode);const page=await ctx.newPage();
   await page.goto(root+'/'+spec.locale+'/?theme='+spec.mode,{waitUntil:'commit'});
   const measured=await assertCurtain(page,viewport,spec.mode);
   if(spec.width===1440){
    // User interaction is not intercepted: an actual clickable control above the signed
    // welcome curtain receives its click. This is a harmless probe, no site submission.
    await page.evaluate(()=>{const b=document.createElement('button');b.id='welcome-qa-click';b.textContent='test';b.style.cssText='position:fixed;top:10px;left:10px;z-index:20010';b.onclick=()=>{window.__welcomeQAClicked=true;};document.body.append(b);});
    await page.locator('#welcome-qa-click').click();
    assert.equal(await page.evaluate(()=>window.__welcomeQAClicked),true);
    await page.locator('.welcome-curtain').waitFor({state:'detached',timeout:3500});
   }else{
    await page.locator('.welcome-curtain').waitFor({state:'detached',timeout:5000});
   }
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForTimeout(300);
   assert.equal(await page.locator('.welcome-curtain').count(),0,'reloaded session replayed');
   await page.goto(root+'/'+spec.locale+'/services/?theme='+spec.mode,{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('.welcome-curtain').count(),0,'non-Home intro');
   await page.goto(root+'/'+spec.locale+'/?theme='+spec.mode,{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('.welcome-curtain').count(),0,'same session route revisit replayed');
   rows.push({...spec,measured,sessionReplay:false});
   await ctx.close();
  }
  // New context (fresh session) repeats despite old persistent historical key.
  const ctx=await context(browser,{width:390,height:844},'dark');const page=await ctx.newPage();
  await page.goto(root+'/fa-ir/?theme=dark',{waitUntil:'commit'});
  const measured=await assertCurtain(page,{width:390,height:844},'dark');
  rows.push({newSession:true,measured});await ctx.close();
  // Reduced motion deliberately skips decorative animation.
  const quiet=await context(browser,{width:390,height:844},'dark','reduce');const quietPage=await quiet.newPage();
  await quietPage.goto(root+'/en-us/?theme=dark',{waitUntil:'domcontentloaded'});
  await quietPage.waitForTimeout(350);assert.equal(await quietPage.locator('.welcome-curtain').count(),0);
  rows.push({reducedMotion:true,curtainCount:0});await quiet.close();
  console.log('WELCOME_BROWSER_RESULTS '+JSON.stringify(rows));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
