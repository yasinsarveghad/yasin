const assert = require('node:assert/strict');
const {randomUUID} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {DatabaseSync} = require('node:sqlite');
const test = require('node:test');

const runtime = import('../cms-worker/operations.mjs');
const origin = 'https://yasin.example';
const key = 'fixture-key-for-server-side-authorization';

async function fixture(t) {
  const {operationsRoute} = await runtime;
  const sqlite = new DatabaseSync(':memory:');
  for (const migration of ['0000_published.sql', '0002_operations.sql', '0003_growth.sql']) {
    sqlite.exec(readFileSync(join(__dirname, '../cms-worker/drizzle/' + migration), 'utf8'));
  }
  t.after(() => sqlite.close());
  const DB = {prepare(query) {
    const statement = sqlite.prepare(query);
    const bind = (values = []) => ({
      bind(...args) {return bind(args);},
      async run() {return {meta:{changes:Number(statement.run(...values).changes)}};},
      async first() {return statement.get(...values) ?? null;},
      async all() {return {results:statement.all(...values)};},
    });
    return bind();
  }};
  const env = {DB,CMS_PUBLISH_KEY:key};
  const auth = {authorized: async request => request.headers.get('authorization') === 'Bearer ' + key};
  function request(path, {method = 'GET', body, headers = {}, admin = false} = {}) {
    const url = new URL(path,origin);
    return operationsRoute(new Request(url, {method, body:body === undefined ? undefined : JSON.stringify(body), headers:{
      'content-type':'application/json', origin,
      ...(admin ? {authorization:'Bearer ' + key} : {}), ...headers,
    }}), env, url, auth);
  }
  const settings = () => request('/cms/operations/settings', {admin:true}).then(r=>r.json());
  const update = body => request('/cms/operations/settings', {method:'PUT',body,admin:true});
  const post = (body, id = randomUUID(), headers = {}) => request('/cms/intake', {method:'POST',body,
    headers:{'Idempotency-Key':id, 'CF-Connecting-IP':'203.0.113.4', ...headers}});
  return {request,settings,update,post,sqlite};
}

const message = {kind:'message',name:'Test request',email:'Form@Example.com',message:'Question about a website.',
  locale:'fa-IR',sourcePath:'/concept-02/?unrelated=private#/contact',
  details:{intent:'websites', cardNumber:'0000', password:'do-not-store', brandStyle:'Warm light colors'}};
const product = {...message,kind:'product',slug:'aspectly-pro',details:{license:'studio',setup:'self'}};

test('public intake returns only a reference and replays one durable intent atomically', async t => {
  const {post,request,sqlite} = await fixture(t);
  const intent = randomUUID();
  const responses = await Promise.all([post(message,intent),post(message,intent)]);
  assert.deepEqual(responses.map(response=>response.status).sort(),[200,201]);
  const [first,second] = await Promise.all(responses.map(response=>response.json()));
  assert.deepEqual(first,second);
  assert.deepEqual(Object.keys(first).sort(),['id','reference']);
  assert.match(first.reference,/^YS-[0-9A-F]{12}$/);
  const conflict = await post({...message,message:'A different request.'},intent);
  assert.equal(conflict.status,409);
  assert.equal((await conflict.json()).code,'idempotency_conflict');
  assert.equal((await request('/cms/operations')).status,401);
  assert.equal((await request('/cms/operations/' + first.id)).status,401);
  const detail = await (await request('/cms/operations/' + first.id,{admin:true})).json();
  assert.equal(detail.item.sourcePath,'/concept-02/');
  assert.equal(detail.item.email,'form@example.com');
  assert.deepEqual(detail.item.details,{brandStyle:'Warm light colors',intent:'websites'});
  assert.equal(detail.item.status,'new');
  assert.equal(detail.activity.length,1);
  assert.equal(detail.activity[0].event,'created');
  assert.equal(sqlite.prepare('SELECT count(*) AS total FROM cms_operations').get().total,1);
});

