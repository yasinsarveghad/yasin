const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const file=rel=>path.join(root,rel);
const load=rel=>import(pathToFileURL(file(rel)).href);
const locales=['en-US','en-GB','en-CA','en-AU','en-AE','es-ES','es-MX','es-CO','es-CL','es-AR','de-DE','de-AT','de-CH','zh-CN','zh-TW','fa-IR','ar-AE','ar-SA','ar-QA','ar-KW'];
test('public market seed matches the original dashboard seed and renders two real market-specific estimates for each of the nine services',async()=>{
  assert.equal(fs.readFileSync(file('concept-02/service-price-seed.mjs'),'utf8'),fs.readFileSync(file('dashboard/ui/service-price-seed.mjs'),'utf8'));
  const {default:seed}=await load('concept-02/service-price-seed.mjs');
  const {marketForLocale,servicePlanPrice,formatServicePlanPrice}=await load('concept-02/service-pricing.mjs');
  assert.equal(Object.keys(seed.markets).length,19);
  for(const locale of locales){
    const market=locale.split('-').at(-1),record=seed.markets[market];
    assert.equal(marketForLocale(locale),market);
    assert.equal(Object.keys(record.services).length,9);
    for(const slug of Object.keys(record.services)){
      for(const tier of ['essential','professional']){
        const price=servicePlanPrice(slug,tier,locale);
        assert.equal(price.currency,record.currency);
        assert.equal(price.amount,record.services[slug][tier].amount);
        assert.equal(price.type,'from');
        const view=formatServicePlanPrice(price,locale);
        assert.ok(view.prefix);assert.ok(view.amount);
      }
      assert.equal(servicePlanPrice(slug,'custom',locale).type,'quote');
    }
  }
  assert.equal(servicePlanPrice('websites','essential','en-US').amount,1500);
  assert.match(formatServicePlanPrice(servicePlanPrice('websites','essential','fa-IR'),'fa-IR').amount,/تومان/);
});
test('published CMS override including explicit quote outranks fallback; custom remains quote; fallback stays scoped to market',async()=>{
  const {servicePlanPrice}=await load('concept-02/service-pricing.mjs');
  const cms={planPrices:{US:{currency:'USD',tiers:{essential:{type:'quote',amount:null},professional:{type:'from',amount:4200},custom:{type:'from',amount:7000}}}}};
  assert.equal(servicePlanPrice('websites','essential','en-US',cms).type,'quote');
  assert.equal(servicePlanPrice('websites','professional','en-US',cms).amount,4200);
  assert.equal(servicePlanPrice('websites','custom','en-US',cms).type,'quote');
  assert.equal(servicePlanPrice('websites','essential','en-GB',cms).amount,950);
  assert.equal(servicePlanPrice('websites','essential','fa').market,'IR');
});
test('hero frame has exact approved 3:2 artwork ratio and same edge background',()=>{
  const css=fs.readFileSync(file('concept-02/services-page.css'),'utf8');
  assert.match(css,/\.av-services \.av-detail \.av-feature:has\(img\[data-service-illustration\]\) \{ aspect-ratio: 3 \/ 2; background: #F5F5F7; \}/);
  const script=fs.readFileSync(file('concept-02/services-page.js'),'utf8');
  assert.match(script,/refreshServicePlanPrices\(page\)/);
  assert.match(script,/data-service-plan-price=/);
  assert.match(script,/href="\/services\/request\/\?\$\{params\}"/);
});
