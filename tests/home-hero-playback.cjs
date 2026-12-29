const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const source = readFileSync(process.env.HERO_SOURCE || path.join(__dirname, '..', 'kaviyan-concept', 'tecreate-hero.js'), 'utf8');

function fixture({compact = false, reduced = false} = {}) {
  function node(initial = {}) {
    const classes = new Set(initial.classes || []);
    return {
      style: {setProperty() {}}, dataset: {}, listeners: {}, attrs: {},
      classList: {add(n) {classes.add(n);}, remove(n) {classes.delete(n);}, toggle(n,v) {if(v)classes.add(n);else classes.delete(n);}, contains(n) {return classes.has(n);}},
      setAttribute(n,v) { this.attrs[n] = v; }, getAttribute(n) { return this.attrs[n] ?? null; },
      removeAttribute(n) { delete this.attrs[n]; },
      addEventListener(n, f) { this.listeners[n] = f; }, click() { this.listeners.click(); },
      ...initial,
    };
  }
  const videoNode = () => { const video = node({
    paused:true, dataset:{src:'video.mp4', mobileSrc:'video-mobile.mp4',poster:'studio.webp'},
    play() { this.paused = false; this.listeners.playing?.(); return Promise.resolve(); },
    pause() { this.paused = true; this.listeners.pause?.(); }
  }); Object.defineProperty(video,'src',{set(v){this.attrs.src=v;}}); return video; };
  const sceneVideo = videoNode(), previewVideo = videoNode();
  const button = node({querySelector:()=>previewVideo});
  const portraits = node({classes:['is-active']}), scene = node({querySelector:()=>sceneVideo});
  const tray = node({querySelector:()=>button});
  const copy = node();
  const hero = node({
    querySelector(sel) { return ({'.te-word':node(),'h1':node(),'.te-tray':tray,'.te-copy':copy,'[data-scene="portraits"]':portraits,'[data-scene="studio"]':scene})[sel]; },
    getBoundingClientRect(){return {top:0};}
  });
  let observer;
  const document = {getElementById:()=>hero,documentElement:{lang:'en'},hidden:false,readyState:'complete',listeners:{},addEventListener(n,f){this.listeners[n]=f;}};
  const context = {
    document, window:{}, navigator:{},
    matchMedia:q=>({matches:q.includes('prefers-reduced-motion')?reduced:compact,addEventListener(){}}),
    MutationObserver:class{observe(){}},
    IntersectionObserver:class{constructor(f){observer=f;}observe(){observer([{isIntersecting:true}]);}},
    addEventListener(){}, innerHeight:800, requestIdleCallback:f=>f(), setTimeout:f=>f(),
  };
  context.window.requestIdleCallback = context.requestIdleCallback;
  context.window.IntersectionObserver = context.IntersectionObserver;
  vm.runInNewContext(source,context);
  return {button,sceneVideo,previewVideo,hero,scene,portraits,document,visible(v){observer([{isIntersecting:v}]);}};
}
function state(f, selected) {
  assert.equal(f.button.getAttribute('aria-pressed'), String(selected));
  assert.equal(f.button.getAttribute('aria-label'), 'Show the studio film');
  assert.equal(f.scene.classList.contains('is-active'), selected);
  assert.equal(f.portraits.classList.contains('is-active'), !selected);
}
test('compact tile selects Studio on first click and returns to portrait on next, no background preview', () => {
  const f=fixture({compact:true});
  state(f,false); assert.ok(f.sceneVideo.paused&&f.previewVideo.paused);
  f.button.click(); state(f,true);
  assert.equal(f.sceneVideo.paused,false); assert.equal(f.sceneVideo.attrs.src,'video-mobile.mp4');
  assert.equal(f.previewVideo.attrs.src,undefined);
  f.button.click(); state(f,false); assert.ok(f.sceneVideo.paused&&f.previewVideo.paused);
});
test('desktop original preview starts, tile switches to Studio, then stops all motion on return', () => {
  const f=fixture();
  state(f,false); assert.equal(f.previewVideo.paused,false);
  f.button.click(); state(f,true); assert.equal(f.sceneVideo.paused,false); assert.equal(f.previewVideo.paused,true);
  f.button.click(); state(f,false); assert.ok(f.sceneVideo.paused&&f.previewVideo.paused);
});
test('reduced motion is static until explicitly selecting the film, then toggles off', () => {
  const f=fixture({reduced:true});
  state(f,false); assert.ok(f.sceneVideo.paused&&f.previewVideo.paused);
  assert.equal(f.previewVideo.attrs.src,undefined);
  f.button.click(); state(f,true); assert.equal(f.sceneVideo.paused,false);
  f.button.click(); state(f,false); assert.ok(f.sceneVideo.paused&&f.previewVideo.paused);
});
test('Escape stops motion and returns to portraits; background visibility suspends and resumes selected film', () => {
  const f=fixture();
  f.hero.listeners.keydown({key:'Escape'}); assert.equal(f.previewVideo.paused,true);
  f.button.click(); state(f,true); assert.equal(f.sceneVideo.paused,false);
  f.visible(false); assert.ok(f.sceneVideo.paused&&f.previewVideo.paused);
  f.visible(true); assert.equal(f.sceneVideo.paused,false);
  f.document.hidden=true; f.document.listeners.visibilitychange(); assert.equal(f.sceneVideo.paused,true);
  f.document.hidden=false; f.document.listeners.visibilitychange(); assert.equal(f.sceneVideo.paused,false);
  f.hero.listeners.keydown({key:'Escape'}); state(f,false); assert.ok(f.sceneVideo.paused&&f.previewVideo.paused);
});
