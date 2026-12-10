import {rememberStoreArrival} from '../concept-02/store-growth.mjs?v=1';
import {detectMarket, detectedCountry} from './locale-detection.mjs?v=2';
import {preferredLocale, rememberSessionLocale, sessionLocale} from './locale-preference.mjs?v=2';
import {directoryLanguages, getMarket, routeFor} from './markets.mjs?v=2';
import {isLegacyOrderPreview, isPortfolioEntry, portfolioLocation} from './portfolio-routes.mjs?v=2';

const deadline = 500;

export async function firstPartyCountry(view, limit = deadline) {
  const operation = new AbortController();
  let timer;
  const timeout = new Promise(resolve => {
    timer = setTimeout(() => {
      resolve('');
      operation.abort();
    }, limit);
  });
  const trace = (async () => {
    try {
      const response = await view.fetch('/cdn-cgi/trace', {
        signal: operation.signal,
        credentials: 'omit',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) return '';
      // The edge returns several diagnostics. Read only the country field.
      return detectedCountry(await response.text());
    } catch {
      return '';
    }
  })();
  try {
    return await Promise.race([trace, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export async function chooseEntryLocale(view) {
  const saved = preferredLocale(view) || sessionLocale(view);
  if (saved) return saved;
  const country = await firstPartyCountry(view);
  let timeZone;
  try {
    timeZone = new (view.Intl || Intl).DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timeZone = '';
  }
  const languages = view.navigator.languages?.length ? view.navigator.languages : [view.navigator.language];
  const locale = preferredLocale(view) || detectMarket({country, timeZone, languages});
  rememberSessionLocale(view, locale);
  return locale;
}

function explicitLocale(url) {
  const requested = url.searchParams.get('lang')?.trim().toLowerCase();
  if (Object.hasOwn(directoryLanguages, requested)) return directoryLanguages[requested];
  if (requested === 'zh' || requested === 'zh-hans') return 'zh-CN';
  if (requested === 'zh-hant') return 'zh-TW';
  return getMarket(requested)?.code;
}

function entryPath(url, destination, locale) {
  const params = new URLSearchParams(url.search);
  const {path, anchor} = destination;
  if (explicitLocale(url)) params.delete('lang');
  return routeFor(locale, path + (params.size ? '?' + params : '') + anchor);
}

function legacyFallback(url) {
  return /^\/(?:index(?:\.html)?)?$/.test(url.pathname) ? '/concept-02/' + url.search + url.hash : undefined;
}

export async function entryDestination(view) {
  const initial = new URL(view.location.href);
  if (!isPortfolioEntry(initial)) return;
  rememberStoreArrival();
  const destination = portfolioLocation(initial);
  if (!destination || isLegacyOrderPreview(initial, destination)) return legacyFallback(initial);
  const locale = destination.market?.code ?? explicitLocale(initial) ?? await chooseEntryLocale(view);
  const current = new URL(view.location.href);
  if (!isPortfolioEntry(current)) return;
  const target = portfolioLocation(current);
  if (!target || isLegacyOrderPreview(current, target)) return legacyFallback(current);
  return entryPath(current, target, target.market?.code ?? explicitLocale(current) ?? preferredLocale(view) ?? locale);
}
