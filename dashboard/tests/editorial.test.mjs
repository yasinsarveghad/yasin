import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {articleUploads, cleanContent, contentRoute, ContentError} from '../worker/content.mjs';
import {publish as publishToSite} from '../worker/publication.mjs';

const origin = 'https://owner-admin.example';
const content = {
  title:'Case study', summary:'A practical example', body:'## Steps\n\n- One', enabled:true,
  date:'2026-12-06', tags:['Design'], role:'Designer', client:'Independent',
  actionLabel:'Visit', actionUrl:'/work/?source=case#summary',
  localizations:{fa:{title:'نمونه‌کار', body:'## مراحل', tags:['طراحی'], role:'طراح', client:'مستقل', actionLabel:'دیدن'}},
};
const guideGallery = ['/guides/assets/first.webp','/guides/assets/second.webp'];
const baseContent = [{kind:'products', slug:'current-product', data:{title:'Current product'}},
  {kind:'guides', slug:'existing-guide', data:{...content,gallery:guideGallery}}];

function fixture(t, options={}) {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of ['0001_admin_content.sql', '0002_admin_editorial.sql']) {
    sqlite.exec(readFileSync(new URL('../drizzle/' + name, import.meta.url), 'utf8'));
  }
  t.after(() => sqlite.close());
  const env = {CMS_PUBLISH_KEY:'test-key', ...options, DB:{prepare(query) {
    const statement = sqlite.prepare(query);
    function bind(args) {
      return {
        bind(...values) { return bind(values); },
        async first() { return statement.get(...args) ?? null; },
        async all() { return {results:statement.all(...args)}; },
        async run() { return {meta:statement.run(...args)}; },
      };
    }
    return bind([]);
  }}};
  const writes = [];
  let reject = false;
  const publish = async data => {
    if (reject) throw new ContentError('Release unavailable.', 502);
    writes.push(data);
  };
  async function send(path, method = 'GET', body, sameOrigin = true) {
    const url = new URL('/api/content' + path, origin);
    const options = {method};
    if (body !== undefined) {
      options.headers = {'content-type':'application/json', origin:sameOrigin ? origin : 'https://elsewhere.test'};
      options.body = JSON.stringify(body);
    }
    try {
      const response = await contentRoute(new Request(url, options), env, url, {baseContent,publish});
      return {status:response.status, result:await response.json()};
    } catch (error) {
      if (error instanceof ContentError) return {status:error.status, result:{error:error.message}};
      throw error;
    }
  }
  return {send,writes,sqlite, reject(value){reject=value;}};
}

test('editorial fields accept safe output and reject invalid dates, destinations, and tag limits', () => {
  const parsed = cleanContent(content, 'work');
  assert.equal(parsed.date, '2026-12-06');
  assert.equal(parsed.actionUrl, content.actionUrl);
  assert.deepEqual(parsed.localizations.fa, content.localizations.fa);
  assert.throws(() => cleanContent({...content, date:'2026-02-31'}, 'work'), /valid calendar date/);
  assert.throws(() => cleanContent({...content, actionUrl:'//bad.test'}, 'work'), /HTTPS link/);
  assert.throws(() => cleanContent({...content, actionUrl:'https://owner:pass@example.com/'}, 'work'), /HTTPS link/);
  assert.throws(() => cleanContent({...content, tags:Array(13).fill('X')}, 'work'), /up to 12/);
  assert.ok(!('date' in cleanContent(content, 'products')));
});

test('articles, Work, and guides share safe draft and publication flows without changing existing records', async t => {
  const {send,writes,sqlite,reject} = fixture(t);
  sqlite.prepare('INSERT INTO cms_records VALUES (?,?,?,?,?,?,?)')
    .run('products', 'current-product', JSON.stringify({title:'Original draft'}), null, 2, '2026-12-06', null);
  assert.equal((await send('/articles/all-posts', 'PUT', {data:content,revision:0})).status, 404);
  assert.equal((await send('/pages/new', 'PUT', {data:content,revision:0})).status, 404);
  assert.equal((await send('/work/forged', 'PUT', {data:content,revision:0}, false)).status, 403);
  for (const kind of ['articles','work','guides']) {
    const path = '/' + kind + '/entry';
    const saved = await send(path,'PUT',{data:content,revision:0});
    assert.equal(saved.result.item.revision,1);
    assert.equal(saved.result.item.published,null);
    assert.equal((await send(path,'PUT',{data:content,revision:0})).status,409);
    reject(true);
    assert.equal((await send(path+'/publish','POST',{revision:1})).status,502);
    assert.equal((await send(path)).result.item.pending,'publish');
    reject(false);
    assert.equal((await send(path+'/publish','POST',{revision:1})).result.item.published.title,content.title);
    assert.equal(writes.at(-1).revision,2);
    assert.equal(writes.at(-1).kind,kind);
    const removed = await send(path+'/unpublish','POST',{revision:2});
    assert.equal(removed.result.item.published,null);
    assert.equal(removed.result.item.draft.title,content.title);
    assert.equal((await send(path,'DELETE',{revision:3})).result.ok,true);
    assert.equal((await send(path,'PUT',{revision:0,data:content})).result.item.revision,5);
  }
  const {items} = (await send('')).result;
  assert.equal(items.length,5);
  assert.equal(items.find(item => item.kind === 'products').draft.title,'Original draft');
});

