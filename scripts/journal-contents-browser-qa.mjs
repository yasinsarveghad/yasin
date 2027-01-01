// Browser gate: actual checked-in Journal shell and CSS; no production traffic.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {journalShell,matchEditorialPath} from '../cms-worker/editorial.mjs';
import {mountJournalContents} from '../journal/article-contents.mjs';
import {journalPatch} from '../staging-overlay/journal-patch.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.YS_PLAYWRIGHT_PATH);
const base='http://127.0.0.1:4186';
const browser=await chromium.launch({headless:true});
const legacyReader=await (await journalPatch({}).fetch(new Request(base+'/cms/article-interactions.js'),{},{})).text();
const themes=['light','dark'],widths=[390,768,1180,1440];
const localized={'en-us':['en','In this article','Operational data quality decision'],'fa-ir':['fa','در این مقاله','تصمیم برای کیفیت داده‌های عملیاتی'],'ar-ae':['ar','في هذا المقال','قرار جودة البيانات التشغيلية']};
const body=(label)=>Array.from({length:13},(_,i)=>`${i%4===3?'###':'##'} ${i+1} ${label}\n\n${(label+'; ').repeat(35)}\n\n`).join('');
try{
 for(const [market,[language,label,heading]] of Object.entries(localized))for(const width of widths)for(const theme of themes)for(const motion of (width>=1180?['reduce','no-preference']:['reduce'])){
  const rtl=language!=='en',desktop=width>=1180;
  const record={title:'Journal fixture',summary:'A reading test',body:body('Decision about operational data and evidence'),localizations:{[language]:{title:heading,summary:heading,body:body(heading)}},...(motion==='reduce'?{structuredBody:{version:1,blocks:[{id:'native',type:'toc',title:'Native index'}]}}:{})};
  const template=readFileSync(new URL('../dist/'+market+'/journal/start-with-the-process/index.html',import.meta.url),'utf8');
  const route='/'+market+'/journal/contents-fixture/';
  let html=journalShell(template,record,{...matchEditorialPath(route),origin:base},[]);
  assert.ok(html.includes('cms-editorial-copy'));assert.equal(/class="[^"]*ys-block-toc/.test(html),motion==='reduce');
  const ctx=await browser.newContext({viewport:{width,height:820},colorScheme:theme,reducedMotion:motion,serviceWorkers:'block'});
  await ctx.addInitScript(theme=>localStorage.setItem('yasin-portfolio-theme',theme),theme);
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==base)return r.abort();if(u.pathname===route)return r.fulfill({contentType:'text/html; charset=utf-8',body:html});if(u.pathname==='/cms/article-interactions.js')return r.fulfill({contentType:'text/javascript',body:legacyReader});return r.continue();});
  const page=await ctx.newPage();await page.goto(base+route);await page.locator('.ys-reader-contents').waitFor();
  await page.evaluate(async()=>{await document.fonts.ready;});
  const nav=page.locator('.ys-reader-contents'),details=nav.locator('details'),copy=page.locator('.ys-reading-copy');
  assert.equal(await nav.count(),1);assert.equal(await nav.getAttribute('aria-label'),label);
  assert.equal(await page.locator('.ys-block-toc:visible').count(),0,'no duplicate native navigation');
  assert.equal(await page.locator('.ys-reader-contents a').count(),13);
  if(motion==='no-preference')assert.equal(await nav.locator('a').first().evaluate(a=>typeof a.onclick),'function','retained production reader click handler');
  assert.equal(await details.evaluate(d=>d.open),desktop);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  const initial=await copy.boundingBox(),n=await nav.boundingBox();
  if(desktop&&motion==='no-preference'){
   // No user scroll yet: keyboard navigation from the top was the actual
   // live failure. Real regional CSS applies smooth-scroll in this mode.
   assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'smooth');
   const firstLink=nav.locator('a').nth(3),targetId=decodeURIComponent((await firstLink.getAttribute('href')).slice(1));
   await firstLink.focus();await page.keyboard.press('Enter');
   await page.waitForFunction(id=>{const h=document.getElementById(id),margin=parseFloat(getComputedStyle(h).scrollMarginBlockStart)||0,pad=parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart)||0;return document.activeElement===h&&Math.abs(h.getBoundingClientRect().top-margin-pad)<15&&location.hash==='#'+id;},targetId);
   const initialJump=await page.locator('#'+targetId).boundingBox();
   await page.waitForTimeout(750);const finalJump=await page.locator('#'+targetId).boundingBox();assert.ok(Math.abs(finalJump.y-initialJump.y)<2,`initial keyboard destination remains settled ${market} ${width} ${theme}: ${initialJump.y} → ${finalJump.y}`);
   assert.equal(await nav.locator('[aria-current="location"]').getAttribute('href'),'#'+targetId);
  }
  assert.ok(Math.abs(initial.x+initial.width/2-width/2)<2,'reading column centered');
  assert.ok(n.x>=0&&n.x+n.width<=width+1,'index in viewport');
  if(desktop){
   assert.ok(rtl?n.x>=initial.x+initial.width:n.x+n.width<=initial.x,'logical sidebar mirrored');
   await page.evaluate(()=>scrollTo({top:document.querySelector('.journal-prose').getBoundingClientRect().top+scrollY+400,behavior:'instant'}));
   await page.waitForFunction(()=>Math.abs(document.querySelector('.ys-reader-contents').getBoundingClientRect().top-96)<3);
   await page.evaluate(()=>scrollBy({top:500,behavior:'instant'}));assert.ok(Math.abs((await nav.boundingBox()).y-96)<3,'sticky at second position');
   assert.equal(await nav.evaluate(n=>getComputedStyle(n).overflowY),'auto');assert.ok((await nav.boundingBox()).height<=635,'sidebar bounded by viewport');
  }else{assert.equal(await nav.evaluate(n=>getComputedStyle(n).position),'static');await details.locator('summary').click();assert.ok(await details.evaluate(d=>d.open));}
  const link=nav.locator('a').nth(5);const targetId=decodeURIComponent((await link.getAttribute('href')).slice(1));
  await link.focus();
  if(motion==='no-preference')await page.evaluate(()=>scrollBy({top:650,behavior:'smooth'}));
  await page.keyboard.press('Enter');
  await page.waitForFunction(id=>document.activeElement.id===id,targetId);
  assert.equal(await page.locator('#'+targetId).count(),1);
  await page.waitForFunction(id=>{const h=document.getElementById(id),margin=parseFloat(getComputedStyle(h).scrollMarginBlockStart)||0,padding=parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart)||0;return Math.abs(h.getBoundingClientRect().top-margin-padding)<15;},targetId);
  assert.equal(await page.locator('.ys-reader-contents a[aria-current="location"]').getAttribute('href'),'#'+targetId);
  if(motion==='no-preference'){
   const settled=await page.locator('#'+targetId).boundingBox();await page.waitForTimeout(750);
   const finalJump=await page.locator('#'+targetId).boundingBox();assert.ok(Math.abs(finalJump.y-settled.y)<2,`scrolled keyboard destination remains settled ${market} ${width} ${theme}: ${settled.y} → ${finalJump.y}`);
   assert.equal(await page.locator('#'+targetId).evaluate(h=>document.activeElement===h),true);
   assert.equal(await page.evaluate(()=>location.hash),'#'+targetId);
  }
  await page.evaluate(fn=>{(0,eval)('('+fn+')(document)')},mountJournalContents.toString());
  assert.equal(await nav.count(),1,'idempotent');
  console.log(market,width,theme,motion,'PASS',desktop?'sticky':'inline');await ctx.close();
 }
 // Static legacy page gets its own complete index, and the archive never gets one.
 const ctx=await browser.newContext({viewport:{width:1440,height:820},serviceWorkers:'block'});await ctx.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 const page=await ctx.newPage();await page.goto(base+'/en-us/journal/start-with-the-process/');await page.locator('.ys-reader-contents').waitFor();assert.ok(await page.locator('.ys-reader-contents a').count()>0);
 await page.goto(base+'/en-us/journal/');assert.equal(await page.locator('.ys-reader-contents').count(),0);await ctx.close();
 console.log('Static article and Journal listing isolation PASS');
}finally{await browser.close()}
