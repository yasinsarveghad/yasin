const test=require('node:test'),assert=require('node:assert/strict');
test('reference editor assets use exact protected baseline gate and preserve unrelated paths',async()=>{
 const {journalAdminPatch}=await import('../staging-overlay/journal-admin-patch.mjs');
 let calls=[];const original={async fetch(req){calls.push([new URL(req.url).pathname,req.method]);return new Response(req.headers.get('x-fixture-session')==='valid'?'base js':'login',{status:200,headers:{'content-type':req.headers.get('x-fixture-session')==='valid'?'text/javascript':'text/html'}})}};
 const candidate=journalAdminPatch(original,{fetch(){throw Error('article writes not expected')}},{'article-reference-data.js':'export const fixture=1;','article-reference-data.css':'.fixture{}'});
 const host='https://admin.helloyasin.com/__studio/assets/';
 let r=await candidate.fetch(new Request(host+'article-reference-data.js'),{},{});assert.equal(r.status,401);assert.equal(await r.text(),'');
 r=await candidate.fetch(new Request(host+'article-reference-data.js',{headers:{'x-fixture-session':'valid'}}),{},{});assert.equal(r.status,200);assert.equal(await r.text(),'export const fixture=1;');assert.match(r.headers.get('content-type'),/javascript/);assert.equal(r.headers.get('cache-control'),'private, no-store');
 r=await candidate.fetch(new Request(host+'article-reference-data.css',{method:'HEAD',headers:{'x-fixture-session':'valid'}}),{},{});assert.equal(r.status,200);assert.equal(await r.text(),'');assert.match(r.headers.get('content-type'),/text\/css/);
 assert.equal(calls[0][0],'/__studio/assets/admin.js');assert.equal(calls[1][0],'/__studio/assets/admin.js');
 r=await candidate.fetch(new Request(host+'unrelated.js',{headers:{'x-fixture-session':'valid'}}),{},{});assert.equal(await r.text(),'base js');assert.equal(calls[calls.length-1][0],'/__studio/assets/unrelated.js');
});
test('public overlay serializes the 20 legacy and 24 reference runtime mounts preserving HEAD and baseline routes',async()=>{
 const {journalPatch}=await import('../staging-overlay/journal-patch.mjs');
 const worker=journalPatch({fetch:()=>new Response('untouched')});
 const r=await worker.fetch(new Request('https://helloyasin.com/cms/article-interactions.js'),{},{});assert.equal(r.status,200);const js=await r.text();assert.doesNotThrow(()=>new Function(js));for(const name of ['mountArticleCharts','mountArticleInteractions','mountDataReference','mountEditorialReference','mountProcessReference'])assert.ok(js.includes(name),name);
 const head=await worker.fetch(new Request('https://helloyasin.com/cms/article-interactions.js',{method:'HEAD'}),{},{});assert.equal(await head.text(),'');
 assert.equal(await (await worker.fetch(new Request('https://helloyasin.com/en-us/'),{},{})).text(),'untouched');
});
