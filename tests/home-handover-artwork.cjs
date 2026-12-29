const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=process.env.HOME_RECONCILE_ROOT||path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const markets=['ar-ae','ar-kw','ar-qa','ar-sa','de-at','de-ch','de-de','en-ae','en-au','en-ca','en-gb','en-us','es-ar','es-cl','es-co','es-es','es-mx','fa-ir','zh-cn','zh-tw'];
const pages=['concept-02/home.html','dist/concept-02/home.html',...markets.map(m=>'dist/'+m+'/index.html')];
const workKeys=['fit-for-any-forecast','glow-serum-launch','running-kit','sodas-back-but-better','watermelon-rind','pastel-drop'];
const workIds=['ys','automation','ai','web','strategy','integrations'];
const serviceKeys=['motion-systems','campaign-production','template-design','brand-kit-setup','localization-at-scale','team-onboarding'];
const serviceIds=['motion','websites','interface-design','dashboards','automation','ai-systems'];
const journalKeys=['start-with-the-process','connect-with-intention','make-the-next-step-clear','field-notes'];
const journalNames=['ai-human-review','workflow-handoff','interface-next-step','pilot-without-disruption'];
function table(html){return JSON.parse(html.match(/<script type="framer\/handover" id="__framer__handoverData">([\s\S]*?)<\/script>/)[1]);}
function rows(data,field,keys,expected=1){
 const found=new Map(keys.map(key=>[key,[]]));
 // A slug can occur in more than one live query (Journal stage and queue).
 // Validate each referenced row rather than collapsing duplicate slugs in a Map.
 for(const resultIndex of data[1].slice(2).filter((_,i)=>i%2===0)){
   for(const index of data[resultIndex]){
     const obj=data[index];
     if(!obj||typeof obj!=='object'||!Number.isInteger(obj[field]))continue;
     const item=data[obj[field]],key=data[item?.value];
     if(found.has(key))found.get(key).push(obj);
   }
 }
 for(const key of keys)assert.equal(found.get(key).length,expected,field+' '+key);
 return keys.map(key=>found.get(key));
}
function validateImage(data,row,key,src,w,h){
 const img=data[data[row[key]].value];
 assert.equal(data[img.src],src);
 assert.ok(data[img.srcSet].includes(src),src);
 assert.equal(data[img.pixelWidth],w);assert.equal(data[img.pixelHeight],h);
}
test('Hydration validates all 32 artwork references (both Journal result sets) in source and 20 locale pages',()=>{
 for(const page of pages){
   const html=read(page),data=table(html);
   rows(data,'BshbSHiHV',workKeys).forEach(([row],i)=>{
      const p='/concept-02/work-assets/cases/',id=workIds[i];
      validateImage(data,row,'faDvTPOe2',p+id+'-hero.webp',960,1200);
      validateImage(data,row,'Juqmbnrq6',p+'typography/'+id+'-right.webp',960,1200);
      validateImage(data,row,'z5kNiQmzH',p+'typography/'+id+'-left.webp',960,1200);
   });
   rows(data,'khqj1sUSP',serviceKeys).forEach(([row],i)=>validateImage(data,row,'N7BH3Y5js','/concept-02/service-artwork/'+serviceIds[i]+'.webp',960,640));
   rows(data,'ajeNbUWIN',journalKeys,2).forEach((group,i)=>group.forEach(row=>validateImage(data,row,'NXa7eJfxe','/journal/assets/'+journalNames[i]+'.webp',1440,960)));
   assert.match(html,/home-content\.mjs\?v=poster-reconcile-v54/);
   assert.match(html,/home-studio\.mjs\?v=poster-reconcile-v54/);
   const services=html.slice(html.indexOf('id="services"'),html.indexOf('</section>',html.indexOf('id="services"')));
   const urls=[...services.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(v=>v[1]);
   assert.deepEqual(urls,serviceIds.map(id=>'/concept-02/service-artwork/'+id+'.webp'),page);
 }
});
test('Home image reconciliation and eager-only-on-products behavior are source/dist identical',()=>{
 const content=read('concept-02/home-content.mjs'),studio=read('concept-02/home-studio.mjs');
 assert.equal(content,read('dist/concept-02/home-content.mjs'));
 assert.equal(studio,read('dist/concept-02/home-studio.mjs'));
 assert.match(content,/const expectedHomeImage = new WeakMap\(\)/);
 assert.match(content,/attributeFilter:\['href','src','srcset'\]/);
 assert.match(content,/isStaleHomeImage\(record\)/);
 assert.match(studio,/home-offers-data\.mjs\?v=poster-reconcile-v54/);
 assert.match(studio,/loading="lazy"/);
 assert.match(studio,/if \(next === 1\) cards\.forEach\(card => \{ card\.querySelector\('img'\)\.loading = 'eager'; \}\)/);
});
