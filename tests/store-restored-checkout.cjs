const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {test}=require('node:test');
const source=fs.readFileSync('concept-02/store.js','utf8').replace('window.PortfolioStore=', 'window.fixture={referenceRecords,offeringRecords,referenceCatalog,offeringCatalog,card,restoredContent};window.PortfolioStore=');
const checkout=fs.readFileSync('concept-02/aspectly-checkout.js','utf8').replace('  window.AspectlyCheckout=', '  window.checkoutFixture={state,checkoutHref,serviceHref,markup};\n  window.AspectlyCheckout=');
const localeCodes=['en-US','fa-IR','es-ES','de-DE','ar-AE','zh-CN','zh-TW'];
function load(code,data,id){
 const lang=code.split('-')[0],prefix='/'+code.toLowerCase();
 const window={YasinStorePrices:data,PortfolioRegional:{code,language:lang,path:'templates/product',t:(en,fa)=>lang==='fa'?fa:en,price:(n)=>'USD '+n,href:(path,q,hash)=>prefix+'/'+path+'/' + (q?'?'+new URLSearchParams(q):'')+(hash||'')},YasinCMS:{list:()=>[]},addEventListener(){}};
 const ctx={window,URL,URLSearchParams,Intl,location:{href:'https://helloyasin.com'+prefix+'/templates/product/?item='+id,search:'?item='+id,pathname:prefix+'/templates/product/'},document:{documentElement:{dir:/^(ar|fa)/.test(code)?'rtl':'ltr',lang},addEventListener(){}},sessionStorage:{getItem:()=>null,setItem(){}},localStorage:{getItem:()=>null},console};
 vm.runInNewContext(source,ctx);vm.runInNewContext(checkout,ctx);
 return window;
}
test('all 80 product-specific starting prices and original checkout actions use correct routes in all seven languages',async()=>{
 const {priceBook,startingPrice}=await import('../concept-02/store-prices.mjs');
 assert.equal(Object.keys(priceBook).length,80);
 const initial=load('en-US',priceBook,'framer-nouva');
 const catalog=[...initial.fixture.referenceCatalog(),...initial.fixture.offeringCatalog()];
 assert.equal(catalog.length,80);assert.deepEqual(new Set(catalog.map(x=>x.id)),new Set(Object.keys(priceBook)));
 for (const code of localeCodes) {
   for (const record of catalog) {
     const {fixture,checkoutFixture,PortfolioStore}=load(code,priceBook,record.id);
     const item=[...fixture.referenceCatalog(),...fixture.offeringCatalog()].find(x=>x.id===record.id);
     assert.equal(item.startingPrice,startingPrice(item.id));assert.ok(item.startingPrice>0);
     const detail=checkoutFixture.markup(item,PortfolioStore.productFrames(item),fixture.restoredContent(item));
     assert.ok(detail.includes('ap-buy'));assert.ok(detail.includes('data-ap-start'));assert.equal((detail.match(/data-frame=/g)||[]).length,4);
     assert.ok(detail.includes('USD '+item.startingPrice));assert.ok(fixture.card(item).includes('USD '+item.startingPrice));
     checkoutFixture.state.license='personal';checkoutFixture.state.path='self';
     const url=new URL(checkoutFixture.checkoutHref(),'https://helloyasin.com');
     if(item.external){assert.equal(url.searchParams.get('item'),item.id);assert.equal(url.searchParams.get('checkout'),'1');}
     else{assert.equal(url.searchParams.get('service'),priceBook[item.id].service);assert.equal(url.searchParams.get('plan'),priceBook[item.id].tier);assert.equal(url.searchParams.get('offerMode'),'standard');assert.equal(url.searchParams.get('offer'),item.id);}
     checkoutFixture.state.path='brand';
     const custom=new URL(checkoutFixture.serviceHref(),'https://helloyasin.com');
     assert.equal(custom.searchParams.get('plan'),'custom');assert.equal(custom.searchParams.get('offerMode'),'custom');
     assert.equal(custom.searchParams.get('service'),priceBook[item.id].service);
   }
 }
});
