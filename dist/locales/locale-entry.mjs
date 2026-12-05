import {detectMarket, detectedCountry} from './locale-detection.mjs?v=1';
import {preferredLocale, rememberSessionLocale, sessionLocale} from './locale-preference.mjs?v=1';
import {localePaths} from './locale-paths.mjs?v=3';
import {directoryLanguages, getMarket, routeFor} from './markets.mjs?v=2';

const deadline = 750;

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

function isEntry(url) {
  return url.pathname === '/' || url.pathname === '/index.html';
}

function entryPath(url, locale) {
  const params = new URLSearchParams(url.search);
  let path = '';
  let anchor = url.hash;
  if (anchor.startsWith('#/')) {
    const [route, section] = anchor.slice(2).split('#', 2);
    path = route.replace(/\/$/, '')
      .replace(/^home$/, '')
      .replace(/^store(?=\/|$)/, 'templates')
      .replace(/^blog(?=\/|$)/, 'journal');
    if (!localePaths.has(path)) return '/concept-02/' + url.search + url.hash;
    anchor = section ? '#' + section : '';
  }
  if (explicitLocale(url)) params.delete('lang');
  return routeFor(locale, path + (params.size ? '?' + params : '') + anchor);
}

export async function entryDestination(view) {
  const initial = new URL(view.location.href);
  if (!isEntry(initial)) return;
  const locale = explicitLocale(initial) ?? await chooseEntryLocale(view);
  const current = new URL(view.location.href);
  if (!isEntry(current)) return;
  return entryPath(current, explicitLocale(current) ?? preferredLocale(view) ?? locale);
}
