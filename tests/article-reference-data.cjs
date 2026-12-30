const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const mod=import('../dashboard/ui/article-reference-data.js');
const types=['refKpiBars','refKpiSpark','refKpiRing','refKpiConversion','refScoreGauge','refAnnualBars','refHeatmap','refDonut','refRevenueTrend','refSessionWaves','refTreemap','refSeasonality','refCompare','refReveal'];
const safeURL=(v,origin='https://helloyasin.com',image=false,preview='')=>{
 if(!v||/javascript:|[<>]/i.test(v))return '';
 if(image&&v.startsWith('/media/'))return (preview||origin)+v;
 return v;
};
const options={origin:'https://helloyasin.com',previewMediaOrigin:'https://studio.example',safeURL,lang:'en'};
function make(reg,type){
 const b={id:'ref-'+type,type};
 for(const f of reg[type].inspector){
  if(f.kind==='text')b[f.key]=f.key==='linkUrl'?'https://helloyasin.com/en-us/':f.key==='title'?'Example '+type:f.defaults||'Example text';
  if(f.kind==='number'||f.kind==='select')b[f.key]=f.defaults;
  if(f.kind==='image')b[f.key]={url:'/journal/assets/example.webp',alt:'Example alt',caption:'Example caption'};
  if(f.kind==='rows')b[f.key]=f.initial?.length?f.initial.map(x=>({...x})):[{...f.defaults}];
 }
 if(type==='refScoreGauge')b.value=86;
 if(type==='refKpiRing')b.progress=77;
 if(type==='refReveal')b.position=35;
 if(type==='refCompare')b.rows=[{feature:'Price',a:'A',b:'B',meaning:'Comparison'}];
 return b;
}
test('exact type registry, scalar and structured inspector fields',async()=>{
 const {DATA_REFERENCE_TYPES:reg}=await mod;
 assert.deepEqual(Object.keys(reg),types);
 for(const [type,desc] of Object.entries(reg)){
  assert.equal(new Set(desc.inspector.map(x=>x.key)).size,desc.inspector.length,type);
  assert(desc.fields.every(k=>desc.inspector.some(x=>x.key===k&&x.kind==='text')));
  const row=desc.inspector.find(f=>f.kind==='rows');
  if(row){assert(!Array.isArray(row.defaults));assert(Array.isArray(row.initial));assert(row.fields.every(f=>Object.hasOwn(row.defaults,f.key)));}
 }
});
test('all 14 blocks accept valid custom data and render static no-JS markup, accessible text/Markdown',async()=>{
 const {DATA_REFERENCE_TYPES:reg,normalizeDataReference:clean,renderDataReference:render,markdownDataReference:md}=await mod;
 for(const type of types){
  const b=make(reg,type),r=clean(b,{id:b.id,type,card:{id:'existing'}});
  assert.deepEqual(r.card,{id:'existing'});
  const html=render(r,options);
  assert(html.includes('data-ref-data-block'),type);
  assert(html.includes('Example '+type),type);
  assert(!html.includes('NaN')&&!html.includes('Infinity')&&!html.includes('undefined'),type);
  assert(!/\sstyle=|\son[a-z]+=/i.test(html),type);
  assert(md(b).includes('Example '+type),type);
  if(b.rows?.length&&type!=='refCompare'&&type!=='refReveal')assert(html.includes('View data'),type);
 }
});
test('all empty drafts render safely without invented rows and sample scores',async()=>{
 const {DATA_REFERENCE_TYPES:reg,normalizeDataReference:clean,renderDataReference:render}=await mod;
 for(const type of types){const b=clean({id:'empty',type});assert.deepEqual(b.rows??[],[]);assert(typeof render(b,options)==='string');}
 assert.equal(clean({id:'a',type:'refKpiRing'}).progress,0);
 assert.equal(clean({id:'b',type:'refScoreGauge'}).value,0);
});
test('rejects invalid numbers, selectors, arbitrary style color and URL injection',async()=>{
 const {normalizeDataReference:clean}=await mod;
 const fails=[
  {type:'__proto__'},
  {type:'refKpiRing',progress:101},
  {type:'refKpiRing',progress:'77'},
  {type:'refKpiRing',accent:'url(javascript:1)'},
  {type:'refScoreGauge',value:101,max:100},
  {type:'refAnnualBars',rows:[{label:'X',value:Infinity}]},
  {type:'refTreemap',rows:[{label:'X',weekly:-1}]},
  {type:'refDonut',rows:[{label:'x',value:1,color:'rgb(1,2,3)'}]},
  {type:'refCompare',iconA:{url:'javascript:alert(1)'}},
  {type:'refReveal',before:{url:'/private/admin.png'}},
  {type:'refReveal',after:{url:'//evil.example/x'}},
  {type:'refReveal',after:{url:'https://user:pass@evil.example/x'}},
  {type:'refKpiBars',linkUrl:'javascript:alert(1)'},
  {type:'refHeatmap',rows:Array.from({length:13},()=>({label:'x'}))},
  {type:'refKpiSpark',rows:[null]}
 ];
 for(const b of fails)assert.throws(()=>clean({id:'bad',...b}),undefined,b.type);
});
test('sanitizes authored text, preserves data values, localizes control labels',async()=>{
 const {renderDataReference:render,markdownDataReference:md}=await mod;
 const b={id:'x',type:'refCompare',title:'<script>alert(1)</script>',rows:[{feature:'<img onerror=alert(1)>',a:'A|B',b:'B',meaning:'C'}]};
 let html=render(b,options);
 assert(html.includes('&lt;script&gt;'));assert(!html.includes('<script>'));assert(!html.includes('<img onerror'));
 assert(md(b).includes('A\\|B'));assert(!md(b).includes('<script>'));
 const fa=render({id:'chart',type:'refRevenueTrend',title:'نمودار',rows:[{label:'مقدار',value:0}]},{...options,lang:'fa'});
 assert(fa.includes('مشاهده داده‌ها'));assert(fa.includes('روند'));
 const ar=render({id:'reveal',type:'refReveal',before:{url:'/journal/assets/before.webp'},after:{url:'/journal/assets/after.webp'}},{...options,lang:'ar'});
 assert(ar.includes('موضع الكشف'));assert(ar.includes('type="range"'));
});
test('renders periods, donut selector, real treemap geometries and media URLs',async()=>{
 const {DATA_REFERENCE_TYPES:reg,renderDataReference:render}=await mod;
 const annual=render(make(reg,'refAnnualBars'),options);assert(annual.includes('data-ref-period="0"'));assert(annual.includes('data-ref-panel="1" hidden'));assert(annual.includes('stroke-dasharray="3 4"'));
 const tree=render(make(reg,'refTreemap'),options);assert(tree.includes('data-ref-tree-period="2"'));assert(tree.includes('data-ref-tree-layout='));
 const radar=render(make(reg,'refSeasonality'),options);assert(radar.includes('data-ref-radar-d='));
 const donut=render(make(reg,'refDonut'),options);assert(donut.includes('data-ref-count'));assert(donut.includes('data-ref-donut-pct'));assert(donut.includes('data-ref-donut="2"'));
 const reveal=render({id:'reveal',type:'refReveal',position:35,before:{url:'/media/a4df4e10-f953-4ab1-98ad-258dc216c971.webp',alt:'Before'},after:{url:'/journal/assets/after.webp',alt:'After'}},options);
 assert(reveal.includes('https://studio.example/media/'));assert(reveal.includes('data-ref-position="35"'));assert(reveal.includes('alt="Before"'));
});
test('mount serializes as standalone Worker script',async()=>{
 const {mountDataReference:mount}=await mod;
 const fn=vm.runInNewContext('('+mount.toString()+')');
 assert.equal(typeof fn,'function');
 assert.doesNotThrow(()=>fn(null));
 assert.doesNotThrow(()=>fn({querySelectorAll:()=>[]},{staticPreview:true}));
});
test('scoped stylesheet supports responsive, dark, focus, reduced motion and interactions',()=>{
 const css=fs.readFileSync(path.join(__dirname,'../dashboard/ui/article-reference-data.css'),'utf8');
 assert(css.includes('.ys-ref-data-block .ys-ref-heat-cell{position:relative}'));
 for(const key of ['@container','prefers-reduced-motion','data-theme="dark"','focus-visible','ys-ref-tree-tile','ys-ref-reveal-before','clip-path','ys-ref-bar-active','ys-ref-heat-cell'])assert(css.includes(key),key);
});
test('approved reference fidelity structures remain editable and backward compatible',async()=>{
 const {DATA_REFERENCE_TYPES:reg,normalizeDataReference:clean,renderDataReference:render,markdownDataReference:md}=await mod;
 const gauge=render({...make(reg,'refScoreGauge'),value:86,max:100},options);
 assert(gauge.includes('data-ref-gauge-arc'));assert(gauge.includes('data-ref-gauge-knob'));assert(gauge.includes('data-ref-gauge-number'));
 const bars=render({...make(reg,'refAnnualBars'),rows:[{label:'Oct',value:39500,prior:30500,orders:556,status:'actual'},{label:'Nov',value:44000,prior:33000,orders:0,status:'forecast'}]},options);
 assert(bars.includes('ys-ref-forecast-bar'));assert(bars.includes('data-ref-lens-bar'));assert(bars.includes('data-ref-tip-change'));assert(bars.indexOf('data-ref-period="1"')<bars.indexOf('data-ref-period="0"'));
 const tree={id:'dense-tree',type:'refTreemap',rows:[{label:'A',category:'Product',weekly:4,monthly:8,yearly:10,color:'#126de0'}],tableRows:[{label:'New York',weekly:20,monthly:30,yearly:40}],tableUnit:'$'};
 const th=render(tree,options);assert(th.includes('data-ref-tree-pill'));assert(th.includes('ys-ref-reference-summary'));assert(th.includes('New York'));assert(md(tree).includes('New York'));
 const w={...make(reg,'refSessionWaves'),rows:[{label:'A',desktop:8,mobile:4,priorDesktop:6,priorMobile:3,priorDesktop2:4,priorMobile2:2},{label:'B',desktop:18,mobile:14,priorDesktop:16,priorMobile:13,priorDesktop2:14,priorMobile2:12}]};
 assert.equal((render(w,options).match(/class="ys-ref-trace"/g)||[]).length,6);
 const compare=render({id:'c',type:'refCompare',headingA:'Approach A',headingB:'Approach B',rows:[{feature:'Setup',a:'Manual',b:'Guided',meaning:'Review'}]},options);
 assert.equal((compare.match(/ys-ref-compare-neutral-icon/g)||[]).length,2);
 const rev=clean({id:'r',type:'refReveal',rows:[{title:'Feature',text:'Old record has no icon'}]});
 assert.equal(rev.rows[0].icon,'check');
 assert.throws(()=>clean({id:'r',type:'refReveal',rows:[{title:'Feature',text:'Invalid icon',icon:'<script>'}]}));
 assert.throws(()=>clean({id:'r',type:'refTreemap',tableRows:[{label:'Fake',monthly:Infinity}]}));
});
