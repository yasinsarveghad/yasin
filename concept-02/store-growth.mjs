const storageKey = 'yasin-store-growth';
const slugPattern = /^[a-z0-9][a-z0-9-]{0,62}$/;
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const sources = new Set(['google','search','guide','social','campaign','direct','referral','site']);
const landingPattern = /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/i;
const landingPath = value => typeof value === 'string' && value.length <= 300 && landingPattern.test(value) ? value : '';
const devices = new Set(['mobile','tablet','desktop']);
const topics = [
  ['resume', /\b(?:r[eé]sum[eé]|cv|curr[ií]culum|lebenslauf)\b|رزومه|سيرة ذاتية|简历|履歷/iu],
  ['blog', /\b(?:blog|journal|newsletter|revista|boletin)\b|وبلاگ|بلاگ|مدونة|博客|部落格/iu],
  ['storefront', /\b(?:e[ -]?commerce|store(?:front)?|shop|retail|tienda|comercio|onlineshop|laden)\b|فروشگاه|متجر|电商|商城|電商/iu],
  ['software', /\b(?:saas|software|dashboard|app|application|aplicacion|anwendung|crm)\b|نرم[\s‌-]*افزار|داشبورد|برمجيات|软件|軟體/iu],
];
let current;
const watched = new WeakSet();

function privacyDenied(page) {
  if (!page?.navigator) return true;
  const privacy = [page.navigator.doNotTrack, page.doNotTrack, page.navigator.msDoNotTrack];
  return page.navigator.globalPrivacyControl === true || privacy.some(value => value === '1' || value === 'yes');
}

function consentChoice(page) {
  try {
    for (const raw of String(page?.document?.cookie ?? '').split(';')) {
      const part = raw.trim();
      if (!part.startsWith('zaraz-consent=')) continue;
      let value = part.slice('zaraz-consent='.length);
      if (value.includes('%')) value = decodeURIComponent(value);
      const map = JSON.parse(value);
      if (map && typeof map === 'object' && !Array.isArray(map) &&
          Object.values(map).every(v => typeof v === 'boolean') && Object.hasOwn(map, 'tEtQ')) {
        return map.tEtQ;
      }
    }
  } catch {}
  return undefined;
}

export function analyticsAllowed(page = globalThis.window) {
  if (privacyDenied(page) || (page.top && page.self && page.top !== page.self)) return false;
  if (consentChoice(page) !== true) return false;
  try {
    const api = page.zaraz?.consent;
    return api?.APIReady === true && typeof api.get === 'function' && api.get('tEtQ') === true;
  } catch { return false; }
}

function clearGrowth(page) {
  current = undefined;
  try { page.sessionStorage.removeItem(storageKey); } catch {}
}

function watchConsent(page) {
  if (watched.has(page)) return;
  watched.add(page);
  const resetIfDenied = () => {
    // An absent choice must not retain tracking state from the old implementation.
    if (privacyDenied(page) || consentChoice(page) !== true) clearGrowth(page);
    else if (!analyticsAllowed(page)) current = undefined;
  };
  page.document.addEventListener?.('zarazConsentChoicesUpdated', resetIfDenied);
  page.document.addEventListener?.('visibilitychange', resetIfDenied);
  page.addEventListener?.('pageshow', resetIfDenied);
}

function sourceFrom(page) {
  const parameters = new URLSearchParams(page.location.search);
  const tagged = ['utm_source','utm_medium','utm_campaign','gclid','gbraid','wbraid','fbclid','msclkid']
    .some(name => parameters.get(name)?.trim());
  if (tagged) return 'campaign';
  if (!page.document.referrer) return 'direct';
  let from;
  try { from = new URL(page.document.referrer); } catch { return 'direct'; }
  if (from.origin === page.location.origin) {
    return /^(?:\/[a-z]{2}(?:-[a-z]{2,4})?)?\/guides(?:\/|$)/i.test(from.pathname) ? 'guide' : 'site';
  }
  if (/(^|\.)google\.[a-z]{2,3}(?:\.[a-z]{2})?$/i.test(from.hostname)) return 'google';
  if (/(^|\.)(?:bing\.com|search\.yahoo\.com|duckduckgo\.com|baidu\.com|yandex\.(?:ru|com)|ecosia\.org|search\.brave\.com|kagi\.com|qwant\.com)$/i.test(from.hostname)) return 'search';
  if (/(^|\.)(?:t\.co|x\.com|twitter\.com|linkedin\.com|lnkd\.in|facebook\.com|instagram\.com|reddit\.com|pinterest\.com|tiktok\.com|threads\.(?:net|com)|t\.me|telegram\.org|youtube\.com|youtu\.be)$/i.test(from.hostname)) return 'social';
  return 'referral';
}

