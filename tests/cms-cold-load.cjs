const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(__dirname + '/../concept-02/cms-public.js','utf8');
const ok={ok:true,headers:new Map([['content-type','application/json']]),json:async()=>({items:[{kind:'articles',slug:'new-note',data:{title:'New'}}]})};
const fail=status=>({ok:false,status,headers:new Map()});
async function run(scenarios,count,loaded){
 const calls=[], events=[];
 const window={addEventListener(){},dispatchEvent(e){events.push(e.type)}};
 const document={documentElement:{lang:'en'},readyState:'complete'};
 const context={window,document,location:{pathname:'/journal/'},Event,AbortSignal:{timeout(ms){return ms}},fetch:async(url,options)=>{
   assert.equal(url,'/cms/content');assert.equal(options.credentials,'omit');calls.push(options.signal);
   const item=scenarios.shift();
   if(item instanceof Error)throw item;
   return item;
 }};
 vm.runInNewContext(source,context);
 await window.YasinCMS.ready;
 assert.equal(calls.length,count);assert.equal(calls[0],8000);
 if(count===2)assert.equal(calls[1],12000);
 assert.equal(window.YasinCMS.list('articles').length,loaded?1:0);
 assert.equal(events.length,loaded?1:0);
}
(async()=>{
 await run([ok],1,true);
 await run([new Error('timeout'),ok],2,true);
 await run([fail(503),ok],2,true);
 await run([fail(429),ok],2,true);
 await run([fail(408),ok],2,true);
 await run([fail(404)],1,false);
 await run([new Error('timeout'),new Error('timeout')],2,false);
 console.log('7 retry and offline fallback tests passed');
})().catch(error=>{console.error(error);process.exit(1)});
