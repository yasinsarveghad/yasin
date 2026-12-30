import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';const require=createRequire(import.meta.url);const __dirname=fileURLToPath(new URL('../../tests/',import.meta.url));
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');const {DatabaseSync}=require('node:sqlite');const {timingSafeEqual}=require('node:crypto');
if(!crypto.subtle.timingSafeEqual)Object.defineProperty(crypto.subtle,'timingSafeEqual',{value:(a,b)=>timingSafeEqual(Buffer.from(a),Buffer.from(b))});
function d1(db){return {prepare(sql){const s=db.prepare(sql);function b(args){return {bind(...v){return b(v)},async first(){return s.get(...args)??null},async all(){return {results:s.all(...args)}},async run(){return {meta:{changes:Number(s.run(...args).changes)}}}}}return b([])},async batch(queries){db.exec('BEGIN');try{const out=[];for(const q of queries)out.push(await q.run());db.exec('COMMIT');return out}catch(e){db.exec('ROLLBACK');throw e}}}}
function schema(db,folder,names){for(const n of names)db.exec(fs.readFileSync(path.join(__dirname,'..',folder,n),'utf8'))}
test('authenticated admin drafts and publications reach public GET with privacy and revisions',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ys-flow-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 require('esbuild').buildSync({entryPoints:[path.join(__dirname,'../dashboard/worker/index.mjs')],bundle:true,platform:'node',format:'esm',outfile:path.join(dir,'admin.mjs'),logLevel:'silent'});
 const admin=(await import('file://'+path.join(dir,'admin.mjs'))).default;const publicWorker=(await import('../../cms-worker/index.mjs')).default;
 const a=new DatabaseSync(':memory:'),p=new DatabaseSync(':memory:');t.after(()=>{a.close();p.close()});schema(a,'dashboard/drizzle',['0000_admin_auth.sql','0001_admin_content.sql','0002_admin_editorial.sql']);schema(p,'cms-worker/drizzle',['0000_published.sql','0001_editorial.sql','0002_operations.sql']);
 p.prepare("INSERT INTO cms_operations (id,reference,kind,name,email,message,locale,created_at,updated_at,notes) VALUES (?,?,?,?,?,?,?,?,?,?)").run('fixture-lead','FIXTURE-1','message','Synthetic lead','fixture@example.test','sample message','en-US','2026-01-01','2026-01-01','PRIVATE_FIXTURE_NOTE');
 const key='fixture-publish-key-0123456789-abcdefghijkl',setup='fixture-setup-code-0123456789-abcdefghijkl';
 const publicEnv={DB:d1(p),CMS_PUBLISH_KEY:key,SITE_ORIGIN:'https://site.example',ASSETS:{async fetch(req){return new URL(req.url).pathname==='/journal/start-with-the-process/'?new Response(fs.readFileSync(path.join(__dirname,'../journal/start-with-the-process/index.html'),'utf8'),{headers:{'content-type':'text/html'}}):new Response(null,{status:404})}}};
 const env={DB:d1(a),ADMIN_AUTH_MODE:'standalone',ADMIN_SETUP_CODE:setup,CMS_PUBLISH_KEY:key,SITE_ORIGIN:'https://site.example',PORTFOLIO:{fetch:req=>publicWorker.fetch(req,publicEnv)},ASSETS:{async fetch(){return new Response(null,{status:404})}}};
 const base='https://admin.example',call=(endpoint,{method='GET',body,cookie}={})=>admin.fetch(new Request(base+endpoint,{method,headers:{...(body?{'content-type':'application/json',origin:base}:{}),...(cookie?{cookie}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 assert.equal((await call('/api/content')).status,401);const sign=await call('/api/setup',{method:'POST',body:{email:'fixture@example.test',password:'Synthetic-password-123!',setupCode:setup}});assert.equal(sign.status,200);const cookie=sign.headers.get('set-cookie').split(';')[0];
 assert.equal((await publicWorker.fetch(new Request('https://site.example/cms/operations'),publicEnv)).status,401);
 const publicGet=()=>publicWorker.fetch(new Request('https://site.example/cms/content'),publicEnv);const custom={type:'quote',amount:null};const planPrices={IR:{currency:'IRR',tiers:{essential:{type:'from',amount:500000000},professional:{type:'from',amount:1050000000},custom}}};
 const entries=[['services','websites',{title:'Fixture service',planPrices}],['pages','about',{title:'Fixture page'}],['products','fixture-product',{title:'Fixture product',price:5}],['articles','fixture-article',{title:'Fixture article',body:'## Public sample',localizations:{fa:{title:'مقاله نمونه',body:'متن نمونه'}}}]];
 for(const [kind,slug,data] of entries){const url='/api/content/'+kind+'/'+slug;let res=await call(url,{method:'PUT',cookie,body:{revision:0,data:{...data,privateField:'DO_NOT_PUBLISH'}}});assert.equal(res.status,200,kind+' draft');let listing=await (await publicGet()).json();assert.ok(!listing.items.some(x=>x.kind===kind&&x.slug===slug),kind+' draft hidden');
 res=await call(url+'/publish',{method:'POST',cookie,body:{revision:1}});assert.equal(res.status,200,kind+' publish');const get=await publicGet();assert.equal(get.headers.get('cache-control'),'public, max-age=30');listing=await get.json();let item=listing.items.find(x=>x.kind===kind&&x.slug===slug);assert.ok(item,kind+' public');assert.equal(item.data.privateField,undefined);assert.doesNotMatch(JSON.stringify(listing),/PRIVATE_FIXTURE_NOTE|fixture@example.test|sample message/);if(kind==='services')assert.deepEqual(item.data.planPrices,planPrices);
 res=await call(url,{method:'PUT',cookie,body:{revision:2,data:{...data,title:data.title+' updated'}}});assert.equal(res.status,200,kind+' update draft');listing=await (await publicGet()).json();assert.equal(listing.items.find(x=>x.kind===kind&&x.slug===slug).data.title,data.title,kind+' old public until publish');res=await call(url+'/publish',{method:'POST',cookie,body:{revision:3}});assert.equal(res.status,200,kind+' republish');listing=await (await publicGet()).json();assert.equal(listing.items.find(x=>x.kind===kind&&x.slug===slug).data.title,data.title+' updated');
 if(kind==='articles'){const page=await publicWorker.fetch(new Request('https://site.example/fa-ir/journal/fixture-article/'),publicEnv);assert.equal(page.status,200);assert.match(await page.text(),/مقاله نمونه/);}
 res=await call(url+'/unpublish',{method:'POST',cookie,body:{revision:4}});assert.equal(res.status,200,kind+' unpublish');listing=await (await publicGet()).json();assert.ok(!listing.items.some(x=>x.kind===kind&&x.slug===slug),kind+' absent after unpublish');
 }
 // Synthetic staging release: the Persian image travels through the real media and content routes.
 const id='c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png';
 const bytes=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aZsAAAAASUVORK5CYII=','base64'));
 a.prepare('INSERT INTO cms_media (id,name,mime,size,created_at) VALUES (?,?,?,?,?)').run(id,'Synthetic','image/png',bytes.length,'2026-01-01');
 const objects=new Map();env.MEDIA={async get(key){return key===id?{httpMetadata:{contentType:'image/png'},arrayBuffer:async()=>bytes.slice().buffer}:null}};
 publicEnv.MEDIA={async get(key){return objects.get(key)},async head(key){return objects.get(key)},async put(key,data,options){if(objects.has(key))return null;const value={body:data,size:data.byteLength,httpEtag:'fixture',httpMetadata:options.httpMetadata,customMetadata:options.customMetadata};objects.set(key,value);return value}};
 const url='/api/content/articles/structured-fixture';const data={title:'Synthetic article',body:'Legacy markdown',localizations:{fa:{title:'مقاله آزمایشی',byline:'یاسین سروقد',cover:'/media/'+id,coverAlt:'جلد فارسی',seoTitle:'عنوان جستجو',seoDescription:'توضیح فارسی',body:'متن قدیمی',structuredBody:{version:1,blocks:[{id:'fa-image',type:'image',url:'/media/'+id,alt:'تصویر آزمایشی',caption:'نمونه'},{id:'fa-chart-area',type:'chart',plot:'area',palette:'teal',points:[{label:'روز',value:12}],compare:[8]},{id:'fa-intro',type:'text',text:'مقایسه',card:{id:'fa-card',preset:'comparison',tint:'soft'}},{id:'fa-chart',type:'chart',title:'زمان',text:'دستی: 12\nخودکار: 8',points:[{label:'دستی',value:12},{label:'خودکار',value:8}],card:{id:'fa-card',preset:'comparison',tint:'soft'}},{id:'fa-table',type:'table',text:'نام | زمان\nدستی | 12',card:{id:'fa-card',preset:'comparison',tint:'soft'}}]}}}};
 const {REFERENCE_TYPES,referenceBlockImages}=await import('../ui/article-blocks.js');
 const nested={url:'/media/'+id,alt:'Reference fixture image',caption:'Nested media'};
 const refBlocks=Object.keys(REFERENCE_TYPES).map((type,i)=>({id:'ref-'+i,type}));
 for(const b of refBlocks){
  if(b.type==='refReveal')Object.assign(b,{title:'Reveal fixture',before:nested,after:nested,position:30});
  if(b.type==='reference-gallery')Object.assign(b,{title:'Gallery fixture',images:[{image:nested,link:''}]});
  if(b.type==='refCollaborationHub')Object.assign(b,{title:'Collaboration fixture',people:[{name:'Person',status:'Ready',avatar:nested}]});
  if(b.type==='refIntegrationsHub')Object.assign(b,{title:'Integration fixture',tools:[{label:'Tool',icon:'custom',image:nested}]});
 }
 data.localizations.fa.structuredBody.blocks.push(...refBlocks);
 assert.equal((await call(url,{method:'PUT',cookie,body:{revision:0,data}})).status,200);
 assert.equal((await call(url+'/publish',{method:'POST',cookie,body:{revision:1}})).status,409,'structured release defaults closed');
 assert.equal(objects.size,0);
 env.STUDIO_STRUCTURED_RELEASE='staging';env.STUDIO_STAGING_ORIGIN='https://site.example';
 const published=await call(url+'/publish',{method:'POST',cookie,body:{revision:1}});assert.equal(published.status,200,await published.clone().text());
 const image=await publicWorker.fetch(new Request('https://site.example/cms/media/'+id),publicEnv);assert.equal(image.status,200);assert.equal(image.headers.get('content-type'),'image/png');assert.deepEqual(new Uint8Array(await image.arrayBuffer()),bytes);
 const listing=await (await publicGet()).json();const item=listing.items.find(x=>x.slug==='structured-fixture');assert.equal(item.data.localizations.fa.structuredBody,undefined,'collection keeps article body private to detail');const stored=JSON.parse(p.prepare("SELECT data FROM cms_editorial_published WHERE slug = ?").get('structured-fixture').data);assert.equal(stored.localizations.fa.structuredBody.blocks[0].url,'/cms/media/'+id);assert.equal(stored.localizations.fa.structuredBody.blocks[0].alt,'تصویر آزمایشی');assert.deepEqual(stored.localizations.fa.structuredBody.blocks.find(b=>b.id==='fa-chart').points,[{label:'دستی',value:12},{label:'خودکار',value:8}]);assert.equal(stored.localizations.fa.structuredBody.blocks.find(b=>b.id==='fa-chart').card.tint,'soft');assert.equal(stored.body,'Legacy markdown');
 const original=await (await call(url,{cookie})).json();assert.equal(original.item.draft.localizations.fa.structuredBody.blocks[0].url,'/media/'+id);
 const page=await publicWorker.fetch(new Request('https://site.example/fa-ir/journal/structured-fixture/'),publicEnv);assert.equal(page.status,200);const html=await page.text();assert.match(html,/data-kind="area"/);assert.match(html,/data-palette="teal"/);assert.match(html,/تصویر آزمایشی/);assert.match(html,new RegExp('/cms/media/'+id));assert.match(html,/class="journal-post-intro"/);assert.match(html,/class="journal-byline"/);assert.match(html,/یاسین سروقد/);assert.match(html,/جلد فارسی/);assert.match(html,/عنوان جستجو/);assert.match(html,/توضیح فارسی/);assert.equal(stored.localizations.fa.cover,'/cms/media/'+id);assert.equal(original.item.draft.localizations.fa.cover,'/media/'+id);assert.match(html,/class="ys-footer"/);assert.match(html,/ys-layout-comparison ys-tone-soft/);assert.match(html,/data-ys-chart/);assert.match(html,/class="journal-post-image"/);
 const publishedReferences=stored.localizations.fa.structuredBody.blocks.filter(b=>Object.prototype.hasOwnProperty.call(REFERENCE_TYPES,b.type));
 assert.equal(publishedReferences.length,24);
 for(const b of publishedReferences){assert.match(html,new RegExp('ys-block-'+b.type));for(const img of referenceBlockImages(b)){if(img.url){assert.equal(img.url,'/cms/media/'+id);assert.equal(img.alt,nested.alt);}}}
 for(const b of original.item.draft.localizations.fa.structuredBody.blocks)for(const img of referenceBlockImages(b))if(img.url)assert.equal(img.url,'/media/'+id);



 // Explicit example insertion is saved as draft but cannot silently publish.
 const {referenceExample}=await import('../ui/article-reference-examples.js');
 const exampleRoute='/api/content/articles/demo-example-fixture';
 const example=referenceExample('refChecklist','demo-checklist',true);
 const demoData={title:'Synthetic example test',localizations:{fa:{title:'نمونه آزمایشی',structuredBody:{version:1,blocks:[example]}}}};
 const saveDemo=await call(exampleRoute,{method:'PUT',cookie,body:{revision:0,data:demoData}});assert.equal(saveDemo.status,200,await saveDemo.clone().text());
 const demoReload=(await (await call(exampleRoute,{cookie})).json()).item.draft;assert.equal(demoReload.localizations.fa.structuredBody.blocks[0].example,true);
 const blockDemo=await call(exampleRoute+'/publish',{method:'POST',cookie,body:{revision:1}});assert.equal(blockDemo.status,409);assert.match(await blockDemo.text(),/example data/i);
 assert.ok(!(await (await publicGet()).json()).items.some(x=>x.slug==='demo-example-fixture'));
 demoData.localizations.fa.structuredBody.blocks[0].example=false;demoData.localizations.fa.structuredBody.blocks[0].title='Verified synthetic test';
 assert.equal((await call(exampleRoute,{method:'PUT',cookie,body:{revision:1,data:demoData}})).status,200);
 assert.equal((await call(exampleRoute+'/publish',{method:'POST',cookie,body:{revision:2}})).status,200);
 assert.equal((await call(exampleRoute+'/unpublish',{method:'POST',cookie,body:{revision:3}})).status,200);
 const locales={en:'en-US',fa:'fa-IR',es:'es-ES',de:'de-DE',ar:'ar-AE','zh-cn':'zh-CN','zh-tw':'zh-TW'};
 const translations={en:'Reader',fa:'خواننده',es:'Lector',de:'Leser',ar:'القارئ','zh-cn':'读者','zh-tw':'讀者'};
 const fixture=lang=>({title:translations[lang],summary:'Summary '+lang,byline:'Author '+lang,body:'Body '+lang,seoTitle:'SEO '+lang,seoDescription:'Description '+lang,cover:'/media/'+id,coverAlt:'Cover '+lang,structuredBody:{version:1,blocks:[{id:'copy-'+lang,type:'text',text:'Content '+lang}]}});
 const record={...fixture('en'),localizations:Object.fromEntries(Object.keys(locales).slice(1).map(l=>[l,fixture(l)]))};
 const endpoint='/api/content/articles/locale-proof';
 const save=await call(endpoint,{method:'PUT',cookie,body:{revision:0,data:record}});
 assert.equal(save.status,200,await save.clone().text());
 const draft=(await (await call(endpoint,{cookie})).json()).item.draft;
 assert.equal((await call(endpoint,{method:'PUT',cookie,body:{revision:0,data:record}})).status,409);
 const pages=Object.entries(locales).map(([lang,tag])=>[lang,tag,'https://site.example'+(lang==='en'?'':'/'+tag.toLowerCase())+'/journal/locale-proof/']);
 for(const [lang,,href] of pages){
  const entry=lang==='en'?draft:draft.localizations[lang];
  assert.equal(entry.structuredBody.blocks[0].text,'Content '+lang);
  assert.equal(entry.title,translations[lang]);
  assert.equal(entry.coverAlt,'Cover '+lang);
  assert.equal(entry.seoTitle,'SEO '+lang);
  assert.ok(!(await (await publicWorker.fetch(new Request(href),publicEnv)).text()).includes('Content '+lang));
 }
 const post=await call(endpoint+'/publish',{method:'POST',cookie,body:{revision:1}});
 assert.equal(post.status,200,await post.clone().text());
 for(const [lang,tag,href] of pages){
  const response=await publicWorker.fetch(new Request(href),publicEnv);
  const body=await response.text();
  assert.equal(response.status,200,lang);
  for(const marker of ['<h1>'+translations[lang]+'</h1>','Author '+lang,'Content '+lang,'alt="Cover '+lang+'"','<title>SEO '+lang+'</title>','content="Description '+lang+'"','rel="canonical" href="'+href+'"','dir="'+(['fa','ar'].includes(lang)?'rtl':'ltr')+'"','lang="'+tag+'"'])assert.ok(body.includes(marker),lang+' missing '+marker);
  for(const [,t,u] of pages)assert.ok(body.includes('hreflang="'+t+'" href="'+u+'"'),lang+' alternate '+t);
  assert.ok(body.includes('hreflang="x-default"'));
  const json=JSON.parse(body.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(json.inLanguage,tag);assert.equal(json.url,href);
 }
});

