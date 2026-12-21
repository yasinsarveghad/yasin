// Public retail starting prices only. Values are stored as integer major units;
// IRR is stored in rials and must be a multiple of ten for toman display.
export const marketCurrencies=Object.freeze({US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',AE:'AED',ES:'EUR',MX:'MXN',CO:'COP',CL:'CLP',AR:'ARS',DE:'EUR',AT:'EUR',CH:'CHF',CN:'CNY',TW:'TWD',IR:'IRR',SA:'SAR',QA:'QAR',KW:'KWD'});
const has=(value,key)=>Object.prototype.hasOwnProperty.call(value,key);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function validatePlanPrices(value,ErrorType=Error){
 if(value==null)return undefined;
 const fail=()=>{throw new ErrorType('Invalid market plan prices.')};
 if(!plain(value)||Object.keys(value).length>19)fail();
 const result={};
 for(const [market,entry] of Object.entries(value)){
  if(!has(marketCurrencies,market)||!plain(entry)||Object.keys(entry).some(k=>!['currency','tiers'].includes(k))||entry.currency!==marketCurrencies[market]||!plain(entry.tiers))fail();
  const tiers={};for(const [name,price] of Object.entries(entry.tiers)){
   if(!['essential','professional','custom'].includes(name)||!plain(price)||Object.keys(price).some(k=>!['type','amount'].includes(k)))fail();
   if(price.type==='quote'&&price.amount===null)tiers[name]={type:'quote',amount:null};
   else if(name!=='custom'&&price.type==='from'&&Number.isSafeInteger(price.amount)&&price.amount>0&&(entry.currency!=='IRR'||price.amount%10===0))tiers[name]={type:'from',amount:price.amount};
   else fail();
  }
  if(Object.keys(tiers).length!==3||!tiers.essential||!tiers.professional||!tiers.custom)fail();
  result[market]={currency:entry.currency,tiers};
 }
 return result;
}
