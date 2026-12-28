const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const source = readFileSync(process.env.HERO_SOURCE || path.join(__dirname, '..', 'kaviyan-concept', 'tecreate-hero.js'), 'utf8');

function fixture({compact = false, reduced = false} = {}) {
  function node(initial = {}) {
    return {
      style: {setProperty() {}}, dataset: {}, listeners: {}, attrs: {},
      classList: {add() {}, remove() {}, toggle() {}},
      setAttribute(n,v) { this.attrs[n] = v; }, getAttribute(n) { return this.attrs[n] ?? null; },
      removeAttribute(n) { delete this.attrs[n]; },
      addEventListener(n, f) { this.listeners[n] = f; }, click() { this.listeners.click(); },
      ...initial,
    };
  }
  const buttons = ['portraits', 'studio', 'plant'].map(preview => node({dataset:{preview}}));
  const scenes = buttons.map(button => node({dataset:{scene:button.dataset.preview},querySelector:()=>null}));
  const videoNode = scene => node({
    paused:true, dataset:{src:'video.mp4', mobileSrc:'video-mobile.mp4'},
    closest:()=>scene ? scenes[1] : null,
    set src(v) { this.attrs.src = v; },
    play() { this.paused = false; return Promise.resolve(); }, pause() { this.paused = true; }
  });
  const videos = [videoNode(true), videoNode(false), videoNode(false)];
  const playback = node({querySelector:()=>node()});
  const tray = node({querySelectorAll:()=>buttons});
  const copy = node();
  const hero = node({
    querySelector(sel) { return ({'.te-word':node(),'h1':node(),'.te-tray':tray,'.te-copy':copy,'.te-playback':playback})[sel]; },
    querySelectorAll(sel) { return sel === 'video' ? videos : scenes; },
    getBoundingClientRect(){return {top:0};}
  });
  const context = {
    document:{getElementById:()=>hero,documentElement:{lang:'en'},hidden:false,readyState:'complete',addEventListener(){}},
    window:{}, navigator:{},
    matchMedia:q=>({matches:q.includes('prefers-reduced-motion')?reduced:compact,addEventListener(){}}),
    MutationObserver:class{observe(){}},
    IntersectionObserver:class{constructor(f){this.callback=f;}observe(){this.callback([{isIntersecting:true}]);}},
    addEventListener(){}, innerHeight:800, requestIdleCallback:f=>f(), setTimeout:f=>f(),
  };
  context.window.requestIdleCallback = context.requestIdleCallback;
  vm.runInNewContext(source,context);
  return {buttons,videos,playback};
}
function state(f, playing) {
  assert.equal(f.playback.getAttribute('aria-pressed'), String(playing));
  assert.match(f.playback.getAttribute('aria-label'), playing ? /^Pause/ : /^Play/);
}
function paused(f) { assert.ok(f.videos.every(v=>v.paused)); }

test('compact scene selection starts only Studio; first control press pauses it without starting previews', () => {
  const f=fixture({compact:true});
  state(f,false); paused(f);
  f.buttons[1].click(); state(f,true);
  assert.equal(f.videos[0].paused,false);
  assert.ok(f.videos.slice(1).every(v=>v.paused&&!v.attrs.src));
  f.playback.click(); state(f,false); paused(f);
  assert.ok(f.videos.slice(1).every(v=>!v.attrs.src));
});
test('desktop paused before choosing Studio: first press pauses Studio again', () => {
  const f=fixture();
  state(f,true); assert.equal(f.videos[1].paused,false);
  f.playback.click(); state(f,false); paused(f);
  f.buttons[1].click(); state(f,true);
  assert.equal(f.videos[0].paused,false);
  f.playback.click(); state(f,false); paused(f);
});
test('reduced motion stays static on scene selection until explicit playback', () => {
  const f=fixture({compact:true,reduced:true});
  f.buttons[1].click(); state(f,false); paused(f);
  assert.ok(f.videos.every(v=>!v.attrs.src));
  f.playback.click(); state(f,true);
  assert.ok(f.videos.every(v=>!v.paused));
  f.playback.click(); state(f,false); paused(f);
});
test('switching from selected Studio to a still scene updates control without enabling previews', () => {
  const f=fixture({compact:true});
  f.buttons[1].click(); state(f,true);
  f.buttons[2].click(); state(f,false); paused(f);
  assert.ok(f.videos.slice(1).every(v=>!v.attrs.src));
});
