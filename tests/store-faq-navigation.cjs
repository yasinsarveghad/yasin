const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
const source=fs.readFileSync('concept-02/store.js','utf8').replace('window.PortfolioStore=',
  'window.fixture={storeFaqTabs,storeFaqFullLabel,storeFaqEntries,storeFaqCopy,storeFaqUi,storeFaqShort,storeFaqCompact,faqMarkup,faqEntries,collections,setFaq:key=>{faq=key;}};window.PortfolioStore=');
const languages=['en','fa','es','de','ar','zh','zh-TW'];
const markets=['en-US','en-GB','en-CA','en-AU','en-AE','es-ES','es-MX','es-CO','es-CL','es-AR','de-DE','de-AT','de-CH','zh-CN','zh-TW','fa-IR','ar-AE','ar-SA','ar-QA','ar-KW'];
const families=['General','website','agent','automation','platform'];
function open(code,path='templates'){
 const ptr='/'+code.toLowerCase();
 const window={PortfolioRegional:{code,path,t:(en,fa)=>code==='fa-IR'?fa:en,href:(p,q)=>ptr+'/'+p+'/'+(q?'?'+new URLSearchParams(q):'')},YasinCMS:{list:()=>[]},addEventListener(){}};
 vm.runInNewContext(source,{window,URL,URLSearchParams,Intl,location:{href:'https://helloyasin.com'+ptr+'/'+path+'/'},document:{documentElement:{dir:/^(ar|fa)/.test(code)?'rtl':'ltr',lang:code}}});
 return window.fixture;
}
for(const market of markets)test('five accurate localized Store FAQ categories and semantic labels: '+market,()=>{
 const f=open(market),lang=market.startsWith('zh-TW')?'zh-TW':market.split('-')[0];
 assert.deepEqual(Array.from(f.storeFaqTabs),families);
 for(const key of families){
  for(const language of languages){
    const rows=f.storeFaqCopy[key][language];
    assert.equal(rows.length,key==='General'?6:5);
    assert.ok(rows.every(row=>row.length===2&&row[0].length>5&&row[1].length>20));
    assert.ok(f.storeFaqShort[key][language]&&f.storeFaqCompact[key][language]);
  }
  f.setFaq(key);
  const rows=f.faqEntries();
  assert.equal(rows[0][0],f.storeFaqCopy[key][lang][0][0]);
  assert.equal(rows[0][1],f.storeFaqCopy[key][lang][0][1]);
  assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
  const html=f.faqMarkup(),escaped=f.storeFaqFullLabel(key).replace(/&/g,'&amp;');
  assert.match(html,/market-faq-switch connect-switch/);
  assert.match(html,/class="connect-lens"/);
  assert.equal((html.match(/role="tab"/g)||[]).length,5);
  assert.equal((html.match(/aria-selected="true"/g)||[]).length,1);
  assert.ok(html.includes('aria-label="'+escaped+'" aria-selected="true"'));
  assert.ok(html.includes('aria-labelledby="faq-tab-'+families.indexOf(key)+'"'));
  assert.ok(html.includes('market-faq-label-full')&&html.includes('market-faq-label-compact'));
 }
});
test('Store promotion buttons and inline link target all four actual product families',()=>{
 for(const market of markets){
   const f=open(market),html=f.collections();
   assert.equal((html.match(/class="entry-store market-glass-surface market-collection-action"/g)||[]).length,3);
   for(const [key,dest] of [['website','market-catalog'],['agent','products-ai-agents'],['platform','products-platforms']]){
     assert.ok(html.includes('data-collection-family="'+key+'" aria-controls="'+dest+'"'));
   }
   assert.match(html,/class="market-promo-inline" data-collection-family="automation" href="#products-automation"/);
   assert.doesNotMatch(html,/data-collection="(?:E-Commerce|Service|SaaS)"/);
   assert.equal((html.match(/data-market-reel/g)||[]).length,2);
   assert.ok(html.includes('ys-monkey-portrait-1.webp')&&html.includes('ys-monkey-service-2.webp'));
 }
});
test('legacy non-Store FAQ continues using platform labels and questions',()=>{
 const f=open('en-US','sidefolio/dist');
 assert.match(f.faqMarkup(),/data-faq-tab="Framer"/);
 assert.doesNotMatch(f.faqMarkup(),/data-faq-tab="automation"/);
 assert.equal(f.faqEntries().length,6);
});
test('Store navigation cancels prior desktop wheel animation and single controller handles direct hash',()=>{
 assert.match(source,/dispatchEvent\(new Event\('yasin-store-scroll-intent'\)\)/);
 assert.match(source,/window\.addEventListener\('hashchange',onHistory,options\);window\.addEventListener\('popstate',onHistory,options\)/);
 assert.match(fs.readFileSync('concept-02/site-scroll.mjs','utf8'),/document\.body\.classList\?\.contains\('market-store-page'\)/);
 assert.match(fs.readFileSync('concept-02/site-scroll.mjs','utf8'),/addEventListener\('yasin-store-scroll-intent', \(\) => scrolling\?\.reset\(\)\)/);
 assert.doesNotMatch(fs.readFileSync('concept-02/market-store-page.js','utf8'),/root\.querySelector\('#market-catalog'\)\?\.scrollIntoView/);
});