test('only an admin records received money separately from quotes and keeps visitor attribution immutable', async t => {
  const {post, request} = await fixture(t);
  const intent = randomUUID();
  const paymentReceived = {amount:25.48,currency:'EUR',date:'2026-01-15'};
  const payload = {...product,paymentReceived,outcomeReason:'budget',
    details:{...product.details,growthSource:'guide',growthDevice:'mobile'}};
  const response = await post(payload,intent);
  assert.equal(response.status,201);
  const {id} = await response.json();
  assert.equal((await post({...payload,details:{...payload.details,growthSource:'social'}},intent)).status,200);
  const path = '/cms/operations/' + id;
  const read = async () => (await (await request(path,{admin:true})).json()).item;
  const change = body => request(path,{method:'PATCH',admin:true,body});
  const newOrder = await read();
  assert.equal(newOrder.paymentReceived,null);
  assert.equal(newOrder.outcomeReason,'');
  assert.equal(newOrder.details.growthSource,'guide');
  assert.equal(newOrder.details.growthDevice,'mobile');
  assert.equal((await change({revision:1,paymentReceived:{...paymentReceived,date:'2999-01-01'}})).status,400);
  assert.equal((await change({revision:1,outcomeReason:'invented'})).status,400);
  const updated = await change({revision:1,quote:{amount:100,currency:'USD'},paymentReceived,paymentStatus:'partial',
    outcomeReason:'budget',details:{license:'studio',growthSource:'social'}});
  assert.equal(updated.status,200);
  assert.deepEqual((await read()).paymentReceived,paymentReceived);
  assert.deepEqual((await read()).quote,{amount:100,currency:'USD'});
  assert.equal((await read()).outcomeReason,'budget');
  assert.equal((await read()).details.growthSource,'guide');
  assert.equal((await change({revision:2,paymentReceived:null,outcomeReason:''})).status,200);
  assert.equal((await read()).paymentReceived,null);
  assert.equal((await read()).outcomeReason,'');
});

test('published configuration filters internal slugs and validates current structured answers', async t => {
  const {post,request,settings,update,sqlite} = await fixture(t);
  const original = await settings();
  assert.equal(original.revision,0);
  assert.equal(original.settings.categories.length,4);
  assert.equal(original.settings.forms['product-category:e-commerce'].questions[0].type,'textarea');
  assert.ok(original.settings.forms['product-category:saas'].questions[0].labelFa);
  const forms = {
    ...original.settings.forms,
    product:{enabled:true,questions:[{
      id:'deadline',label:'Delivery pace',labelFa:'سرعت تحویل',labelZhTw:'交付速度',type:'select',required:true,
      options:[{id:'quick',label:'Soon',labelFa:'به‌زودی',labelZhTw:'儘快'}],
    }]},
    'product:private-draft':{enabled:true,questions:[{
      id:'private-draft-question',label:'Draft-only question',labelFa:'پرسش خصوصی',type:'text',required:true,options:[],
    }]},
  };
  delete forms['product-category:e-commerce'];
  delete forms['product-category:service'];
  sqlite.prepare("INSERT INTO cms_published (kind,slug,data,revision) VALUES ('products',?, ?, 1)")
    .run('shoply-pro', JSON.stringify({enabled:false}));
  const updated = {...original.settings,categories:[...original.settings.categories,{id:'paused',label:'Paused',labelFa:'متوقف',active:false}],
    forms,assignments:{'aspectly-pro':{categoryId:'service',type:'Multipage'},'private-draft':{categoryId:'service',type:''},
      'shoply-pro':{categoryId:'free',type:''},'coachly':{categoryId:'paused',type:'Landing page'},
      'yogast':{categoryId:'',type:'Booking site'}}};
  const result = await update({revision:0,settings:updated});
  assert.equal(result.status,200);
  const config = await (await request('/cms/intake/config')).json();
  assert.equal(config.revision,1);
  assert.deepEqual(Object.keys(config.settings.assignments),['aspectly-pro','coachly','yogast']);
  assert.deepEqual(config.settings.assignments.coachly,{categoryId:'',type:'Landing page'});
  assert.deepEqual(config.settings.assignments.yogast,{categoryId:'',type:'Booking site'});
  assert.ok(!JSON.stringify(config).includes('Draft-only question'));
  assert.ok(!config.settings.categories.some(category=>category.id === 'paused'));
  assert.equal((await request('/cms/operations/settings')).status,401);
  assert.equal((await update({revision:0,settings:updated})).status,409);
  const invalid = await post({...product,configurationRevision:1,answers:{deadline:'unknown'}});
  assert.equal(invalid.status,400);
  const stale = await post({...product,configurationRevision:0,answers:{deadline:'quick'}});
  assert.equal(stale.status,409);
  assert.equal((await stale.json()).code,'configuration_changed');
  const retired = await post({...product,slug:'shoply-pro',configurationRevision:1,answers:{deadline:'quick'}});
  assert.equal(retired.status,404);
  const body = {...product,configurationRevision:1,answers:{deadline:'quick'}};
  const intent = randomUUID();
  const published = await post(body,intent);
  assert.equal(published.status,201);
  const id = (await published.json()).id;
  const saved = (await (await request('/cms/operations/' + id,{admin:true})).json()).item;
  assert.deepEqual(saved.answers,[{id:'deadline',label:'سرعت تحویل',value:'quick',display:'به‌زودی'}]);
  const alternate = await post({...body,locale:'zh-tw',details:{...body.details,delivery:'priority',brandCountry:'US',brandScope:['pages'],
    headline:'Made for the team',density:3,showProducts:false,reference:'https://example.test/a'}});
  assert.equal(alternate.status,201);
  const alternateId = (await alternate.json()).id;
  const alternateSaved = (await (await request('/cms/operations/' + alternateId,{admin:true})).json()).item;
  assert.deepEqual(alternateSaved.answers,[{id:'deadline',label:'交付速度',value:'quick',display:'儘快'}]);
  assert.equal(alternateSaved.details.reference,'https://example.test/a');
  assert.equal(alternateSaved.details.density,3);
  assert.equal(alternateSaved.details.showProducts,false);
  assert.deepEqual(alternateSaved.details.brandScope,['pages']);
  forms['product:aspectly-pro']={enabled:false,questions:[]};
  assert.equal((await update({revision:1,settings:{...updated,forms}})).status,200);
  assert.equal((await post(body,intent)).status,200);
  const paused = await post({...product,configurationRevision:2,answers:{}});
  assert.equal(paused.status,409);
  assert.equal((await paused.json()).code,'form_unavailable');
  assert.equal((await post({...message,configurationRevision:0})).status,201);
});

