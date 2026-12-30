const assert = require('node:assert/strict');
const {timingSafeEqual} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {DatabaseSync} = require('node:sqlite');
const test = require('node:test');

test('site settings publish safe social links and keep the Kai key encrypted and private', async t => {
  const {default:worker} = await import('../cms-worker/index.mjs');
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync('cms-worker/drizzle/0005_site_settings.sql','utf8'));
  if (!crypto.subtle.timingSafeEqual) {
    Object.defineProperty(crypto.subtle,'timingSafeEqual',{value:(a,b)=>timingSafeEqual(Buffer.from(a),Buffer.from(b))});
  }
  const env = {
    SITE_ORIGIN:'https://yasin.example',
    CMS_PUBLISH_KEY:'publish-test-key-that-is-at-least-32-characters',
    KAI_CONFIG_KEY:'f1'.repeat(32),
    DB:{prepare(sql){
      const statement = db.prepare(sql);
      return {bind(...values){return {
        first:async()=>statement.get(...values),
        run:async()=>({meta:statement.run(...values)}),
      };}};
    }},
  };
  const origin = 'https://yasin.example';
  const admin = {authorization:'Bearer '+env.CMS_PUBLISH_KEY};
  const get = (path, headers) => worker.fetch(new Request(origin+path,{headers}),env);
  const post = (path, method, input, headers = {}) => worker.fetch(
    new Request(origin+path,{method,headers:{'content-type':'application/json',...headers},body:JSON.stringify(input)}),env);
  const socialAdmin = '/cms/site-settings/socials';
  const kaiAdmin = '/cms/site-settings/kai';
  assert.equal((await get(socialAdmin)).status,401);
  assert.equal((await get(kaiAdmin)).status,401);
  assert.deepEqual((await (await get('/cms/footer-socials')).json()).links,{github:'https://github.com/yasinsarveghad'});
  for (const bad of ['javascript:alert(1)','https://instagram.com.example/u','https://instagram.com@other.example/u']) {
    assert.equal((await post(socialAdmin,'PUT',{revision:0,links:{instagram:bad}},admin)).status,400);
  }
  const links = {instagram:'https://www.instagram.com/example-profile/',telegram:'https://t.me/example-profile'};
  assert.equal((await post(socialAdmin,'PUT',{revision:0,links},admin)).status,200);
  assert.equal((await post(socialAdmin,'PUT',{revision:0,links:{}},admin)).status,409);
  assert.deepEqual((await (await get('/cms/footer-socials')).json()).links,links);

  const fakeKey = 'sk-' + 'test1234fixture'.repeat(3);
  assert.deepEqual(await (await get('/cms/kai/status')).json(),{enabled:false,challengeRequired:false});
  assert.equal((await post(kaiAdmin,'PUT',{revision:0,apiKey:fakeKey,enabled:true})).status,401);
  const saved = await post(kaiAdmin,'PUT',{revision:0,apiKey:fakeKey,enabled:true},admin);
  assert.equal(saved.status,200);
  const state = await saved.json();
  assert.equal(state.hasKey,true);
  assert.equal(state.enabled,true);
  assert.ok(!JSON.stringify(state).includes(fakeKey));
  assert.ok(!db.prepare("SELECT data FROM cms_site_settings WHERE name='kai'").get().data.includes(fakeKey));
  assert.deepEqual(await (await get('/cms/kai/status')).json(),{enabled:false,challengeRequired:false});
  assert.equal((await post('/cms/kai/chat','POST',{message:'Hello',locale:'en-US'})).status,403);
  const provider = t.mock.method(globalThis,'fetch',async ()=>{throw Error('Legacy paid provider must not be used');});
  const reply = () => post('/cms/kai/chat','POST',{message:'Hello',locale:'en-US'},{origin,'cf-connecting-ip':'192.0.2.7'});
  assert.equal((await reply()).status,503);
  env.KAI_PUBLIC_ENABLED='true';
  let calls=0;
  env.KAI_CORE={ask:async input=>{calls++;assert.equal(input.language,'en');return {status:'grounded_fallback',reply:'Hi from Kai.',citations:[]};}};
  const results = await Promise.all(Array.from({length:7},reply));
  assert.equal(results.filter(result=>result.status===200).length,5);
  assert.equal(results.filter(result=>result.status===429).length,2);
  assert.equal((await results.find(result=>result.ok).json()).text,'Hi from Kai.');
  assert.equal(calls,5);
  assert.equal(provider.mock.callCount(),0);
  env.KAI_PUBLIC_ENABLED='false';
  assert.equal((await post(kaiAdmin,'PUT',{revision:1,enabled:false,removeKey:true},admin)).status,200);
  assert.equal((await reply()).status,503);
  assert.deepEqual(await (await get('/cms/kai/status')).json(),{enabled:false,challengeRequired:false});
});
