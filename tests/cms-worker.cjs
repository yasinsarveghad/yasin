const assert = require('node:assert/strict');
const {timingSafeEqual} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {DatabaseSync} = require('node:sqlite');
const test = require('node:test');

const source = import('../cms-worker/index.mjs').then(module => module.default);
const migrations = ['0000_published.sql', '0001_editorial.sql']
  .map(name => readFileSync(join(__dirname, '../cms-worker/drizzle', name), 'utf8'));
const site = 'https://yasin.example';
const key = 'sample-publication-test-secret-0123456789';
const mediaId = 'c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png';
const png = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3);

if (!crypto.subtle.timingSafeEqual) {
  Object.defineProperty(crypto.subtle, 'timingSafeEqual', {value:(a,b) =>
    timingSafeEqual(Buffer.from(a), Buffer.from(b))});
}

async function setup({secret = key} = {}) {
  const worker = await source;
  const sqlite = new DatabaseSync(':memory:');
  for (const migration of migrations) sqlite.exec(migration);
  const objects = new Map();
  const env = {
    CMS_PUBLISH_KEY: secret,
    DB: {prepare(query) {
      const statement = sqlite.prepare(query);
      function prepared(args) {
        return {
          bind(...args) {return prepared(args);},
          async run() {return {meta:{changes:Number(statement.run(...args).changes)}};},
          async all() {return {results:statement.all(...args)};},
          async first() {return statement.get(...args) ?? null;},
        };
      }
      return prepared([]);
    }},
    MEDIA: {
      async head(id) {return objects.get(id);},
      async get(id) {return objects.get(id);},
      async put(id, bytes, options) {
        assert.equal(options.onlyIf.get('if-none-match'), '*');
        if (objects.has(id)) return null;
        const object = {body:bytes, size:bytes.byteLength, httpEtag:'"sample-etag"',
          httpMetadata:options.httpMetadata, customMetadata:options.customMetadata};
        objects.set(id, object);
        return object;
      },
    },
  };
  return {
    worker, env, objects, sqlite,
    request(path, options) {return worker.fetch(new Request(site + path, options), env);},
  };
}

function put(body, options = {}) {
  return {method:'PUT', body, headers:{authorization:'Bearer ' + key, 'content-type':'application/json', ...options}};
}

const publication = (revision, data = {title:'Example product'}) =>
  JSON.stringify({kind:'products', slug:'example-product', operation:'publish', revision, data});

test('static traffic delegates untouched to the asset binding', async () => {
  const {worker, env, sqlite} = await setup();
  const original = new Request(site + '/fa-ir/services/websites/?lang=fa', {headers:{'accept-language':'fa'}});
  const asset = new Response('original static route', {headers:{'content-type':'text/html'}});
  env.ASSETS = {fetch(request) {
    assert.equal(request, original);
    return asset;
  }};
  assert.equal(await worker.fetch(original, env), asset);
  sqlite.close();
});