test('public requests for a product or service require a visible catalog item', async t => {
  const {post,sqlite} = await fixture(t);
  for (const kind of ['product', 'service']) {
    const missing = await post({...message,kind});
    assert.equal(missing.status,400);
    assert.equal((await missing.json()).code,'invalid_input');
    const unknown = await post({...message,kind,slug:'unlisted-item'});
    assert.equal(unknown.status,404);
    assert.equal((await unknown.json()).code,'item_unavailable');
  }
  assert.equal(sqlite.prepare('SELECT count(*) AS total FROM cms_operations').get().total,0);
  assert.equal((await post(message)).status,201);
});

test('admin creates and tracks records with revision guard, safe filters, pagination and timeline', async t => {
  const {request} = await fixture(t);
  const manual = (data, id) => request('/cms/operations',{method:'POST',admin:true,body:data,headers:{'Idempotency-Key':id}});
  const idempotency = randomUUID();
  const details = {company:'a'.repeat(254), scope:'First line\nSecond line'};
  const data = {...message, details, name:'Consult %Team',status:'reviewing',quote:{amount:420.125,currency:'EUR'},dueDate:'2026-12-31',paymentStatus:'unpaid'};
  const response = await manual(data,idempotency);
  assert.equal(response.status,201);
  const {item} = await response.json();
  assert.deepEqual(item.details,details);
  assert.deepEqual(item.quote,{amount:420.13,currency:'EUR'});
  assert.equal((await manual(data,idempotency)).status,200);
  assert.equal((await manual({...data, name:'Different record'},idempotency)).status,409);
  const next = await manual({...message, name:'Consult / Team'},randomUUID());
  assert.equal(next.status,201);
  const path = '/cms/operations/' + item.id;
  const patch = {method:'PATCH',admin:true,body:{revision:1,status:'confirmed',paymentStatus:'pending',notes:'Reviewed.'}};
  assert.equal((await request(path,patch)).status,200);
  const outOfDate = await request(path,patch);
  assert.equal(outOfDate.status,409);
  assert.equal((await outOfDate.json()).code,'revision_conflict');
  const detail = await (await request(path,{admin:true})).json();
  assert.equal(detail.item.revision,2);
  assert.equal(detail.item.dueDate,'2026-12-31');
  assert.deepEqual(detail.activity.map(row=>row.event),['updated','created']);
  const search = await (await request('/cms/operations?kind=message&status=confirmed&q=%25',{admin:true})).json();
  assert.deepEqual(search.items.map(record=>record.id),[item.id]);
  const first = await (await request('/cms/operations?limit=1',{admin:true})).json();
  assert.ok(first.nextCursor);
  const page2 = await (await request('/cms/operations?limit=1&cursor='+first.nextCursor,{admin:true})).json();
  assert.notEqual(first.items[0].id,page2.items[0].id);
  assert.equal(page2.nextCursor,null);
});

