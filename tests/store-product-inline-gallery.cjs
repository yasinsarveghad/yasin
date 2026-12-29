const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
const source=fs.readFileSync('concept-02/store.js','utf8').replace(
  'window.PortfolioStore=','window.galleryFixture={inlineGalleryMarkup,referenceCatalog,offeringCatalog};window.PortfolioStore=');
const css=fs.readFileSync('concept-02/market-store.css','utf8');
function open(code='en-US',path='templates'){
  const fa=code==='fa-IR';
  const window={PortfolioRegional:{code,path,t:(en,per)=>fa?per:en,href:(p,q)=>'/'+code.toLowerCase()+'/'+p+'/'+(q?'?'+new URLSearchParams(q):'')},addEventListener(){}};
  vm.runInNewContext(source,{window,URL,URLSearchParams,Intl,location:{href:'https://helloyasin.com/'+code.toLowerCase()+'/'+path+'/'},document:{documentElement:{dir:fa?'rtl':'ltr',lang:code}}});
  return window;
}
for(const locale of ['en-US','fa-IR'])test('all 80 products keep four original frames and one selected inline thumbnail: '+locale,()=>{
  const w=open(locale), products=[...w.galleryFixture.referenceCatalog(),...w.galleryFixture.offeringCatalog()];
  assert.equal(products.length,80);
  for(const p of products){
    const frames=w.PortfolioStore.productFrames(p), html=w.galleryFixture.inlineGalleryMarkup(frames);
    assert.equal(frames.length,4,p.id);
    assert.equal((html.match(/data-ap-gallery-slide="/g)||[]).length,4,p.id);
    assert.equal((html.match(/data-ap-gallery-thumb="/g)||[]).length,4,p.id);
    assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1,p.id);
    assert.equal((html.match(/aria-hidden="false"/g)||[]).length,1,p.id);
    assert.equal((html.match(/fetchpriority="high"/g)||[]).length,1,p.id);
    assert.equal((html.match(/loading="lazy"/g)||[]).length,7,p.id);
    assert.equal((html.match(/data-gallery=|aria-haspopup="dialog"/g)||[]).length,0,p.id);
    const paths=[...html.matchAll(/<img src="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(paths.slice(0,4),Array.from(frames,z=>z.src),p.id);
    assert.deepEqual(paths.slice(4),paths.slice(0,4),p.id);
    assert.match(html,/data-ap-gallery-stage dir="ltr" role="region"/);
    assert.match(html,/data-ap-gallery-status role="status" aria-live="polite"/);
    assert.match(html,locale==='fa-IR'?/نمایش/:/Show/);
  }
});
test('inline gallery is scoped to standalone product details; legacy overlay route retained elsewhere',()=>{
  assert.match(source,/function mountInlineProductGallery\(root,item\)\s*\{\s*if\(!standalone\|\|!item\)return;/);
  assert.match(source,/root\?\.querySelector\('\.ap-product \.ap-gallery'\)/);
  assert.match(source,/function openGallery\(trigger\)/);
  assert.match(source,/if \(b\.dataset\.gallery\) openGallery\(b\)/);
  assert.match(source,/mountProductDetailInteractions\(host,item\)/);
  assert.match(source,/inlineGalleryCleanup\?\.\(\)/);
  assert.match(css,/\.ap-inline-gallery \.ap-gallery-stage\s*\{[^}]*scroll-snap-type: x mandatory/s);
  assert.match(css,/\.ap-inline-gallery \.ap-gallery-slide\s*\{[^}]*scroll-snap-align: start/s);
  assert.match(css,/\.ap-inline-gallery \.ap-gallery-slide img\s*\{[^}]*object-fit: contain/s);
  assert.match(source,/behavior:smooth&&!reduced\.matches\?'smooth':'instant'/);
  assert.match(source,/\['ArrowLeft','ArrowRight','Home','End'\]/);
  assert.match(source,/stage\.addEventListener\('scroll',syncFromScroll/);
});
