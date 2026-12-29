const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {test}=require('node:test');
const root=process.env.POSTER_ROOT||path.resolve(__dirname,'..');
const candidate=process.env.POSTER_CANDIDATE;
const read=p=>fs.readFileSync(p);
const names=['framer-manufact','agent-sales-qualification','ys-platform-analytics','framer-carina','workflow-inbound-lead-qualifier','agent-customer-support','framer-nouva','workflow-invoice-intake','ys-platform-local-menu'];
const load=p=>import(pathToFileURL(p).href);
test('Exactly nine Home-only posters, no Store artwork changed; preserve all localized text and IDs',async()=>{
 const source=candidate?path.join(candidate,'home-offers-data.mjs'):path.join(root,'concept-02/home-offers-data.mjs');
 const {featuredProducts,serviceEntries}=await load(source);
 assert.deepEqual(featuredProducts.map(p=>p.id),names);
 const expected=names.map(n=>`/concept-02/assets/home-featured/${n}-v2.webp`);
 assert.deepEqual(featuredProducts.map(p=>p.image),expected);
 for(const p of featuredProducts){
   const f=candidate?path.join(candidate,'assets/home-featured',path.basename(p.image)):path.join(root,p.image.slice(1));
   const bytes=read(f);
   assert.equal(bytes.subarray(0,4).toString(),'RIFF');
   assert.equal(bytes.subarray(8,12).toString(),'WEBP');
   assert.ok(bytes.length<500000,p.id+' oversized');
   if(!candidate)assert.deepEqual(bytes,read(path.join(root,'dist',p.image.slice(1))));
   assert.equal(Object.keys(p.description).length,7);
 }
 if(candidate){
   const old=await load(path.join(candidate,'home-offers-data.original.mjs'));
   assert.deepEqual(serviceEntries,old.serviceEntries);
   assert.deepEqual(featuredProducts.map(({image,...rest})=>rest),old.featuredProducts.map(({image,...rest})=>rest));
   for(const p of old.featuredProducts)assert.ok(fs.existsSync(path.join(root,p.image.slice(1))),p.image);
 } else assert.deepEqual(read(source),read(path.join(root,'dist/concept-02/home-offers-data.mjs')));
});
