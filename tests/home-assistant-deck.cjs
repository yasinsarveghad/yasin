const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const source = fs.readFileSync(process.env.ASSISTANT_SOURCE || path.join(__dirname,'../concept-02/home-content.mjs'),'utf8');
const code = source.slice(source.indexOf('const assistantSelector = '), source.indexOf('function sync() {'));
assert.ok(code.includes('mountAssistantControls()'));
assert.ok(code.includes('#main #timeline [id^="chip-tile-"]'));
assert.ok(!code.includes('chip-fan') && !code.includes('hero-fan'));
function fixture() {
  const listeners = {window:{}, document:{}}, portals=[];
  class Element {
    constructor(id='') { this.id=id; this.attrs={}; this.style={}; this.isConnected=true; this.offsetWidth=160; this.offsetHeight=64; }
    setAttribute(k,v){this.attrs[k]=String(v);}
    hasAttribute(k){return k in this.attrs;}
    removeAttribute(k){delete this.attrs[k];}
    getAttribute(k){return this.attrs[k];}
    closest(){return this.tile || (this.id.startsWith('chip-tile-')?this:null);}
    querySelectorAll(){return [];}
    querySelector(){return {textContent:'Draft'};}
    matches(s){return s===':focus-visible'||this.tag==='a';}
    contains(e){return e===this||e===this.anchor;}
    getBoundingClientRect(){return {left:325,top:300,width:65,height:100,bottom:400};}
    cloneNode(){return new Element('copy');}
    append(e){this.child=e;}
    remove(){this.isConnected=false;const i=portals.indexOf(this);if(i>=0)portals.splice(i,1);}
  }
  const tile=new Element('chip-tile-3'), tip=new Element('chip-tip-3'), timeline=new Element('timeline');
  const anchor=new Element(''); anchor.tag='a'; anchor.tile=tile; anchor.attrs.href='/not-authorized'; anchor.attrs['data-home-destination']='/not-authorized'; tile.anchor=anchor;
  tile.querySelectorAll=()=>[anchor];
  tip.firstElementChild=new Element('original-content');
  const main={querySelector(selector){return selector==='#timeline'?timeline:tip;},querySelectorAll(){return [tile];}};
  const window={visualViewport:{width:390,height:844},addEventListener(k,cb){listeners.window[k]=cb;}};
  const document={documentElement:{clientWidth:390},body:{append(el){portals.push(el);}},createElement(){return new Element();},addEventListener(k,cb){listeners.document[k]=cb;}};
  vm.runInNewContext(code+'\nsyncAssistantTiles(); mountAssistantControls();',{
    Element,main,window,document,innerWidth:390,innerHeight:844,
    getComputedStyle:()=>({visibility:'visible'}),
    requestAnimationFrame:cb=>{cb();return 1;},
  });
  function event(scope,name,overrides={}) {
    const e={target:tile,pointerType:'touch',pointerId:1,clientX:359,clientY:350,preventDefault(){this.prevented=true;},stopImmediatePropagation(){this.stopped=true;},...overrides};
    listeners[scope][name]?.(e);return e;
  }
  return {tile,tip,timeline,anchor,portals,event};
}
test('assistant tiles expose existing localized labels, never fake links',()=>{
 const f=fixture();
 assert.equal(f.tile.getAttribute('role'),'button');
 assert.equal(f.tile.getAttribute('aria-label'),'Draft');
 assert.equal(f.tile.getAttribute('aria-describedby'),'chip-tip-3');
 assert.equal(f.tip.getAttribute('role'),'tooltip');
 assert.ok(f.timeline.hasAttribute('data-home-assistant-ready'));
 assert.ok(!f.anchor.hasAttribute('href'));
 assert.ok(!f.anchor.hasAttribute('data-home-destination'));
 const click=f.event('window','click',{target:f.anchor});
 assert.ok(click.prevented && click.stopped);
});
test('touch toggles a clamped information overlay without following a link',()=>{
 const f=fixture();
 f.event('window','pointerdown');f.event('window','pointerup');
 assert.equal(f.portals.length,1);
 assert.equal(f.portals[0].getAttribute('data-home-assistant-for'),'chip-tip-3');
 assert.equal(f.portals[0].getAttribute('data-home-assistant-open'),'touch');
 assert.equal(f.portals[0].style.left,'218px');
 assert.equal(f.portals[0].style.top,'226px');
 assert.ok(f.event('window','click').prevented);
 f.event('window','pointerdown');f.event('window','pointerup');assert.equal(f.portals.length,0);
 f.event('window','pointerdown');f.event('window','pointerup',{clientY:600});
 assert.equal(f.portals.length,0,'scroll gesture is not a tap');
 f.event('window','pointerdown');f.event('window','pointercancel');f.event('window','pointerup');
 assert.equal(f.portals.length,0,'cancelled pointer does not open tooltip');
});
test('mouse hover retains original offsets and keyboard opens/escapes information',()=>{
 const f=fixture();
 f.event('document','pointerover',{pointerType:'mouse',clientX:40,clientY:50,relatedTarget:null});
 assert.equal(f.portals.length,1);
 assert.equal(f.portals[0].style.left,'56px');
 assert.equal(f.portals[0].style.top,'70px');
 assert.ok(f.event('window','click',{pointerType:'mouse'}).prevented);
 f.event('document','pointerout',{relatedTarget:null});
 assert.equal(f.portals.length,0);
 f.event('document','focusin');
 assert.equal(f.portals.length,1);
 assert.ok(f.event('window','keydown',{key:'Enter'}).prevented);
 assert.equal(f.portals.length,1);
 f.event('window','keydown',{key:'Escape'});
 assert.equal(f.portals.length,0);
});

test('hero fan and unrelated clicks remain untouched',()=>{
 const f=fixture();
 const fan={id:'chip-fan-3'};
 const click=f.event('window','click',{target:fan});
 assert.ok(!click.prevented && !click.stopped);
});
