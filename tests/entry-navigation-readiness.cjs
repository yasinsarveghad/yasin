const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'concept-02/entry-navigation.mjs'),'utf8');
const gate=source.slice(source.indexOf('function waitForEntryStyles('),source.indexOf('export function mountEntryNavigation('));
assert.ok(gate.startsWith('function waitForEntryStyles'));

function fixture({overlay=true,earlySheet=false,ready=false,callback=true}={}){
  let now=0,id=0,position=ready?(overlay?'absolute':'sticky'):'static',display=ready?'grid':'block',ink=ready?'#171719':'';
  const timers=new Map(),events=new Map(),trace=[];
  const styles={sheet:earlySheet?{}:null,addEventListener(k,f){(events.get(k)||events.set(k,new Set()).get(k)).add(f)},removeEventListener(k,f){events.get(k)?.delete(f)}};
  const nav={},header={classList:{contains:k=>overlay&&k==='entry-navigation-overlay'},querySelector:k=>{assert.equal(k,'nav');return nav;}};
  const sandbox={getComputedStyle(node){return node===header?{position,getPropertyValue:k=>{assert.equal(k,'--entry-ink');return ink;}}:{display}},setTimeout(f,ms){const t=++id;timers.set(t,{f,due:now+ms});return t;},clearTimeout(t){timers.delete(t)}};
  vm.createContext(sandbox);vm.runInContext(gate,sandbox);
  sandbox.waitForEntryStyles({styles,header,reveal:()=>trace.push(['reveal',now]),onStyleError:callback?()=>trace.push(['fallback',now]):undefined});
  return {trace,styles,timers,events,css({pos=overlay?'absolute':'sticky',navDisplay='grid',token='#171719'}={}){position=pos;display=navDisplay;ink=token;},emit(k){for(const f of [...events.get(k)||[]])f();},advance(ms){const end=now+ms;while(true){const next=[...timers].filter(x=>x[1].due<=end).sort((a,b)=>a[1].due-b[1].due||a[0]-b[0])[0];if(!next)break;timers.delete(next[0]);now=next[1].due;next[1].f();}now=end;}};
}
test('Home overlay reveals immediately only when computed CSS is already applied',()=>{
  const f=fixture({ready:true,earlySheet:true});assert.deepEqual(f.trace,[['reveal',0]]);assert.equal(f.timers.size,0);assert.equal(f.events.get('load').size,0);
});
test('non-Home sticky layout is not accepted by the Home-only helper',()=>{
  const f=fixture({overlay:false,ready:true,earlySheet:true});f.advance(1000);assert.deepEqual(f.trace,[['fallback',1000]]);
});
test('truthy CSSOM sheet cannot reveal an unstyled or partially styled header',()=>{
  const f=fixture({earlySheet:true});f.advance(200);assert.deepEqual(f.trace,[]);
  f.css({navDisplay:'block'});f.advance(100);assert.deepEqual(f.trace,[]);
  f.css({token:''});f.advance(100);assert.deepEqual(f.trace,[]);
  f.css();f.advance(50);assert.deepEqual(f.trace,[['reveal',450]]);f.emit('load');f.advance(3000);assert.deepEqual(f.trace,[['reveal',450]]);
});
test('load event before imports finish does not reveal; bounded polling recovers',()=>{
  const f=fixture();f.advance(300);f.styles.sheet={};f.emit('load');f.advance(200);assert.deepEqual(f.trace,[]);
  f.css();f.advance(50);assert.deepEqual(f.trace,[['reveal',550]]);
});
test('fallback remains active on slow CSS and late successful load recovers once',()=>{
  const f=fixture();f.advance(1000);assert.deepEqual(f.trace,[['fallback',1000]]);f.advance(5000);
  f.css();f.emit('load');assert.deepEqual(f.trace,[['fallback',1000],['reveal',6000]]);f.emit('load');f.emit('error');f.advance(2000);assert.equal(f.trace.length,2);
});
test('load error before or after fallback does not reveal unstyled or duplicate callback',()=>{
  const f=fixture({earlySheet:true});f.advance(200);f.emit('error');f.css();f.emit('load');f.advance(3000);assert.deepEqual(f.trace,[['fallback',200]]);assert.equal(f.timers.size,0);
  const late=fixture();late.advance(1000);late.emit('error');late.advance(3000);assert.deepEqual(late.trace,[['fallback',1000]]);
});
test('Home without fallback callback keeps native navigation and no hanging timers on error',()=>{
  const f=fixture({callback:false,earlySheet:true});f.advance(200);f.emit('error');f.advance(3000);assert.deepEqual(f.trace,[]);assert.equal(f.timers.size,0);
});
test('polling is bounded if CSS never applies; incorrect overlay/sticky position cannot reveal',()=>{
  const f=fixture({earlySheet:true});f.css({pos:'sticky'});f.advance(5000);assert.deepEqual(f.trace,[['fallback',1000]]);assert.equal(f.timers.size,0);
});
test('source and generated module identical; hide before insertion and only unhide after verified CSS',()=>{
  assert.equal(source,fs.readFileSync(path.join(root,'dist/concept-02/entry-navigation.mjs'),'utf8'));
  const mount=source.slice(source.indexOf('export function mountEntryNavigation('));
  assert.ok(mount.indexOf("header.style.display = 'none'")<mount.indexOf('document.body.prepend(header)'));
  assert.match(mount,/const reveal = \(\) => \{[\s\S]*?document\.body\.classList\.add\('entry-navigation-ready'\);[\s\S]*?header\.hidden = false;\s*if \(homeOverlay\) header\.style\.removeProperty\('display'\);[\s\S]*?onReady\?\.\(\);/);
  assert.match(mount,/if \(homeOverlay\) waitForEntryStyles\(\{styles, header, reveal, onStyleError\}\);\s*else if \(styles\.sheet\) reveal\(\);/);
  assert.match(mount,/if \(homeOverlay\) header\.style\.display = 'none';/);
});