function deviceFrom(page) {
  const agent = page.navigator.userAgent;
  const touch = page.matchMedia('(pointer: coarse)').matches || page.navigator.maxTouchPoints > 1;
  if (/ipad|tablet/i.test(agent) || /macintosh/i.test(agent) && touch || /android/i.test(agent) && !/mobile/i.test(agent)) return 'tablet';
  if (page.navigator.userAgentData?.mobile || /iphone|mobile/i.test(agent)) return 'mobile';
  if (touch) return page.innerWidth < 640 ? 'mobile' : 'tablet';
  return 'desktop';
}

function state() {
  const page = globalThis.window;
  if (!page?.navigator || !page.document || !page.location) return null;
  watchConsent(page);
  if (privacyDenied(page) || consentChoice(page) !== true) {
    clearGrowth(page);
    return null;
  }
  if (!analyticsAllowed(page)) return null;
  if (current) return current;
  if (!page.crypto?.randomUUID || /bot\b|crawler|spider|headlesschrome|bingpreview|facebookexternalhit/i.test(page.navigator.userAgent)) return null;
  let saved;
  try { saved = JSON.parse(page.sessionStorage.getItem(storageKey)); } catch {}
  const incoming = sourceFrom(page);
  const internal = incoming === 'site' || incoming === 'guide';
  const returning = (internal || incoming === 'direct') && sources.has(saved?.source);
  const source = returning ? saved.source : incoming;
  const landing = (returning && landingPath(saved.landing)) || landingPath(page.location.pathname);
  const events = new Set(Array.isArray(saved?.events) ? saved.events.filter(key => typeof key === 'string').slice(-256) : []);
  const products = new Map();
  if (saved?.products && typeof saved.products === 'object') {
    for (const [slug, value] of Object.entries(saved.products)) {
      if (slugPattern.test(slug) && sources.has(value?.source) && devices.has(value?.device)) products.set(slug, value);
    }
  }
  const session = uuidPattern.test(saved?.session ?? '') ? saved.session : page.crypto.randomUUID();
  current = {page, session, source, landing, device:deviceFrom(page), events, products};
  return current;
}

function remember(store) {
  if (!analyticsAllowed(store.page) || current !== store) return;
  try {
    store.page.sessionStorage.setItem(storageKey, JSON.stringify({
      session:store.session, source:store.source, landing:store.landing, events:[...store.events].slice(-256),
      products:Object.fromEntries([...store.products].slice(-256)),
    }));
  } catch {}
}

function attribution(store, slug) {
  if (!store.products.has(slug)) {
    store.products.set(slug, {source:store.source, device:store.device});
    remember(store);
  }
  return store.products.get(slug);
}

function send(event, identity) {
  const store = state();
  if (!store || store.page.document.visibilityState !== 'visible') return;
  const day = new Date().toISOString().slice(0, 10);
  const key = day + '/' + event + '/' + identity;
  if (store.events.has(key)) return;
  store.events.add(key);
  const isSearch = event === 'zero-search';
  const {source,device} = isSearch ? store : attribution(store, identity);
  const requestedLocale = store.page.PortfolioRegional?.code || store.page.document.documentElement.lang;
  let locale;
  try { [locale] = Intl.getCanonicalLocales(requestedLocale || 'en-US'); } catch { locale = 'en-US'; }
  remember(store);
  const forget = () => {
    store.events.delete(key);
    remember(store);
  };
  try {
    return store.page.fetch('/cms/growth', {
      method:'POST', credentials:'omit', keepalive:true, referrerPolicy:'origin',
      headers:{'content-type':'application/json'},
      body:JSON.stringify({event, ...(isSearch ? {topic:identity} : {slug:identity}), session:store.session, source, device, locale}),
    }).then(response => { if (!response.ok) forget(); }, forget);
  } catch {
    forget();
  }
}

export function rememberStoreArrival() {
  const store = state();
  if (store) remember(store);
}

export function intakeGrowthDetails() {
  const store = state();
  if (!store) return {};
  remember(store);
  return {growthSource:store.source, growthDevice:store.device, ...(store.landing ? {growthLanding:store.landing} : {})};
}

export function recordProductGrowth(event, slug) {
  if (['view','start'].includes(event) && typeof slug === 'string' && slugPattern.test(slug)) return send(event, slug);
}

export function recordZeroSearch(query) {
  const normalized = query.normalize('NFKD').replace(/\p{M}/gu, '');
  const topic = topics.find(([, pattern]) => pattern.test(normalized))?.[0] ?? 'other';
  return send('zero-search', topic);
}

export function productGrowthDetails(slug) {
  const store = state();
  if (!store || typeof slug !== 'string' || !slugPattern.test(slug)) return {};
  const {source,device} = attribution(store, slug);
  return {growthSource:source,growthDevice:device};
}