test('missing page navigations return the branded document and retain their 404 status', async () => {
  const {request, env, sqlite} = await setup();
  const requests = [];
  const html = readFileSync(join(__dirname, '../404.html'), 'utf8');
  env.ASSETS = {fetch(incoming) {
    const path = new URL(incoming.url).pathname;
    requests.push([path, incoming.method]);
    if (path === '/404') return new Response(incoming.method === 'HEAD' ? null : html);
    return new Response(incoming.method === 'HEAD' ? null : 'original missing response', {status: 404});
  }};

  const page = await request('/fa-ir/services/missing-guide', {headers: {'sec-fetch-dest':'document', accept:'text/html'}});
  assert.equal(page.status, 404);
  assert.equal(page.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(page.headers.get('cache-control'), 'no-store');
  assert.match(await page.text(), /id="not-found-title"/);
  const head = await request('/missing.html', {method:'HEAD'});
  assert.equal(head.status, 404);
  assert.equal(await head.text(), '');
  assert.deepEqual(requests, [
    ['/fa-ir/services/missing-guide', 'GET'], ['/404', 'GET'], ['/missing.html', 'HEAD'], ['/404', 'HEAD'],
  ]);

  for (const [path, options] of [
    ['/missing.png'], ['/cms/unknown'], ['/api/unknown'], ['/dashboard/unknown'], ['/.git/unknown'],
    ['/missing', {method:'POST'}], ['/missing', {headers:{accept:'application/json'}}],
    ['/missing', {headers:{'sec-fetch-dest':'script'}}],
  ]) {
    const missing = await request(path, options);
    assert.equal(missing.status, 404, path);
    assert.equal(await missing.text(), 'original missing response', path);
  }
  assert.equal(requests.filter(([path]) => path === '/404').length, 2);
  sqlite.close();
});

test('published content excludes private fields and retains monotonic tombstones', async () => {
  const {request, sqlite} = await setup();
  let response = await request('/cms/content');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'public, max-age=30');
  assert.deepEqual(await response.json(), {items:[]});

  const data = {title:'Example product', body:'Helpful context', cover:'/cms/media/' + mediaId, price:19, enabled:true,
    includes:['Source files'], localizations:{fa:{title:'قالب نمونه', privateNote:'not public'}},
    draft:'unreleased', publicationKey:'not public'};
  const published = publication(2, data);
  response = await request('/cms/content', put(published));
  assert.deepEqual(await response.json(), {ok:true, revision:2});
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal((await request('/cms/content', put(published))).status, 200);
  assert.equal((await request('/cms/content', put(publication(2, {title:'Changed revision'})))).status, 409);
  assert.equal((await request('/cms/content', put(publication(1)))).status, 409);

  const {items:[item]} = await (await request('/cms/content')).json();
  assert.equal(item.revision, 2);
  assert.equal(item.slug, 'example-product');
  assert.equal(item.data.title, data.title);
  assert.equal(item.data.price, 19);
  assert.equal(item.data.cover, data.cover);
  assert.deepEqual(item.data.localizations, {fa:{title:'قالب نمونه'}});
  assert.ok(!('draft' in item.data) && !('publicationKey' in item.data));

  const remove = put(JSON.stringify({kind:'products', slug:'example-product', operation:'unpublish', revision:3, data:null}));
  assert.equal((await request('/cms/content', remove)).status, 200);
  assert.equal((await request('/cms/content', remove)).status, 200);
  assert.deepEqual(await (await request('/cms/content')).json(), {items:[]});
  assert.equal((await request('/cms/content', put(published))).status, 409);
  assert.equal((await request('/cms/content', put(publication(4)))).status, 200);
  assert.equal((await (await request('/cms/content')).json()).items[0].revision, 4);
  sqlite.close();
});

test('mutation authentication fails closed and request limits are enforced', async () => {
  const {request, sqlite} = await setup();
  assert.equal((await request('/cms/content', put(publication(1), {authorization:'Bearer wrong'}))).status, 401);
  assert.equal((await request('/cms/content', put(publication(1), {'content-type':'text/plain'}))).status, 415);
  assert.equal((await request('/cms/content', put('{"value":"' + 'x'.repeat(262145) + '"}'))).status, 413);
  assert.equal((await request('/cms/content', put(publication(1, {title:'Example',cover:'/media/' + mediaId})))).status, 400);
  assert.equal((await request('/cms/content', put(publication(1, {title:'Example',cover:'javascript:alert(1)'})))).status, 400);
  assert.equal((await request('/cms/content', {method:'POST'})).status, 405);
  assert.deepEqual(await (await request('/cms/content')).json(), {items:[]});
  sqlite.close();

  const unavailable = await setup({secret:''});
  assert.equal((await unavailable.request('/cms/content', put(publication(1)))).status, 401);
  unavailable.sqlite.close();
});

