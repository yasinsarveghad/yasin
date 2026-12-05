import {chooseEntryLocale} from './locale-entry.mjs?v=6';
import {preferredLocale} from './locale-preference.mjs?v=2';
import {directoryLanguages, directoryPath, getMarket} from './markets.mjs?v=2';

const directories = new Set(Object.keys(directoryLanguages).map(directoryPath));

export function wireMarketSuggestion(link, {view = link?.ownerDocument?.defaultView, chooseLocale = chooseEntryLocale} = {}) {
  if (!link || !view) return () => {};

  let suggested;
  let active = true;
  const applySuggestion = () => {
    const market = getMarket(preferredLocale(view) || suggested);
    if (!active || !market) return;

    const page = new URL(view.location.href);
    const target = new URL(link.href, page);
    if (target.origin !== page.origin || !directories.has(target.pathname)) return;
    if (target.searchParams.get('suggested') === market.code) return;

    target.searchParams.set('suggested', market.code);
    link.href = target.pathname + target.search + target.hash;
  };

  const observer = view.MutationObserver ? new view.MutationObserver(applySuggestion) : null;
  observer?.observe(link, {attributes: true, attributeFilter: ['href']});
  applySuggestion();
  Promise.resolve().then(() => active && chooseLocale(view)).then(code => {
    suggested = code;
    applySuggestion();
  }).catch(() => {});

  return () => {
    active = false;
    observer?.disconnect();
  };
}
