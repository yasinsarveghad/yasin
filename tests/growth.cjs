const assert = require('node:assert/strict');
const {randomUUID,timingSafeEqual} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {DatabaseSync} = require('node:sqlite');
const test = require('node:test');

const source = import('../cms-worker/index.mjs').then(module => module.default);
const migrations = ['0000_published.sql','0001_editorial.sql','0002_operations.sql','0003_growth.sql'];
const origin = 'https://yasin.example';
const key = 'sample-growth-test-secret-0123456789';
if (!crypto.subtle.timingSafeEqual) {
  Object.defineProperty(crypto.subtle, 'timingSafeEqual', {value:(a,b) => timingSafeEqual(Buffer.from(a),Buffer.from(b))});
}

async function fixture(t) {
  const worker = await source;
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  for (const migration of migrations) sqlite.exec(readFileSync(join(__dirname,'../cms-worker/drizzle',migration),'utf8'));
  const env = {
    CMS_PUBLISH_KEY:key,
    ASSETS:{fetch:() => new Response('static asset')},
    DB:{prepare(query) {
      const statement = sqlite.prepare(query);
      function bind(values = []) {
        return {
          bind(...args) {return bind(args);},
          async run() {return {meta:statement.run(...values)};},
          async first() {return statement.get(...values) ?? null;},
          async all() {return {results:statement.all(...values)};},
        };
      }
      return bind();
    }},
  };
  let now = Date.parse('2027-01-08T15:00:00Z');
  t.mock.method(Date,'now',()=>now);
  const request = (path,options) => worker.fetch(new Request(origin+path,options),env);
  return {
    sqlite, env, request,
    time(value) {now = Date.parse(value);},
    event(body, headers = {}) {
      return request('/cms/growth',{method:'POST',body:JSON.stringify(body),headers:{origin,'content-type':'application/json',...headers}});
    },
    report(days = 7) {return request('/cms/operations/growth?days=' + days,{headers:{authorization:'Bearer '+key}});},
  };
}

const sample = {event:'view',slug:'aspectly-pro',source:'google',device:'mobile',locale:'fa-ir'};
const hit = (patch = {}) => ({...sample, session:randomUUID(), ...patch});

test('public events keep first attribution, deduplicate a session on each UTC day, and never store a raw ID', async t => {
  const {event,request,report,sqlite,time} = await fixture(t);
  const initial = hit();
  time('2027-01-07T23:59:59.999Z');
  const results = await Promise.all([event(initial),event(initial),event(initial)]);
  assert.deepEqual(results.map(response => response.status),[204,204,204]);
  assert.equal((await event({...initial,source:'social',device:'desktop'})).status,204);
  assert.equal((await event({...initial,event:'start'})).status,204);
  const zero = {event:'zero-search',topic:'resume',session:initial.session,source:'site',locale:'en',device:'desktop'};
  assert.equal((await event(zero)).status,204);
  assert.equal((await event(zero)).status,204);
  time('2027-01-08T00:00:00.000Z');
  assert.equal((await event(initial)).status,204);
  const {products,sources,devices,locales,topics,trackingSince,from,to} = await (await report()).json();
  assert.equal(from,'2027-01-02');
  assert.equal(to,'2027-01-08');
  assert.equal(trackingSince,'2027-01-07');
  assert.deepEqual(products,[{slug:'aspectly-pro',views:2,starts:1,requests:0,received:[]}]);
  assert.deepEqual(sources,[{source:'google',views:2,starts:1,requests:0}]);
  assert.deepEqual(devices,[{device:'mobile',views:2,starts:1,requests:0}]);
  assert.deepEqual(locales,[{locale:'fa-IR',views:2,starts:1,requests:0}]);
  assert.deepEqual(topics,[{topic:'resume',count:1}]);
  const rows = sqlite.prepare('SELECT * FROM cms_growth_dedupe').all();
  assert.equal(rows.length,4);
  assert.ok(rows.every(row => /^[a-f0-9]{64}$/.test(row.fingerprint)));
  assert.ok(!JSON.stringify(rows).includes(initial.session));
  assert.equal((await request('/cms/growth')).status,405);
  const unauthorized = await request('/cms/operations/growth');
  assert.equal(unauthorized.status,401);
  assert.deepEqual(await unauthorized.json(),{error:'Authorization required.'});
  assert.equal((await report(12)).status,400);
  assert.equal(await (await request('/shop')).text(),'static asset');
});

