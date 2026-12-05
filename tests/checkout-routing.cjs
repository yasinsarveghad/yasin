const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const original=fs.readFileSync('concept-02/aspectly-checkout.js','utf8');
function load(search,hash,session=null,slug='aspectly-pro'){
 const handlers={}; const location={search,hash,pathname:'/templates/'+slug+'/checkout/',href:'https://example.com/templates/'+slug+'/checkout/'+search+hash};
 function set(url){const u=new URL(url,location.href);Object.assign(location,{search:u.search,hash:u.hash,href:u.href});}
 const context={URL,URLSearchParams,location,history:{replaceState:(_,__,url)=>set(url),pushState:(_,__,url)=>set(url)},sessionStorage:{getItem:()=>session?JSON.stringify(session):null,setItem:(key,value)=>{context.savedDraft=JSON.parse(value)}},window:{},document:{documentElement:{lang:'en'},addEventListener:(name,fn)=>{(handlers[name]??=[]).push(fn)}},console};
 const code=original.replace('  function show(next) {','  function originalShow(next) {').replace('  window.AspectlyCheckout=', '  function show(next){ window.result={step:next,path:state.path}; }\n  window.test={restoreStage,navigate};\n  window.AspectlyCheckout=');
 vm.runInNewContext(code,context);context.window.test.restoreStage();return {context,location,handlers,result:context.window.result};
}
const tests=[['fresh checkout opens updated brand flow','','',null,'brand','brand'],['implicit legacy self draft does not override updated flow','','',{path:'self'},'brand','brand'],['explicit self choice is preserved','','',{path:'self',setupChoice:true},'self','self'],['explicit brand query beats stale self hash','?setup=brand','#self',null,'brand','brand'],['explicit self query beats stale brand hash','?setup=self','#brand',null,'self','self'],['explicit brand review in fresh tab','?setup=brand','#review',null,'review','brand'],['explicit self review beats stale brand draft','?setup=self','#review',{path:'brand'},'review','self'],['legacy brand entry','','#brand',null,'brand','brand'],['legacy self entry','','#self',null,'self','self'],['existing brand draft','','#review',{path:'brand'},'review','brand']];
let failed=0;for(const [name,search,hash,session,step,path] of tests){const r=load(search,hash,session);try{assert.equal(r.result.step,step);assert.equal(r.result.path,path);console.log('PASS',name);}catch(e){failed++;console.log('FAIL',name,'actual',r.result,'expected',{step,path});}}
if(!failed){const r=load('?setup=brand','#brand');r.context.window.test.navigate('review');assert.equal(new URLSearchParams(r.location.search).get('setup'),'brand');assert.equal(r.location.hash,'#review');console.log('PASS navigation keeps setup in URL');}
assert.ok(fs.readFileSync('concept-02/store.js','utf8').includes('href="${href}#choose-license" class="market-card-buy'));
console.log('PASS catalog Buy opens the setup selector');
process.exitCode=failed?1:0;

const product=load('', '');
const start={closest:()=>({querySelector:selector=>({value:selector.includes('license')?'studio':'self'})})};
for(const handler of product.handlers.click) handler({target:{closest:selector=>selector==='[data-ap-start]'?start:null}});
assert.equal(start.href,'/templates/aspectly-pro/checkout/?setup=self#self');
assert.equal(product.context.savedDraft.setupChoice,true);
assert.equal(product.context.savedDraft.path,'self');
assert.equal(product.context.savedDraft.license,'studio');
console.log('PASS Buy uses visible radio selection and persists explicit setup and license');

const coachly=load('', '', null, 'coachly');
for(const handler of coachly.handlers.click) handler({target:{closest:selector=>selector==='[data-ap-start]'?start:null}});
assert.equal(start.href,'/templates/coachly/checkout/?setup=self#self');
const storeSource=fs.readFileSync('concept-02/store.js','utf8');
const slugs=[...storeSource.matchAll(/\['([a-z0-9-]+)','[^']+',\d+,'(?:Framer|Webflow|Figma)'/g)].map(match=>match[1]);
assert.equal(slugs.length,12);
for(const slug of slugs) for(const suffix of ['','checkout/']){
 const path='templates/'+slug+'/'+suffix+'index.html';
 const html=fs.readFileSync(path,'utf8');
 assert.match(html,/aspectly-checkout\.js\?v=regional-copy-217/);
 if(fs.existsSync('dist/index.html')) assert.equal(fs.readFileSync('dist/'+path,'utf8'),html);
}
console.log('PASS product-specific checkout links and all published shared routes');
