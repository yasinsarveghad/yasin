const test=require('node:test'),assert=require('node:assert/strict');
const shared=import('../dashboard/ui/article-blocks.js');
test('six independent process blocks and shared 44-type registry remain editable and render without authored JS',async()=>{
 const {BLOCK_TYPES,REFERENCE_TYPES,cleanArticleBlocks,renderArticleBlocks,blocksMarkdown,referenceBlockImages,mountProcessReference}=await shared;
 assert.equal(Object.keys(BLOCK_TYPES).length,44);assert.equal(Object.keys(REFERENCE_TYPES).length,24);
 const id='c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png',avatar={url:'/media/'+id,alt:'Portrait',caption:'Team'};
 const blocks=[
 {id:'timeline',type:'refTimeline',title:'Work plan',milestones:[{date:'Today',title:'Design',text:'Write <script>example</script>'}]},
 {id:'checklist',type:'refChecklist',title:'Tasks',tasks:[{label:'Review',priority:'high',checked:'done'}]},
 {id:'code',type:'refCodePanel',filename:'index.js',language:'js',text:'const x = "<img onerror=alert(1)>";',highlightLines:'1-2',typing:'on'},
 {id:'collab',type:'refCollaborationHub',title:'Team',people:[{name:'Person',status:'Ready',avatar}],series:[{label:'June',value:42}]},
 {id:'integration',type:'refIntegrationsHub',title:'Connections',tools:[{label:'Source',icon:'custom',image:avatar}]},
 {id:'forecast',type:'refForecastChart',title:'Forecast',series:[{label:'Jan',value:-5,kind:'observed'},{label:'Feb',value:12,kind:'forecast'}]}
 ];
 const cleaned=cleanArticleBlocks({version:1,blocks});assert.equal(cleaned.blocks.length,6);
 assert.deepEqual(referenceBlockImages(cleaned.blocks[3]),[avatar]);assert.deepEqual(referenceBlockImages(cleaned.blocks[4]),[avatar]);
 const html=renderArticleBlocks(cleaned,{origin:'https://example.test',previewMediaOrigin:'https://admin.example.test',lang:'fa-ir'});
 for(const block of blocks)assert.match(html,new RegExp('ys-block-'+block.type));
 assert.doesNotMatch(html,/<script>|<img onerror|javascript:|NaN|Infinity/);assert.match(html,/Review/);assert.match(html,/Design/);assert.match(html,/admin\.example\.test\/media\//);
 assert.match(blocksMarkdown(cleaned),/Forecast/);assert.doesNotThrow(()=>new Function(mountProcessReference.toString()));
 for(const [type,def] of Object.entries(REFERENCE_TYPES)){assert.ok(def.fields&&def.inspector);assert.ok(renderArticleBlocks({version:1,blocks:[{id:'empty',type}]}).includes('ys-block-'+type),type);}
 for(const block of [{type:'refCodePanel',language:'js\nscript'},{type:'refForecastChart',series:[{label:'x',value:Infinity}]},{type:'refChecklist',tasks:[{label:'x',priority:'inject'}]},{type:'refIntegrationsHub',tools:[{label:'x',image:{url:'javascript:alert(1)'}}]}])assert.throws(()=>cleanArticleBlocks({version:1,blocks:[{id:'invalid',...block}]}));
});

test('approved reference process geometry preserves detailed editable content and accessible interactions',async()=>{
 const fs=require('node:fs');const {cleanArticleBlocks,renderArticleBlocks}=await shared;
 const model=cleanArticleBlocks({version:1,blocks:[
  {type:'refTimeline',id:'time',milestones:[{date:'Q1',title:'Design',text:'Approved plan'},{date:'Q2',title:'Build',text:'Prototype'}]},
  {type:'refChecklist',id:'check',title:'Sprint Tasks',tasks:[{label:'Review',priority:'high',checked:'done'},{label:'Verify',priority:'low',checked:'open'}]},
  {type:'refCodePanel',id:'code',filename:'counter.tsx',language:'TSX',text:'<button onClick={run}>',highlightLines:'1'},
  {type:'refCollaborationHub',id:'collab',title:'Collaboration',hubLabel:'YS',people:[{name:'Person',status:'Available',presence:'online'}],series:[{label:'Report',value:42}]},
  {type:'refIntegrationsHub',id:'orbit',tools:[{label:'Docs',icon:'document'}]},
  {type:'refForecastChart',id:'plot',forecastLabel:'pred',unit:'%',series:[{label:'Jan',value:10,kind:'observed'},{label:'Feb',value:164,kind:'forecast'}]}
 ]});
 const html=renderArticleBlocks(model);
 assert.equal((html.match(/class="ys-ref-milestone-dot"/g)||[]).length,2,'milestone dot class matches visual selector');
 assert.match(html,/data-ref-check-count[^>]*>1 remaining/);
 assert.match(html,/ys-ref-code-tag/);assert.match(html,/ys-ref-code-highlight/);
 assert.match(html,/data-ref-presence="online"/);assert.match(html,/ys-ref-hub-ray/);assert.match(html,/ys-ref-report-shadow-two/);assert.match(html,/ys-ref-hub-branch/);
 assert.match(html,/data-ref-orbit-pulse/);assert.match(html,/data-ref-forecast-halo/);assert.match(html,/pred \+164%/);
 assert.doesNotMatch(html,/<script>|<button onClick/);
 const css=fs.readFileSync(require('node:path').join(__dirname,'../dashboard/ui/article-reference-process.css'),'utf8');
 for(const n of [384,512,508,820,896])assert.match(css,new RegExp('max-width:'+n+'px'));
 assert.match(css,/min-height:230px/);assert.match(css,/height:34px/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/ys-ref-scrub:focus-within/);
});

