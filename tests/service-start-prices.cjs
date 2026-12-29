const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const load = name => import(pathToFileURL(path.join(root,name)).href);
const labels = {en:'Starting',fa:'شروع قیمت',es:'Desde',de:'Ab',ar:'ابتداءً من','zh-cn':'起价','zh-tw':'起價'};
test('listing cards use the regional Essential amount and CMS overrides, never the legacy generic USD field', async () => {
  const {markets} = await load('locales/markets.mjs');
  const {renderRegionalServiceIndex} = await load('locales/service-index.mjs');
  const pricing = await load('concept-02/service-pricing.mjs');
  const source = fs.readFileSync(path.join(root,'concept-02/services-page.js'),'utf8');
  for(const market of markets) {
    const {default:copy} = await load('locales/content/'+market.language+'.mjs');
    const page = renderRegionalServiceIndex(market,copy);
    const slugs = [...page.matchAll(/data-service-start-price="([^"]+)"/g)].map(match=>match[1]);
    assert.equal(new Set(slugs).size,9,market.code);
    assert.ok(!page.includes('data-service-cms-field="price"'),market.code);
    const cms = {websites:{price:1,planPrices:{US:{currency:'USD',tiers:{essential:{type:'from',amount:2357}}}}},automation:{price:1,planPrices:{US:{currency:'USD',tiers:{essential:{type:'quote',amount:null}}}}}};
    const nodes = slugs.map(slug=>{
      const label={textContent:'Pricing',setAttribute(){}}, text={textContent:'By quote'};
      return {dataset:{serviceStartPrice:slug},previousElementSibling:label,querySelector:()=>text};
    });
    const window={PortfolioRegional:{code:market.code,t:()=>copy.ui.byQuote},YasinCMS:{document:(_,slug)=>cms[slug]}};
    const context={window,document:{documentElement:{lang:market.code}},pricing,page:{isConnected:true,querySelectorAll:()=>nodes}};
    await vm.runInNewContext(source+'\nservicePricingModule=Promise.resolve(pricing);refreshServiceStartingPrices(page)',context);
    for(const node of nodes) {
      const slug=node.dataset.serviceStartPrice;
      const expected=pricing.formatServicePlanPrice(pricing.servicePlanPrice(slug,'essential',market.code,cms[slug]),market.code)?.amount??copy.ui.byQuote;
      assert.equal(node.previousElementSibling.textContent,labels[market.language],market.code);
      assert.equal(node.querySelector('bdi').textContent,expected,market.code+' '+slug);
    }
  }
  assert.match(source,/compact \? `<div><dt>\$\{t\('Pricing'/);
});
