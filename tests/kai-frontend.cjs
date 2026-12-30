const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../concept-02/companion.js'),'utf8');
function helpers(initialHistory=[],fetchImpl){
  const context=vm.createContext({URL,AbortController,setTimeout,clearTimeout,fetch:fetchImpl,history:initialHistory,MAX_HISTORY:6,MAX_HISTORY_CHARS:2000,MAX_REPLY:4000,locale:()=> 'en-US',statusPromise:undefined});
  const utility=source.slice(source.indexOf('const charCount='),source.indexOf('function syncReplyMode'));
  const body=source.slice(source.indexOf('function safeCitation'),source.indexOf('const inviteKey='));
  vm.runInContext(utility+body,context);
  return context;
}
test('Kai keeps approved shell, local mascot and same-origin gateway only',()=>{
  assert.doesNotThrow(()=>new vm.Script(source));
  assert.match(source,/id="companion-panel" role="dialog"/);
  assert.match(source,/CloudCompanions/);
  assert.match(source,/fetch\('\/api\/kai\/chat'/);
  assert.match(source,/fetch\('\/api\/kai\/status'/);
  assert.doesNotMatch(source,/\/cms\/kai|OpenRouter|api\.openai\.com|serviceResponse\(|categoryResponse\(/);
});
test('Kai does not persist conversation or inject model HTML',()=>{
  assert.match(source,/sessionStorage\.removeItem\(key\)/);
  assert.doesNotMatch(source,/sessionStorage\.setItem\(history|localStorage|innerHTML\s*=\s*(text|reply|data|answer)/);
  assert.match(source,/bubble\.textContent=text/);
  assert.match(source,/link\.textContent=source\.title/);
  assert.match(source,/link\.href='\/privacy\/'/);
});
test('safe citation accepts known public site paths only',()=>{
  const {safeCitation}=helpers();
  for(const url of ['https://helloyasin.com/en-us/services/','/en-us/templates/product/?item=framer-manufact','https://helloyasin.com/en-us/journal/start-with-the-process/','https://helloyasin.com/en-us/'])assert.ok(safeCitation({title:'Public page',url}),url);
  for(const url of ['https://helloyasin.com.evil.test/en-us/services/','//evil.test','javascript:alert(1)','https://evil@helloyasin.com/en-us/work/','https://helloyasin.com/api/kai/chat','https://helloyasin.com/en-us/admin/','https://helloyasin.com/en-us/work/?next=https://evil.test','https://helloyasin.com/en-us/templates/product/?item=a&item=b','https://helloyasin.com:8080/en-us/work/'])assert.equal(safeCitation({title:'Bad',url}),null,url);
});
test('history contains at most six completed messages and 2000 Unicode characters',()=>{
  const turns=Array.from({length:5},(_,i)=>[{role:'user',text:'hi '+i},{role:'assistant',text:'x'.repeat(1500)}]).flat();
  const out=helpers(turns).boundedHistory();
  assert.ok(out.length<=6&&out.length%2===0);assert.ok(out.reduce((s,x)=>s+Array.from(x.content).length,0)<=2000);
  assert.equal(out.at(-2).content,'hi 4');
});
function response(status,data){return {ok:status>=200&&status<300,status,headers:{get:k=>k==='content-type'?'application/json':null},json:async()=>data,text:async()=>JSON.stringify(data)};}
test('live reply validates gateway success and safe sources',async()=>{
  const requests=[];const env=helpers([],async(url,opts)=>{requests.push([url,opts]);return url.endsWith('/status')?response(200,{enabled:true,challengeRequired:false}):response(200,{ok:true,status:'answered',reply:'<b>Keep as literal text</b>',citations:[{title:'Work',url:'/en-us/work/'},{title:'Unsafe',url:'https://evil.test/'}]});});
  const out=await env.liveReply('Hello',new AbortController());
  assert.equal(out.text,'<b>Keep as literal text</b>');assert.equal(out.citations.length,1);
  assert.equal(requests[1][0],'/api/kai/chat');assert.equal(requests[1][1].credentials,'omit');assert.equal(requests[1][1].cache,'no-store');assert.deepEqual(JSON.parse(requests[1][1].body),{message:'Hello',language:'en-US',history:[]});
});
test('unavailable or verification-required gateway never triggers paid chat request',async()=>{
  for(const status of [{enabled:false},{enabled:true,challengeRequired:true}]){
    let calls=0;const env=helpers([],async()=>{calls++;return response(200,status);});
    assert.equal((await env.liveReply('Hi',new AbortController())).error,status.challengeRequired?'verification':'unavailable');assert.equal(calls,1);
  }
});
test('rate limit, invalid and malformed replies stay honest without fallback fabrication',async()=>{
  for(const [status,data,expected] of [[429,{status:'limited',retryAfter:7},'limited'],[400,{status:'invalid'},'invalid'],[503,{ok:false},'unavailable'],[200,{ok:true,status:'answered',reply:[]},'unavailable']]){
    const env=helpers([],async(url)=>url.endsWith('/status')?response(200,{enabled:true}):response(status,data));const result=await env.liveReply('Hi',new AbortController());assert.equal(result.error,expected);if(status===429)assert.equal(result.retryAfter,7);
  }
});
test('abort/reset/close and explicit contextual entry points retain local UI behavior',()=>{
  assert.match(source,/activeReply=undefined;attempt\.controller\.abort\(\)/);
  assert.match(source,/abortPending\(\);abortAction\(\);\s*const target=returnFocus/);
  assert.match(source,/history=\[\];transcript=\[\];failed=undefined;lastReplyStatus=undefined;lastReplyLanguage=undefined;renderHistory/);
  assert.match(source,/openService\(service, trigger\)/);assert.match(source,/openCategory\(category, trigger\)/);
  assert.match(source,/if\(charCount\(text\)>MAX_MESSAGE\)/);
  assert.match(source,/controller\.abort\(\)/);assert.match(source,/pagehide/);
});

test('Kai keeps local guidance explicit once, not repeated per message; validates single-turn segments',async()=>{
  assert.doesNotMatch(source,/mode\.textContent=citations|row\.append\(mode\)/);
  assert.match(source,/lastReplyStatus==='grounded_fallback'\?label\[1\]:label\[0\]/);
  assert.match(source,/YS AI assistant/);
  assert.match(source,/Your messages aren’t sent to external AI providers/);
  assert.match(source,/previousBubble\.textContent=part/);
  assert.match(source,/message\('assistant',answer\.text,answer\.citations,true,answer\.status,acceptCards\(answer\.cards\),answer\.segments,answer\.language\)/);
  const env=helpers([],async(url)=>url.endsWith('/status')?response(200,{enabled:true}):response(200,{ok:true,status:'guided',reply:'Hi!\n\nWhat should your agent do?',segments:['Hi!','What should your agent do?'],language:'en',citations:[]}));
  const r=await env.liveReply('Hi',new AbortController());
  assert.equal(r.status,'guided');assert.equal(r.segments.length,2);assert.equal(r.language,'en');
  for(const segments of [['forged','body'],['Hi!','What should your agent do?','extra'],['a'.repeat(321),'b']])assert.equal(env.safeSegments(segments,'Hi!\n\nWhat should your agent do?').length,0);
});
