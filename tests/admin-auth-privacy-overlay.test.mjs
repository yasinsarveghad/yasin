import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {adminAuthPrivacy,patchAdminScript} from '../hosting/cloudflare/admin-auth-privacy-overlay.mjs';

const origin='https://admin.helloyasin.com';
const script=readFileSync(new URL('../dashboard/ui/admin.js',import.meta.url),'utf8');
function legacy(source) {
  return source
    .replace("if (preserveUnsaved && session.mode === 'login' && state.mode === 'admin' && state.ownerEmail && state.editor?.dirty) {",
      "if (preserveUnsaved && session.mode === 'login' && email && email === state.ownerEmail && state.editor?.dirty) {")
    .replace("expiredEditor = {email:state.ownerEmail,kind:state.kind,editor:", "expiredEditor = {email,kind:state.kind,editor:")
    .replace("if (session.mode !== 'login' || !preserveUnsaved) expiredEditor = undefined;",
      "if (session.mode !== 'login' || expiredEditor?.email !== email) expiredEditor = undefined;");
}

test('live compatibility boundary patches exact legacy admin assets and accepts already-fixed source',()=>{
  assert.equal(patchAdminScript(legacy(script)),script);
  assert.equal(patchAdminScript(script),script);
  assert.throws(()=>patchAdminScript('unexpected asset'));
});

test('login session omits identity but admin and setup responses and headers stay intact',async()=>{
  let body={mode:'login',email:'owner@example.test'};
  const original={fetch:async()=>Response.json(body,{headers:{'content-security-policy':"default-src 'none'",etag:'old'}})};
  const worker=adminAuthPrivacy(original);
  let result=await worker.fetch(new Request(origin+'/api/session'));
  assert.deepEqual(await result.json(),{mode:'login'});
  assert.equal(result.headers.get('cache-control'),'private, no-store');
  assert.equal(result.headers.get('etag'),null);
  assert.equal(result.headers.get('content-security-policy'),"default-src 'none'");
  for (body of [{mode:'admin',email:'owner@example.test'},{mode:'setup',setupCodeRequired:true}]) {
    result=await worker.fetch(new Request(origin+'/api/session'));
    assert.deepEqual(await result.json(),body);
    assert.equal(result.headers.get('etag'),'old');
  }
});

test('all non-target routes and original errors are passed through without access changes',async()=>{
  const untouched=new Response('unchanged',{status:401});
  const original={fetch:async()=>untouched,scheduled:()=>{}};
  const worker=adminAuthPrivacy(original);
  assert.equal(worker.scheduled,original.scheduled);
  for (const [url,method] of [['/api/content','GET'],['/api/operations','GET'],['/api/password','POST'],['/api/session','POST'],['/api/health','GET'],['/__studio/assets/articles.js','GET'],['/api/session','HEAD'],['/admin.js','POST']]) {
    assert.equal(await worker.fetch(new Request(origin+url,{method})),untouched);
  }
  assert.equal(await worker.fetch(new Request(origin+'/api/session')),untouched);
  assert.equal(await worker.fetch(new Request(origin+'/__studio/assets/admin.js')),untouched);
});

test('admin asset patch retains security headers, drops stale cache validators, fails closed on drift',async()=>{
  let body=legacy(script);
  const original={fetch:async()=>new Response(body,{headers:{'content-type':'application/javascript','content-security-policy':"default-src 'none'",etag:'old','last-modified':'old'}})};
  const worker=adminAuthPrivacy(original);
  for (const path of ['/__studio/assets/admin.js','/admin.js']) {
    let result=await worker.fetch(new Request(origin+path+'?v=20'));
    assert.equal(await result.text(),script);
    assert.equal(result.headers.get('etag'),null);
    assert.equal(result.headers.get('last-modified'),null);
    assert.equal(result.headers.get('cache-control'),'private, no-store');
    assert.equal(result.headers.get('content-security-policy'),"default-src 'none'");
    result=await worker.fetch(new Request(origin+path,{method:'HEAD'}));
    assert.equal(await result.text(),'');
    assert.equal(result.headers.get('etag'),null);
    assert.equal(result.headers.get('cache-control'),'private, no-store');
  }
  body='unexpected';
  for (const path of ['/__studio/assets/admin.js','/admin.js']) {
    const result=await worker.fetch(new Request(origin+path));
    assert.equal(result.status,503);
  }
});
