const assert=require('node:assert/strict');const test=require('node:test');
const shared=import('../dashboard/ui/article-blocks.js');
test('chart has labelled vector plot and accessible data table; invalid values fall back safely',async()=>{
 const {renderArticleBlocks}=await shared;
 const render=text=>renderArticleBlocks({version:1,blocks:[{id:'chart',type:'chart',title:'Stats',text}]});
 const valid=render('Label | Value\nOne | 12\nTwo | 24');
 assert.match(valid,/<svg class="ys-plot"/);assert.match(valid,/aria-label="Value · One · 12"/);assert.match(valid,/<table>/);assert.match(valid,/<th scope="col">Value<\/th>/);
 const invalid=render('Label | Value\n<img> | <script>');assert.doesNotMatch(invalid,/<svg|<script>/);assert.match(invalid,/<table>/);assert.match(invalid,/&lt;script&gt;/);
});
test('simple flow is an ordered list and complex or unsafe source remains inert',async()=>{
 const {renderArticleBlocks}=await shared;const render=text=>renderArticleBlocks({version:1,blocks:[{id:'flow',type:'diagram',title:'Path',text}]});
 const flow=render('Plan → Build → Test');assert.match(flow,/<ol class="ys-flow-diagram">/);assert.match(flow,/<li>Build<\/li>/);
 const fallback=render('<script>alert(1)</script>\nA → B');assert.match(fallback,/<pre/);assert.doesNotMatch(fallback,/<script>/);assert.match(fallback,/&lt;script&gt;/);
});

test('legacy colon values and structured points render safely with accessible controls',async()=>{
 const {renderArticleBlocks,cleanArticleBlocks}=await shared;
 const render=block=>renderArticleBlocks({version:1,blocks:[{id:'chart',type:'chart',title:'Pilot',text:'',...block}]});
 const html=render({text:'Manual baseline: 12\nAI-assisted pilot, including review: 8'});
 assert.match(html,/value="12"/);assert.match(html,/value="8"/);assert.match(html,/<table>/);assert.match(html,/data-chart-controls hidden/);
 assert.match(render({points:[{label:'<unsafe>',value:5}]}),/&lt;unsafe&gt;/);
 assert.throws(()=>cleanArticleBlocks({version:1,blocks:[{id:'a',type:'chart',points:[{label:'x',value:-1}]}]}));
 assert.doesNotMatch(render({text:'Manual: 12\nBad: <script>'}),/<script>|data-ys-chart/);
});
test('card model groups approved presets and rejects unsafe or inconsistent metadata',async()=>{
 const {cleanArticleBlocks,renderArticleBlocks,CARD_PRESETS}=await shared;
 assert.deepEqual(Object.keys(CARD_PRESETS),['guide','comparison','caseStudy']);
 const card={id:'card-1',preset:'comparison',tint:'soft'};
 const blocks=[{id:'a',type:'text',text:'Intro',card},{id:'b',type:'chart',title:'Chart',text:'A: 12\nB: 8',card},{id:'c',type:'table',text:'Item | Value\nA | 12',card}];
 const clean=cleanArticleBlocks({version:1,blocks});assert.deepEqual(clean.blocks[0].card,card);
 const html=renderArticleBlocks(clean);assert.match(html,/<section class="ys-layout-card ys-layout-comparison ys-tone-soft">/);assert.match(html,/data-ys-chart/);assert.equal((html.match(/ys-layout-card/g)||[]).length,1);
 assert.throws(()=>cleanArticleBlocks({version:1,blocks:[{...blocks[0],card:{...card,tint:'red;script'}}]}));
 assert.throws(()=>cleanArticleBlocks({version:1,blocks:[blocks[0],{id:'x',type:'text',text:'outside'},blocks[1]]}));
 assert.throws(()=>cleanArticleBlocks({version:1,blocks:[blocks[0],{...blocks[1],card:{...card,tint:'plain'}}]}));
 const old=renderArticleBlocks({version:1,blocks:[{id:'old',type:'text',text:'Legacy'}]});assert.doesNotMatch(old,/ys-layout-card/);assert.match(old,/Legacy/);
});

test('chart presets preserve v1 points and reject unsafe options and mismatched comparisons',async()=>{
 const {cleanArticleBlocks,renderArticleBlocks}=await shared;
 const model={version:1,blocks:[{type:'chart',id:'sample',unit:'<img>',points:[{label:'A',value:0}],compare:[5]}]};
 const block=model.blocks[0];
 for(const plot of ['bar','line','area','donut']){
  block.plot=plot;const html=renderArticleBlocks(cleanArticleBlocks(model));
  assert.ok(html.includes('data-kind="'+plot+'"'));assert.match(html,/data-chart-cell="1">5/);assert.doesNotMatch(html,/<img>|NaN|Infinity/);
 }
 block.compare=[1,2];assert.throws(()=>cleanArticleBlocks(model));
 block.compare=[0];block.palette='url(other)';assert.throws(()=>cleanArticleBlocks(model));
});

