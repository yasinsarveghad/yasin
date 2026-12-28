const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {test} = require('node:test');

const source=fs.readFileSync('concept-02/store.js','utf8').replace('window.PortfolioStore=',
  'window.familyFixture={catalogLabel,catalogCounts,catalogTotal,productFamily,card,offeringCatalog,referenceCatalog,projectPathsMarkup,catalogMarkup,setup:()=>{displayedCatalog=visibleCatalog(configuredCatalog());}};window.PortfolioStore=');
function open(code,records=[]){
  const window={PortfolioRegional:{code,path:'templates',t:(en,fa)=>code==='fa-IR'?fa:en,href:(p,q)=>'/'+code.toLowerCase()+'/'+p+'/'+(q?'?'+new URLSearchParams(q):'')},YasinCMS:{list:()=>records},addEventListener(){}};
  vm.runInNewContext(source,{window,URL,URLSearchParams,Intl,location:{href:'https://helloyasin.com/'+code.toLowerCase()+'/templates/'},document:{documentElement:{dir:/^(ar|fa)/.test(code)?'rtl':'ltr',lang:code}}});
  const fixture=window.familyFixture;
  fixture.setup();
  return fixture;
}
for(const code of ['en-US','fa-IR','es-ES','de-DE','ar-AE','zh-CN','zh-TW'])test('all four product families are represented by localized discoverable catalog controls and tags: '+code,()=>{
  const f=open(code),counts=f.catalogCounts();
  assert.equal(f.catalogTotal(counts),80);
  assert.deepEqual({...counts},{website:40,agent:12,automation:20,platform:8});
  const nav=f.projectPathsMarkup();
  assert.match(nav,/data-family-filter/);
  assert.match(nav,/<option value="">/);
  assert.equal((nav.match(/<option value=/g)||[]).length,5);
  for(const category of Object.keys(counts)){
    assert.ok(nav.includes('data-family-count="'+category+'"'));
    assert.ok(nav.includes('data-product-category="'+category+'"'));
    assert.ok(nav.includes('<option value="'+category+'">'));
  }
  const html=f.catalogMarkup();
  const selectors=['id="market-catalog"','id="products-ai-agents"','id="products-automation"','id="products-platforms"'];
  for(let i=0;i<selectors.length;i++){
    assert.ok(html.includes(selectors[i]));
    if(i)assert.ok(html.indexOf(selectors[i])>html.indexOf(selectors[i-1]));
  }
  assert.equal((html.match(/data-store-product=/g)||[]).length,80);
  assert.ok(html.includes(f.catalogLabel('websiteType')));
  for(const item of [...f.referenceCatalog(),...f.offeringCatalog()]){
    const family=f.productFamily(item),card=f.card(item);
    assert.ok(card.includes('data-product-family="'+family+'"'));
    assert.ok(card.includes('class="market-family-tag"'));
    assert.ok(card.includes(f.catalogLabel(family+'Tag')));
    assert.ok(card.includes('class="market-niche-tag"'));
    if(item.offering)assert.ok(card.includes('data-offering-card="'+family+'"'));
  }
});
test('catalog counts respect disabled products from every family',()=>{
  const f=open('en-US',[{slug:'framer-nouva',enabled:false},{slug:'workflow-inbox-classifier',enabled:false}]);
  assert.deepEqual({...f.catalogCounts()},{website:39,agent:12,automation:19,platform:8});
});
