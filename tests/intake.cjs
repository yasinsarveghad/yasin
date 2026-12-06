const assert = require('node:assert/strict');
const {once} = require('node:events');
const test = require('node:test');

test('order requests share an in-flight send, reuse a key after failure, and start a new intent after confirmation', async t => {
  const requests = [];
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;
  t.after(() => {globalThis.fetch = originalFetch; globalThis.window = originalWindow;});
  globalThis.window = new EventTarget();
  let nextStatus = 503;
  globalThis.fetch = async (path, options) => {
    if (path.endsWith('/config')) return Response.json({revision:3,settings:{categories:[],assignments:{},forms:{}}});
    requests.push({key:options.headers['idempotency-key'], body:options.body});
    return Response.json(nextStatus === 201 ? {id:'fixture',reference:'REQ-TEST'} : {error:'Unavailable'},{status:nextStatus});
  };
  const {ready,submitIntake,effectiveOrderForm} = await import('../concept-02/intake.mjs');
  assert.equal((await ready).revision,3);
  const settings = {forms:{product:{enabled:false,questions:[{id:'purpose'}]},'product:website':{enabled:true,questions:[]}}};
  assert.deepEqual(effectiveOrderForm({settings},'product','website'),{enabled:false,questions:[]});
  assert.deepEqual(effectiveOrderForm({settings},'product','other'),{enabled:false,questions:[{id:'purpose'}]});
  const categorySettings = {productCategories:{website:'templates'},forms:{
    product:{enabled:true,questions:[{id:'all'}]},'product-category:templates':{enabled:true,questions:[{id:'pages'}]},
  }};
  assert.deepEqual(effectiveOrderForm({settings:categorySettings},'product','website'),{enabled:true,questions:[{id:'pages'}]});
  categorySettings.forms['product:website'] = {enabled:true,questions:[{id:'custom'}]};
  assert.deepEqual(effectiveOrderForm({settings:categorySettings},'product','website'),{enabled:true,questions:[{id:'custom'}]});
  categorySettings.forms['product-category:templates'].enabled = false;
  assert.deepEqual(effectiveOrderForm({settings:categorySettings},'product','website'),{enabled:false,questions:[{id:'custom'}]});
  const payload = {kind:'product',name:'Example',email:'test@example.test',slug:'example',sourcePath:'/templates/example/',locale:'en',details:{setup:'self',license:'studio'},configurationRevision:3};
  const first = submitIntake(payload);
  const same = submitIntake({...payload, details:{license:'studio',setup:'self'}});
  assert.equal(first,same);
  await assert.rejects(first, error=>error.status===503);
  assert.equal(requests.length,1);
  nextStatus = 201;
  assert.deepEqual(await submitIntake({...payload,configurationRevision:4,details:{...payload.details,growthSource:'guide',growthDevice:'mobile'}}),{id:'fixture',reference:'REQ-TEST'});
  assert.equal(requests[1].key,requests[0].key);
  assert.equal(JSON.parse(requests[1].body).configurationRevision,4);
  assert.equal(JSON.parse(requests[1].body).details.growthSource,'guide');
  await submitIntake(payload);
  assert.notEqual(requests[2].key,requests[1].key);
});

test('a refreshed order form uses the current product category even when settings revision is unchanged', async t => {
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;
  t.after(() => {globalThis.fetch = originalFetch; globalThis.window = originalWindow;});
  globalThis.window = new EventTarget();
  let categoryId = 'templates';
  const revision = 3;
  globalThis.fetch = async path => path.endsWith('/config') ? Response.json({revision, settings:{
    categories:[],
    productCategories:{website:categoryId},
    forms:{
      'product-category:templates':{enabled:true,questions:[]},
      'product-category:software':{enabled:false,questions:[]},
    },
  }}) : Response.json({code:'configuration_changed'},{status:409});

  const {mountOrderQuestions, submitIntake} = await import('../concept-02/intake.mjs?category-refresh');
  const container = {
    ownerDocument:{getElementById:()=>({})},
    dataset:{},
    querySelectorAll:()=>[],
    replaceChildren(){},
  };
  const context = {kind:'product',slug:'website'};
  const original = await mountOrderQuestions(container, context);
  assert.equal(original.enabled,true);
  assert.equal(original.collect().categoryId,'templates');

  categoryId = 'software';
  const updated = once(window,'yasin-intake-config-change');
  await assert.rejects(submitIntake({...context,...original.collect(),sourcePath:'/templates/website/',locale:'en'}),
    error => error.code === 'configuration_changed');
  await updated;
  const current = await mountOrderQuestions(container, context);
  assert.equal(current.enabled,false);
  assert.deepEqual(current.collect(),{answers:{},configurationRevision:revision,categoryId:'software'});
});