test('event validation accepts only visible products and permitted anonymous attribution', async t => {
  const {event,sqlite} = await fixture(t);
  sqlite.prepare('INSERT INTO cms_published (kind, slug, data, revision) VALUES (?,?,?,1)')
    .run('products','aspectly-pro',JSON.stringify({enabled:false}));
  sqlite.prepare('INSERT INTO cms_published (kind, slug, data, revision) VALUES (?,?,?,1)')
    .run('products','cms-item',JSON.stringify({enabled:true}));
  sqlite.prepare('INSERT INTO cms_published (kind, slug, data, revision) VALUES (?,?,?,1)')
    .run('services','websites',JSON.stringify({enabled:true}));
  for (const slug of ['aspectly-pro','unpublished-item','websites']) {
    assert.equal((await event(hit({slug}))).status,404);
  }
  for(const body of [hit({locale:'zz'}),hit({device:'unknown'}),hit({source:'unset'}),hit({session:'plain text'}),
    hit({search:'private search text'}),hit({event:'zero-search',topic:'resume'}),
    {event:'zero-search',topic:'raw search',session:randomUUID(),source:'site',device:'desktop',locale:'en-US'}]) {
    assert.equal((await event(body)).status,400);
  }
  assert.equal((await event(hit(),{origin:'https://elsewhere.test'})).status,403);
  assert.equal((await event(hit(),{'content-type':'text/plain'})).status,415);
  assert.equal((await event(hit({session:'a'.repeat(4096)}))).status,413);
  assert.equal((await event(hit({slug:'cms-item',locale:'zh-hant'}))).status,204);
  assert.deepEqual({...sqlite.prepare('SELECT locale, target, total FROM cms_growth_daily').get()},
    {locale:'zh-TW',target:'cms-item',total:1});
});

function order(sqlite, row) {
  const id = randomUUID();
  sqlite.prepare(
    'INSERT INTO cms_operations (id,reference,idempotency_key,kind,slug,name,email,message,locale,details,status,quote,' +
    'created_at,updated_at,due_date,payment_status,payment_received,outcome_reason) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
  ).run(id, 'test-' + id, row.public ? 'public:' + id : null, row.kind ?? 'product', row.slug ?? 'aspectly-pro',
    'Fixture only',row.email ?? 'buyer@example.test','Sample request',row.locale ?? '',JSON.stringify(row.details ?? {}),
    row.status ?? 'new',row.quote ? JSON.stringify(row.quote) : null,row.date,row.date,row.due ?? null,row.paymentStatus ?? 'not-applicable',
    row.paid ? JSON.stringify(row.paid) : null,row.reason ?? '');
  return id;
}

function track(sqlite,id,status,date,reason) {
  sqlite.prepare('UPDATE cms_operations SET status=?,updated_at=?,outcome_reason=?,revision=revision+1 WHERE id=?')
    .run(status,date,reason,id);
}

test('Growth reports public product orders, actual dated receipts, stable cancellations, and the current queue', async t => {
  const {sqlite,event,report,time} = await fixture(t);
  time('2027-01-01T22:00:00Z');
  assert.equal((await event(hit())).status,204);
  time('2027-01-02T00:00:00Z');
  assert.equal((await event(hit({event:'start',source:'site',device:'desktop',locale:'en'}))).status,204);
  time('2027-01-08T15:00:00Z');
  assert.equal((await event(hit({source:'site',device:'desktop',locale:'en-US'}))).status,204);

  order(sqlite,{public:true,date:'2027-01-02T00:00:00.000Z',locale:'en',
    details:{growthSource:'site',growthDevice:'desktop'},paid:{amount:10.1,currency:'USD',date:'2027-01-07'}});
  order(sqlite,{public:true,date:'2027-01-08T23:59:59.999Z',status:'completed',locale:'und-XX',
    paid:{amount:10.2,currency:'USD',date:'2027-01-08'}});
  order(sqlite,{public:true,date:'2027-01-01T23:59:59.999Z',status:'completed',
    paid:{amount:28,currency:'EUR',date:'2027-01-02'}});
  order(sqlite,{public:true,date:'2027-01-09T00:00:00.000Z',status:'archived',
    paid:{amount:999,currency:'USD',date:'2026-12-01'}});
  order(sqlite,{public:true,date:'2027-01-03T10:00:00.000Z',kind:'service',status:'waiting',due:'2027-01-04',
    paid:{amount:400,currency:'USD',date:'2027-01-04'}});
  order(sqlite,{public:true,date:'2027-01-03T10:00:00.000Z',email:'qa@example.invalid',status:'waiting',due:'2027-01-04',
    paid:{amount:987,currency:'USD',date:'2027-01-04'}});
  order(sqlite,{date:'2026-12-01T10:00:00.000Z',slug:'shoply-pro',status:'waiting',due:'2027-01-07',
    paid:{amount:20,currency:'AED',date:'2027-01-06'}});
  order(sqlite,{date:'2027-01-04T10:00:00.000Z',status:'confirmed',due:'2027-01-08',paymentStatus:'paid',
    quote:{amount:200,currency:'USD'}});
  const cancelled = order(sqlite,{date:'2026-12-29T10:00:00.000Z',status:'new',due:'2027-01-01'});
  track(sqlite,cancelled,'cancelled','2027-01-02T01:00:00.000Z','budget');
  track(sqlite,cancelled,'cancelled','2027-01-08T01:00:00.000Z','budget');
  const old = order(sqlite,{date:'2026-12-28T10:00:00.000Z',status:'new'});
  track(sqlite,old,'cancelled','2027-01-01T00:00:00.000Z','scope');
  track(sqlite,old,'cancelled','2027-01-07T00:00:00.000Z','scope');

  const response = await report();
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  const data = await response.json();
  assert.equal(data.trackingSince,'2027-01-01');
  assert.deepEqual(data.products,[
    {slug:'aspectly-pro',views:1,starts:1,requests:2,received:[{currency:'EUR',amount:28},{currency:'USD',amount:20.3}]},
    {slug:'shoply-pro',views:0,starts:0,requests:0,received:[{currency:'AED',amount:20}]},
  ]);
  assert.deepEqual(data.sources,[{source:'site',views:1,starts:1,requests:1},{source:'unknown',views:0,starts:0,requests:1}]);
  assert.deepEqual(data.devices,[{device:'desktop',views:1,starts:1,requests:1},{device:'unknown',views:0,starts:0,requests:1}]);
  assert.deepEqual(data.locales,[{locale:'en-US',views:1,starts:1,requests:1},{locale:'unknown',views:0,starts:0,requests:1}]);
  assert.deepEqual(data.received,[{currency:'AED',amount:20},{currency:'EUR',amount:28},{currency:'USD',amount:20.3}]);
  assert.deepEqual(data.outcomes,[{reason:'budget',count:1}]);
  assert.deepEqual(data.queue,{new:1,waiting:1,overdue:1});

  const month = await (await report(30)).json();
  assert.equal(month.from,'2026-12-10');
  assert.deepEqual(month.outcomes,[{reason:'budget',count:1},{reason:'scope',count:1}]);
  assert.equal(month.products[0].requests,3);
  assert.equal((await (await report(90)).json()).from,'2026-10-11');
});