test('published product categories personalize questions and keep the checkout details and price snapshot', async t => {
  const {post,request,settings,update,sqlite} = await fixture(t);
  const initial = (await settings()).settings;
  initial.categories.push({id:'landing',label:'Landing pages',labelFa:'صفحات فرود',active:true});
  initial.assignments['aspectly-pro'] = {categoryId:'service',type:'Kit'};
  initial.forms.product.questions = [{id:'general',label:'General request',type:'text',required:true}];
  delete initial.forms['product-category:service'];
  initial.forms['product-category:landing'] = {enabled:true,questions:[
    {id:'brief',label:'Project brief',labelFa:'شرح پروژه',type:'textarea',required:true},
    {id:'ready',label:'Ready to launch?',type:'checkbox',required:true},
  ]};
  assert.equal((await update({revision:0,settings:initial})).status,200);
  const setProduct = (category, price) => sqlite.prepare("INSERT OR REPLACE INTO cms_published (kind, slug, data, revision) VALUES ('products','aspectly-pro',?,1)")
    .run(JSON.stringify({enabled:true,category,price}));
  setProduct('landing',31.5);
  const config = await (await request('/cms/intake/config')).json();
  assert.equal(config.settings.productCategories['aspectly-pro'],'landing');
  assert.equal(config.settings.productCategories['marketlypro'],'saas');
  const data = {...product,categoryId:'landing',configurationRevision:1,details:{
    ...product.details,storeName:'Example store',themeColor:'#22aaee',themeFont:'serif',showProducts:false,
    priceAtRequest:{amount:1,currency:'USD'},
  },answers:{brief:'خط اول\nخط دوم',ready:true}};
  assert.equal((await post({...data,answers:{...data.answers,ready:false}})).status,400);
  const created = await post(data);
  assert.equal(created.status,201);
  const id = (await created.json()).id;
  const record = await (await request('/cms/operations/'+id,{admin:true})).json();
  assert.deepEqual(record.item.answers,[{id:'brief',label:'شرح پروژه',value:'خط اول\nخط دوم'},{id:'ready',label:'Ready to launch?',value:true}]);
  assert.deepEqual(record.item.details.priceAtRequest,{amount:71.5,currency:'USD'});
  assert.equal(record.item.details.storeName,'Example store');
  assert.equal(record.item.details.showProducts,false);
  assert.equal(record.item.details.productCategory,'Landing pages');
  setProduct('service',90);
  const stale = await post(data);
  assert.equal(stale.status,409);
  assert.equal((await stale.json()).code,'configuration_changed');
  const newIntake = await post({...data,categoryId:'service',answers:{general:'Use the global form'}});
  assert.equal(newIntake.status,201);
  const withoutName = await post({...data,categoryId:'service',answers:{general:'For a brand'},details:{setup:'brand',license:'studio'}});
  assert.equal(withoutName.status,400);
  const brand = await post({...data,categoryId:'service',answers:{general:'For a brand'},details:{setup:'brand',license:'studio',
    brandName:'An example brand',brandNotes:'First line\nSecond line',cardNumber:'never store'}});
  assert.equal(brand.status,201);
  const brandId = (await brand.json()).id;
  const brandRecord = (await (await request('/cms/operations/'+brandId,{admin:true})).json()).item;
  assert.equal(brandRecord.details.brandNotes,'First line\nSecond line');
  assert.equal(brandRecord.details.cardNumber,undefined);
  assert.equal(brandRecord.notes,'');
  const previous = await (await request('/cms/operations/'+id,{admin:true})).json();
  assert.deepEqual(previous.item.details.priceAtRequest,{amount:71.5,currency:'USD'});
  initial.forms['product:aspectly-pro'] = {enabled:true,questions:[{id:'specific',label:'Specific question',type:'text',required:true}]};
  initial.forms['product-category:landing'].enabled = false;
  assert.equal((await update({revision:1,settings:initial})).status,200);
  assert.equal((await post({...data,categoryId:'service',configurationRevision:2,answers:{specific:'Override'}})).status,201);
  setProduct('landing',90);
  assert.equal((await post({...data,configurationRevision:2,answers:{specific:'Paused category'}})).status,409);
});

test('intake rejects cross-origin submissions, honeypots and excessive repeat requests', async t => {
  const {post,request,sqlite} = await fixture(t);
  assert.equal((await post(message,randomUUID(),{origin:'https://untrusted.example'})).status,403);
  assert.equal((await request('/cms/intake',{method:'POST',body:message})).status,400);
  assert.equal((await post({...message,website:'filled by a bot'})).status,400);
  assert.equal((await post({...message,details:{reference:'javascript:alert(1)'}})).status,400);
  assert.equal((await post({...message,message:'a'.repeat(50000)})).status,400);
  assert.equal((await post({...message,message:'a'.repeat(170000)})).status,413);
  const firstId = randomUUID();
  assert.equal((await post(message,firstId)).status,201);
  for (let i=0; i<7; i++) assert.equal((await post(message)).status,201);
  const limited = await post(message);
  assert.equal(limited.status,429);
  assert.equal((await limited.json()).code,'rate_limited');
  assert.equal((await post(message,firstId)).status,200);
  const rate = sqlite.prepare('SELECT bucket, total FROM cms_intake_rate').get();
  assert.equal(rate.total,8);
  assert.match(rate.bucket,/^[0-9a-f]{64}$/);
  assert.ok(!rate.bucket.includes('203.0.113.4'));
});
