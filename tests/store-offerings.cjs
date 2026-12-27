const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{test}=require('node:test');
const source=fs.readFileSync('concept-02/store.js','utf8').replace('window.PortfolioStore=','window.offerFixture={offeringRecords,offeringCatalog,offeringPanelMarkup,offeringDetailMarkup,inquiryMarkup,productFrames,card,configuredCatalog,visibleCatalog,offeringServices};window.PortfolioStore=');
const langs=['en','fa','es','de','ar','zh','zh-TW'];
const codes=['en-US','en-GB','en-CA','en-AU','en-AE','es-ES','es-MX','es-CO','es-CL','es-AR','de-DE','de-AT','de-CH','zh-CN','zh-TW','fa-IR','ar-AE','ar-SA','ar-QA','ar-KW'];
function open(code) {
 const prefix='/'+code.toLowerCase();const window={PortfolioRegional:{code,path:'templates',t:(en,fa)=>code==='fa-IR'?fa:en,href:(p,q)=>prefix+'/'+p+'/'+(q?'?'+new URLSearchParams(q):'')},YasinCMS:{list:()=>[]},addEventListener(){}};
 vm.runInNewContext(source,{window,URL,URLSearchParams,Intl,location:{href:'https://helloyasin.com'+prefix+'/templates/'},document:{documentElement:{dir:/^(ar|fa)/.test(code)?'rtl':'ltr',lang:code}}});
 return window.offerFixture;
}
for(const code of codes)test('80 product cards retain website references and 40 distinct localized offerings: '+code,()=>{
 const f=open(code), records=f.offeringRecords, all=f.offeringCatalog();
 assert.equal(records.length,40);assert.equal(all.length,40);
 assert.equal(f.visibleCatalog(f.configuredCatalog()).length,40);
 const key=/^zh-tw/i.test(code)?'zh-TW':code.split('-')[0];
 for(const [category,count] of [['automation',20],['agent',12],['platform',8]]) assert.equal(all.filter(x=>x.category===category).length,count);
 assert.equal(new Set(all.map(x=>x.id)).size,40);
 for(const x of all){
  const r=records.find(y=>y.id===x.id);assert.equal(x.summary,r.summary[key]);assert.equal(x.body,r.body[key]);
  assert.equal(x.price,null);assert.equal(x.inquiry,true);
  assert.ok(x.name&&x.summary&&x.body&&x.includes.length&&x.scopeCopy&&x.audienceCopy);
  for(const k of ['niche','summary','body','features','audience','scope'])for(const lang of langs)assert.ok(r[k][lang],r.id+' '+k+' '+lang);
  assert.equal(x.gallery.length,3);assert.equal(new Set(x.gallery).size,3);assert.equal(f.productFrames(x).length,4);
  for(const im of [x.image,...x.gallery]){assert.ok(fs.existsSync('.'+im));assert.ok(fs.existsSync('dist'+im));}
  if(x.category==='automation'){assert.ok(/^https:\/\/(?:www\.)?n8n\.io\/workflows\//.test(x.sourceUrl));assert.ok(x.sourceName&&x.sourceEvidence);}
  const detail=f.inquiryMarkup(x);assert.ok(detail.includes('ap-thumbnails'));assert.equal((detail.match(/data-frame=/g)||[]).length,4);assert.ok(detail.includes('ap-reference-faqs'));assert.ok(detail.includes('data-reference-path'));assert.ok(detail.includes('offerMode=standard'));assert.ok(detail.includes('offerMode=custom'));assert.ok(detail.includes('service='+f.offeringServices[x.category]));assert.ok(detail.includes('offer='+x.id));assert.ok(!detail.includes('/checkout/'));assert.ok(f.card(x).includes('item='+x.id));assert.ok(f.card(x).includes('data-offering-card'));
 }
});

test('website pagination targets the website section even with preceding offering grids',()=>{assert.match(source,/host\.querySelector\('#market-catalog \.market-catalog-action'\)\.hidden = visibleCount >= count/);});