test('rotation prunes hash history and old aggregates while a full day respects the volume cap', async t => {
  const {event,sqlite,report,time} = await fixture(t);
  time('2026-10-10T12:00:00Z');
  await event(hit());
  time('2027-01-06T12:00:00Z');
  await event(hit());
  time('2027-01-07T12:00:00Z');
  await event(hit());
  time('2027-01-08T12:00:00Z');
  await event(hit());
  assert.deepEqual(sqlite.prepare('SELECT day FROM cms_growth_dedupe ORDER BY day').all().map(row => row.day),['2027-01-07','2027-01-08']);
  assert.deepEqual(sqlite.prepare('SELECT day FROM cms_growth_daily ORDER BY day').all().map(row => row.day),['2027-01-06','2027-01-07','2027-01-08']);
  sqlite.prepare('UPDATE cms_growth_volume SET total=50000 WHERE day=?').run('2027-01-08');
  assert.equal((await event(hit())).status,204);
  const data = await (await report(90)).json();
  assert.equal(data.trackingSince,'2026-10-10');
  assert.equal(data.products[0].views,3);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM cms_growth_dedupe').get().count,2);
});


test('acquisition counts every submitted request once and reports confirmation and payment by entry page', async t => {
  const {sqlite,request,report} = await fixture(t);
  const details = {growthSource:'google',growthDevice:'mobile',growthLanding:'/fa-ir/guides/'};
  const key = randomUUID();
  const payload = {kind:'message',name:'Example',email:'audience@example.test',message:'Test of sourcing',
    locale:'fa-IR',sourcePath:'/fa-ir/contact/',details};
  const post = body => request('/cms/intake',{method:'POST',body:JSON.stringify(body),
    headers:{origin,'content-type':'application/json','idempotency-key':key}});
  assert.equal((await post(payload)).status, 201);
  assert.equal((await post({...payload,details:{...details,growthSource:'social'}})).status, 200);
  const row = sqlite.prepare("SELECT id,details FROM cms_operations WHERE kind = 'message'").get();
  assert.deepEqual(JSON.parse(row.details), details);
  sqlite.prepare('UPDATE cms_operations SET created_at = ? WHERE id = ?').run('2027-01-05T12:00:00.000Z', row.id);
  order(sqlite,{date:'2027-01-05T10:00:00.000Z',public:true,kind:'service',status:'confirmed',details});
  order(sqlite,{date:'2027-01-05T10:00:00.000Z',public:true,status:'completed',paymentStatus:'paid',details});
  order(sqlite,{date:'2027-01-05T10:00:00.000Z',public:true,email:'fixture@example.invalid',details});
  const {acquisition} = await (await report()).json();
  assert.deepEqual(acquisition.kinds, [
    {kind:'message',requests:1,confirmed:0,paid:0},
    {kind:'product',requests:1,confirmed:1,paid:1},
    {kind:'service',requests:1,confirmed:1,paid:0},
  ]);
  assert.deepEqual(acquisition.sources.map(item => item.source), ['google','google','google']);
  assert.deepEqual(acquisition.landings.map(item => item.path), Array(3).fill('/fa-ir/guides/'));
});
