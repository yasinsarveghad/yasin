const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {test} = require('node:test');
const source=fs.readFileSync('concept-02/store.js','utf8').replace('window.PortfolioStore=',
  'window.familyFixture={catalogLabel,catalogCounts,catalogTotal,productFamily,card,offeringCatalog,referenceCatalog,projectPathsMarkup,catalogMarkup,storyItems,storyFacetValues,storyFacetOptions,storyMatches,storyFresh,storyWord,storyStatus,storyFieldMap,relatedProductItems,setup:(id)=>{activeItem=id;displayedCatalog=visibleCatalog(configuredCatalog());}};window.PortfolioStore=');
const pricingSource=fs.readFileSync('concept-02/store-prices.mjs','utf8');
const prices=JSON.parse(pricingSource.match(/Object.freeze\((\{[^\n]+\})\)/)[1]);
function open(code,records=[],config){
  const window={PortfolioRegional:{code,path:'templates',t:(en,fa)=>code==='fa-IR'?fa:en,href:(p,q)=>'/'+code.toLowerCase()+'/'+p+'/'+(q?'?'+new URLSearchParams(q):'')},YasinCMS:{list:()=>records},YasinStorePrices:prices,addEventListener(){},...(config?{YasinIntake:{configuration:()=>config}}:{})};
  vm.runInNewContext(source,{window,URL,URLSearchParams,Intl,location:{href:'https://helloyasin.com/'+code.toLowerCase()+'/templates/'},document:{documentElement:{dir:/^(ar|fa)/.test(code)?'rtl':'ltr',lang:code}}});
  const fixture=window.familyFixture;
  fixture.setup();
  return fixture;
}
for(const code of ['en-US','fa-IR','es-ES','de-DE','ar-AE','zh-CN','zh-TW'])test('four localized shelves each expose exactly three cards and focused controls: '+code,()=>{
  const f=open(code),counts=f.catalogCounts();
  assert.equal(f.catalogTotal(counts),80);
  assert.deepEqual({...counts},{website:40,agent:12,automation:20,platform:8});
  const nav=f.projectPathsMarkup();
  assert.doesNotMatch(nav,/data-family-filter|market-family-controls/);
  const html=f.catalogMarkup();
  const selectors=['id="market-catalog"','id="products-ai-agents"','id="products-automation"','id="products-platforms"'];
  for(let i=0;i<selectors.length;i++){
    assert.ok(html.includes(selectors[i]));
    if(i)assert.ok(html.indexOf(selectors[i])>html.indexOf(selectors[i-1]));
  }
  for(const [key,total] of Object.entries(counts)){
    assert.ok(nav.includes('data-family-count="'+key+'"'));
    assert.ok(nav.includes('data-product-category="'+key+'"'));
    assert.ok(html.includes('data-story-view="'+key+'"'));
    const panel=html.match(new RegExp('data-story-family="'+key+'"[\\s\\S]*?</section>'))[0];
    const cards=panel.match(/<article class="market-card[^>]*>/g);
    assert.equal(cards.length,total);
    assert.equal(cards.filter(card=>!card.includes(' hidden')).length,3);
    assert.ok(panel.includes('data-story-mode="overview"'));
    assert.ok(panel.includes('data-story-controls hidden'));
    assert.ok(panel.includes('data-story-back hidden'));
    assert.ok(panel.includes('data-story-more'));
    for(const [field] of f.storyFieldMap[key]) {
      assert.ok(panel.includes('data-story-filter="'+field+'"'));
      assert.ok(f.storyFacetOptions(f.storyItems(key),field).length>0);
      if(code!=='en-US')assert.ok(f.storyWord(field)!==open('en-US').storyWord(field)||field==='reference',field+' untranslated');
    }
  }
  assert.equal((html.match(/data-store-product=/g)||[]).length,80);
  assert.equal((html.match(/story-tag story-(?:featured|recommended) /g)||[]).length,2);
  assert.doesNotMatch(html,/story-tag story-(?:bestseller|new|hot) /);
  for(const item of [...f.referenceCatalog(),...f.offeringCatalog()]){
    const family=f.productFamily(item),card=f.card(item);
    assert.ok(card.includes('data-product-family="'+family+'"'));
    assert.match(card,/class="market-family-tag story-tag/);
    assert.ok(card.includes(f.catalogLabel(family+'Tag')));
    assert.ok(card.includes('item='+item.id));
    if(item.offering)assert.ok(card.includes('data-offering-card="'+family+'"'));
  }
});
test('catalog counts respect disabled products and retain CMS-assigned category and layout facets',()=>{
  const f=open('en-US',[{slug:'framer-nouva',enabled:false},{slug:'workflow-inbox-classifier',enabled:false}],{revision:2,settings:{
    categories:[{id:'brand-sites',label:'Brand sites',active:true}],
    assignments:{'framer-carina':{categoryId:'brand-sites',type:'single-page'}}
  }});
  assert.deepEqual({...f.catalogCounts()},{website:39,agent:12,automation:19,platform:8});
  assert.ok(f.storyFacetOptions(f.storyItems('website'),'sector').some(([v,l])=>v==='group:brand-sites'&&l==='Brand sites'));
  const state=f.storyFresh();state.filters={sector:'group:brand-sites',layout:'Single page'};
  assert.deepEqual(Array.from(f.storyMatches(f.storyItems('website'),'website',state),i=>i.id),['framer-carina']);
});
test('website sectors, layout and reference platform filter real records and keep collection aliases',()=>{
  const f=open('en-US'),items=f.storyItems('website'),state=f.storyFresh();
  state.filters={sector:'sector:AI SaaS',layout:'Multipage',reference:'Framer'};
  assert.deepEqual(Array.from(f.storyMatches(items,'website',state),i=>i.id),['framer-nouva']);
  state.filters={sector:'group:E-Commerce'};
  assert.ok(f.storyMatches(items,'website',state).length>2);
  assert.ok(f.storyMatches(items,'website',state).every(x=>x.category==='E-Commerce'));
});
test('focused agent, automation and platform facets are tied to actual integrations and categories',()=>{
  const f=open('en-US');
  const agent=f.storyFresh();agent.filters={integration:'accounting'};
  assert.deepEqual(Array.from(f.storyMatches(f.storyItems('agent'),'agent',agent),i=>i.id),['agent-invoice-processing']);
  const automation=f.storyFresh();automation.filters={apps:'Gmail'};
  const matches=f.storyMatches(f.storyItems('automation'),'automation',automation);
  assert.equal(matches.length,4);assert.ok(matches.every(x=>x.integrations.includes('Gmail')));
  const platform=f.storyFresh();platform.filters={business:'analytics'};
  assert.deepEqual(Array.from(f.storyMatches(f.storyItems('platform'),'platform',platform),i=>i.id),['ys-platform-analytics']);
});
test('search, price bands, and sort respect actual published starting estimates',()=>{
  const f=open('en-US'),items=f.storyItems('agent'),state=f.storyFresh();
  state.query='invoice';assert.deepEqual(Array.from(f.storyMatches(items,'agent',state),i=>i.id),['agent-invoice-processing']);
  state.query='';state.filters={price:'under'};assert.ok(f.storyMatches(items,'agent',state).every(x=>x.startingPrice<2500));
  state.filters={price:'middle'};assert.ok(f.storyMatches(items,'agent',state).every(x=>x.startingPrice>=2500&&x.startingPrice<=4000));
  state.filters={price:'over'};assert.ok(f.storyMatches(items,'agent',state).every(x=>x.startingPrice>4000));
  state.filters={};state.sort='low';const low=Array.from(f.storyMatches(items,'agent',state),x=>x.startingPrice);
  assert.deepEqual(low,[...low].sort((a,b)=>a-b));state.sort='high';assert.deepEqual(Array.from(f.storyMatches(items,'agent',state),x=>x.startingPrice),[...low].reverse());
});
test('Store Ask Kai uses the approved service-action avatar without the obsolete lens override',()=>{
  for(const code of ['en-US','fa-IR','es-ES','de-DE','ar-AE','zh-CN','zh-TW']){
    const f=open(code),html=f.catalogMarkup();
    for(const family of ['website','agent','automation','platform']){
      const button=html.match(new RegExp('<button[^>]*data-ask-kai-category="'+family+'"[^>]*>[\\s\\S]*?</button>'))?.[0];
      assert.ok(button,family);
      assert.match(button,/class="story-kai av-pill av-ask-service"/);
      assert.match(button,/class="av-ask-avatar" aria-hidden="true"/);
      assert.match(button,/kai\.webp/);
      assert.ok(button.includes(f.storyWord('kai')));
      assert.doesNotMatch(button,/market-glass-surface/);
    }
  }
});

test('product detail recommendations use only the approved current family, excluding the viewed product and legacy stock',()=>{
  for(const code of ['en-US','fa-IR','es-ES','de-DE','ar-AE','zh-CN','zh-TW']){
    const f=open(code),families=['website','agent','automation','platform'];
    for(const family of families){
      f.setup();
      const items=Array.from(f.storyItems(family));
      for(const item of items){
        f.setup(item.id);
        const related=Array.from(f.relatedProductItems(item));
        assert.ok(related.length>=3);
        assert.ok(related.length<=9);
        assert.equal(new Set(related.map(x=>x.id)).size, related.length);
        assert.ok(related.every(x=>x.id!==item.id&&f.productFamily(x)===family&&Object.hasOwn(prices,x.id)&&x.startingPrice>0));
        if(family==='website')assert.ok(related.every(x=>x.external));
      }
    }
  }
});

test('overview CTAs reuse Explore Store and retain localized per-category counts',()=>{
  for(const code of ['en-US','fa-IR','es-ES','de-DE','ar-AE','zh-CN','zh-TW']){
    const f=open(code),html=f.catalogMarkup();
    for(const [family,count] of Object.entries({...f.catalogCounts()})){
      const btn=html.match(new RegExp('<button[^>]*data-story-view="'+family+'"[^>]*>[\\s\\S]*?</button>'))?.[0];
      assert.ok(btn,family);
      assert.match(btn,/class="story-view entry-store market-glass-surface"/);
      assert.doesNotMatch(btn,/story-lens|View all products/);
      assert.ok(btn.includes(f.storyWord(family+'View')));
      assert.match(btn,/data-story-view-count>[^<]+<\/span>/);
      const countText=btn.match(/data-story-view-count>([^<]+)<\/span>/)[1];
      assert.equal(countText,new Intl.NumberFormat(code).format(count));
      assert.ok(btn.includes('aria-label="'));
    }
  }
  const html=open('en-US',[{slug:'framer-nouva',enabled:false},{slug:'workflow-inbox-classifier',enabled:false}]).catalogMarkup();
  assert.match(html,/<button[^>]*data-story-view="website"[^>]*>[\s\S]*?data-story-view-count>39<\/span>/);
  assert.match(html,/<button[^>]*data-story-view="automation"[^>]*>[\s\S]*?data-story-view-count>19<\/span>/);
});

test('overview CTAs mount the authentic header glass action without a second optical lens',()=>{
  assert.match(source,/function mountStoryViewActions\(store\)/);
  assert.match(source,/glassActionContent\(button.innerHTML,storyIcon\(button.dataset.storyView\)\)/);
  assert.match(source,/mountGlassAction\(button\)\.then/);
  assert.ok(source.includes(".story-panel :is(.market-card-glass,.market-glass-surface):not([data-story-view])"));
  const css=fs.readFileSync('concept-02/market-store.css','utf8');
  assert.match(css,/\.story-view\.entry-store/);
  assert.doesNotMatch(css,/\.story-view\s+\.story-n\s*\{\s*display:\s*none/);
});
