const test=require('node:test'),assert=require('node:assert/strict');
test('all 24 curated reference example models are editable, labeled and safe to preview',async()=>{
 const {referenceExample,referenceExampleTypes,referenceExampleWidth}=await import('../dashboard/ui/article-reference-examples.js');
 const {REFERENCE_TYPES,cleanArticleBlocks,renderArticleBlocks,referenceBlockImages}=await import('../dashboard/ui/article-blocks.js');
 assert.equal(referenceExampleTypes.length,24);assert.deepEqual(new Set(referenceExampleTypes),new Set(Object.keys(REFERENCE_TYPES)));
 for(const [i,t] of referenceExampleTypes.entries()){
  const b=referenceExample(t,'example-'+i,true);assert.equal(b.example,true);
  const model=cleanArticleBlocks({version:1,blocks:[b]});assert.equal(model.blocks[0].example,true);
  assert.match(renderArticleBlocks(model),new RegExp('ys-block-'+t));
  assert.ok(referenceExampleWidth(t)>=330);
  const preview=referenceExample(t,'preview-'+i,false);assert.equal(preview.example,undefined);
  b.example=false;assert.equal(cleanArticleBlocks({version:1,blocks:[b]}).blocks[0].example,undefined);
  for(const image of referenceBlockImages(model.blocks[0]))if(image.url)assert.ok(image.url.startsWith('/'),t+' image is first-party');
 }
 assert.equal(referenceExample('toString','bad'),null);
 assert.throws(()=>cleanArticleBlocks({version:1,blocks:[{type:'text',id:'legacy',example:true}]}));
});

