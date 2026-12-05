import {getMarket, markets} from './markets.mjs?v=2';

// IANA zones and browser aliases in the markets the site serves. Using only
// named zones avoids assigning one country to all places with the same offset.
const zones = {
  US: `America/New_York America/Detroit America/Kentucky/Louisville America/Kentucky/Monticello
    America/Indiana/Indianapolis America/Indiana/Vincennes America/Indiana/Winamac America/Indiana/Marengo
    America/Indiana/Petersburg America/Indiana/Vevay America/Chicago America/Indiana/Tell_City America/Indiana/Knox
    America/Menominee America/North_Dakota/Center America/North_Dakota/New_Salem America/North_Dakota/Beulah
    America/Denver America/Boise America/Phoenix America/Los_Angeles America/Anchorage America/Juneau America/Sitka
    America/Metlakatla America/Yakutat America/Nome America/Adak Pacific/Honolulu America/Atka America/Fort_Wayne
    America/Indianapolis America/Knox_IN America/Louisville America/Shiprock US/Alaska US/Aleutian US/Arizona US/Central
    US/East-Indiana US/Eastern US/Hawaii US/Indiana-Starke US/Michigan US/Mountain US/Pacific US/Pacific-New`,
  GB: 'Europe/London Europe/Belfast GB GB-Eire',
  CA: `America/St_Johns America/Halifax America/Glace_Bay America/Moncton America/Goose_Bay America/Blanc-Sablon
    America/Toronto America/Iqaluit America/Atikokan America/Winnipeg America/Resolute America/Rankin_Inlet America/Regina
    America/Swift_Current America/Edmonton America/Cambridge_Bay America/Inuvik America/Vancouver America/Creston
    America/Dawson_Creek America/Fort_Nelson America/Whitehorse America/Dawson America/Coral_Harbour America/Montreal
    America/Nipigon America/Pangnirtung America/Rainy_River America/Thunder_Bay America/Yellowknife Canada/Atlantic Canada/Central
    Canada/East-Saskatchewan Canada/Eastern Canada/Mountain Canada/Newfoundland Canada/Pacific Canada/Saskatchewan Canada/Yukon`,
  AU: `Australia/Lord_Howe Antarctica/Macquarie Australia/Macquarie Australia/Hobart Australia/Melbourne Australia/Sydney
    Australia/Broken_Hill Australia/Brisbane Australia/Lindeman Australia/Adelaide Australia/Darwin Australia/Perth Australia/Eucla
    Australia/ACT Australia/Canberra Australia/Currie Australia/LHI Australia/North Australia/NSW Australia/Queensland
    Australia/South Australia/Tasmania Australia/Victoria Australia/West Australia/Yancowinna`,
  AE: 'Asia/Dubai',
  ES: 'Europe/Madrid Africa/Ceuta Atlantic/Canary',
  MX: `America/Mexico_City America/Cancun America/Merida America/Monterrey America/Matamoros America/Chihuahua
    America/Ciudad_Juarez America/Ojinaga America/Mazatlan America/Bahia_Banderas America/Hermosillo America/Tijuana
    America/Ensenada America/Santa_Isabel Mexico/BajaNorte Mexico/BajaSur Mexico/General`,
  CO: 'America/Bogota',
  CL: 'America/Santiago America/Coyhaique America/Punta_Arenas Pacific/Easter Chile/Continental Chile/EasterIsland',
  AR: `America/Argentina/Buenos_Aires America/Argentina/Cordoba America/Argentina/Salta America/Argentina/Jujuy
    America/Argentina/Tucuman America/Argentina/Catamarca America/Argentina/La_Rioja America/Argentina/San_Juan
    America/Argentina/Mendoza America/Argentina/San_Luis America/Argentina/Rio_Gallegos America/Argentina/Ushuaia
    America/Argentina/ComodRivadavia America/Buenos_Aires America/Catamarca America/Cordoba America/Jujuy America/Mendoza America/Rosario`,
  DE: 'Europe/Berlin Europe/Busingen',
  AT: 'Europe/Vienna',
  CH: 'Europe/Zurich',
  CN: 'Asia/Shanghai Asia/Urumqi Asia/Chongqing Asia/Chungking Asia/Harbin Asia/Kashgar PRC',
  TW: 'Asia/Taipei ROC',
  IR: 'Asia/Tehran Iran',
  SA: 'Asia/Riyadh',
  QA: 'Asia/Qatar',
  KW: 'Asia/Kuwait',
};

const timezoneCountries = new Map(Object.entries(zones).flatMap(([country, names]) =>
  names.split(/\s+/).map(name => [name.toLowerCase(), country])));

const marketsByCountry = new Map();
for (const market of markets) {
  if (!marketsByCountry.has(market.region)) marketsByCountry.set(market.region, []);
  marketsByCountry.get(market.region).push(market);
}

const defaults = {
  en: 'en-US',
  es: 'es-ES',
  de: 'de-DE',
  zh: 'zh-CN',
  fa: 'fa-IR',
  ar: 'ar-AE',
};

function countryCode(value) {
  const code = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return /^[A-Z]{2}$/.test(code) && code !== 'XX' && code !== 'ZZ' ? code : '';
}

function browserLocale(value) {
  if (typeof value !== 'string') return null;
  try {
    return new Intl.Locale(value.trim());
  } catch {
    return null;
  }
}

export function detectedCountry(traceText) {
  if (typeof traceText !== 'string') return '';
  const match = /^loc=([A-Za-z]{2})[ \t]*\r?$/m.exec(traceText);
  return countryCode(match?.[1]);
}

export function detectMarket({country = '', timeZone = '', languages = []} = {}) {
  const preferred = Array.isArray(languages) ? languages.map(browserLocale).filter(Boolean) : [];
  const zone = typeof timeZone === 'string' ? timeZone.trim().toLowerCase() : '';
  const localMarkets = marketsByCountry.get(countryCode(country)) ?? marketsByCountry.get(timezoneCountries.get(zone));
  if (localMarkets) {
    for (const {language} of preferred) {
      const match = localMarkets.find(market => market.language === language);
      if (match) return match.code;
    }
    return localMarkets[0].code;
  }

  for (const {language, region, script} of preferred) {
    const match = region && getMarket(`${language}-${region}`);
    if (match) return match.code;
    if (language === 'zh' && (script === 'Hant' || (!script && ['HK', 'MO'].includes(region)))) return 'zh-TW';
    if (Object.hasOwn(defaults, language)) return defaults[language];
  }
  return 'en-US';
}
