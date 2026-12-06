const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const handlers={};let draft;
const source=fs.readFileSync('concept-02/aspectly-checkout.js','utf8').replace('  window.AspectlyCheckout=', '  window.test={field,brandSetup,editor,payment,paymentFields,paymentMethods,state,save,orderDetails,init:()=>{product={name:"Aspectly Pro",price:19};frames=[{src:"preview.webp"}];checkoutBody={querySelector:()=>window.panel};}};\n  window.AspectlyCheckout=');
const context={URL,URLSearchParams,location:{pathname:'/templates/aspectly-pro/checkout/'},window:{panel:{innerHTML:''}},document:{documentElement:{lang:'en'},addEventListener:(name,fn)=>{(handlers[name]??=[]).push(fn)}},sessionStorage:{getItem:()=>null,setItem:()=>{}},localStorage:{setItem:(key,json)=>{draft=JSON.parse(json)}},console};
vm.runInNewContext(source,context);const api=context.window.test;api.init();
for(const lang of ['en','fa']){
 context.document.documentElement.lang=lang;
 const brand=api.brandSetup();assert.match(brand,/name="brandName"[^>]* required/);assert.match(brand,/name="email"[^>]* required/);assert.ok(brand.includes(lang==='en'?'Required':'اجباری'));assert.ok(brand.includes(lang==='en'?'Optional':'اختیاری'));
 const html=api.payment();assert.equal((html.match(/name="paymentMethod"/g)||[]).length,5);assert.ok(html.includes(lang==='en'?'No payment will be collected.':'مبلغی دریافت نمی‌شود.'));
 for(const [id] of api.paymentMethods){api.state.paymentMethod=id;const panel=api.paymentFields();if(id==='card'){assert.match(panel,/<fieldset[^>]*disabled/);assert.ok(!/name="(?:card|cvv|pan|billing)/i.test(panel));}else{assert.match(panel,/<button[^>]*disabled/);assert.ok(panel.includes(lang==='en'?'Not connected':'متصل نیست'));}}
}
for(const id of ['applepay','googlepay','paypal','visa','mastercard']){const svg=fs.readFileSync('concept-02/assets/payment/'+id+'.svg','utf8');assert.match(svg,/<svg/);assert.ok(!/<script|onload=|javascript:/i.test(svg));}
api.state.paymentMethod='applepay';const status={};api.save(status);assert.equal(draft.paymentMethod,'applepay');for(const key of Object.keys(draft))assert.ok(!/cardnumber|cvv|pan|billing/i.test(key));
const input={name:'paymentMethod',value:'paypal',type:'radio',matches:()=>false,closest:()=>true};for(const handle of handlers.input)handle({target:input});assert.equal(api.state.paymentMethod,'paypal');assert.match(context.window.panel.innerHTML,/ap-provider-paypal/);
console.log('PASS required/optional labels in both languages, five payment methods, disabled financial fields and provider buttons, local logo assets, method switching and draft storage without card data.');

Object.assign(api.state, {
  path:'brand', license:'studio', delivery:'priority', brandName:' Yasin Studio ',
  brandUrl:'HTTPS://example.test/sample', brandCategory:'retail', brandCountry:'AE',
  brandSize:'2-10', brandGoal:'sales', brandPages:'Shop and FAQ', brandAssetsStatus:'partial',
  brandAudience:'Retail customers', brandColors:'#f0f0f0, F0F0F0, #123456, invalid', brandFont:'Inter',
  notes:'Please keep the existing menu.\nUse the sample images.',
  brandScope:['identity', 'catalog', 'identity', 'unknown'], layout:'stack', density:'4',
  showProducts:false, headline:'A better shop', cta:'Explore', files:['private.jpg'], logo:'blob:private',
});
const serializeDetails = () => JSON.parse(JSON.stringify(api.orderDetails()));
assert.deepEqual(serializeDetails(), {
  license:'studio', setup:'brand', delivery:'priority', brandName:'Yasin Studio',
  reference:'HTTPS://example.test/sample', brandCategory:'retail', brandCountry:'AE', brandSize:'2-10',
  brandGoal:'sales', brandPages:'Shop and FAQ', brandAssetsStatus:'partial', brandAudience:'Retail customers',
  brandColors:'#F0F0F0, #123456', brandFont:'Inter', brandScope:['identity', 'catalog'],
  brandNotes:'Please keep the existing menu.\nUse the sample images.',
  layout:'stack', density:4, showProducts:false, headline:'A better shop', cta:'Explore',
});
for (const url of ['ftp://example.test', 'https://user:password@example.test', 'https://', 'javascript:void(0)']) {
  api.state.brandUrl = url;
  assert.equal(Object.hasOwn(api.orderDetails(), 'reference'), false);
}
Object.assign(api.state, {path:'self', name:' Yasin Store ', color:'#0f12ae', font:'Georgia'});
assert.deepEqual(serializeDetails(), {
  license:'studio', setup:'self', delivery:'standard', storeName:'Yasin Store', themeColor:'#0F12AE', themeFont:'Georgia',
  layout:'stack', density:4, showProducts:false, headline:'A better shop', cta:'Explore',
});
console.log('PASS product request details retain only selected nonfinancial order fields.');