test('editing existing editorial metadata preserves the original body and its interactive content', async t => {
  const {send,writes} = fixture(t);
  const path = '/guides/existing-guide';
  assert.equal((await send(path, 'PUT', {data:{...content, seoTitle:'New SEO title'}, revision:0})).status,200);
  assert.equal((await send(path + '/publish','POST',{revision:1})).result.item.published.body,content.body);
  assert.equal(writes[0].data.body,'');
  assert.equal(writes[0].data.localizations.fa.body,'');
  const changed = {...content, body:'## Updated text'};
  assert.equal((await send(path, 'PUT', {data:changed, revision:2})).status,200);
  assert.equal((await send(path + '/publish','POST',{revision:3})).status,200);
  assert.equal(writes[1].data.body,changed.body);
});

test('image descriptions follow valid gallery slots and are released against the original image URLs', async t => {
  const {send,writes} = fixture(t);
  const data = {...content, gallery:[guideGallery[0],'',guideGallery[1]],
    coverDecorative:true, galleryAlt:['A rehearsal dashboard','Unused',''],
    localizations:{fa:{title:'راهنما',galleryAlt:[null,'نادیده','نمای تنظیمات']}},
  };
  const saved = await send('/guides/existing-guide','PUT',{data,revision:0});
  assert.equal(saved.status,200);
  assert.equal(saved.result.item.draft.coverDecorative,true);
  assert.deepEqual(saved.result.item.draft.galleryAlt,['A rehearsal dashboard','']);
  assert.deepEqual(saved.result.item.draft.localizations.fa.galleryAlt,[null,'نمای تنظیمات']);
  assert.equal((await send('/guides/existing-guide/publish','POST',{revision:1})).status,200);
  assert.deepEqual(writes[0].data.gallery,guideGallery);
  assert.deepEqual(writes[0].data.galleryAlt,['A rehearsal dashboard','']);
  assert.equal(writes[0].data.body,'');
  assert.throws(() => cleanContent({...data,coverDecorative:'false'},'guides'),/whether the cover image is decorative/);
  assert.throws(() => cleanContent({...data,galleryAlt:['a'.repeat(241)]},'guides'),/240 characters or fewer/);
  assert.ok(!('coverDecorative' in cleanContent(content,'guides')));
});

test('a full multilingual editorial draft can be saved and released within a bounded request', async t => {
  const {send,writes} = fixture(t);
  const path = '/articles/multilingual';
  const translation = {
    title:'文'.repeat(160), body:'文'.repeat(16000), summary:'文'.repeat(600),
    planNotes:'文'.repeat(3000), includes:Array(30).fill('文'.repeat(240)),
    tags:Array(12).fill('文'.repeat(80)),
  };
  const localizations = Object.fromEntries(['fa','es','de','ar','zh-cn','zh-tw'].map(locale => [locale,translation]));
  const data = {...translation,localizations};
  const draft = {data,revision:0};
  assert.ok(Buffer.byteLength(JSON.stringify(draft)) > 512 * 1024);
  const saved = await send(path,'PUT',draft);
  assert.equal(saved.status,200);
  assert.deepEqual(saved.result.item.draft.localizations,localizations);
  assert.equal((await send(path+'/publish','POST',{revision:1})).status,200);
  assert.equal(writes[0].data.body,translation.body);
  assert.deepEqual(writes[0].data.localizations,localizations);
  assert.equal((await send('/articles/too-large','PUT',{revision:0,data:{body:'a'.repeat(768 * 1024)}})).status,413);
  assert.equal((await send('/products/too-large','PUT',{revision:0,data:{body:'a'.repeat(256 * 1024)}})).status,413);
});

