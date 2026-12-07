import assert from 'node:assert/strict';
import test from 'node:test';
import {operationsRoute} from '../worker/operations.mjs';

const admin = 'https://owner-admin.example';
const publicSite = 'https://yasin.titanaraino.chatgpt.site';

test('private operations bridge scopes requests and preserves failures without exposing credentials', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const calls = [];
  const env = {CMS_PUBLISH_KEY:'fixture-key-only'};
  globalThis.fetch = async (url, options) => {
    calls.push({url,options});
    return Response.json({items:[{reference:'REQ-1'}],nextCursor:null});
  };
  const call = (path, init) => {
    const url = new URL(path,admin);
    return operationsRoute(new Request(url,init),env,url);
  };
  const response = await call('/api/operations?kind=service&unknown=bad&limit=10');
  assert.equal(response.headers.get('cache-control'),'private, no-store');
  assert.deepEqual(await response.json(),{items:[{reference:'REQ-1'}],nextCursor:null});
  assert.equal(calls[0].url.href,publicSite+'/cms/operations?kind=service&limit=10');
  assert.equal(calls[0].options.headers.authorization,'Bearer fixture-key-only');
  assert.equal(calls[0].options.redirect,'error');
  assert.equal(await call('/api/operations/a/b'),null);
  await assert.rejects(call('/api/operations/settings',{method:'PUT',headers:{origin:'https://other.example','content-type':'application/json'},body:'{}'}),{status:403});
  assert.equal(calls.length,1);
  const growth = await call('/api/operations/growth?days=90&q=cannot-forward');
  assert.equal(growth.headers.get('cache-control'),'private, no-store');
  assert.equal(calls[1].url.href,publicSite+'/cms/operations/growth?days=90');
  await assert.rejects(call('/api/operations/growth',{method:'POST',headers:{origin:admin}}),{status:405});
  assert.equal(calls.length,2);
  env.SITE_ORIGIN = 'https://portfolio.example';
  assert.equal((await call('/api/operations')).status,200);
  assert.equal(calls[2].url.href,env.SITE_ORIGIN+'/cms/operations');
  globalThis.fetch = async () => Response.json({error:'Conflict'},{status:409});
  const changed = await call('/api/operations/v1',{method:'PATCH',headers:{origin:admin,'content-type':'application/json'},body:'{"revision":1,"status":"reviewing"}'});
  assert.deepEqual(await changed.json(),{error:'Conflict'});
  assert.equal(changed.status,409);
  globalThis.fetch = async () => new Response('Unauthorized',{status:401});
  await assert.rejects(call('/api/operations'),{status:502});
});
