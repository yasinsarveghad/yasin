import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeKaiCards,safeKaiDestination,safeKaiImage} from '../concept-02/kai-cards.mjs';
const source=readFileSync(new URL('../concept-02/kai-cards.mjs',import.meta.url),'utf8');
const companion=readFileSync(new URL('../concept-02/companion.js',import.meta.url),'utf8');
const product={id:'product:workflow-inbox-classifier',kind:'product',title:'Inbox Classifier',description:'Sort incoming email',url:'https://helloyasin.com/en-us/templates/product/?item=workflow-inbox-classifier',image:{url:'https://helloyasin.com/concept-02/store-assets/offerings/workflow-inbox-classifier.webp',alt:'Workflow diagram'},price:{currency:'USD',starting:1000,label:'From USD'}};
const card={id:'catalog-product-inbox',type:'product',title:'Inbox Classifier',items:[product],actions:[{id:'open-item',kind:'open',label:'View product',itemId:product.id},{id:'ask-about-item',kind:'continue',label:'Ask about it',itemId:product.id}]};
test('all approved card types remain recognized; unknown proactive variants are rejected',()=>{
 const types=['product','service','article','case','recommendation','comparison','sources','filter','plan','carousel','projectBrief','orderReview','confirmation','handoff','actions'];
 for(const type of types)assert.equal(normalizeKaiCards([{...card,type}])[0].type,type);
 assert.equal(normalizeKaiCards([{...card,type:'proactiveConnect'}]).length,0);
});
test('canonical navigation and media validation defend against hostile URLs',()=>{
 assert.ok(safeKaiDestination(product.url));assert.ok(safeKaiImage(product.image.url));
 assert.ok(safeKaiDestination('/en-us/services/request/?service=automation&plan=standard&offer=workflow-inbox-classifier&offerName=Inbox%20Classifier&offerMode=standard',{request:true}));
 for(const u of ['javascript:alert(1)','https://evil.test/','https://helloyasin.com.evil.test/','https://name@helloyasin.com/en-us/work/','/api/kai/action','/en-us/admin/','/en-us/work/?offerName=Inbox','/en-us/services/request/?offerMode=send','/en-us/services/request/?email=x','/en-us/templates/product/?item=a&item=b'])assert.equal(safeKaiDestination(u,{request:true}),'',u);
 for(const u of ['data:image/svg+xml,<svg/>','https://evil.test/a.webp','/api/secrets.webp','/concept-02/x.html','/concept-02/a.webp?secret=hello','/concept-02/a.webp#f'])assert.equal(safeKaiImage(u),'',u);
});
test('cards bounded, valid namespaced IDs, source links and localized price',()=>{
 const out=normalizeKaiCards([card,card,{...card,id:'another',items:[{...product,url:'https://evil.test/'}]}]);
 assert.equal(out.length,2);assert.equal(out[0].items[0].id,product.id);assert.equal(out[0].items[0].price.starting,1000);assert.equal(out[1].items.length,0);
 assert.equal(normalizeKaiCards([card],'fa-IR')[0].items[0].price,null);
 assert.equal(normalizeKaiCards([{...card,id:'<script>'}]).length,0);
 assert.equal(normalizeKaiCards(Array.from({length:9},(_,i)=>({...card,id:'card-'+i})) ).length,3);
});
test('unknown and arbitrary URL actions dropped; confirm possible only on form/review card',()=>{
 const actions=[{id:'evil',kind:'confirm',label:'Send spam'},{id:'open-item',kind:'open',label:'Bad',url:'https://evil.test/'},{id:'confirm-order',kind:'confirm',label:'Confirm'},{id:'open-item',kind:'open',label:'Wrong',itemId:'product:untrusted'},{id:'ask-about-item',kind:'continue',label:'Ask',itemId:product.id,url:'https://evil.test/'}];
 const out=normalizeKaiCards([{...card,actions}])[0];
 assert.equal(out.actions.length,1);assert.equal(out.actions[0].url,'');
 const review=normalizeKaiCards([{...card,type:'orderReview',actions}])[0];assert.equal(review.actions[0].id,'confirm-order');
});
test('form field schema only allowed local fields and bounded option enums',()=>{
 const out=normalizeKaiCards([{...card,type:'projectBrief',fields:[{key:'goal',label:'Goal',kind:'textarea',required:true},{key:'email',label:'Email',kind:'text'},{key:'service',label:'Service',kind:'select',options:[{value:'websites',label:'Websites'},{value:'<script>',label:'Invalid'}]}]}])[0];
 assert.deepEqual(out.fields.map(x=>x.key),['goal','service']);assert.equal(out.fields[1].options.length,1);assert.equal(out.fields[1].options[0].id,'websites');
});
test('presentation uses literal text, native glass and Connect lens, explicit confirmations only',()=>{
 assert.doesNotMatch(source,/innerHTML\s*=|localStorage|sessionStorage|window\.open/);
 assert.match(source,/mountConnectSwitchLens/);assert.match(source,/entry-store market-glass-surface/);
 assert.match(source,/f\.key!=='goal'/);
 assert.match(source,/if\(answer\?\.navigation&&confirmation\)/);
 assert.match(source,/Nothing has been sent yet/);assert.match(companion,/fetch\('\/api\/kai\/action'/);
 assert.match(companion,/for\(const key of \['service','stage','timeline','plan','category'\]\)/);
 assert.match(companion,/confirmation:confirmation===true/);assert.match(companion,/abortAction\(\)/);
});

test('secondary product and quick actions use the local trusted action handler',()=>{
  const rendered=source.slice(source.indexOf('function renderedAction('),source.indexOf('const perform=async'));
  assert.match(rendered,/click:\(\)=>perform\(card,a,values,confirmation,node\)/);
  assert.doesNotMatch(rendered,/env\.perform\(/);
});

test('approved Connect invitation only uses two verified localized contact tabs and explicit links',()=>{
  const modes=[{id:'quick-contact',label:'Quick contact',description:'Send a short question directly to Yasin.'},{id:'project-consultation',label:'Project consultation',description:'Explain your goal and explore the best next step.'}];
  const actions=[{id:'open-connect',kind:'open',label:'Open Connect',value:'quick-contact',url:'https://helloyasin.com/en-us/contact/?mode=quick'},{id:'open-connect',kind:'open',label:'Open Connect',value:'project-consultation',url:'https://helloyasin.com/en-us/contact/?mode=project'}];
  const valid={id:'contextual-connect',type:'connect',title:'Let’s discuss your project.',choices:modes,selected:'project-consultation',actions};
  assert.equal(normalizeKaiCards([valid])[0].actions.length,2);
  assert.equal(normalizeKaiCards([{...valid,choices:[modes[0],modes[0]]}]).length,0);
  assert.equal(normalizeKaiCards([{...valid,actions:[{...actions[0],url:'https://evil.test/'},actions[1]]}]).length,0);
  assert.equal(normalizeKaiCards([{...valid,actions:[{...actions[0],url:'https://helloyasin.com/en-us/contact/?mode=project'},actions[1]]}]).length,0);
  assert.equal(safeKaiDestination('/en-us/contact/?mode=quick'),'https://helloyasin.com/en-us/contact/?mode=quick');
  for(const url of ['/en-us/work/?mode=quick','/en-us/contact/?mode=invalid','/en-us/contact/?mode=quick&email=x','/en-us/contact/?mode=quick&mode=project','/en-us/contact/?mode=quick#redirect'])assert.equal(safeKaiDestination(url),'',url);
  assert.match(source,/lensGroup\(card\.choices,selected,change,cc\.type\)/);
  assert.match(source,/env\.dismiss\?\.\(card\.id\)/);
  assert.match(companion,/sessionStorage\.setItem\(connectSeenKey,'1'\)/);
  assert.match(companion,/if\(connectSeen\)return false/);
  assert.match(companion,/acceptCards\(answer\.cards\)/);
  const contact=readFileSync(new URL('../concept-02/connect-card.mjs',import.meta.url),'utf8');
  assert.match(contact,/let mode = projectContext \? 'project' : requestedMode \|\| 'quick'/);
  assert.match(contact,/isContact && query\.getAll\('mode'\)\.length===1/);
});

test('Connect invitation is once per tab session, dismissal is local and explicit handoff remains available',()=>{
  const code=companion.slice(companion.indexOf("const connectSeenKey="),companion.indexOf("const loadCards="));
  const factory=new Function('sessionStorage','transcript',code+';return {acceptCards,dismissConnect};');
  const saved=new Map(),session={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
  const entries=[{cards:[{type:'connect',id:'x'},{type:'product',id:'p'}]}];
  const first=factory(session,entries);
  assert.deepEqual(first.acceptCards([{type:'connect',id:'x'},{type:'connect',id:'y'},{type:'handoff',id:'h'}]).map(x=>x.id),['x','h']);
  assert.deepEqual([...saved.entries()],[['ys-kai-connect-invite-seen','1']]);
  first.dismissConnect('x');
  assert.deepEqual(entries[0].cards,[{type:'product',id:'p'}]);
  assert.deepEqual(factory(session,[]).acceptCards([{type:'connect',id:'again'},{type:'handoff',id:'human'}]).map(x=>x.id),['human']);
  const denied=factory({getItem(){throw Error('denied')},setItem(){throw Error('denied')}},[]);
  assert.equal(denied.acceptCards([{type:'connect',id:'a'}]).length,1);
  assert.equal(denied.acceptCards([{type:'connect',id:'b'}]).length,0);
});