test('article publishing verifies and copies inline uploads across translations before releasing text', async t => {
  const first = 'c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png';
  const second = '11d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png';
  const example = '22d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png';
  const {send, writes, sqlite} = fixture(t);
  const path = '/articles/inline-media';
  const data = {...content, cover:'/media/' + first, gallery:['/media/' + second], galleryAlt:['Project handoff'],
    body:'![Caption](/media/' + first + ')\n\n```md\n![Example](/media/' + example + ')\n```',
    localizations:{fa:{title:'مثال', body:'![تصویر](/media/' + second + ')'}}};
  const saved = await send(path, 'PUT', {data, revision:0});
  assert.equal(saved.status,200);
  assert.deepEqual(articleUploads(saved.result.item.draft), ['/media/' + first, '/media/' + second]);
  assert.equal((await send(path + '/publish', 'POST', {revision:1})).status,409);
  assert.equal((await send(path)).result.item.pending,null);
  for (const id of [first,second]) {
    sqlite.prepare('INSERT INTO cms_media (id, name, mime, size, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, 'Fixture', 'image/png', 64, '2026-12-06');
  }
  assert.equal((await send(path + '/publish', 'POST', {revision:1})).status,200);
  const publicWrites = [];
  t.mock.method(globalThis,'fetch',async (url, options) => {
    publicWrites.push({path:new URL(url).pathname, bool:options.body instanceof ArrayBuffer, body:options.body});
    return Response.json({ok:true});
  });
  await publishToSite(writes[0], {CMS_PUBLISH_KEY:'test', MEDIA:{async get() {
    return {httpMetadata:{contentType:'image/png'}, arrayBuffer:async () => new ArrayBuffer(64)};
  }}});
  assert.deepEqual(publicWrites.map(write => write.path), ['/cms/media/' + first, '/cms/media/' + second, '/cms/content']);
  assert.ok(publicWrites[0].bool && publicWrites[1].bool);
  const published = JSON.parse(publicWrites[2].body).data;
  assert.equal(published.cover, '/cms/media/' + first);
  assert.deepEqual(published.gallery,['/cms/media/' + second]);
  assert.deepEqual(published.galleryAlt,['Project handoff']);
  assert.equal(published.body, data.body);
});

test('all five new structured components survive draft, publication and nested media release without modifying source draft', async t => {
  const first='c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png',second='11d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png';
  const {send,writes,sqlite}=fixture(t,{STUDIO_STRUCTURED_RELEASE:'staging',STUDIO_STAGING_ORIGIN:'https://fixture-public.example',SITE_ORIGIN:'https://fixture-public.example'}),path='/articles/structured-twenty';
  const newBlocks=[
    {id:'calc',type:'calculator',title:'Time saved',requests:100,minutes:20,adoption:75},
    {id:'annot',type:'annotation',title:'Screenshot',url:'/media/'+first,alt:'Workspace',caption:'Review stage',hotspots:[{x:25,y:40,text:'Human review'}]},
    {id:'gal',type:'gallery',title:'Views',images:[{url:'/media/'+first,alt:'First',caption:'First view'},{url:'/media/'+second,alt:'Second',caption:'Second view'}]},
    {id:'tabs',type:'tabs',title:'Compare',tabs:[{label:'Overview',text:'Overview text'},{label:'Details',text:'Details text'}]},
    {id:'arch',type:'architecture',title:'Flow',nodes:[{id:'one',label:'Input',x:10,y:15},{id:'two',label:'Review',x:80,y:70}],edges:[{from:'one',to:'two',label:'Validated data'}]}
  ];
  const data={...content,structuredBody:{version:1,blocks:newBlocks},localizations:{fa:{title:'مثال',structuredBody:{version:1,blocks:newBlocks.map(b=>({...b,title:'نمونه'}))}}}};
  // Invalid nested public media is rejected by both the shared and the private layer.
  const bad={...data,structuredBody:{version:1,blocks:[{...newBlocks[2],images:[{url:'/admin/private',alt:'x'}]}]}};
  assert.equal((await send(path,'PUT',{data:bad,revision:0})).status,400);
  const saved=await send(path,'PUT',{data,revision:0});assert.equal(saved.status,200);
  assert.equal(saved.result.item.draft.structuredBody.blocks.length,5);
  assert.deepEqual(articleUploads(saved.result.item.draft),['/media/'+first,'/media/'+second]);
  assert.equal((await send(path+'/publish','POST',{revision:1})).status,409);
  for(const id of [first,second])sqlite.prepare('INSERT INTO cms_media (id,name,mime,size,created_at) VALUES (?,?,?,?,?)').run(id,'Fixture','image/png',64,'2026-12-06');
  assert.equal((await send(path+'/publish','POST',{revision:1})).status,200);
  const publicWrites=[];
  t.mock.method(globalThis,'fetch',async(url,options)=>{publicWrites.push({path:new URL(url).pathname,body:options.body});return Response.json({ok:true})});
  await publishToSite(writes[0],{CMS_PUBLISH_KEY:'test',MEDIA:{async get(){return {httpMetadata:{contentType:'image/png'},arrayBuffer:async()=>new ArrayBuffer(64)}}}});
  assert.deepEqual(publicWrites.map(w=>w.path),['/cms/media/'+first,'/cms/media/'+second,'/cms/content']);
  const published=JSON.parse(publicWrites[2].body).data;
  for(const copy of [published,published.localizations.fa]){
   assert.equal(copy.structuredBody.blocks[1].url,'/cms/media/'+first);
   assert.deepEqual(copy.structuredBody.blocks[2].images.map(i=>i.url),['/cms/media/'+first,'/cms/media/'+second]);
   assert.equal(copy.structuredBody.blocks[0].requests,100);
   assert.equal(copy.structuredBody.blocks[3].tabs[1].text,'Details text');
   assert.equal(copy.structuredBody.blocks[4].edges[0].to,'two');
  }
  assert.equal(writes[0].data.structuredBody.blocks[1].url,'/media/'+first,'original draft stays private and unchanged');
});