test('all twenty registered block kinds normalize and render without evaluating authored data',async()=>{
 const {BLOCK_TYPES,cleanArticleBlocks,renderArticleBlocks,blocksMarkdown,mountArticleInteractions}=await shared;
 assert.equal(Object.keys(BLOCK_TYPES).length,44);
 const image='/journal/assets/ai-human-review-480.webp';
 const newBlocks=[
 {type:'calculator',id:'calc',title:'Savings',requests:120,minutes:6,adoption:55},
 {type:'annotation',id:'annot',url:image,alt:'Sample',hotspots:[{x:0,y:100,text:'<script>unsafe</script>'}]},
 {type:'gallery',id:'gallery',images:[{url:image,alt:'First',caption:'Gallery caption'},{url:image,alt:'Second',caption:'Second caption'}]},
 {type:'tabs',id:'tabs',tabs:[{label:'n8n',text:'Input'},{label:'Azure',text:'<img onerror=alert(1)>'}]},
 {type:'architecture',id:'arch',nodes:[{id:'a',label:'Request',x:0,y:50},{id:'b',label:'Output',x:100,y:50}],edges:[{from:'a',to:'b',label:'approved'}]}
 ];
 const blocks=[...Object.keys(BLOCK_TYPES).slice(0,15).map((type,i)=>({type,id:'old-'+i,title:type,text:'Legacy text'})),...newBlocks];
 const model=cleanArticleBlocks({version:1,blocks});const html=renderArticleBlocks(model);
 assert.equal((html.match(/class="ys-article-block ys-block-/g)||[]).length,20);
 assert.match(html,/data-calc-output>6.6</);
 assert.match(html,/data-x="0" data-y="100"/);
 assert.match(html,/First/);assert.match(html,/Second caption/);
 assert.match(html,/data-tab-panel="1"/);assert.match(html,/Request → Output · approved/);
 assert.doesNotMatch(html,/<script>|<img onerror|javascript:|style="/);
 assert.match(blocksMarkdown(model),/Gallery caption/);assert.match(blocksMarkdown(model),/Request → Output/);
 assert.doesNotThrow(()=>new Function(mountArticleInteractions.toString()));
 assert.match(renderArticleBlocks({version:1,blocks:[newBlocks[0]]},{lang:'fa-ir'}),/درخواست در هفته/);
});
test('new structured data validation rejects wrong types, unsafe URLs and invalid graph references',async()=>{
 const {cleanArticleBlocks}=await shared;
 const clean=block=>cleanArticleBlocks({version:1,blocks:[{id:'b',...block}]});
 for(const block of [
  {type:'calculator',requests:'120'}, {type:'calculator',adoption:101},{type:'calculator',formula:'eval'}, {type:'calculator',minutes:Infinity},
  {type:'annotation',url:'javascript:alert(1)'},{type:'annotation',hotspots:[{x:-1,y:0,text:'bad'}]},
  {type:'gallery',images:[{url:'//example.com/x.png'}]}, {type:'gallery',images:Array.from({length:13},()=>({url:''}))},
  {type:'tabs',tabs:[{label:'x'.repeat(101),text:''}]},{type:'tabs',tabs:[] ,card:{id:'b',preset:'fake',tint:'soft'}},
  {type:'architecture',nodes:[{id:'a',x:0,y:1,label:'x'}],edges:[{from:'a',to:'z'}]},
  {type:'architecture',nodes:[{id:'a',x:0,y:1,label:'x'},{id:'a',x:2,y:3,label:'duplicate'}]}
 ])assert.throws(()=>clean(block),undefined,JSON.stringify(block));
 for(const type of ['calculator','annotation','gallery','tabs','architecture'])assert.equal(clean({type}).blocks[0].type,type);
});
test('preserves legacy freeform FAQ and comparison content, enhances recognizable structure',async()=>{
 const {renderArticleBlocks}=await shared;
 const render=(type,text)=>renderArticleBlocks({version:1,blocks:[{id:'b',type,title:'Test',text}]});
 assert.match(render('faq','Freeform copy\n\nAnother paragraph'),/Freeform copy.*Another paragraph/s);
 assert.match(render('faq','**Can we use existing tools?**\n\nYes.\n\n**What next?**\n\nStart small.'),/<details class="ys-faq-row" open>/);
 assert.match(render('beforeAfter','**Before:** Legacy inbox\n\n**After:** Shared queue'),/class="ys-comparison-pair"/);
 assert.match(render('beforeAfter','Unstructured legacy comparison'),/Unstructured legacy comparison/);
});

test('private preview resolves approved static images against configured public origin and keeps authenticated upload routing',async()=>{
 const {renderArticleBlocks}=await shared;
 const src='/journal/assets/ai-human-review-480.webp';
 const upload='/cms/media/c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png';
 const model={version:1,blocks:[
  {type:'image',id:'image',url:src,alt:'Static'},
  {type:'annotation',id:'annotation',url:src,alt:'Static annotation',hotspots:[]},
  {type:'gallery',id:'gallery',images:[{url:src,alt:'Static gallery',caption:''}]},
  {type:'image',id:'upload',url:upload,alt:'Uploaded media'},
  {type:'image',id:'unapproved',url:'/unapproved/private.png',alt:'Rejected private asset'}
 ]};
 const publicOrigin='https://portfolio.example';
 const previewOrigin='https://admin.example/api';
 const pub=renderArticleBlocks(model,{origin:publicOrigin});
 const preview=renderArticleBlocks(model,{origin:publicOrigin,previewMediaOrigin:previewOrigin});
 assert.equal((pub.match(/src="\/journal\/assets\/ai-human-review-480\.webp"/g)||[]).length,4);
 assert.equal((preview.match(/src="https:\/\/portfolio\.example\/journal\/assets\/ai-human-review-480\.webp"/g)||[]).length,4);
 assert.match(pub,/src="https:\/\/portfolio\.example\/cms\/media\/c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5\.png"/);
 assert.match(preview,/src="https:\/\/admin\.example\/api\/media\/c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5\.png"/);
 assert.doesNotMatch(preview,/src="[^"]*unapproved|src="https:\/\/admin\.example\/api\/journal/);
});
