import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeKaiCards,safeKaiDestination,safeKaiImage} from '../concept-02/kai-cards.mjs';
const source=readFileSync(new URL('../concept-02/kai-cards.mjs',import.meta.url),'utf8');
const companion=readFileSync(new URL('../concept-02/companion.js',import.meta.url),'utf8');
const product={id:'product:workflow-inbox-classifier',kind:'product',title:'Inbox Classifier',description:'Sort incoming email',url:'https://helloyasin.com/en-us/templates/product/?item=workflow-inbox-classifier',image:{url:'https://helloyasin.com/concept-02/store-assets/offerings/workflow-inbox-classifier.webp',alt:'Workflow diagram'},price:{currency:'USD',starting:1000,label:'From USD'}};
const card={id:'catalog-product-inbox',type:'product',title:'Inbox Classifier',items:[product],actions:[{id:'open-item',kind:'open',label:'View product',itemId:product.id},{id:'ask-about-item',kind:'continue',label:'Ask about it',itemId:product.id}]};
test('all approved trusted card types remain recognized; new proactive card is absent',()=>{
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
