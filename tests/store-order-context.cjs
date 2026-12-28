const assert = require('node:assert/strict');
const test = require('node:test');
const moduleReady = import('../concept-02/store-order-context.mjs');
const product = {id:'framer-nouva',name:'Nouva',external:true,preview:'https://nouva.example/',image:'/concept-02/store-assets/nouva.webp'};
const info = {category:'website',service:'websites',tier:'professional',priceUsd:2500};
const search = value => new URLSearchParams(value);
test('Offer identity, source and pricing come from catalog, not arbitrary URL params',async()=>{
  const {resolveOffer}=await moduleReady;
  const query=search('offer=framer-nouva&offerName=FAKE&offerMode=standard&reference=javascript:evil&amount=1');
  const result=resolveOffer(query,'websites','professional',()=>product,()=>info);
  assert.equal(result.name,'Nouva');
  assert.equal(result.price,2500);
  assert.equal(result.reference,product.preview);
  assert.equal(result.mode,'standard');
  assert.equal(resolveOffer(query,'automation','professional',()=>product,()=>info),null);
  assert.equal(resolveOffer(query,'websites','essential',()=>product,()=>info),null);
  assert.equal(resolveOffer(query,'websites','professional',()=>null,()=>info),null);
  assert.equal(resolveOffer(query,'websites','professional',()=>product,()=>({...info,priceUsd:0})).price,null);
  assert.equal(resolveOffer(search('offer=bad/offer&offerMode=standard'),'websites','professional',()=>product,()=>info),null);
  assert.equal(resolveOffer(search('offer=framer-nouva&offerMode=custom'),'websites','custom',()=>product,()=>info).mode,'custom');
});
test('Separate validated service routes including dashboard implementation',async()=>{
  const {resolveOffer,offerCopy}=await moduleReady;
  const request=search('offer=example-product&offerMode=standard');
  for(const [category,service] of [['automation','automation'],['agent','ai-systems'],['platform','software'],['platform','dashboards']]){
    const item={id:'example-product',name:'Example',category,offering:true,sourceUrl:'https://source.example'};
    const price={category,service,priceUsd:1400,tier:'essential'};
    const result=resolveOffer(request,service,'essential',()=>item,()=>price);
    assert.equal(result.service,service);
    assert.equal(result.price,1400);
    assert.equal(resolveOffer(request,service,'essential',()=>item,()=>({...price,category:'website'})),null);
  }
  for(const language of ['en-US','fa-IR','es-ES','de-DE','ar-AE','zh-CN','zh-TW']){
    const copy=offerCopy(language);
    const keys=['websites','automation','ai-systems','software'];
    const fields=keys.flatMap(key=>copy[key].map(q=>q[0]));
    assert.equal(new Set(fields).size,8,language);
    for(const key of keys) assert.ok(copy[key].every(q=>q.length===3&&q.every(Boolean)),language);
  }
});
test('Same-tab brand editor details and user changes remain visible and preserved in submission',async()=>{
  const {resolveOffer,readWebsiteDraft,offerMessage,offerDetails}=await moduleReady;
  const offer=resolveOffer(search('offer=framer-nouva&offerMode=custom'),'websites','custom',()=>product,()=>info);
  const draft=readWebsiteDraft(offer,{getItem:key=>{
    assert.equal(key,'yasin-aspectly-checkout:framer-nouva');
    return JSON.stringify({path:'brand',email:'client@example.test',brandName:'My brand',brandUrl:'https://client.example',brandColors:'#abc',notes:'سلام',name:'Default'});}});
  assert.equal(draft.reference,'https://client.example/');
  assert.equal(draft.email,'client@example.test');
  assert.match(draft.brief,/Brand name: My brand/);
  assert.match(draft.brief,/Notes: سلام/);
  assert.doesNotMatch(draft.brief,/Default/);
  assert.equal(readWebsiteDraft(offer,{getItem:()=>{throw new Error('blocked')}}),null);
  const message=offerMessage(offer,draft.brief,[['Goals','Sample']]);
  assert.match(message,/Store product: Nouva \(framer-nouva\)/);
  assert.match(message,/Published starting price: USD 2500/);
  assert.match(message,/Selected catalog reference: https:\/\/nouva.example/);
  assert.match(message,/Project path: custom/);
  assert.match(message,/Goals: Sample/);
  assert.equal(offerDetails(offer).intent,'store-order');
  assert.equal(offerDetails(offer).overview,'Store product: Nouva (framer-nouva)');
});
