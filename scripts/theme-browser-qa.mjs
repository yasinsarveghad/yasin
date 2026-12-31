// Private release gate: browser never communicates with production or submits data.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.YS_PLAYWRIGHT_PATH);
const base = 'http://127.0.0.1:4186';
const browser = await chromium.launch({headless:true});
const cases = [], issues=[], pages=[], localeTraces=[], entryTraces=[], knownEntryIssues=[];
const entryCssPath='/concept-02/entry-navigation.css';
const entryCss=readFileSync(new URL('../dist/concept-02/entry-navigation.css',import.meta.url),'utf8');
// Preserve the real stylesheet and imported bytes; unique localhost query
// strings ensure the existing imports cannot be satisfied by another cache.
const delayedEntryCss=entryCss.replace('/concept-02/glass-action.css?v=1','/concept-02/glass-action.css?v=1&qa-entry-delay=1').replace('/concept-02/dock-lens-tokens.css','/concept-02/dock-lens-tokens.css?qa-entry-delay=1');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entryModule=readFileSync(new URL('../dist/concept-02/entry-navigation.mjs',import.meta.url),'utf8');
const baselineStart=entryModule.indexOf('// CSSOM presence alone');
const baselineEnd=entryModule.indexOf('export function mountEntryNavigation');
assert.ok(baselineStart>=0&&baselineEnd>baselineStart,'baseline comparison source boundaries');
const baselineEntry=(entryModule.slice(0,baselineStart)+entryModule.slice(baselineEnd))
  .replace("  const homeOverlay = Boolean(window.PortfolioHome || location.pathname.startsWith('/kaviyan-concept/'));\n  if (homeOverlay) {","  if (window.PortfolioHome || location.pathname.startsWith('/kaviyan-concept/')) {")
  .replace("  // Do not let an unstyled header enter the document flow.\n  if (homeOverlay) header.style.display = 'none';\n","")
  .replace("    if (homeOverlay) header.style.removeProperty('display');\n","")
  .replace("  if (homeOverlay) waitForEntryStyles({styles, header, reveal, onStyleError});\n  else if (styles.sheet) reveal();","  if (styles.sheet) reveal();");
const baselineEntrySha=createHash('sha256').update(baselineEntry).digest('hex');
assert.equal(baselineEntrySha,'f70c57e20fd5815f241d6ceb68dc955ec3b21ac8ee88b1900fb58bcfb5097cbd','exact previous live entry module, not an approximation');

