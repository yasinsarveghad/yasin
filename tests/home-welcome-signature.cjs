const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const root = path.resolve(__dirname, '..');
const full = fs.readFileSync(path.join(root,'kaviyan-concept/tecreate-hero.js'),'utf8');
const welcome = full.slice(full.indexOf('/* Welcome signature restored'));
assert.ok(welcome.includes('authentic 3d27035b'));

function fixture(options={}) {
 const {pathname='/en-us/', session=new Map(), reduced=false, saveData=false,
   visibility='visible', storageDenied=false, stylesheetAllowed=true,
   scrollY=0, hasHero=true}=options;
 const documentListeners=new Map(), windowListeners=new Map(), motionListeners=new Map(), timeouts=new Map();
 let timer=0, style=null, curtain=null;
 function node(tag) {
   const classes=new Set(), attrs={};
   return {tag,attrs,className:'',innerHTML:'',textContent:'',classList:{add:x=>classes.add(x),contains:x=>classes.has(x)},
    setAttribute(k,v){attrs[k]=v;},remove(){if(tag==='style')style=null;else curtain=null;},sheet:tag==='style'&&stylesheetAllowed?{}:null};
 }
 const preference={matches:reduced,addEventListener(k,fn){motionListeners.set(k,fn);},removeEventListener(k){motionListeners.delete(k);}};
 const document={visibilityState:visibility,head:{append(n){style=n;}},body:{prepend(n){curtain=n;}},
  getElementById:()=>hasHero?{}:null,querySelector:()=>curtain,createElement:node,
  addEventListener(k,fn){documentListeners.set(k,fn);},removeEventListener(k){documentListeners.delete(k);}};
 const win={location:{pathname},scrollY,sessionStorage:{getItem(k){if(storageDenied)throw Error('disabled');return session.get(k)||null;},setItem(k,v){if(storageDenied)throw Error('disabled');session.set(k,v);}},
  addEventListener(k,fn){windowListeners.set(k,fn);},removeEventListener(k){windowListeners.delete(k);}};
 const execute=()=>vm.runInNewContext(welcome,{document,window:win,navigator:{connection:{saveData}},
   matchMedia:()=>preference,setTimeout(fn,delay){timeouts.set(++timer,{fn,delay});return timer;},clearTimeout(id){timeouts.delete(id);}});
 execute();
 function advance(delay){for(const [id,task] of [...timeouts])if(task.delay===delay){timeouts.delete(id);task.fn();}}
 return {session,document,preference,documentListeners,windowListeners,motionListeners,timeouts,execute,advance,
   get style(){return style;},get curtain(){return curtain;}};
}
const key='yasin-welcome-signature-session-v1';
test('authentic signature restored byte-for-byte, original animation preserved, no interactions/scroll blocked',()=>{
 const f=fixture();
 assert.equal(f.curtain.attrs['aria-hidden'],'true');
 assert.equal(createHash('sha256').update(f.curtain.innerHTML).digest('hex'),'6d4b73ce707013d668b82f82571c4199fb8ab391887f0b38eef7a000e8ba7b55');
 assert.equal((f.curtain.innerHTML.match(/<path /g)||[]).length,4);
 assert.match(f.style.textContent,/pointer-events: none/);
 assert.match(f.style.textContent,/z-index: 20005/);
 assert.match(f.style.textContent,/width: min\(76vw, 570px\)/);
 assert.match(f.style.textContent,/body\.dark \.welcome-curtain/);
 assert.doesNotMatch(welcome,/preventDefault\(|stopPropagation\(|stopImmediatePropagation\(|overflow: hidden|window\.localStorage/);
 assert.equal(f.session.get(key),'1');
 f.advance(2640);
 assert.equal(f.curtain.classList.contains('is-leaving'),true);
 f.advance(650);
 assert.equal(f.curtain,null);
 assert.equal(f.style,null);
 assert.equal(f.documentListeners.size,0);
 assert.equal(f.windowListeners.size,0);
});
test('each new session starts once, repeat execution and reload in same session cannot replay',()=>{
 const f=fixture();
 f.execute();
 assert.equal(f.curtain.attrs['aria-hidden'],'true');
 f.advance(2640);f.advance(650);
 f.execute();
 assert.equal(f.curtain,null);
 assert.equal(fixture({session:f.session}).curtain,null);
 assert.ok(fixture({session:new Map()}).curtain);
});
test('non-Home route or missing hero is untouched, all regional Home paths work',()=>{
 for(const pathname of ['/en-us/services/','/en-us/journal/','/contact/','/en-us/templates/product/','/something/'])assert.equal(fixture({pathname}).curtain,null);
 assert.equal(fixture({hasHero:false}).curtain,null);
 for(const pathname of ['/','/en-us/','/fa-ir/','/ar-ae/','/de-de/','/zh-cn/','/en-us'])assert.ok(fixture({pathname}).curtain,pathname);
});
test('reduced motion, save-data and storage denial fail safe; CSS blocking adds no unstyled content',()=>{
 for (const options of [{reduced:true},{saveData:true},{storageDenied:true},{stylesheetAllowed:false},{scrollY:80}]) {
  const f=fixture(options); assert.equal(f.curtain,null); assert.equal(f.style,null); assert.equal(f.timeouts.size,0);
 }
});
test('hidden document does not run until visible; switching reduced-motion removes immediately',()=>{
 const f=fixture({visibility:'hidden'}); assert.equal(f.curtain,null);
 f.document.visibilityState='visible';f.documentListeners.get('visibilitychange')();assert.ok(f.curtain);
 f.preference.matches=true;f.motionListeners.get('change')();
 assert.equal(f.curtain,null);assert.equal(f.style,null);assert.equal(f.timeouts.size,0);
});
test('first pointer/key/scroll interaction or pagehide dismisses without consuming the event',()=>{
 for(const type of ['pointerdown','keydown','wheel','touchstart']) {
  const f=fixture(); let intercepted=false;
  f.documentListeners.get(type)({preventDefault(){intercepted=true;},stopImmediatePropagation(){intercepted=true;}});
  assert.equal(intercepted,false);
  assert.equal(f.curtain.classList.contains('is-leaving'),true);
  f.advance(650);assert.equal(f.curtain,null);
 }
 const f=fixture(); f.windowListeners.get('pagehide')();assert.equal(f.curtain,null);assert.equal(f.style,null);assert.equal(f.timeouts.size,0);
});
test('deployment copy exactly mirrors and all 20 localized Home entry points already load the restored asset',()=>{
 assert.equal(fs.readFileSync(path.join(root,'dist/kaviyan-concept/tecreate-hero.js'),'utf8'),full);
 const paths=fs.readdirSync(path.join(root,'dist'),{withFileTypes:true}).filter(dir=>dir.isDirectory()&&/^[a-z]{2}-[a-z]{2}$/.test(dir.name));
 assert.equal(paths.length,20);
 for(const dir of paths){
  const html=fs.readFileSync(path.join(root,'dist',dir.name,'index.html'),'utf8');
  assert.match(html,/<base href="\/kaviyan-concept\/"/);
  assert.equal((html.match(/<script defer src="tecreate-hero\.js\?/g)||[]).length,1,dir.name);
 }
});
