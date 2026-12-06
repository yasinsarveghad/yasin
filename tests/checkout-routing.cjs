const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const original=fs.readFileSync('concept-02/aspectly-checkout.js','utf8');
function load(search,hash,session=null,slug='aspectly-pro',saved=new Map()){
 const handlers={}; const location={search,hash,pathname:'/templates/'+slug+'/checkout/',href:'https://example.com/templates/'+slug+'/checkout/'+search+hash};
 function set(url){const u=new URL(url,location.href);Object.assign(location,{search:u.search,hash:u.hash,href:u.href});}
 const context={URL,URLSearchParams,location,history:{replaceState:(_,__,url)=>set(url),pushState:(_,__,url)=>set(url)},sessionStorage:{getItem:()=>session?JSON.stringify(session):null,setItem:(key,value)=>{context.savedDraft=JSON.parse(value)}},localStorage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)},window:{},document:{documentElement:{lang:'en'},addEventListener:(name,fn)=>{(handlers[name]??=[]).push(fn)}},console};
 const code=original.replace('  function show(next) {','  function originalShow(next) {').replace('  window.AspectlyCheckout=', '  function show(next){ window.result={step:next,path:state.path}; }\n  window.test={restoreStage,navigate,state,save};\n  window.AspectlyCheckout=');
 vm.runInNewContext(code,context);context.window.test.restoreStage();return {context,location,handlers,result:context.window.result};
}
const tests=[['fresh checkout opens updated brand flow','','',null,'brand','brand'],['implicit legacy self draft does not override updated flow','','',{path:'self'},'brand','brand'],['explicit self choice is preserved','','',{path:'self',setupChoice:true},'self','self'],['explicit brand query beats stale self hash','?setup=brand','#self',null,'brand','brand'],['explicit self query beats stale brand hash','?setup=self','#brand',null,'self','self'],['explicit brand review in fresh tab','?setup=brand','#review',null,'review','brand'],['explicit self review beats stale brand draft','?setup=self','#review',{path:'brand'},'review','self'],['legacy brand entry','','#brand',null,'brand','brand'],['legacy self entry','','#self',null,'self','self'],['existing brand draft','','#review',{path:'brand'},'review','brand']];
let failed=0;for(const [name,search,hash,session,step,path] of tests){const r=load(search,hash,session);try{assert.equal(r.result.step,step);assert.equal(r.result.path,path);console.log('PASS',name);}catch(e){failed++;console.log('FAIL',name,'actual',r.result,'expected',{step,path});}}
if(!failed){const r=load('?setup=brand','#brand');r.context.window.test.navigate('review');assert.equal(new URLSearchParams(r.location.search).get('setup'),'brand');assert.equal(r.location.hash,'#review');console.log('PASS navigation keeps setup in URL');}
const paymentDraft={email:'buyer@example.test',brandName:'Site brand',brandUrl:'https://example.test/site'};
assert.equal(load('?setup=brand','#payment',paymentDraft).result.step,'payment');
assert.equal(load('?setup=brand','#payment',{...paymentDraft,brandName:' '}).result.step,'brand');
assert.equal(load('?setup=brand','#payment',{...paymentDraft,email:'buyer@example'}).result.step,'brand');
assert.equal(load('?setup=brand','#payment',{...paymentDraft,brandUrl:'https://user:pass@example.test'}).result.step,'brand');
assert.equal(load('?setup=self','#payment',{email:paymentDraft.email}).result.step,'payment');
assert.equal(load('?setup=self','#payment',{email:'buyer@example'}).result.step,'review');
console.log('PASS restored payment deep links validate the selected setup before taking requests.');
assert.ok(fs.readFileSync('concept-02/store.js','utf8').includes('href="${href}#choose-license" class="market-card-buy'));
console.log('PASS catalog Buy opens the setup selector');
process.exitCode=failed?1:0;

const product=load('', '');
const start={closest:()=>({querySelector:selector=>({value:selector.includes('license')?'studio':'self'})})};
for(const handler of product.handlers.click) handler({target:{closest:selector=>selector==='[data-ap-start]'?start:null}});
assert.equal(start.href,'/templates/aspectly-pro/checkout/?setup=self&license=studio#self');
assert.equal(product.context.savedDraft.setupChoice,true);
assert.equal(product.context.savedDraft.path,'self');
assert.equal(product.context.savedDraft.license,'studio');
console.log('PASS Buy uses visible radio selection and persists explicit setup and license');

const coachly=load('', '', null, 'coachly');
for(const handler of coachly.handlers.click) handler({target:{closest:selector=>selector==='[data-ap-start]'?start:null}});
assert.equal(start.href,'/templates/coachly/checkout/?setup=self&license=studio#self');

const saved = new Map();
const firstTab = load('?setup=self&license=studio', '#self', null, 'coachly', saved).context.window.test;
Object.assign(firstTab.state, {
  email: 'draft@example.test',
  logo: 'blob:temporary-image',
  paymentMethod: 'wallet',
  showProducts: false,
});
firstTab.save({});
assert.ok(!Object.hasOwn(JSON.parse(saved.get('yasin-aspectly-draft:coachly')), 'logo'));
const reopened = load('', '', null, 'coachly', saved).context.window.test.state;
assert.equal(reopened.email, 'draft@example.test');
assert.equal(reopened.logo, '');
assert.equal(reopened.showProducts, false);
assert.equal(reopened.license, 'studio');
assert.equal(reopened.path, 'self');
assert.equal(reopened.paymentMethod, 'wallet');

const sameTab = load('', '', {email:'', license:'personal'}, 'coachly', saved).context.window.test.state;
assert.equal(sameTab.email, '');
assert.equal(sameTab.license, 'personal');
const linked = load('?setup=brand&license=personal', '#brand', null, 'coachly', saved).context.window.test.state;
assert.equal(linked.path, 'brand');
assert.equal(linked.license, 'personal');
const anotherProduct = load('', '', null, 'aspectly-pro', saved).context.window.test.state;
assert.equal(anotherProduct.email, '');
assert.equal(anotherProduct.license, 'personal');

saved.set('yasin-aspectly-draft', JSON.stringify({path:'self', email:'legacy@example.test'}));
const oldDraft = load('?license=studio', '', null, 'aspectly-pro', saved).context.window.test.state;
assert.equal(oldDraft.path, 'self');
assert.equal(oldDraft.email, 'legacy@example.test');
assert.equal(oldDraft.license, 'studio');
console.log('PASS saved drafts reopen in a new tab and stay isolated by product; URL choices override saved setup and license.');
const storeSource=fs.readFileSync('concept-02/store.js','utf8');
const slugs=[...storeSource.matchAll(/\['([a-z0-9-]+)','[^']+',\d+,'(?:Framer|Webflow|Figma)'/g)].map(match=>match[1]);
assert.equal(slugs.length,12);
for(const slug of slugs) for(const suffix of ['','checkout/']){
 const path='templates/'+slug+'/'+suffix+'index.html';
 const html=fs.readFileSync(path,'utf8');
 assert.match(html,/aspectly-checkout\.js\?v=operations-3/);
 if(fs.existsSync('dist/index.html')) assert.equal(fs.readFileSync('dist/'+path,'utf8'),html);
}
console.log('PASS product-specific checkout links and all published shared routes');