test('editorial records publish by kind, validate dates and links, and project only summaries for collections', async t => {
  const {request, sqlite} = await setup();
  t.after(() => sqlite.close());
  const write = (kind, slug, revision, data, operation = 'publish') =>
    request('/cms/content', put(JSON.stringify({kind, slug, revision, data, operation})));
  const source = {title:'A new article', summary:'Public summary', body:'## Full article body',
    date:'2026-12-06', tags:['UX'], role:'Designer', client:'Independent research',
    actionLabel:'Browse services', actionUrl:'/services/?from=article',
    localizations:{fa:{title:'یادداشت جدید', body:'## متن مقاله', tags:['طراحی'], role:'طراح', actionLabel:'خدمات'}}};
  assert.equal((await write('articles', 'all-posts', 1, source)).status, 400);
  assert.equal((await write('articles', 'new-study', 1, {...source, date:'2026-02-31'})).status, 400);
  assert.equal((await write('work', 'new-study', 1, {...source, actionUrl:'javascript:alert(1)'})).status, 400);
  for (const kind of ['articles', 'work', 'guides']) assert.equal((await write(kind, 'new-study', 1, source)).status, 200);
  const {items} = await (await request('/cms/content')).json();
  assert.equal(items.length, 3);
  assert.ok(items.every(item => !('body' in item.data) && !('body' in item.data.localizations.fa)));
  assert.deepEqual(items[0].data.localizations.fa.tags, ['طراحی']);
  assert.equal(items[0].data.actionUrl, source.actionUrl);
  const editorial = sqlite.prepare('SELECT data FROM cms_editorial_published WHERE kind=?').get('articles');
  assert.equal(JSON.parse(editorial.data).body, source.body);
  assert.equal((await write('work', 'new-study', 2, null, 'unpublish')).status, 200);
  assert.equal((await write('work', 'new-study', 1, source)).status, 409);
  assert.equal((await (await request('/cms/content')).json()).items.length, 2);
});

test('Journal cards receive exact localized minutes, including already published rows, without exposing article bodies', async t => {
  const {request,sqlite}=await setup();t.after(()=>sqlite.close());
  const data={title:'Read-time fixture',summary:'Public description',body:'private words '.repeat(230),
    localizations:{fa:{title:'عنوان',summary:'توضیح',body:'کلمه '.repeat(205)}}};
  const item={kind:'articles',slug:'read-time-fixture',revision:1,operation:'publish',data};
  assert.equal((await request('/cms/content',put(JSON.stringify(item)))).status,200);
  let card=(await (await request('/cms/content')).json()).items[0].data;
  assert.equal(card.readMinutes.en,3); assert.equal(card.readMinutes.fa,2);
  assert.equal(Object.keys(card.readMinutes).length,7);
  assert.equal('body' in card,false); assert.equal('body' in card.localizations.fa,false);
  sqlite.prepare("UPDATE cms_editorial_published SET data=json_remove(data,'$.readMinutes') WHERE slug=?").run(item.slug);
  card=(await (await request('/cms/content')).json()).items[0].data;
  assert.equal(card.readMinutes.en,3);assert.equal(card.readMinutes.fa,2);
  assert.equal('body' in card,false);assert.equal('body' in card.localizations.fa,false);
});

test('editorial publishing accepts full multilingual text while keeping JSON upload limits', async t => {
  const {request,sqlite} = await setup();
  t.after(() => sqlite.close());
  const translation = {
    title:'文'.repeat(160), body:'文'.repeat(16000), summary:'文'.repeat(600),
    planNotes:'文'.repeat(3000), includes:Array(30).fill('文'.repeat(240)),
    tags:Array(12).fill('文'.repeat(80)),
  };
  const localizations = Object.fromEntries(['fa','es','de','ar','zh-cn','zh-tw'].map(locale => [locale,translation]));
  const record = {kind:'articles',slug:'multilingual',revision:1,operation:'publish',data:{...translation,localizations}};
  const payload = JSON.stringify(record);
  assert.ok(Buffer.byteLength(payload) > 512 * 1024);
  assert.equal((await request('/cms/content',put(payload))).status,200);
  const stored = JSON.parse(sqlite.prepare('SELECT data FROM cms_editorial_published WHERE slug=?').get(record.slug).data);
  assert.equal(stored.body,translation.body);
  assert.deepEqual(stored.localizations,localizations);
  assert.equal((await request('/cms/content',put(JSON.stringify({...record,padding:'a'.repeat(768 * 1024)})))).status,413);
  assert.equal((await request('/cms/content',put(publication(1,{title:'Product',padding:'a'.repeat(256 * 1024)})))).status,413);
});

