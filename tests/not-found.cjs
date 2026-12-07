const assert = require('node:assert/strict');
const test = require('node:test');

const page = import('../concept-02/not-found.mjs');
const localeData = import('../locales/markets.mjs');

function errorPage(path, options = {}) {
  const links = ['', '', 'services', 'contact'].map(errorLink => ({dataset:{errorLink}}));
  const text = ['brand', 'title', 'message', 'home', 'services', 'contact'].map(errorCopy => ({dataset:{errorCopy}}));
  const document = {documentElement:{}, querySelectorAll(selector) {
    return selector === '[data-error-link]' ? links : text;
  }};
  return {document, text, links, location:{href:'https://yasin.example' + path}, navigator:{languages:['en-US']}, ...options};
}

test('error recovery keeps the current market and language on all public prefixes', async () => {
  const [{localizeNotFound}, {markets}] = await Promise.all([page, localeData]);
  const titles = new Map();
  for (const market of markets) {
    const prefix = `/${market.code.toLowerCase()}/`;
    const view = errorPage(`${prefix}no-page/?lang=es`);
    localizeNotFound(view);
    assert.equal(view.document.documentElement.lang, market.code);
    assert.equal(view.document.documentElement.dir, market.dir);
    assert.deepEqual(view.links.map(link => link.href), [prefix, prefix, `${prefix}services/`, `${prefix}contact/`]);
    assert.ok(view.text.every(element => element.textContent));
    const title = view.text.find(element => element.dataset.errorCopy === 'title').textContent;
    assert.ok(view.document.title.startsWith(title));
    if (titles.has(market.language)) assert.equal(title, titles.get(market.language));
    titles.set(market.language, title);
  }
  assert.equal(new Set(titles.values()).size, 7);
  assert.equal(titles.get('fa'), 'صفحه پیدا نشد');
  assert.equal(titles.get('ar'), 'الصفحة غير موجودة');
});

test('unprefixed errors use explicit or legacy locale, then the saved or browser locale', async () => {
  const {localizeNotFound} = await page;
  for (const [path, options, expected] of [
    ['/missing/?lang=de', {}, 'de-DE'],
    ['/guides/missing/fa/', {}, 'fa-IR'],
    ['/missing/', {localStorage:{getItem:() => 'es-AR'}}, 'es-AR'],
    ['/missing/', {navigator:{language:'zh-TW'}}, 'zh-TW'],
  ]) {
    const view = errorPage(path, options);
    localizeNotFound(view);
    assert.equal(view.document.documentElement.lang, expected, path);
  }
});
