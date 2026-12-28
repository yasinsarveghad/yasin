import test from 'node:test';import assert from 'node:assert/strict';import {dashboardAppearance} from './dashboard-appearance.mjs';
test('dashboard appearance overlay preserves authenticated workflows and only improves the intended public shell and editor assets',async()=>{
 const calls=[];const original={async fetch(req){const url=new URL(req.url);calls.push([url.pathname,req.method]);if(url.pathname.startsWith('/api/'))return new Response('denied',{status:401,headers:{'x-auth':'original'}});if(url.pathname==='/'||url.pathname==='/__studio/')return new Response('<head></head><nav aria-label="Customer operations"><button data-admin-nav="orders">Orders</button></nav><nav aria-label="Editorial content"></nav>',{headers:{'content-type':'text/html','content-security-policy':"default-src 'none'"}});return new Response('old',{headers:{'content-type':'text/css','x-content-type-options':'nosniff'}})}};
 const wrapped=dashboardAppearance(original,{shellCSS:'.dashboard{}',adminCSS:'.editor{}',articleBlocks:'export const renderer=1;'});
 const root='https://admin.helloyasin.com';
 const res=await wrapped.fetch(new Request(root+'/'),{},{});const html=await res.text();assert.match(html,/dashboard-shell\.css/);assert.match(html,/overview-operations-heading/);assert.match(html,/data-admin-nav="orders"/);assert.equal(res.headers.get('content-security-policy'),"default-src 'none'");
 assert.equal(await (await wrapped.fetch(new Request(root+'/dashboard-shell.css'),{},{})).text(),'.dashboard{}');
 assert.equal(await (await wrapped.fetch(new Request(root+'/__studio/assets/admin.css'),{},{})).text(),'.editor{}');
 assert.equal(await (await wrapped.fetch(new Request(root+'/__studio/assets/article-blocks.js'),{},{})).text(),'export const renderer=1;');
 const auth=await wrapped.fetch(new Request(root+'/api/content',{method:'POST',body:'test'}),{},{});assert.equal(auth.status,401);assert.equal(auth.headers.get('x-auth'),'original');
 assert.equal(await (await wrapped.fetch(new Request(root+'/sales/'),{},{})).text(),'old');
});