const widths = [320,375,768,1440];
const locales = ['en-us','fa-ir'];
async function context(width, initial='dark', reducedMotion='no-preference', colorScheme='light', entryTest=null, cmsFixture=null){
  const ctx=await browser.newContext({viewport:{width,height:width>900?900:844},deviceScaleFactor:1,colorScheme,reducedMotion,serviceWorkers:'block'});
  await ctx.addInitScript(()=>{
    window.__ysQaLocaleTrace=[];
    new MutationObserver(records=>{
      for(const r of records)if(r.target===document.documentElement&&window.__ysQaLocaleTrace.length<40)
        window.__ysQaLocaleTrace.push({old:r.oldValue,now:r.target.dir,t:Math.round(performance.now())});
    }).observe(document,{subtree:true,attributes:true,attributeFilter:['dir'],attributeOldValue:true});
  });
  if(entryTest)await ctx.addInitScript(()=>{
    const trace=window.__ysQaEntryTrace=[];
    const shifts=window.__ysQaEntryShifts=[];
    let previous='';
    try{new PerformanceObserver(list=>{
      for(const entry of list.getEntries())if(!entry.hadRecentInput){
        const canvas=entry.sources.filter(source=>source.node?.id==='concept-canvas');
        if(canvas.length)shifts.push({t:Math.round(entry.startTime),value:entry.value,canvas:canvas.map(source=>({from:source.previousRect.y,to:source.currentRect.y}))});
      }
    }).observe({type:'layout-shift',buffered:true});}catch{}
    function sample(){
      const header=document.querySelector('.entry-navigation');
      if(header){
        const css=getComputedStyle(header),nav=header.querySelector('nav');
        const canvas=document.getElementById('concept-canvas');
        const state={hidden:header.hidden,visible:!header.hidden&&css.display!=='none'&&header.getBoundingClientRect().height>0,
          position:css.position,nav:nav?getComputedStyle(nav).display:'',ink:css.getPropertyValue('--entry-ink').trim(),
          ready:document.body.classList.contains('entry-navigation-ready'),fallback:document.body.hasAttribute('data-entry-fallback'),
          canvasTop:canvas?Math.round(canvas.getBoundingClientRect().top):null,scroll:Math.round(scrollY)};
        const key=JSON.stringify(state);
        if(key!==previous&&trace.length<200){trace.push({t:Math.round(performance.now()),...state});previous=key;}
      }
      if(performance.now()<20000)requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  if(initial)await ctx.addInitScript(theme=>{if(!sessionStorage.getItem('qaThemeInitial')){localStorage.setItem('yasin-portfolio-theme',theme);sessionStorage.setItem('qaThemeInitial','1')}},initial);
  await ctx.route('**/*',async route=>{
    const req=route.request(), url=new URL(req.url());
    if(url.origin !== base || !['GET','HEAD'].includes(req.method())){
      if(req.method()!=='GET'&&req.method()!=='HEAD')issues.push('blocked outbound '+req.method()+' '+url.pathname);
      return route.abort();
    }
    if(entryTest?.variant==='baseline'&&url.pathname==='/concept-02/entry-navigation.mjs'){
      entryTest.requests.push({path:url.pathname,mode:'verified-baseline'});
      return route.fulfill({status:200,contentType:'text/javascript',body:baselineEntry});
    }
    if(entryTest&&url.pathname===entryCssPath){
      entryTest.requests.push({path:url.pathname,mode:entryTest.mode});
      if(entryTest.mode==='error')return route.abort('failed');
      await wait(1700);
      return route.fulfill({status:200,contentType:'text/css',body:delayedEntryCss});
    }
    if(entryTest?.mode==='delay'&&url.searchParams.get('qa-entry-delay')==='1'&&
        ['/concept-02/glass-action.css','/concept-02/dock-lens-tokens.css'].includes(url.pathname)){
      entryTest.requests.push({path:url.pathname,mode:'import-delay'});
      await wait(850);
      return route.continue();
    }
    if(url.pathname==='/cms/content')return route.fulfill({json:cmsFixture??{items:[]}});
    if(cmsFixture&&(/^\/(?:en-us|fa-ir)\/journal\/qa-(?:latest|older)-note\/$/.test(url.pathname)||
      (cmsFixture.items?.some(item=>item.slug==='ai-workflow-automation-pilot')&&/^\/(?:en-us|fa-ir)\/journal\/ai-workflow-(?:automation-pilot|interactive-studio-demo)\/$/.test(url.pathname))))
      return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Local synthetic target</title><h1>Local synthetic target</h1>'});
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
// Exercise the same production module in a real browser under delayed CSS,
// delayed real imports, and a blocked stylesheet. Existing theme and route
// tests below remain unchanged and cover the ordinary cached/fast path.
async function exerciseEntry({route,width,mode,expectedPosition,keyboardMenu=false,linkRoute=false}){
  const entryTest={mode,requests:[]};
  const ctx=await context(width,'light','no-preference','light',entryTest);
  const page=await ctx.newPage();
  const isHome=/^\/(?:en-us|fa-ir)\/$/.test(route);
  let recorded=false;
  page.on('pageerror',e=>pages.push({url:page.url(),message:e.message}));
  try{
    const response=await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:45000});
    assert.equal(response?.status(),200,route);
    const header=page.locator('.entry-navigation');
    await header.waitFor({state:'attached',timeout:15000});
    if(mode==='error'){
      assert.ok(isHome,'regular CSS abort is separately compared to the verified baseline');
      // Home has no onStyleError callback; its existing shadow dock is the
      // independent navigation fallback. Never require a fabricated attribute.
      await page.locator('#portfolio-navigation nav[data-dock]').waitFor({state:'visible',timeout:15000});
      assert.equal(await header.isVisible(),false,'custom Home header must stay hidden on style error');
      assert.equal(await page.evaluate(()=>document.body.classList.contains('entry-navigation-ready')),false,'Home custom header must not claim readiness');
    }else{
      await page.waitForFunction(()=>document.body.classList.contains('entry-navigation-ready'),null,{timeout:15000});
      await header.waitFor({state:'visible',timeout:15000});
      assert.equal(await header.count(),1,'one entry header');
      assert.deepEqual(await header.evaluate(n=>({position:getComputedStyle(n).position,nav:getComputedStyle(n.querySelector('nav')).display})),{position:expectedPosition,nav:'grid'});
    }
    await page.waitForTimeout(350);
    const measured=await page.evaluate(()=>({trace:window.__ysQaEntryTrace,shifts:window.__ysQaEntryShifts}));
    entryTraces.push({route,width,mode,requests:entryTest.requests,...measured});recorded=true;
    assert.ok(entryTest.requests.some(request=>request.path===entryCssPath),'actual entry CSS request intercepted');
    assert.ok(measured.trace.length,'actual header computed frames captured');
    if(isHome||mode==='error')assert.ok(measured.trace.some(frame=>frame.hidden&&!frame.ready),'delayed/error CSS captured a waiting frame');
    assert.ok(measured.trace.every(frame=>!frame.visible||(frame.position===expectedPosition&&frame.nav==='grid'&&frame.ink&&frame.ready)),'no visible unstyled header frame');
    if(isHome){
      assert.ok(measured.trace.every(frame=>frame.canvasTop===null||frame.scroll!==0||Math.abs(frame.canvasTop)<=4),'Home canvas not pushed into flow by entry header');
      assert.equal(measured.shifts.length,0,'no Home canvas layout-shift entries');
    }
    if(mode==='delay'){
      for(const path of ['/concept-02/glass-action.css','/concept-02/dock-lens-tokens.css']) assert.ok(entryTest.requests.some(request=>request.path===path&&request.mode==='import-delay'),'real delayed import '+path);
      assert.ok(measured.trace.some(frame=>frame.visible&&frame.ready),'computed ready frame captured');
      if(keyboardMenu){
        const menu=header.locator('.entry-menu');await menu.focus();await menu.press('Enter');
        await page.locator('#more-panel').waitFor({state:'visible',timeout:10000});
        await page.keyboard.press('Escape');
        await page.locator('#more-panel').waitFor({state:'hidden',timeout:10000});
        assert.equal(await menu.evaluate(n=>n.matches(':focus')),true,'entry menu restores keyboard focus');
      }
      if(linkRoute){
        const link=header.locator('a[data-entry-route="services"]');
        await link.focus();await link.press('Enter');
        await page.waitForURL('**/en-us/services/**',{timeout:20000});
      }
    }else{
      const native=page.locator('#portfolio-navigation nav[data-dock] button[data-route="work"]');
      assert.equal(await native.isEnabled(),true);
      await native.focus();await native.press('Enter');
      await page.waitForURL(url=>url.pathname===route+'work/',{timeout:20000});
    }
  } finally {
    if(!recorded){
      const measured=await page.evaluate(()=>({trace:window.__ysQaEntryTrace,shifts:window.__ysQaEntryShifts})).catch(()=>({trace:[],shifts:[]}));
      entryTraces.push({route,width,mode,requests:entryTest.requests,...measured});
    }
    await ctx.close();
  }
}

// Known independent regular-route failure: the old route-specific CSS can
// style the outer header while a failed entry stylesheet leaves nav unstyled.
// Require actual parity with the verified prior module under the same abort;
// report the defect, never call this a functioning regular fallback.
async function observeRegularAbort(variant){
  const entryTest={mode:'error',variant,requests:[]};
  const ctx=await context(1440,'light','no-preference','light',entryTest);
  const page=await ctx.newPage();
  page.on('pageerror',e=>pages.push({url:page.url(),message:e.message}));
  try{
    const response=await page.goto(base+'/en-us/services/',{waitUntil:'domcontentloaded',timeout:45000});
    assert.equal(response?.status(),200);
    const header=page.locator('.entry-navigation');
    await header.waitFor({state:'attached',timeout:15000});
    await page.waitForFunction(()=>document.body.classList.contains('entry-navigation-ready')||document.body.hasAttribute('data-entry-fallback'),null,{timeout:15000});
    await page.waitForTimeout(500);
    const measured=await page.evaluate(()=>({trace:window.__ysQaEntryTrace,shifts:window.__ysQaEntryShifts,
      current:(()=>{
        const n=document.querySelector('.entry-navigation'),css=getComputedStyle(n);
        return {hidden:n.hidden,visible:!n.hidden&&css.display!=='none'&&n.getBoundingClientRect().height>0,
          position:css.position,nav:getComputedStyle(n.querySelector('nav')).display,
          ready:document.body.classList.contains('entry-navigation-ready'),fallback:document.body.hasAttribute('data-entry-fallback')};
      })()
    }));
    entryTraces.push({route:'/en-us/services/',width:1440,mode:'error',variant,requests:entryTest.requests,baselineEntrySha,...measured});
    assert.ok(entryTest.requests.some(request=>request.path===entryCssPath),'actual stylesheet abort requested');
    if(variant==='baseline')assert.ok(entryTest.requests.some(request=>request.mode==='verified-baseline'),'exact verified baseline module served');
    return measured.current;
  } finally {await ctx.close();}
}
async function regularAbortNonregression(){
  const baseline=await observeRegularAbort('baseline');
  const candidate=await observeRegularAbort('candidate');
  assert.deepEqual(candidate,baseline,'Home-only change must not change regular CSS abort behavior');
  assert.deepEqual(baseline,{hidden:false,visible:true,position:'absolute',nav:'block',ready:true,fallback:false},
    'explicitly reproduce the already observed regular fallback defect');
  knownEntryIssues.push({route:'/en-us/services/',mode:'CSS abort',description:'Existing regular entry header incorrectly claims ready with unstyled block nav and no fallback; unchanged by Home-only candidate',baseline,candidate});
}

// Published-only, synthetic fixture. The existing localhost route interception
// blocks every mutation and external request; no live article is created.
const qaJournalRecords = [
  {slug:'qa-latest-note',title:'QA newest note',fa:'جدیدترین یادداشت آزمایشی',date:'2026-12-31',category:'Workflow automation',cover:'/journal/assets/workflow-handoff.webp'},
  {slug:'connect-with-intention',title:'QA updated note',fa:'یادداشت آزمایشی به‌روز',date:'2026-12-30',category:'Workflow automation',cover:'/journal/assets/ai-human-review.webp'},
  {slug:'qa-older-note',title:'QA older note',fa:'یادداشت آزمایشی پیشین',date:'2026-12-29',category:'UI/UX design',cover:'/journal/assets/interface-next-step.webp'},
  {slug:'qa-disabled-note',title:'QA disabled note',fa:'یادداشت آزمایشی غیرفعال',date:'2027-01-01',category:'Workflow automation',enabled:false},
  {slug:'start-with-the-process',title:'QA disabled static override',fa:'یادداشت ثابت غیرفعال',enabled:false}
];
const qaJournalFixture={items:qaJournalRecords.map(({slug,fa,...data})=>({kind:'articles',slug,revision:1,data:{
  enabled:true,summary:'Synthetic published-content fixture only.',coverAlt:'Fixture illustration of a workflow',
  localizations:{fa:{title:fa,summary:'فقط دادهٔ آزمایشی انتشار',coverAlt:'تصویر آزمایشی گردش کار'}},...data
}}))};
async function exercisePublishedJournal(locale,width,theme){
  const ctx=await context(width,theme,'no-preference',theme,null,qaJournalFixture);
  const page=await ctx.newPage();
  page.on('pageerror',e=>pages.push({url:page.url(),message:e.message}));
  const root='/'+locale, first=['qa-latest-note','connect-with-intention','qa-older-note'];
  const slugs=()=>page.locator('[data-cms-grid] > [data-cms-slug]:visible').evaluateAll(nodes=>nodes.map(node=>node.dataset.cmsSlug));
  const cover='/journal/assets/workflow-handoff.webp';
  async function checkList(path,expected){
    await go(page,root+path);
    await page.waitForFunction(()=>window.YasinCMS?.list('articles').length===5,null,{timeout:15000});
    try {
      await page.waitForFunction(slugs=>JSON.stringify([...document.querySelectorAll('[data-cms-grid] > [data-cms-slug]')].filter(node=>!node.hidden).map(node=>node.dataset.cmsSlug))===JSON.stringify(slugs),expected,{timeout:15000});
    } catch(error) {
      console.error('Journal placement diagnostic',path,expected,await page.locator('[data-cms-grid] > [data-cms-slug]').evaluateAll(nodes=>nodes.map(n=>({slug:n.dataset.cmsSlug,hidden:n.hidden,display:getComputedStyle(n).display}))));
      throw error;
    }
    assert.deepEqual(await slugs(),expected);
    assert.equal(new Set(expected).size,expected.length);
    assert.ok((await state(page,theme)).overflow<=2);
    await page.evaluate(()=>window.dispatchEvent(new Event('yasin-cms-ready')));
    await page.waitForTimeout(150);
    assert.deepEqual(await slugs(),expected,'repeat CMS refresh must not duplicate or reorder');
  }
  try{
    await checkList('/journal/',first);
    const newest=page.locator('[data-cms-grid] > [data-cms-slug="qa-latest-note"]');
    assert.equal(await newest.locator('h3').textContent(),locale==='fa-ir'?'جدیدترین یادداشت آزمایشی':'QA newest note');
    assert.equal(await newest.locator('.journal-cover img').getAttribute('src'),cover);
    assert.equal(await newest.locator('.journal-cover img').getAttribute('alt'),locale==='fa-ir'?'تصویر آزمایشی گردش کار':'Fixture illustration of a workflow');
    await checkList('/journal/all-posts/',[...first,'make-the-next-step-clear']);
    await checkList('/journal/topics/automation/',first.slice(0,2));
    await checkList('/journal/topics/interface-design/',['qa-older-note','make-the-next-step-clear']);
    await go(page,root+'/');
    // The original Spotlight shows one active feature at a time. Verify all
    // destinations in the actual Stage, then activate each existing Queue row
    // via real pointer input. Do not force visibility or edit carousel state.
    const stage=page.locator('#story-stage');
    const queue=page.locator('#story-queue');
    const spotlight=page.locator('section[data-framer-name="Stories"] [data-kv-stories]');
    const destinations=()=>stage.locator('a[data-home-action="note"]').evaluateAll(nodes=>[...new Set(nodes.map(node=>new URL(node.href).pathname))]);
    const expected=[...first.map(slug=>root+'/journal/'+slug+'/'),root+'/journal/'];
    await page.waitForFunction(paths=>JSON.stringify([...new Set([...document.querySelectorAll('#story-stage a[data-home-action="note"]')].map(node=>new URL(node.href).pathname))])===JSON.stringify(paths),expected,{timeout:15000});
    assert.deepEqual(await destinations(),expected,'three Home recent Stage destinations and browse CTA in slot order');
    assert.equal(await queue.locator(':scope > *').count(),4);
    async function activate(i){
      const row=queue.locator(':scope > *').nth(i);
      await row.scrollIntoViewIfNeeded();
      await row.click();
      await page.waitForFunction(index=>document.querySelector('section[data-framer-name="Stories"] [data-kv-stories]')?.getAttribute('data-kv-stories')===String(index),i,{timeout:15000});
      assert.equal(await spotlight.getAttribute('data-kv-stories'),String(i));
      const slot=stage.locator(':scope > *').nth(i);
      // home-actions replaces the legacy Framer link with the approved visible
      // glass CTA; assert and click the actual improved control, not its hidden source.
      const link=slot.locator('a.home-action');
      await link.waitFor({state:'visible',timeout:15000});
      await page.waitForFunction(index=>{const node=document.querySelector('#story-stage')?.children[index];return node&&getComputedStyle(node).pointerEvents!=='none'&&Number(getComputedStyle(node).opacity)>.9;},i,{timeout:15000});
      assert.equal(await link.evaluate(node=>new URL(node.href).pathname),expected[i]);
      return {link,slot};
    }
    for(let i=0;i<expected.length;i++){
      const {slot}=await activate(i);
      if(i===0){
        assert.equal(await slot.locator('[data-framer-name="Title"] .framer-text').first().textContent(),locale==='fa-ir'?'جدیدترین یادداشت آزمایشی':'QA newest note');
        assert.ok(await slot.locator('img').evaluateAll(nodes=>nodes.some(node=>node.getAttribute('src')==='/journal/assets/workflow-handoff.webp')));
      }
      if(i===2){
        assert.equal(await slot.locator('[data-framer-name="Title"] .framer-text').first().textContent(),locale==='fa-ir'?'یادداشت آزمایشی پیشین':'QA older note');
        assert.ok(await slot.locator('img').evaluateAll(nodes=>nodes.some(node=>node.getAttribute('src')==='/journal/assets/interface-next-step.webp')));
      }
    }
    assert.ok((await state(page,theme)).overflow<=2);
    await page.evaluate(()=>window.dispatchEvent(new Event('yasin-cms-ready')));
    await page.waitForTimeout(400);
    assert.deepEqual(await destinations(),expected,'repeat refresh leaves Home recent Stage links stable');
    const other=theme==='dark'?'light':'dark';
    assert.ok((await toggle(page,other,{motion:true})).overflow<=2);
    assert.deepEqual(await destinations(),expected,'theme change retains all Home Stage destinations');
    // Actual click must reach the correct local-only fixture destination for
    // both newly published article links, not merely expose an href attribute.
    for(const i of [0,2]){
      const {link}=await activate(i);
      const request=page.waitForRequest(r=>new URL(r.url()).origin===base&&new URL(r.url()).pathname===expected[i]&&r.method()==='GET',{timeout:15000});
      await link.click({timeout:15000});
      assert.equal(new URL((await request).url()).pathname,expected[i]);
      await page.waitForURL(url=>url.pathname===expected[i],{timeout:15000});
      await go(page,root+'/');
      await page.waitForFunction(paths=>JSON.stringify([...new Set([...document.querySelectorAll('#story-stage a[data-home-action="note"]')].map(node=>new URL(node.href).pathname))])===JSON.stringify(paths),expected,{timeout:15000});
    }
  }finally{await ctx.close();}
}

// Regression fixture mirrors the real public CMS item envelope observed on
// December 31: these are published records, not drafts. Both have empty date
// and cover, no timestamp and no authored FA translation; preserve the approved
// per-slug artwork fallback and do not infer chronology from revision.
const undatedPublicRecords=[
  {kind:'articles',slug:'ai-workflow-automation-pilot',revision:3,data:{title:'How to Pilot AI Workflow Automation Without Disrupting Your Team',summary:'Public-shape fixture only.',date:'',cover:'',coverAlt:'',category:'',tags:[],enabled:true,localizations:{}}},
  {kind:'articles',slug:'ai-workflow-interactive-studio-demo',revision:2,data:{title:'How to Pilot AI Workflow Automation — Interactive Demo',summary:'Public-shape fixture only.',date:'',cover:'',coverAlt:'',category:'AI & Automation',tags:['AI automation','Workflow design','Publishing Studio Demo'],enabled:true,byline:'Yasin Sarveghad',localizations:{}}}
];
async function exerciseUndatedPublicJournal(locale,width,theme){
  const ctx=await context(width,theme,'no-preference',theme,null,{items:undatedPublicRecords});
  const page=await ctx.newPage();
  page.on('pageerror',e=>pages.push({url:page.url(),message:e.message}));
  const prefix='/'+locale, published=undatedPublicRecords.map(x=>x.slug), legacy=['start-with-the-process','connect-with-intention','make-the-next-step-clear'];
  const covers=['/journal/assets/pilot-without-disruption.webp','/journal/assets/interactive-demo.webp'];
  const visibleGrid=()=>page.locator('[data-cms-grid] > [data-cms-slug]:visible').evaluateAll(nodes=>nodes.map(node=>node.dataset.cmsSlug));
  async function checkList(path,expected){
    await go(page,prefix+path);
    await page.waitForFunction(()=>window.YasinCMS?.list('articles').length===2,null,{timeout:15000});
    await page.waitForFunction(order=>JSON.stringify([...document.querySelectorAll('[data-cms-grid] > [data-cms-slug]')].filter(node=>!node.hidden).map(node=>node.dataset.cmsSlug))===JSON.stringify(order),expected,{timeout:15000});
    assert.deepEqual(await visibleGrid(),expected);
    assert.equal(new Set(expected).size,expected.length);
    assert.ok((await state(page,theme)).overflow<=2);
    assert.deepEqual(await page.evaluate(()=>window.YasinCMS.list('articles').map(x=>x.date)),['',''],'no fabricated date');
    await page.evaluate(()=>window.dispatchEvent(new Event('yasin-cms-ready')));
    await page.waitForTimeout(150);
    assert.deepEqual(await visibleGrid(),expected,'repeat refresh retains published records');
  }
  try{
    await checkList('/journal/',[...published,legacy[0]]);
    for(let i=0;i<published.length;i++){
      const card=page.locator('[data-cms-grid] > [data-cms-slug="'+published[i]+'"]');
      assert.ok(await card.isVisible());
      assert.ok(await card.evaluate(el=>el.getBoundingClientRect().height>0));
      assert.equal(await card.locator('h3').textContent(),undatedPublicRecords[i].data.title,'untranslated public title remains authentic');
      const image=card.locator('.journal-cover img');
      assert.equal(await image.getAttribute('src'),covers[i],'per-slug approved cover, not borrowed');
      const alt=await image.getAttribute('alt');
      assert.ok(alt?.trim());
      if(locale==='fa-ir')assert.match(alt,/[^\u0000-\u007f]/,'approved localized fallback image alt');
    }
    await checkList('/journal/all-posts/',[...published,...legacy]);
    await checkList('/journal/topics/automation/',[...published,legacy[1]]);
    await checkList('/journal/topics/interface-design/',[legacy[2]]);
    await go(page,prefix+'/');
    const stage=page.locator('#story-stage'),queue=page.locator('#story-queue'),spotlight=page.locator('section[data-framer-name="Stories"] [data-kv-stories]');
    const expected=[...published,legacy[0]].map(slug=>prefix+'/journal/'+slug+'/').concat(prefix+'/journal/');
    const destinations=()=>stage.locator('a[data-home-action="note"]').evaluateAll(nodes=>[...new Set(nodes.map(node=>new URL(node.href).pathname))]);
    await page.waitForFunction(paths=>JSON.stringify([...new Set([...document.querySelectorAll('#story-stage a[data-home-action="note"]')].map(node=>new URL(node.href).pathname))])===JSON.stringify(paths),expected,{timeout:15000});
    assert.deepEqual(await destinations(),expected);
    assert.equal(await queue.locator(':scope > *').count(),4);
    const expectedTitles=[...undatedPublicRecords.map(item=>item.data.title),
      locale==='fa-ir'?'از فرایند شروع کنید.':'Start with the process.',
      locale==='fa-ir'?'مشاهدهٔ مجله':'Explore the journal'];
    const expectedCovers=[...covers,'/journal/assets/ai-human-review.webp',covers[0]];
    const ownedActions=()=>stage.locator(':scope > *').evaluateAll(nodes=>nodes.map(node=>{
      const legacy=node.querySelector('a.framer-COTOK[data-home-action="note"]');
      const generated=node.querySelector('a.home-action');
      return {legacy:legacy?new URL(legacy.href).pathname:null,generated:generated?new URL(generated.href).pathname:null,
        legacyIdentity:generated?.hasAttribute('data-original-home-href')??false,
        legacyDestination:generated?.hasAttribute('data-home-destination')??false};
    }));
    const expectedActions=expected.map(path=>({legacy:path,generated:path,legacyIdentity:false,legacyDestination:false}));
    async function assertAllActions(){
      assert.deepEqual(await destinations(),expected);
      assert.deepEqual(await ownedActions(),expectedActions,'visible glass and original Framer slot destinations must agree without shared ownership');
    }
    async function activate(i){
      const row=queue.locator(':scope > *').nth(i);
      await row.scrollIntoViewIfNeeded();
      await row.click();
      await page.waitForFunction(index=>document.querySelector('section[data-framer-name="Stories"] [data-kv-stories]')?.getAttribute('data-kv-stories')===String(index),i,{timeout:15000});
      assert.equal(await spotlight.getAttribute('data-kv-stories'),String(i));
      const slot=stage.locator(':scope > *').nth(i),link=slot.locator('a.home-action');
      await link.waitFor({state:'visible',timeout:15000});
      await page.waitForFunction(index=>{const node=document.querySelector('#story-stage')?.children[index];return node&&getComputedStyle(node).pointerEvents!=='none'&&Number(getComputedStyle(node).opacity)>.9;},i,{timeout:15000});
      assert.equal(await link.evaluate(node=>new URL(node.href).pathname),expected[i],'active visible glass CTA must navigate to selected slot');
      assert.equal(await slot.locator('a.framer-COTOK[data-home-action="note"]').evaluate(node=>new URL(node.href).pathname),expected[i],'original source anchor agrees');
      assert.equal(await slot.locator('[data-framer-name="Title"] .framer-text').first().textContent(),expectedTitles[i]);
      assert.ok(await slot.locator('img').evaluateAll((nodes,cover)=>nodes.some(node=>node.getAttribute('src')===cover),expectedCovers[i]));
      await assertAllActions();
      return link;
    }
    await assertAllActions();
    for(const i of [0,1,2,3,1,2,3,0])await activate(i);
    assert.ok((await state(page,theme)).overflow<=2);
    await page.evaluate(()=>window.dispatchEvent(new Event('yasin-cms-ready')));
    await page.waitForTimeout(400);
    await assertAllActions();
    assert.deepEqual(await page.evaluate(()=>window.YasinCMS.list('articles').map(x=>x.date)),['','']);
    const other=theme==='dark'?'light':'dark';
    assert.ok((await toggle(page,other,{motion:true})).overflow<=2);
    await assertAllActions();
    for(const i of [2,3,1])await activate(i);
    // Actual user clicks reach each of the four selected local destinations,
    // including the original static article shifted to slot 3 and the browse CTA.
    for(const i of [0,1,2,3]){
      const link=await activate(i);
      const request=page.waitForRequest(r=>new URL(r.url()).origin===base&&new URL(r.url()).pathname===expected[i]&&r.method()==='GET',{timeout:15000});
      await link.click({timeout:15000});
      assert.equal(new URL((await request).url()).pathname,expected[i]);
      await page.waitForURL(url=>url.pathname===expected[i],{timeout:15000});
      await go(page,prefix+'/');
      await page.waitForFunction(paths=>JSON.stringify([...new Set([...document.querySelectorAll('#story-stage a[data-home-action="note"]')].map(node=>new URL(node.href).pathname))])===JSON.stringify(paths),expected,{timeout:15000});
      await assertAllActions();
    }
  }finally{await ctx.close();}
}

async function run(label, fn){
  try{await fn();cases.push({label,pass:true});console.log('PASS',label);}
  catch(error){cases.push({label,pass:false,error:String(error.stack||error)});console.error('FAIL',label,String(error.stack||error));}
}
try{
 for(const test of [
   {route:'/en-us/',width:1440,expectedPosition:'absolute',mode:'delay',linkRoute:true},
   {route:'/en-us/',width:1440,expectedPosition:'absolute',mode:'delay'},
   {route:'/fa-ir/',width:375,expectedPosition:'absolute',mode:'delay',keyboardMenu:true},
   {route:'/fa-ir/',width:768,expectedPosition:'absolute',mode:'delay'},
   {route:'/en-us/services/',width:375,expectedPosition:'absolute',mode:'delay',keyboardMenu:true},
   {route:'/en-us/',width:1440,expectedPosition:'absolute',mode:'error'},
   {route:'/fa-ir/',width:375,expectedPosition:'absolute',mode:'error'}
 ]) await run('entry CSS '+test.mode+' '+test.route+' '+test.width,()=>exerciseEntry(test));
 await run('regular CSS abort exact baseline vs candidate nonregression (known fallback defect)',regularAbortNonregression);
 for(const [locale,width,theme] of [['en-us',1440,'light'],['fa-ir',375,'dark']]) await run(locale+' '+width+' published Journal latest/archive/category and Home recent, '+theme,()=>exercisePublishedJournal(locale,width,theme));
 for(const [locale,width,theme] of [['en-us',1440,'light'],['fa-ir',375,'dark']]) await run(locale+' '+width+' undated real-shape public articles retain visibility and approved covers, '+theme,()=>exerciseUndatedPublicJournal(locale,width,theme));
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
 console.log(JSON.stringify({cases,pages,issues,localeTraces,entryTraces,knownEntryIssues},null,2));
}
assert.equal(issues.length,0,'no POST or other mutating requests are permitted');
assert.equal(pages.length,0,'no uncaught browser page errors');
assert.equal(cases.filter(c=>!c.pass).length,0,'browser release gate failed');
