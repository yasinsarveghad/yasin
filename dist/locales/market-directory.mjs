import {marketDirectoryContext} from '../concept-02/legacy-market-route.mjs?v=7';
import {wireLocaleChoices} from './locale-preference.mjs?v=2';
import {getMarket, routeFor} from './markets.mjs?v=2';

const suggestionLabels = {en: 'Suggested', fa: 'پیشنهادشده', es: 'Sugerido', de: 'Vorgeschlagen',
  ar: 'مقترحة', 'zh-cn': '建议地区', 'zh-tw': '建議地區'};

export function mountMarketDirectory(directory) {
  const {ownerDocument: doc} = directory;
  const view = doc.defaultView;
  const query = new URLSearchParams(view.location.search);
  const {route, forwarded, anchor} = marketDirectoryContext(query);
  const choices = directory.querySelectorAll('a[data-locale-choice]');
  const crosslink = directory.querySelector('[data-market-directory-crosslink]');
  const otherDirectory = new URL(crosslink.href);
  const suggested = getMarket(query.get('suggested'));
  const suggestion = suggested && directory.querySelector(`#regional-market-grid [data-locale-choice="${suggested.code}"]`);

  function updateLinks() {
    const suffix = forwarded.size ? '?' + forwarded : '';
    for (const link of choices) link.href = routeFor(link.dataset.localeChoice, route + suffix + anchor);
    const context = new URLSearchParams(forwarded);
    if (route) context.set('from', route);
    if (anchor) context.set('anchor', anchor.slice(1));
    if (suggested) context.set('suggested', suggested.code);
    otherDirectory.search = context.toString();
    crosslink.href = otherDirectory.href;
  }

  if (suggestion) {
    suggestion.dataset.suggestedMarket = '';
    const label = doc.createElement('span');
    label.className = 'regional-suggestion-label';
    label.textContent = suggestionLabels[getMarket(doc.documentElement.dataset.market)?.language] ?? suggestionLabels.en;
    suggestion.insertBefore(label, suggestion.querySelector('small'));
  }
  wireLocaleChoices(directory);
  updateLinks();
  view.addEventListener('portfolio-theme-change', ({detail}) => {
    if (detail !== 'light' && detail !== 'dark') return;
    forwarded.set('theme', detail);
    updateLinks();
  });
}

const directory = globalThis.document?.querySelector('[data-market-directory]');
if (directory) mountMarketDirectory(directory);
