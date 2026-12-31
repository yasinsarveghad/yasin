// Isolated consent regression: all requests stay at localhost, real Zaraz and
// customer telemetry/actions are never called. The two buttons use a mock API.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium,firefox,webkit}=require(process.env.YS_PLAYWRIGHT_PATH);
const base='http://127.0.0.1:4187';
const selector='#ys-cookie-consent', pendingKey='ys-cookie-reject-pending';
const report=[];
const browsers={chromium,firefox,webkit};
async function context(browser,{width=1440,height=900,theme='light',touch=false,mode='sync',choice=null,reducedMotion='reduce'}={}) {
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,deviceScaleFactor:1,colorScheme:theme,reducedMotion,serviceWorkers:'block'});
  if(choice!==null) await ctx.addCookies([{name:'zaraz-consent',value:encodeURIComponent(JSON.stringify({tEtQ:choice})),url:base}]);
  await ctx.addInitScript(({theme,mode,choice})=>{
    try{if(!sessionStorage.getItem('qa-cookie-theme')){localStorage.setItem('yasin-portfolio-theme',theme);sessionStorage.setItem('qa-cookie-theme','1')}}catch{}
    const initial=()=>{try{return JSON.parse(decodeURIComponent(document.cookie.split('; ').find(x=>x.startsWith('zaraz-consent='))?.slice('zaraz-consent='.length)||'{}')).tEtQ}catch{return undefined}};
    window.__qaCookie={sets:[],queued:0,mode};
    window.__enableQaZaraz=()=>{
      let state=initial()??false;
      let showing=initial()===undefined;
      const api={
        APIReady:true,purposes:{tEtQ:{name:{en:'Analytics'}}},
        get:()=>state,
        set(values){
          if(Object.keys(values).length!==1||typeof values.tEtQ!=='boolean')throw Error('invalid purpose');
          window.__qaCookie.sets.push(values.tEtQ);
          const save=()=>{
            state=values.tEtQ;
            if(mode!=='no-cookie')document.cookie='zaraz-consent='+encodeURIComponent(JSON.stringify({tEtQ:state}))+'; path=/';
            document.dispatchEvent(new Event('zarazConsentChoicesUpdated'));
          };
          if(mode==='async')setTimeout(save,150);else save();
        },
        sendQueuedEvents(){window.__qaCookie.queued++},
        get modal(){return showing},
        set modal(v){showing=Boolean(v);let el=document.querySelector('.cf_modal_container');if(el)el.hidden=!showing}
      };
      window.zaraz={consent:api};
      document.dispatchEvent(new Event('zarazConsentAPIReady'));
    };
    if(mode!=='blocked')window.__enableQaZaraz();
  },{theme,mode,choice});
  await ctx.route('**/*',async route=>{
    const request=route.request(),url=new URL(request.url());
    if(url.origin!==base || !['GET','HEAD'].includes(request.method())) return route.abort();
    if(url.pathname==='/cms/content')return route.fulfill({json:{items:[]}});
    if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/cms/')||url.pathname.startsWith('/cdn-cgi/'))return route.fulfill({status:404,contentType:'application/json',body:'{}'});
    return route.continue();
  });
  return ctx;
}
async function load(page,path) {
  const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:45000});
  assert.equal(response?.status(),200,path);
}
async function cardVisible(page){await page.locator(selector).waitFor({state:'visible',timeout:18000});}
async function cardHidden(page){await page.locator(selector).waitFor({state:'hidden',timeout:7000});}
async function row(page) {
  return page.evaluate(()=>{
    const el=document.querySelector('#ys-cookie-consent'),r=el.getBoundingClientRect(),s=getComputedStyle(el);
    const buttons=[...el.querySelectorAll('button')].map(b=>{
      const br=b.getBoundingClientRect();const hit=document.elementFromPoint(br.x+br.width/2,br.y+br.height/2);
      return{choice:b.dataset.choice,label:b.getAttribute('aria-label'),disabled:b.disabled,hit:hit?.closest('button')===b,height:br.height,width:br.width,x:br.x,y:br.y,bottom:br.bottom,right:br.right,topmost:hit?.tagName}
    });
    return {viewport:[innerWidth,innerHeight],rect:{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom},dir:el.dir,ink:s.getPropertyValue('--ys-cookie-ink').trim(),z:s.zIndex,buttons,cardCount:document.querySelectorAll('#ys-cookie-consent').length,styleCount:document.querySelectorAll('link[data-ys-cookie-styles]').length,settingsCount:document.querySelectorAll('[data-ys-cookie-settings]').length}
  });
}
async function verifyGeometry(page,test){
  const state=await row(page),[w,h]=state.viewport,r=state.rect;
  assert.equal(state.cardCount,1,JSON.stringify(state));
  assert.equal(state.styleCount,1,JSON.stringify(state));
  assert.ok(state.settingsCount>=1,JSON.stringify(state));
  assert.equal(state.buttons.length,2);
  assert.ok(r.x>=0&&r.y>=0&&r.right<=w+1&&r.bottom<=h+1,JSON.stringify(state));
  assert.ok(state.buttons.every(b=>b.height>=44&&b.width>=44&&!b.disabled&&b.hit&&b.x>=0&&b.y>=0&&b.bottom<=h+1&&b.right<=w+1),JSON.stringify(state));
  assert.equal(state.dir,test.path.includes('fa-ir')?'rtl':'ltr',JSON.stringify(state));
  assert.equal(state.ink,test.theme==='dark'?'#f4f4f6':'#171719',JSON.stringify(state));
  return state;
}
const getChoice=page=>page.evaluate(()=>{
  const found=document.cookie.split('; ').find(x=>x.startsWith('zaraz-consent='));
  if(!found)return null;
  return JSON.parse(decodeURIComponent(found.slice('zaraz-consent='.length))).tEtQ??null;
});
const getMock=page=>page.evaluate(()=>({sets:window.__qaCookie.sets,queued:window.__qaCookie.queued,marker:localStorage.getItem('ys-cookie-reject-pending')}));
const button=(page,which)=>page.locator(selector+' button[data-choice="'+which+'"]');
const settings=page=>page.locator('[data-ys-cookie-settings]:visible').first();
async function clickSettings(page){
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  try{await settings(page).waitFor({state:'visible',timeout:15000});await settings(page).click({timeout:15000});}
  catch(error){console.log('Footer diagnostic '+JSON.stringify(await page.evaluate(()=>({url:location.href,bodyClass:document.body.className,footers:[...document.querySelectorAll('footer,[data-yasin-footer]')].map(e=>({class:e.className,tag:e.tagName,display:getComputedStyle(e).display,visibility:getComputedStyle(e).visibility,connected:e.isConnected,rect:e.getBoundingClientRect().toJSON(),settings:e.querySelectorAll('[data-ys-cookie-settings]').length,children:e.childElementCount})),buttons:[...document.querySelectorAll('[data-ys-cookie-settings]')].map(e=>({display:getComputedStyle(e).display,visibility:getComputedStyle(e).visibility,rect:e.getBoundingClientRect().toJSON(),html:e.outerHTML}))}))));throw error;}
}
const tests=[
 {path:'/en-us/',width:1440,height:900,theme:'light',touch:false},
 {path:'/en-us/',width:320,height:640,theme:'dark',touch:true},
 {path:'/fa-ir/',width:375,height:812,theme:'dark',touch:true},
 {path:'/en-us/contact/',width:768,height:1024,theme:'light',touch:true},
 {path:'/fa-ir/services/',width:844,height:390,theme:'dark',touch:true},
];
for(const [name,type] of Object.entries(browsers)){
 const browser=await type.launch({headless:true});
 try{
  for(const test of tests){
   console.log('Running '+name+' '+JSON.stringify(test));
   const ctx=await context(browser,test); const page=await ctx.newPage();
   page.on('pageerror',error=>console.log('Page error '+String(error)));
   page.on('response',r=>{if(r.status()>=400&&/\.(mjs|js|css)(\?|$)/.test(r.url()))console.log('Asset '+r.status()+' '+r.url())});
   try{
     await load(page,test.path);
     await cardVisible(page);
     await page.locator('[data-ys-cookie-settings]').first().waitFor({state:'attached'});
     const geometry=await verifyGeometry(page,test);
     if(test.touch)await button(page,false).tap();else{await button(page,false).focus();await button(page,false).press('Space')}
     await cardHidden(page);
     assert.equal(await getChoice(page),false);
     assert.deepEqual(await getMock(page),{sets:[false],queued:0,marker:null});
     await page.reload({waitUntil:'domcontentloaded'});
     await page.locator('[data-ys-cookie-settings]').first().waitFor({state:'attached'});
     await cardHidden(page);
     await clickSettings(page);
     await cardVisible(page);
     if(test.touch)await button(page,true).tap();else await button(page,true).click();
     await cardHidden(page);
     assert.equal(await getChoice(page),true);
     assert.deepEqual(await getMock(page),{sets:[true],queued:1,marker:null});
     // Repeated accept does not send a second pageview.
     await clickSettings(page);await cardVisible(page);await button(page,true).click();await cardHidden(page);
     assert.deepEqual(await getMock(page),{sets:[true],queued:1,marker:null});
     // Revoke remains valid, no second queue dispatch, and focus restores to settings.
     await clickSettings(page);await cardVisible(page);await button(page,false).click();await cardHidden(page);
     assert.equal(await getChoice(page),false);
     assert.deepEqual(await getMock(page),{sets:[true,false],queued:1,marker:null});
     assert.equal(await page.evaluate(()=>document.activeElement?.hasAttribute('data-ys-cookie-settings')),true);
     report.push({browser:name,scenario:'responsive acceptance/rejection/revoke',...test,geometry});
   }finally{await ctx.close()}
  }
  // Missing/blocked analytics engine: neither button gets stuck. Accept cannot
  // create consent, Reject is an essential preference, late real API reconciles.
  {
   const ctx=await context(browser,{width:375,height:812,theme:'dark',touch:true,mode:'blocked'});const page=await ctx.newPage();
   try{
    await load(page,'/en-us/');await cardVisible(page);
    assert.ok(await button(page,true).isEnabled()&&await button(page,false).isEnabled());
    await button(page,true).tap();
    assert.equal(await getChoice(page),null);
    assert.equal((await getMock(page)).queued,0);
    assert.equal(await page.locator('.ys-cookie-error').isVisible(),true);
    await button(page,false).tap();await cardHidden(page);
    assert.equal(await getChoice(page),null);
    assert.deepEqual(await getMock(page),{sets:[],queued:0,marker:'1'});
    await page.reload({waitUntil:'domcontentloaded'});await page.locator('[data-ys-cookie-settings]').first().waitFor({state:'attached'});
    await page.evaluate(()=>window.__enableQaZaraz());
    await page.waitForFunction(()=>document.cookie.includes('zaraz-consent='));
    assert.equal(await getChoice(page),false);await cardHidden(page);
    assert.deepEqual(await getMock(page),{sets:[false],queued:0,marker:null});
    report.push({browser:name,scenario:'blocked engine fail-closed; reject persisted; late API reconciled'});
   }finally{await ctx.close()}
  }
  // A pre-existing granted cookie cannot be falsely reported revoked when API
  // is unavailable. Reconciliation performs the prior explicit reject on ready.
  {
   const ctx=await context(browser,{choice:true,mode:'blocked'});const page=await ctx.newPage();
   try{
    await load(page,'/en-us/contact/');await clickSettings(page);await cardVisible(page);
    await button(page,false).click();
    assert.equal(await getChoice(page),true);
    assert.equal(await page.locator('.ys-cookie-error').isVisible(),true);
    await page.evaluate(()=>window.__enableQaZaraz());
    await cardHidden(page);
    assert.equal(await getChoice(page),false);
    assert.deepEqual(await getMock(page),{sets:[false],queued:0,marker:null});
    report.push({browser:name,scenario:'previous consent revocation waits for genuine API'});
   }finally{await ctx.close()}
  }
  // The API can be responsive while a browser refuses to store cookies.
  // Reject remains effective and Accept does not fabricate a granted cookie
  // or send queued analytics absent a confirmed two-part persistence.
  {
   const ctx=await context(browser,{mode:'no-cookie'});const page=await ctx.newPage();
   try{
    await load(page,'/en-us/contact/');await cardVisible(page);
    await button(page,true).click();
    assert.equal(await getChoice(page),null);
    assert.deepEqual(await getMock(page),{sets:[true],queued:0,marker:null});
    await button(page,false).click();await cardHidden(page);
    assert.equal(await getChoice(page),null);
    assert.deepEqual(await getMock(page),{sets:[true,false],queued:0,marker:'1'});
    report.push({browser:name,scenario:'cookie storage refusal is fail-closed and reject usable'});
   }finally{await ctx.close()}
  }
  // Async cookie update should send queued events exactly once following a real click.
  {
   const ctx=await context(browser,{mode:'async'});const page=await ctx.newPage();
   try{
    await load(page,'/en-us/contact/');await cardVisible(page);await button(page,true).click();
    await cardHidden(page);assert.equal(await getChoice(page),true);
    assert.deepEqual(await getMock(page),{sets:[true],queued:1,marker:null});
    report.push({browser:name,scenario:'async genuine consent; one queued dispatch'});
   }finally{await ctx.close()}
  }
 }finally{await browser.close()}
 console.log(name+': '+report.filter(x=>x.browser===name).length+' passed');
}
console.log(JSON.stringify(report,null,2));
