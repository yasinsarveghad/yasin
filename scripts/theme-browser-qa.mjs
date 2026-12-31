// Private release gate: browser never communicates with production or submits data.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.YS_PLAYWRIGHT_PATH);
const base = 'http://127.0.0.1:4186';
const browser = await chromium.launch({headless:true});
const cases = [], issues=[], pages=[], localeTraces=[];
const widths = [320,375,768,1440];
const locales = ['en-us','fa-ir'];
async function context(width, initial='dark', reducedMotion='no-preference', colorScheme='light'){
  const ctx=await browser.newContext({viewport:{width,height:width>900?900:844},deviceScaleFactor:1,colorScheme,reducedMotion,serviceWorkers:'block'});
  await ctx.addInitScript(()=>{
    window.__ysQaLocaleTrace=[];
    new MutationObserver(records=>{
      for(const r of records)if(r.target===document.documentElement&&window.__ysQaLocaleTrace.length<40)
        window.__ysQaLocaleTrace.push({old:r.oldValue,now:r.target.dir,t:Math.round(performance.now())});
    }).observe(document,{subtree:true,attributes:true,attributeFilter:['dir'],attributeOldValue:true});
  });
  if(initial)await ctx.addInitScript(theme=>{if(!sessionStorage.getItem('qaThemeInitial')){localStorage.setItem('yasin-portfolio-theme',theme);sessionStorage.setItem('qaThemeInitial','1')}},initial);
  await ctx.route('**/*',async route=>{
    const req=route.request(), url=new URL(req.url());
    if(url.origin !== base || !['GET','HEAD'].includes(req.method())){
      if(req.method()!=='GET'&&req.method()!=='HEAD')issues.push('blocked outbound '+req.method()+' '+url.pathname);
      return route.abort();
    }
    if(url.pathname==='/cms/content')return route.fulfill({json:{items:[]}});
    if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/cdn-cgi/'))return route.fulfill({status:404,contentType:'application/json',body:'{}'});
    return route.continue();
  });
  return ctx;
}
async function go(page,route){
  const response=await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:45000});
  assert.equal(response?.status(),200,route);
  await page.waitForFunction(()=>window.PortfolioTheme?.current&&document.body&&document.documentElement.dataset.theme,null,{timeout:12000});
  await page.locator('h1').first().waitFor({state:'visible',timeout:12000});
  // Home's exported runtime can set default direction while hydrating. Its
  // regional UI deliberately mounts only after home-ready. Prove the settled
  // direction and record any initial direction mutations separately.
  const dir=route.startsWith('/fa-ir/')?'rtl':'ltr';
  if(/^\/(?:en-us|fa-ir)\/(?:\?[^#]*)?$/.test(route)){
    await page.waitForFunction(()=>{
      const nav=performance.getEntriesByType('navigation')[0];
      return performance.getEntriesByName('framer-hydration-effects-end').length>0 ||
        (document.readyState==='complete'&&nav?.loadEventEnd>0&&performance.now()-nav.loadEventEnd>=700);
    },null,{timeout:25000});
    await page.waitForFunction(expected=>document.documentElement.dir===expected,dir,{timeout:15000});
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(()=>document.documentElement.dir),dir,'settled Home direction');
    localeTraces.push({route,width:page.viewportSize().width,trace:await page.evaluate(()=>window.__ysQaLocaleTrace)});
  }else await page.waitForFunction(expected=>document.documentElement.dir===expected,dir,{timeout:12000});
}
async function state(page,want,{controls=false}={}){
  const found=await page.evaluate(()=>{
    const skin=document.querySelector('#portfolio-navigation')?.shadowRoot?.querySelector('.nav-skin');
    return {html:document.documentElement.dataset.theme,body:document.body.classList.contains('dark'),controller:window.PortfolioTheme.current,storage:localStorage.getItem('yasin-portfolio-theme'),scheme:document.documentElement.style.colorScheme,skin:skin?.classList.contains('dark'),dir:document.documentElement.dir,overflow:document.documentElement.scrollWidth-innerWidth};
  });
  assert.equal(found.html,want,JSON.stringify(found));
  assert.equal(found.body,want==='dark',JSON.stringify(found));
  assert.equal(found.controller,want,JSON.stringify(found));
  assert.equal(found.storage,want,JSON.stringify(found));
  assert.equal(found.scheme,want,JSON.stringify(found));
  assert.equal(found.dir,new URL(page.url()).pathname.startsWith('/fa-ir/')?'rtl':'ltr',JSON.stringify(found));
  if(found.skin!==undefined)assert.equal(found.skin,want==='dark',JSON.stringify(found));
  if(controls){
    const buttons=await page.locator('button[data-theme]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-pressed')));
    assert.ok(buttons.length&&buttons.every(v=>v===String(want==='dark')),JSON.stringify(buttons));
  }
  return found;
}
async function themeButton(page){
  const result=page.locator('dialog[open] button[data-theme]').first();
  if(await result.isVisible())return result;
  const expanded=page.locator('[data-dock][data-expanded="true"] button[data-theme]').first();
  if(await expanded.isVisible())return expanded;
  // At phone/tablet widths the responsive header already exposes a native
  // Menu button. Use that actual control instead of assuming the floating
  // dock is exposed (especially on the short Contact route).
  const width=page.viewportSize().width;
  if(width<768){
    await page.evaluate(()=>{document.activeElement?.blur();scrollTo({top:0,behavior:'instant'})});
    const menu=page.locator('.entry-navigation .entry-menu:visible');
    if(await menu.count()===0)await menu.waitFor({state:'visible',timeout:12000});
    await menu.click({timeout:12000});
  }else{
    await page.evaluate(()=>{document.activeElement?.blur();scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})});
    const more=page.locator('button[data-route="more"]:visible').last();
    await more.waitFor({state:'visible',timeout:15000});await more.click({timeout:15000});
  }
  const visible=page.locator('dialog[open] button[data-theme], [data-dock][data-expanded="true"] button[data-theme]').first();
  await visible.waitFor({state:'visible',timeout:10000});return visible;
}
async function toggle(page,want,{keyboard=false,motion=false}={}){
  const button=await themeButton(page);
  if(keyboard){await button.focus();await button.press('Enter');}else await button.click();
  const got=await state(page,want,{controls:true});
  if(keyboard){
    assert.equal(await button.evaluate(n=>n.matches(':focus')),true,'keyboard focus lost');
  }
  if(motion){
    const n=await page.locator('.theme-aura').count();assert.equal(n,1,'one aura reused');
    const aura=page.locator('.theme-aura').first();
    assert.equal(await aura.evaluate(n=>getComputedStyle(n.closest('.theme-aura-host')).pointerEvents),'none');
    await aura.waitFor({state:'hidden',timeout:2500});
  }
  // Small-screen More is an actual modal; release it so form interactions
  // continue normally without modifying the user's data.
  const dialog=page.locator('dialog[open]').filter({has:page.locator('button[data-theme]')}).first();
  if(await dialog.isVisible()){await button.press('Escape');await dialog.waitFor({state:'hidden',timeout:4000});}
  return got;
}
async function run(label, fn){
  try{await fn();cases.push({label,pass:true});console.log('PASS',label);}
  catch(error){cases.push({label,pass:false,error:String(error.stack||error)});console.error('FAIL',label,String(error.stack||error));}
}
try{
 for(const locale of locales)for(const width of widths){
  const ctx=await context(width);
  const page=await ctx.newPage();
  page.on('pageerror',e=>pages.push({url:page.url(),message:e.message}));
  await run(locale+' '+width+' Home > Services > Contact, persisted initial dark + reversible themes',async()=>{
   await go(page,'/'+locale+'/');let a=await state(page,'dark');assert.equal(a.dir,locale==='fa-ir'?'rtl':'ltr');
   let b=await toggle(page,'light',{motion:true});assert.ok(b.overflow<=Math.max(2,a.overflow));
   await toggle(page,'dark',{keyboard:true});
   await go(page,'/'+locale+'/services/');a=await state(page,'dark');
   const filters=page.locator('button[data-service-filter]'); await filters.nth(2).click();
   const selected=await filters.nth(2).getAttribute('data-service-filter');
   b=await toggle(page,'light',{motion:true});assert.ok(b.overflow<=Math.max(2,a.overflow));
   assert.equal(await page.locator('button[data-service-filter="'+selected+'"]').getAttribute('aria-pressed'),'true');
   await toggle(page,'dark',{keyboard:true});
   assert.equal(await page.locator('button[data-service-filter="'+selected+'"]').getAttribute('aria-pressed'),'true');
   await go(page,'/'+locale+'/contact/');await state(page,'dark');
   const panel=page.locator('#connect-panel');await panel.locator('textarea').fill('Synthetic private preview draft');
   await toggle(page,'light',{motion:true});assert.equal(await panel.locator('textarea:visible').inputValue(),'Synthetic private preview draft');
   await toggle(page,'dark',{keyboard:true});
   assert.equal(await panel.locator('textarea:visible').inputValue(),'Synthetic private preview draft');
  });
  await ctx.close();
 }
 for(const [locale,width] of [['en-us',1440],['fa-ir',375]]){
  const ctx=await context(width);const page=await ctx.newPage();page.on('pageerror',e=>pages.push({url:page.url(),message:e.message}));
  await run(locale+' '+width+' consultation + Store checkout state and cross-route navigation',async()=>{
    await go(page,'/'+locale+'/contact/');
    await page.locator('#connect-project').click();
    const panel=page.locator('#connect-panel');
    await panel.locator('input[type=radio]').first().check();
    await panel.locator('textarea').fill('Private QA overview');
    await panel.locator('button[type=submit]').click();
    await panel.locator('textarea').first().fill('Private QA goal');
    await toggle(page,'light',{motion:true});
    assert.equal(await panel.locator('textarea').first().inputValue(),'Private QA goal');
    await toggle(page,'dark',{keyboard:true});
    await panel.locator('button[data-back]').click();
    assert.equal(await panel.locator('textarea').inputValue(),'Private QA overview');
    assert.equal(await panel.locator('input[type=radio]').first().isChecked(),true);
    await go(page,'/'+locale+'/templates/');await state(page,'dark');
    await toggle(page,'light',{motion:true});
    await go(page,'/'+locale+'/templates/product/?item=framer-kanso&checkout=1&setup=brand&license=personal#brand');
    await state(page,'light');
    // The real checkout flow starts with the brand brief, not customization.
    // Complete only local fields and advance to the review (no order submit).
    await page.locator('input[name="brandName"]').fill('Private QA brand');
    await page.locator('input[name="email"]').fill('qa@example.invalid');
    await page.locator('form.ap-flow button[type=submit]').click();
    await page.locator('[data-ap-tab="layout"]').click({timeout:15000});
    const select=page.locator('select[name="layout"]');await select.selectOption('stack');
    const hasDock=await page.locator('button[data-route="more"]:visible').first().isVisible();
    if(hasDock)await toggle(page,'dark',{motion:true});
    else {await page.evaluate(()=>window.PortfolioTheme.set('dark'));await state(page,'dark');}
    assert.equal(await select.inputValue(),'stack');
    assert.equal(await page.locator('[data-ap-tab="layout"]').getAttribute('aria-selected'),'true');
    await go(page,'/'+locale+'/work/');await state(page,'dark');await toggle(page,'light',{motion:true});
    await go(page,'/'+locale+'/journal/');await state(page,'light');await toggle(page,'dark',{keyboard:true});
    const rapid=await themeButton(page);
    await rapid.click();await state(page,'light',{controls:true});
    await rapid.click();await state(page,'dark',{controls:true});
    assert.equal(await page.locator('.theme-aura').count(),1,'rapid reversal reuses single aura');
    await page.locator('.theme-aura').waitFor({state:'hidden',timeout:2500});
  });
  await ctx.close();
 }
 const ctx=await context(375,null,'reduce','dark');const page=await ctx.newPage();page.on('pageerror',e=>pages.push({url:page.url(),message:e.message}));
 await run('system dark startup, explicit theme, reduced-motion keyboard',async()=>{
   await go(page,'/en-us/contact/');await state(page,'dark');
   await toggle(page,'light',{keyboard:true});
   assert.equal(await page.locator('.theme-aura:visible').count(),0);
   await go(page,'/en-us/?theme=dark');await state(page,'dark');await toggle(page,'light',{keyboard:true});
   assert.equal(await page.locator('.theme-aura:visible').count(),0);
 });
 await ctx.close();
} finally {
 await browser.close();
 console.log(JSON.stringify({cases,pages,issues,localeTraces},null,2));
}
assert.equal(issues.length,0,'no POST or other mutating requests are permitted');
assert.equal(pages.length,0,'no uncaught browser page errors');
assert.equal(cases.filter(c=>!c.pass).length,0,'browser release gate failed');
