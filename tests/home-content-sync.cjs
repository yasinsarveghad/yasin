const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const exists=p=>fs.existsSync(path.join(root,'dist',p.replace(/^\//,'')));
const mod=p=>import(pathToFileURL(path.join(root,p)).href);
const markets=fs.readdirSync(path.join(root,'dist')).filter(p=>/^[a-z]{2}-[a-z]{2}$/.test(p));
test('Home uses approved project artwork and journal covers in every market',()=>{
 assert.equal(markets.length,20);
 const files=['concept-02/home.html','dist/concept-02/home.html',...markets.map(m=>'dist/'+m+'/index.html')];
 for(const file of files){
  const html=read(file), start=html.indexOf('id="projects"'), end=html.indexOf('</section>',start);
  assert.ok(start>=0&&end>start,file);
  const segment=html.slice(start,end);
  const images=[...segment.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(v=>v[1]).filter(v=>v.includes('/work-assets/cases/'));
  assert.equal(images.length,18,file);
  assert.equal(images.filter(p=>p.includes('/typography/')).length,12,file);
  assert.equal(images.filter(p=>p.endsWith('-hero.webp')).length,6,file);
  for(const image of images)assert.ok(exists(image),image);
  assert.ok(html.includes('helloyasin-mobile-hero-480.webp'),file);
 }
});
test('exactly nine current Home featured products, four categories and regional routes',async()=>{
 const {featuredProducts,serviceEntries}=await mod('concept-02/home-offers-data.mjs');
 assert.equal(featuredProducts.length,9);
 assert.equal(new Set(featuredProducts.map(p=>p.id)).size,9);
 assert.deepEqual(new Set(featuredProducts.map(p=>p.category)),new Set(['website','agent','automation','platform']));
 for(const p of featuredProducts){assert.ok(exists(p.image),p.id);assert.equal(Object.keys(p.description).length,7);}
 const home=read('concept-02/home-content.mjs');
 assert.match(home,/const serviceSlugs = \['motion', 'websites', 'interface-design', 'dashboards', 'automation', 'ai-systems'\];/);
 for(const m of markets){
  assert.ok(exists(m+'/templates/product/index.html'),m);
  for(const v of Object.keys(serviceEntries))assert.ok(exists(m+'/services/'+v+'/index.html'),v+' '+m);
 }
});
test('Home journal fallback has three articles and explicit Journal destination in seven languages',async()=>{
 const {homeJournalCopy}=await mod('concept-02/home-journal-data.mjs');
 assert.equal(Object.keys(homeJournalCopy).length,7);
 for(const [locale,c] of Object.entries(homeJournalCopy)){assert.equal(c.entries.length,3,locale);assert.ok(c.browse.title&&c.browse.summary,locale);}
 for(const m of markets)for(const p of ['start-with-the-process','connect-with-intention','make-the-next-step-clear'])assert.ok(exists(m+'/journal/'+p+'/index.html'),m+' '+p);
 for(const f of ['home-content.mjs','home-studio.mjs','home-offers-data.mjs','home-journal-data.mjs'])assert.equal(read('concept-02/'+f),read('dist/concept-02/'+f));
});
