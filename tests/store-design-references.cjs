const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {test}=require('node:test');
const source=fs.readFileSync('concept-02/store.js','utf8').replace('window.PortfolioStore=','window.referenceFixture={configuredCatalog,visibleCatalog,card,inquiryMarkup,publishedSpotlight,referenceLabel,referenceRecords};window.PortfolioStore=');
const locales=['en-US','en-GB','en-CA','en-AU','en-AE','es-ES','es-MX','es-CO','es-CL','es-AR','de-DE','de-AT','de-CH','zh-CN','zh-TW','fa-IR','ar-AE','ar-SA','ar-QA','ar-KW'];
function open(code,records=[]){
 const prefix='/'+code.toLowerCase();
 const window={PortfolioRegional:{code,path:'templates',t:(text,fa)=>code==='fa-IR'?fa:text,href:(path,query)=>prefix+'/'+path+'/'+(query?'?'+new URLSearchParams(query):'')},YasinCMS:{list:()=>records},addEventListener(){}};
 vm.runInNewContext(source,{window,URL,URLSearchParams,Intl,location:{href:'https://helloyasin.com'+prefix+'/templates/'},document:{documentElement:{dir:/^(ar|fa)/.test(code)?'rtl':'ltr',lang:code}}});
 return {store:window.PortfolioStore,...window.referenceFixture};
}
for(const code of locales)test('40 design references with safe inquiry routing and localized copy: '+code,()=>{
 const {store,configuredCatalog,visibleCatalog,card,inquiryMarkup,publishedSpotlight,referenceLabel,referenceRecords}=open(code);
 const all=configuredCatalog(),references=visibleCatalog(all).filter(x=>x.external);
 assert.equal(references.length,40);
 assert.equal(new Set(references.map(x=>x.id)).size,40);
 assert.equal(store.catalog.length,12);
 assert.equal(all.length,52);
 assert.equal(publishedSpotlight(references).length,4);
 for(const x of references){
  assert.equal(x.inquiry,true);assert.equal(x.price,null);assert.ok(x.image);assert.ok(x.summary);assert.ok(x.alt);assert.ok(x.creator);assert.ok(fs.existsSync('.'+x.image));assert.ok(fs.existsSync('dist'+x.image));
  const detail=inquiryMarkup(x);assert.equal(x.gallery.length,3);assert.equal(new Set(x.gallery).size,3);for(const src of x.gallery){assert.ok(fs.existsSync('.'+src));assert.ok(fs.existsSync('dist'+src));}assert.equal((detail.match(/data-frame=/g)||[]).length,4);assert.ok(detail.includes('ap-thumbnails'));assert.ok(detail.includes('ap-buy'));assert.ok(detail.includes('data-reference-path'));assert.ok(detail.includes('referenceMode=brand'));assert.ok(detail.includes('referenceMode=reference'));assert.ok(detail.includes('ap-reference-faqs'));assert.ok(detail.includes(x.marketplace));assert.ok(detail.includes(x.preview));assert.ok(detail.includes(referenceLabel('service')));assert.ok(detail.includes(referenceLabel(x.visualKind==='live-pair'?'livePair':'creatorPreview')));assert.ok(!detail.includes('/checkout/'));assert.ok(detail.includes('service=websites'));assert.ok(detail.includes('reference='));assert.ok(!detail.includes('product=framer-'));
  assert.ok(card(x).includes('item='+x.id));
  const key=/^zh-tw/i.test(code)?'zh-TW':code.split('-')[0];const record=referenceRecords.find(y=>y.id===x.id);assert.equal(x.summary,record.summary[key]);
 }
});
test('disabled design reference remains hidden without removing unrelated products',()=>{const f=open('en-US',[{slug:'framer-nouva',enabled:false}]);const all=f.configuredCatalog();assert.ok(!all.some(x=>x.id==='framer-nouva'));assert.equal(f.visibleCatalog(all).length,39);assert.equal(f.store.catalog.length,12)});

test('initial storefront and refreshed storefront expose only the same 40 designated references, with search keyed by product ID',()=>{const f=open('en-US',[{slug:'cms-old-web',title:'Existing CMS website',category:'Service'}]);const all=f.configuredCatalog();assert.equal(all.length,53);assert.equal(f.visibleCatalog(all).length,40);assert.ok(all.some(x=>x.id==='cms-old-web'));assert.match(source,/displayedCatalog=visibleCatalog\(configuredCatalog\(\)\);/);assert.match(source,/searchIndex\.get\(item.id\)/)});
