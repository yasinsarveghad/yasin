const assert = require('node:assert/strict');
const test = require('node:test');

const suggestion = import('../locales/market-suggestion.mjs');
const flush = () => new Promise(resolve => setImmediate(resolve));

function fixture(initial) {
  const href = 'https://yasin.example/concept-02/?category=systems#/services';
  const saved = new Map();
  let value = initial;
  let observe;
  const view = {
    location: {href},
    localStorage: {getItem: key => saved.get(key) ?? null},
    sessionStorage: {getItem: () => null},
    MutationObserver: class {
      constructor(callback) { this.callback = callback; }
      observe() { observe = this.callback; }
      disconnect() { observe = null; }
    },
  };
  const link = {
    ownerDocument: {defaultView: view},
    get href() { return new URL(value, href).href; },
    set href(next) { value = next; observe?.(); },
  };
  return {view, link, saved};
}

test('a background detected suggestion preserves the route, parameters and fragment', async () => {
  const {wireMarketSuggestion} = await suggestion;
  const {view, link} = fixture('/markets/fa/?from=contact&service=dashboards#regions');
  const original = view.location.href;
  const stop = wireMarketSuggestion(link, {chooseLocale: async () => 'fa-IR'});
  assert.equal(new URL(link.href).searchParams.has('suggested'), false);
  await flush();
  assert.equal(link.href, 'https://yasin.example/markets/fa/?from=contact&service=dashboards&suggested=fa-IR#regions');
  assert.equal(view.location.href, original);

  link.href = '/markets/?from=services%2Fdashboards&theme=dark';
  assert.equal(new URL(link.href).searchParams.get('from'), 'services/dashboards');
  assert.equal(new URL(link.href).searchParams.get('theme'), 'dark');
  assert.equal(new URL(link.href).searchParams.get('suggested'), 'fa-IR');
  stop();
  link.href = '/markets/?from=journal';
  assert.equal(new URL(link.href).searchParams.has('suggested'), false);
});

test('a manual preference wins over detection and unrelated destinations are untouched', async () => {
  const {wireMarketSuggestion} = await suggestion;
  const {link, saved} = fixture('/markets/');
  saved.set('yasin-preferred-market', 'es-MX');
  const stop = wireMarketSuggestion(link, {chooseLocale: () => 'de-DE'});
  assert.equal(new URL(link.href).searchParams.get('suggested'), 'es-MX');
  await flush();
  assert.equal(new URL(link.href).searchParams.get('suggested'), 'es-MX');
  link.href = 'https://example.test/markets/?from=services';
  assert.equal(link.href, 'https://example.test/markets/?from=services');
  link.href = '/work/';
  assert.equal(link.href, 'https://yasin.example/work/');
  stop();
});

test('unrecognized or unavailable suggestions leave the directory usable', async () => {
  const {wireMarketSuggestion} = await suggestion;
  for (const chooseLocale of [() => 'fr-CA', async () => { throw new Error('Offline'); }]) {
    const {link} = fixture('/markets/?from=about');
    const stop = wireMarketSuggestion(link, {chooseLocale});
    await flush();
    assert.equal(link.href, 'https://yasin.example/markets/?from=about');
    stop();
  }
});
