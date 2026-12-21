const assert=require('node:assert/strict');const test=require('node:test');
const shared=import('../dashboard/ui/article-blocks.js');
test('chart has visual meter and accessible data table; invalid values fall back safely',async()=>{
 const {renderArticleBlocks}=await shared;
 const render=text=>renderArticleBlocks({version:1,blocks:[{id:'chart',type:'chart',title:'Stats',text}]});
 const valid=render('Label | Value\nOne | 12\nTwo | 24');
 assert.match(valid,/<meter min="0" max="24" value="12">/);assert.match(valid,/aria-hidden="true"/);assert.match(valid,/<table>/);assert.match(valid,/<th scope="col">Value<\/th>/);
 const invalid=render('Label | Value\n<img> | <script>');assert.doesNotMatch(invalid,/<meter|<script>/);assert.match(invalid,/<table>/);assert.match(invalid,/&lt;script&gt;/);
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
