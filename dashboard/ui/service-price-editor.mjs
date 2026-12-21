import {marketCurrencies} from './service-prices.mjs';
const clone=value=>JSON.parse(JSON.stringify(value));
export function servicePriceEditor(doc,editor,seed,onChange){
 const wrap=doc.createElement('section');wrap.className='service-price-editor';
 const heading=doc.createElement('h3');heading.textContent='Market starting prices';wrap.append(heading);
 const help=doc.createElement('p');help.textContent='Whole amounts in the market currency; blank means quote. Iran amounts are stored in rials (10 rials = 1 toman). Custom is always quote.';wrap.append(help);
 const select=doc.createElement('select');select.setAttribute('aria-label','Pricing market');
 for(const [market,currency] of Object.entries(marketCurrencies)){const o=doc.createElement('option');o.value=market;o.textContent=market+' · '+currency;select.append(o)}
 select.value=editor.priceMarket||'US';wrap.append(select);
 const fields=doc.createElement('div');wrap.append(fields);
 editor.priceInputValues ||= {};editor.priceInputErrors ||= {};
 function render(){
  const market=editor.priceMarket||'US',currency=marketCurrencies[market],key=market+':';fields.replaceChildren();
  const seedTiers=seed.markets[market]?.services?.[editor.slug];
  const tiers=editor.data.planPrices?.[market]?.tiers||seedTiers||{essential:{type:'quote',amount:null},professional:{type:'quote',amount:null},custom:{type:'quote',amount:null}};
  for(const tier of ['essential','professional']){
   const label=doc.createElement('label');label.className='field';const title=doc.createElement('span');title.textContent=tier+' ('+currency+')';label.append(title);
   const input=doc.createElement('input');input.type='text';input.inputMode='numeric';input.id=tier==='essential'?'field-planPrices':'field-planPrices-professional';
   const k=key+tier;input.value=Object.prototype.hasOwnProperty.call(editor.priceInputValues,k)?editor.priceInputValues[k]:(tiers[tier]?.type==='from'?String(tiers[tier].amount):'');
   input.addEventListener('input',()=>{
    const raw=input.value.trim();editor.priceInputValues[k]=raw;const n=Number(raw);
    if(raw&&(!/^\d+$/.test(raw)||!Number.isSafeInteger(n)||n<=0||currency==='IRR'&&n%10!==0)){editor.priceInputErrors[k]=true;input.setCustomValidity('Enter a positive whole amount'+(currency==='IRR'?' divisible by 10':'')+'.');onChange();return;}
    delete editor.priceInputErrors[k];input.setCustomValidity('');
    const prior=editor.data.planPrices||{};const current=prior[market]||{currency,tiers:clone(tiers)};
    const updated=clone(current);updated.tiers[tier]=raw?{type:'from',amount:n}:{type:'quote',amount:null};updated.tiers.custom={type:'quote',amount:null};
    editor.data.planPrices={...prior,[market]:updated};onChange();
   });label.append(input);fields.append(label);
  }
  const custom=doc.createElement('p');custom.textContent='Custom / Experience: quote only';fields.append(custom);
 }
 select.addEventListener('change',()=>{editor.priceMarket=select.value;render()});render();return wrap;
}