test('public image descriptions preserve decorative and localized gallery positions', async t => {
  const {request, sqlite} = await setup();
  t.after(() => sqlite.close());
  const gallery = ['', '/journal/assets/example.webp', '/journal/assets/next.webp'];
  const data = {title:'Work with a gallery', coverDecorative:false, gallery,
    galleryAlt:['Skipped image', 'An interface with “quotes”', ''], localizations:{
      fa:{title:'نمونه‌کار', galleryAlt:[null,'','پنل تنظیمات']},
    }};
  const write = (revision, override = {}) => request('/cms/content', put(JSON.stringify({kind:'work',
    slug:'with-gallery', revision, operation:'publish', data:{...data, ...override}})));
  assert.equal((await write(1)).status, 200);
  assert.equal((await write(1)).status, 200);
  const {items:[item]} = await (await request('/cms/content')).json();
  assert.equal(item.data.coverDecorative, false);
  assert.deepEqual(item.data.gallery, gallery.slice(1));
  assert.deepEqual(item.data.galleryAlt, ['An interface with “quotes”', '']);
  assert.deepEqual(item.data.localizations.fa.galleryAlt, ['', 'پنل تنظیمات']);
  for (const invalid of [{coverDecorative:'yes'}, {galleryAlt:[null, true]}, {galleryAlt:[null, 'x'.repeat(241)]},
    {localizations:{fa:{galleryAlt:[null, {text:'invalid'}]}}}]) assert.equal((await write(2, invalid)).status, 400);
});

test('public media requires matching raster type and its address remains immutable', async () => {
  const {request, sqlite, objects} = await setup();
  const path = '/cms/media/' + mediaId;
  assert.equal((await request(path)).status, 404);
  assert.equal((await request(path, put(png, {authorization:'Bearer wrong', 'content-type':'image/png'}))).status, 401);
  assert.equal((await request(path, put(png, {'content-type':'image/webp'}))).status, 415);
  assert.equal((await request(path, put(Uint8Array.of(1, 2, 3), {'content-type':'image/png'}))).status, 415);
  assert.equal((await request(path, put(png, {'content-type':'image/png', 'content-length':String(5242881)}))).status, 413);
  assert.equal((await request(path, put(png, {'content-type':'image/png'}))).status, 201);
  assert.equal((await request(path, put(png, {'content-type':'image/png'}))).status, 200);
  const different = new Uint8Array(png);
  different[8] = 4;
  assert.equal((await request(path, put(different, {'content-type':'image/png'}))).status, 409);
  assert.equal(objects.size, 1);
  const response = await request(path);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.equal(response.headers.get('cache-control'), 'public, max-age=31536000, immutable');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), png);
  const head = await request(path, {method:'HEAD'});
  assert.equal(head.headers.get('content-length'), String(png.length));
  assert.equal(await head.text(), '');
  assert.equal((await request('/cms/media/my-invalid-image.png')).status, 404);
  sqlite.close();
});

test('standalone article reader endpoint is valid JavaScript, supports GET/HEAD and never touches storage',async()=>{
 const worker=await source;
 const env=new Proxy({}, {get(){throw Error('Reader asset must not access storage');}});
 const url='https://helloyasin.com/cms/article-interactions.js?v=5';
 const response=await worker.fetch(new Request(url),env);
 assert.equal(response.status,200);
 assert.match(response.headers.get('content-type'),/^application\/javascript/);
 assert.equal(response.headers.get('x-content-type-options'),'nosniff');
 const js=await response.text();
 assert.match(js,/mountArticleInteractions/);assert.match(js,/mountArticleCharts/);assert.match(js,/journalGallery/);
 assert.doesNotThrow(()=>require('node:vm').runInNewContext(js,{document:{querySelectorAll:()=>[]},matchMedia:()=>({matches:true}),window:{}}));
 const head=await worker.fetch(new Request(url,{method:'HEAD'}),env);assert.equal(head.status,200);assert.equal(await head.text(),'');
 const post=await worker.fetch(new Request(url,{method:'POST'}),env);assert.equal(post.status,405);assert.equal(post.headers.get('allow'),'GET, HEAD');
});

test('public publication validator refuses unconfirmed demo example even with publication key',async()=>{
 const {request,sqlite}=await setup();
 const record={kind:'articles',slug:'unconfirmed-example',revision:1,operation:'publish',data:{title:'Example fixture',structuredBody:{version:1,blocks:[{id:'sample',type:'refChecklist',title:'Demo',example:true,tasks:[{label:'Example',priority:'low',checked:'open'}]}]}}};
 const response=await request('/cms/content',put(JSON.stringify(record)));assert.equal(response.status,400);assert.match(await response.text(),/example data/i);
 assert.equal(sqlite.prepare("SELECT count(*) AS n FROM cms_editorial_published WHERE slug=?").get(record.slug).n,0);
 sqlite.close();
});

