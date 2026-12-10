const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const vm = require('node:vm');

const source = readFileSync('concept-02/store-growth.mjs', 'utf8').replace(/^export /gm, '') +
  '\nwindow.growth = {rememberStoreArrival, recordProductGrowth, recordZeroSearch, productGrowthDetails, intakeGrowthDetails};';
const uuid = '7be22df0-82d9-4ebf-bd14-d9bb9c80c7a9';
const origin = 'https://store.example';

function browse({path = '/templates/', referrer = '', device = 'desktop', storage = new Map(), privacy = {}, clock = {iso:'2026-12-06T12:00:00.000Z'}, status = []} = {}) {
  const requests = [];
  const window = {
    location:new URL(path, origin),
    document:{referrer, visibilityState:'visible', documentElement:{lang:'fa'}},
    crypto:{randomUUID:()=>uuid},
    PortfolioRegional:{code:'fa-IR'},
    navigator:{userAgent:'Mozilla test browser', maxTouchPoints:device === 'desktop' ? 0 : 5, ...privacy},
    innerWidth:device === 'mobile' ? 390 : device === 'tablet' ? 820 : 1440,
    matchMedia:()=>({matches:device !== 'desktop'}),
    sessionStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},
    async fetch(path, settings) {
      requests.push({path, settings, body:JSON.parse(settings.body)});
      return {ok:status.shift() ?? true};
    },
  };
  const Date = class { toISOString() { return clock.iso; } };
  vm.runInNewContext(source,{window, URL, URLSearchParams, Intl, Date});
  return {window, api:window.growth, storage, requests};
}

test('Store landing acquisition survives product and checkout navigation with per-tab dedupe', async () => {
  const first = browse({referrer:'https://www.google.de/search?q=private term',device:'mobile'});
  first.api.rememberStoreArrival();
  assert.equal(first.requests.length,0);
  const product = browse({
    path:'/fa-ir/templates/aspectly-pro/',referrer:origin+'/fa-ir/templates/?search=private',storage:first.storage,device:'mobile',
  });
  await product.api.recordProductGrowth('view','aspectly-pro');
  await product.api.recordProductGrowth('view','aspectly-pro');
  const checkout = browse({
    path:'/fa-ir/templates/aspectly-pro/checkout/',referrer:origin+'/fa-ir/templates/aspectly-pro/',storage:first.storage,device:'mobile',
  });
  await checkout.api.recordProductGrowth('view','aspectly-pro');
  await checkout.api.recordProductGrowth('start','aspectly-pro');
  assert.equal(product.requests.length,1);
  assert.deepEqual(product.requests[0].body,{event:'view',slug:'aspectly-pro',session:uuid,source:'google',device:'mobile',locale:'fa-IR'});
  assert.deepEqual(checkout.requests.map(request=>[request.path,request.body.event,request.body.session]), [['/cms/growth','start',uuid]]);
  assert.deepEqual({...checkout.api.productGrowthDetails('aspectly-pro')},{growthSource:'google',growthDevice:'mobile'});
  assert.equal(checkout.requests[0].settings.credentials,'omit');
  assert.equal(checkout.requests[0].settings.referrerPolicy,'origin');
});

test('Search emits a controlled bucket and privacy preferences omit both metrics and attribution', async () => {
  const visitor = browse({
    path:'/templates/?utm_source=private',device:'tablet',
  });
  await visitor.api.recordZeroSearch('رزومه · owner@example.test');
  await visitor.api.recordZeroSearch('résumé for someone');
  assert.deepEqual(visitor.requests.map(request=>request.body), [
    {event:'zero-search',topic:'resume',session:uuid,source:'campaign',device:'tablet',locale:'fa-IR'},
  ]);
  for (const privacy of [{globalPrivacyControl:true},{doNotTrack:'1'},{userAgent:'Googlebot'}]) {
    const blocked = browse({privacy});
    blocked.api.rememberStoreArrival();
    await blocked.api.recordZeroSearch('blog');
    await blocked.api.recordProductGrowth('start','aspectly-pro');
    assert.equal(blocked.requests.length,0);
    assert.equal(blocked.storage.size,0);
    assert.deepEqual({...blocked.api.productGrowthDetails('aspectly-pro')},{});
  }
});

test('Growth dedupe follows UTC days and permits a fresh event after an unsuccessful response', async () => {
  const clock = {iso:'2026-12-06T23:59:59.000Z'};
  const visitor = browse({clock, status:[false, true, true]});
  await visitor.api.recordProductGrowth('view','aspectly-pro');
  await visitor.api.recordProductGrowth('view','aspectly-pro');
  await visitor.api.recordProductGrowth('view','aspectly-pro');
  assert.equal(visitor.requests.length,2);
  clock.iso = '2026-12-07T00:00:01.000Z';
  await visitor.api.recordProductGrowth('view','aspectly-pro');
  assert.equal(visitor.requests.length,3);
});


test('intake attribution keeps the landing page across locale and service navigation without query text', () => {
  const entry = browse({path:'/fa-ir/guides/?utm_source=example&private=value',device:'mobile'});
  entry.api.rememberStoreArrival();
  const form = browse({path:'/fa-ir/contact/',referrer:origin+'/fa-ir/guides/',storage:entry.storage,device:'mobile'});
  assert.deepEqual({...form.api.intakeGrowthDetails()}, {
    growthSource:'campaign',growthDevice:'mobile',growthLanding:'/fa-ir/guides/',
  });
  assert.ok(![...entry.storage.values()].join().includes('private'));
  assert.deepEqual({...browse({privacy:{globalPrivacyControl:true}}).api.intakeGrowthDetails()}, {});
});
