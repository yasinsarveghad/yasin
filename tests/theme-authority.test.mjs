import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
function harness({saved, explicit, systemDark=false, storageThrows=false}={}) {
  const events=[], listeners=new Map(), classes=new Set(), state=new Map(), attrs=new Map();
  if(saved) state.set('yasin-portfolio-theme',saved);
  const button={setAttribute:(k,v)=>attrs.set(k,v),title:''};
  const context={
    URLSearchParams,location:{search:explicit?'?theme='+explicit:''}, matchMedia:()=>({matches:systemDark}),
    document:{documentElement:{dataset:{},style:{}},body:{classList:{contains:k=>classes.has(k),toggle(k,v){v?classes.add(k):classes.delete(k)},add:k=>classes.add(k),remove:k=>classes.delete(k)}},querySelectorAll:()=>[button],addEventListener:(k,fn)=>listeners.set(k,fn)},
    localStorage:{getItem(k){if(storageThrows)throw Error('denied');return state.get(k)||null},setItem(k,v){if(storageThrows)throw Error('denied');state.set(k,v)}},
    window:{PortfolioRegional:{language:'en',code:'en-US'},dispatchEvent:e=>events.push(e)},
    CustomEvent:class {constructor(type,init={}){this.type=type;this.detail=init.detail}},
    requestAnimationFrame:cb=>cb(),
  };
  return {context,events,listeners,classes,state,attrs,button};
}
for (const saved of ['dark','light']) test('shared persisted '+saved+' first reversal uses canonical state and emits only theme',()=>{
  const h=harness({saved}); runInNewContext(read('concept-02/shell-context.js'),h.context);
  const c=h.context, expected=saved==='dark'?'light':'dark';
  h.listeners.get('DOMContentLoaded')();
  assert.equal(h.attrs.get('aria-pressed'),String(saved==='dark'));
  assert.equal(c.window.PortfolioTheme.current,saved);
  assert.equal(c.document.documentElement.dataset.theme,saved);
  assert.equal(c.document.documentElement.style.colorScheme,saved);
  assert.equal(h.classes.has('dark'),saved==='dark');
  // Extract precisely the actual handler, exercising the keyboard/reduced-motion path.
  const script=read('concept-02/symbol-motion.js').replace(/\r\n/g,'\n');
  const start=script.indexOf('let themeAura='),end=script.indexOf('function stopSymbolMotion()',start);
  runInNewContext('const symbolMotionPreference={matches:true}; const symbolKeyboard=()=>true;\n'+script.slice(start,end)+'\nswitchTheme(document.querySelectorAll()[0]);',c);
  assert.equal(c.window.PortfolioTheme.current,expected);
  assert.equal(c.document.documentElement.dataset.theme,expected);
  assert.equal(c.document.documentElement.style.colorScheme,expected);
  assert.equal(h.classes.has('dark'),expected==='dark');
  assert.equal(h.state.get('yasin-portfolio-theme'),expected);
  assert.equal(h.attrs.get('aria-pressed'),String(expected==='dark'));
  assert.deepEqual(h.events.map(e=>e.type),['portfolio-theme-change','portfolio-context-change','portfolio-theme-change']);
  assert.equal(h.events.at(-1).detail,expected);
  assert.equal(h.classes.has('theme-instant'),false);
});
test('shared explicit theme takes precedence without re-rendering content on later change',()=>{
  const h=harness({saved:'light',explicit:'dark'}); runInNewContext(read('concept-02/shell-context.js'),h.context);
  assert.equal(h.context.window.PortfolioTheme.current,'dark');
  h.context.window.PortfolioTheme.set('light');
  assert.equal(h.events.filter(e=>e.type==='portfolio-context-change').length,1);
  assert.equal(h.state.get('yasin-portfolio-theme'),'light');
});
test('shared fallback initial system and denied storage remain coherent',()=>{
  for(const opts of [{systemDark:true},{storageThrows:true,explicit:'dark'}]){
    const h=harness(opts);runInNewContext(read('concept-02/shell-context.js'),h.context);
    assert.equal(h.context.window.PortfolioTheme.current,'dark');
    assert.equal(h.classes.has('dark'),true);
    h.context.window.PortfolioTheme.set('light');
    assert.equal(h.context.document.documentElement.dataset.theme,'light');
    assert.equal(h.classes.has('dark'),false);
  }
});
test('Home and Store keep controller and real body synchronized; shadow aura remains reachable',()=>{
  const home=read('kaviyan-concept/appearance.js'),store=read('concept-02/market-store-page.js'),shadow=read('kaviyan-concept/portfolio-nav.js');
  assert.match(home,/document\.body\.classList\.toggle\('dark', theme === 'dark'\)/);
  assert.match(store,/document\.body\.classList\.toggle\('dark', page\.dataset\.theme === 'dark'\)/);
  assert.match(shadow,/if\(controller\)controller\.set\(next\);/);
  assert.doesNotMatch(shadow,/PortfolioTheme\.set\([^\n]+\);return;/);
  assert.match(shadow,/window\.addEventListener\('portfolio-theme-change',syncTheme\)/);
  assert.match(shadow,/themeAura\.animate\(/);
});
