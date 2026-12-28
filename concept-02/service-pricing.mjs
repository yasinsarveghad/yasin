// Public display only. Seed is kept byte-identical to the dashboard's market seed.
// Published per-market CMS planPrices remain authoritative, including explicit quotes.
import seed from './service-price-seed.mjs';

const quote = () => ({type:'quote', amount:null});
const tiers = ['essential','professional','custom'];
const own = (value,key) => value != null && Object.prototype.hasOwnProperty.call(value,key);
export function marketForLocale(locale='en-US') {
  const match=String(locale).replace('_','-').split('-').findLast(part=>/^[A-Z]{2}$/.test(part));
  const region=match ?? String(locale).replace('_','-').split('-').at(-1).toUpperCase();
  if (own(seed.markets,region)) return region;
  const language=String(locale).toLowerCase().split(/[-_]/)[0];
  return {fa:'IR',ar:'AE',de:'DE',es:'ES',zh:'CN'}[language] ?? 'US';
}
function valid(value,currency) {
  return value?.type==='quote' && value.amount===null ||
    value?.type==='from' && Number.isSafeInteger(value.amount) && value.amount>0 &&
      (currency!=='IRR'||value.amount%10===0);
}
export function servicePlanPrice(slug,tier,locale,cmsRecord) {
  const market=marketForLocale(locale);
  const local=seed.markets[market];
  const entry=cmsRecord?.planPrices?.[market];
  const seeded=local.services?.[slug];
  if(tier==='custom'||!tiers.includes(tier))return {...quote(),market,currency:local.currency};
  if(entry?.currency===local.currency && own(entry.tiers,tier) && valid(entry.tiers[tier],local.currency)) {
    const price=entry.tiers[tier];
    return {type:price.type,amount:price.amount,market,currency:local.currency};
  }
  const price=seeded?.[tier];
  return {...(valid(price,local.currency)?price:quote()),market,currency:local.currency};
}
const from={en:'From',fa:'از',es:'Desde',de:'Ab',ar:'ابتداءً من',zh:'起价','zh-tw':'起價'};
export function formatServicePlanPrice(price,locale='en-US') {
  if(price.type!=='from')return null;
  const lang=String(locale).toLowerCase(),language=lang.startsWith('zh-tw')?'zh-tw':lang.split('-')[0];
  const normalizedLocale = lang==='fa'?'fa-IR':locale;
  const prefix=from[language]??from.en;
  if(price.currency==='IRR') {
    // Approved market seed is rials; Iranian public retail display is تومان (10 rials).
    return {prefix,amount:new Intl.NumberFormat(normalizedLocale,{maximumFractionDigits:0}).format(price.amount/10)+' '+(language==='fa'?'تومان':'toman')};
  }
  return {prefix,amount:new Intl.NumberFormat(normalizedLocale,{
    style:'currency',currency:price.currency,currencyDisplay:'code',minimumFractionDigits:0,maximumFractionDigits:0
  }).format(price.amount)};
}
