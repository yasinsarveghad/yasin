const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const test = require('node:test');
const {runInNewContext} = require('node:vm');

const entry = import('../locales/locale-entry.mjs');
const preferences = import('../locales/locale-preference.mjs');
const registry = import('../locales/markets.mjs');

function storage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    values,
  };
}

function windowFor({path = '/concept-02/#/home', country = 'AE', zone = 'Asia/Dubai', languages = ['ar-AE', 'en'], fetch} = {}) {
  const requests = [];
  const redirects = [];
  const location = new URL(path, 'https://yasin.titanaraino.chatgpt.site');
  location.replace = url => redirects.push(url);
  const view = {
    localStorage: storage(),
    sessionStorage: storage(),
    location,
    navigator: {languages},
    Intl: {DateTimeFormat: class {resolvedOptions() {return {timeZone: zone};}}},
    async fetch(url, options) {
      requests.push([url, options]);
      return fetch ? fetch(options) : {ok: true, text: async () => 'ip=203.0.113.5\nloc=' + country + '\n'};
    },
  };
  return {view, requests, redirects};
}

test('first visit reads only same-origin country and leaves the current route intact', async () => {
  const {chooseEntryLocale} = await entry;
  const {view, requests, redirects} = windowFor({
    path: '/concept-02/?utm_campaign=launch#/services/websites',
  });
  assert.equal(await chooseEntryLocale(view), 'ar-AE');
  assert.deepEqual(redirects, []);
  assert.equal(requests.length, 1);
  assert.equal(requests[0][0], '/cdn-cgi/trace');
  assert.equal(requests[0][1].credentials, 'omit');
  assert.deepEqual([...view.localStorage.values], []);
  assert.deepEqual([...view.sessionStorage.values], [['yasin-session-market', 'ar-AE']]);
  assert.equal(await chooseEntryLocale(view), 'ar-AE');
  assert.equal(requests.length, 1, 'The detected market is reused within the tab');
});

test('a deliberate language choice overrides region detection on future entries', async () => {
  const {chooseEntryLocale} = await entry;
  const {wireLocaleChoices} = await preferences;
  const {view, requests, redirects} = windowFor();
  const root = {
    defaultView: view,
    addEventListener(type, listener, options) {
      assert.equal(type, 'click');
      assert.equal(options.capture, true);
      listener({button: 0, target: {closest: () => ({dataset: {localeChoice: 'es-MX'}})}});
    },
  };
  wireLocaleChoices(root);
  assert.equal(await chooseEntryLocale(view), 'es-MX');
  assert.deepEqual(redirects, []);
  assert.deepEqual([...view.localStorage.values], [['yasin-preferred-market', 'es-MX']]);
  assert.equal(requests.length, 0);
});

test('the compatibility entry resolves clean URLs and retains the approved application fallback', () => {
  const html = readFileSync(join(__dirname, '../concept-02/index.html'), 'utf8');
  assert.match(html, /locale-entry\.mjs\?v=6/);
  assert.match(html, /entryDestination\(window\)/);
  assert.match(html, /fetch\(sourcePath \+ revision\)/);
  assert.match(html, /fetch\(sourcePath \+ '\.html' \+ revision\)/);
  assert.match(html, /document\.write\(html\)/);
});

test('the bare entry detects and applies all twenty regional homes', async () => {
  const [{entryDestination}, {markets}] = await Promise.all([entry, registry]);
  for (const {code, region, timeZone} of markets) {
    const {view, requests} = windowFor({path: '/', country: region, zone: timeZone, languages: [code]});
    assert.equal(await entryDestination(view), '/' + code.toLowerCase() + '/', code);
    assert.equal(requests.length, 1, code);
    assert.equal(requests[0][0], '/cdn-cgi/trace', code);
  }
});

test('root links keep the selected locale, route, search values and anchor', async () => {
  const [{entryDestination}, {rememberLocale}] = await Promise.all([entry, preferences]);
  const cases = [
    ['/index.html?utm_source=newsletter', '/es-mx/?utm_source=newsletter'],
    ['/?utm_campaign=launch&utm_term=one&utm_term=two#product', '/es-mx/?utm_campaign=launch&utm_term=one&utm_term=two#product'],
    ['/?theme=dark#faq', '/es-mx/?theme=dark#faq'],
    ['/?lang=en&theme=light#faq', '/en-us/?theme=light#faq'],
    ['/?lang=fa&tag=project#/home#product', '/fa-ir/?tag=project#product'],
    ['/?lang=zh-hant#faq', '/zh-tw/#faq'],
    ['/?lang=ar-sa&service=software&plan=professional#/services/request', '/ar-sa/services/request/?service=software&plan=professional'],
    ['/?theme=dark#/services/mobile-apps#plans', '/es-mx/services/mobile-apps/?theme=dark#plans'],
    ['/?category=portfolio#/store', '/es-mx/templates/?category=portfolio'],
    ['/?setup=brand#/store/aspectly-pro/checkout', '/es-mx/templates/aspectly-pro/checkout/?setup=brand'],
    ['/?utm_source=home#/blog/top', '/concept-02/?utm_source=home#/blog/top'],
    ['/#/journal/topics/automation', '/es-mx/journal/topics/automation/'],
    ['/#/guides/workflow-automation-guide#related', '/es-mx/guides/workflow-automation-guide/#related'],
  ];
  for (const [path, expected] of cases) {
    const {view, requests} = windowFor({path});
    rememberLocale(view, 'es-MX');
    assert.equal(await entryDestination(view), expected, path);
    assert.equal(requests.length, 0, path);
    assert.equal(view.localStorage.getItem('yasin-preferred-market'), 'es-MX', path);
  }
});

test('a deep link or a history visit cannot be redirected by the stored locale', async () => {
  const [{entryDestination}, {rememberLocale}, {markets}] = await Promise.all([entry, preferences, registry]);
  const paths = [
    '/concept-02/?order-preview=1#/store',
    '/concept-02/?order-preview=1#/store/aspectly-pro',
    '/concept-02/#/retired',
    '/services/mobile-apps/',
    '/services/mobile-apps/fa/',
    '/guides/workflow-automation-guide/fa/#related',
    '/services/request/?service=software&plan=professional',
    ...markets.map(({code}) => `/${code.toLowerCase()}/work/workflow-automation/?utm_medium=share#project-views`),
  ];
  for (const path of paths) {
    const {view, requests, redirects} = windowFor({path});
    rememberLocale(view, 'es-MX');
    assert.equal(await entryDestination(view), undefined, path);
    assert.deepEqual(requests, [], path);
    assert.deepEqual(redirects, [], path);
  }
});

test('aliases and old hash service URLs preserve market, plans, tracking and guide section', async () => {
  const [{entryDestination}, {rememberLocale}, {markets}] = await Promise.all([entry, preferences, registry]);
  const paths = [
    ['/work/?utm_source=card#gallery', '/es-mx/work/?utm_source=card#gallery'],
    ['/about/?lang=fa', '/fa-ir/about/'],
    ['/contact?intent=collaboration', '/es-mx/contact/?intent=collaboration'],
    ['/services/?theme=dark&category=product', '/es-mx/services/?theme=dark&category=product'],
    ['/services/dashboards/?service=dashboards&plan=professional&view=plans#plans',
      '/es-mx/services/dashboards/?service=dashboards&plan=professional&view=plans#plans'],
    ['/concept-02/?lang=fa&service=mobile-apps&plan=essential&view=plans#/services/mobile-apps#plans',
      '/fa-ir/services/mobile-apps/?service=mobile-apps&plan=essential&view=plans#plans'],
    ['/concept-02/?lang=en#/services/mobile-apps#app-resilience', '/en-us/guides/mobile-app-development-guide/#booking-preview'],
    ['/concept-02/?lang=fa#services/mobile-apps', '/fa-ir/services/mobile-apps/'],
    ['/blog/', '/es-mx/journal/'],
    ['/store/?category=service#market-catalog', '/es-mx/templates/?category=service#market-catalog'],
    ['/concept-01/?theme=dark#faq', '/es-mx/?theme=dark#faq'],
    ['/kaviyan-concept/?lang=fa#/services/software#plans', '/fa-ir/services/software/#plans'],
    ['/work-folder-concept/index.html?lang=de#gallery', '/de-de/work/#gallery'],
    ['/sidefolio/dist/?category=service&order-preview=1#market-catalog', '/es-mx/templates/?category=service&order-preview=1#market-catalog'],
    ...markets.map(({code}) => [`/${code}/portfolio/?lang=fa&utm_term=a&utm_term=b#gallery`,
      `/${code.toLowerCase()}/work/?utm_term=a&utm_term=b#gallery`]),
  ];
  for (const [path, expected] of paths) {
    const {view, requests} = windowFor({path});
    rememberLocale(view, 'es-MX');
    assert.equal(await entryDestination(view), expected, path);
    assert.equal(requests.length, 0, path);
  }
});

test('the entry bootstrap uses one history replacement and tolerates module delays', async () => {
  const {entryDestination} = await entry;
  const html = readFileSync(join(__dirname, '../index.html'), 'utf8');
  const boot = html.match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace("import('/locales/locale-entry.mjs?v=6')", 'loadEntry()');
  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)]
    .map(([, hreflang, href]) => ({hreflang, href}));
  assert.match(html, /html\[data-entry-pending\] body \{visibility:hidden\}/);
  assert.match(html, /<a href="\/en-us\/">/);
  function bootstrap(path, loadEntry, preferred) {
    const {view, redirects} = windowFor({path});
    const root = {dataset: {}};
    let expire;
    view.localStorage.setItem('yasin-portfolio-theme', 'dark');
    if (preferred) view.localStorage.setItem('yasin-preferred-market', preferred);
    runInNewContext(boot, {
      document: {documentElement: root, querySelectorAll: () => alternates}, window: view, location: view.location,
      localStorage: view.localStorage, sessionStorage: view.sessionStorage, URL, URLSearchParams,
      loadEntry, setTimeout(callback) { expire = callback; return 1; }, clearTimeout() {},
    });
    return {redirects, root, timeout: () => expire()};
  }

  const normal = bootstrap('/?lang=de#/work', async () => ({entryDestination}));
  assert.equal(normal.root.dataset.entryPending, '');
  assert.equal(normal.root.dataset.theme, 'dark');
  await new Promise(setImmediate);
  normal.timeout();
  assert.deepEqual(normal.redirects, ['/de-de/work/']);

  let lateAnswer;
  const slow = bootstrap('/?theme=dark#faq', () => new Promise(resolve => {lateAnswer = resolve;}));
  slow.timeout();
  lateAnswer({entryDestination});
  await new Promise(setImmediate);
  assert.deepEqual(slow.redirects, ['/en-us/?theme=dark#faq']);

  const saved = bootstrap('/?theme=light#faq', () => new Promise(() => {}), 'de-CH');
  saved.timeout();
  assert.equal(saved.root.dataset.theme, 'light');
  assert.deepEqual(saved.redirects, ['/de-ch/?theme=light#faq']);

  const legacy = bootstrap('/?lang=fa#/services/software#plans', () => new Promise(() => {}));
  legacy.timeout();
  assert.deepEqual(legacy.redirects, ['/concept-02/?lang=fa#/services/software#plans']);
});

test('failed or slow edge lookup gracefully falls back to device timezone', async () => {
  const {chooseEntryLocale, firstPartyCountry} = await entry;
  const denied = windowFor({zone: 'Asia/Taipei', languages: ['en-US'], fetch: () => Promise.reject(new Error('Offline'))});
  denied.view.localStorage = denied.view.sessionStorage = null;
  assert.equal(await chooseEntryLocale(denied.view), 'zh-TW');
  const slow = windowFor({fetch: () => new Promise(() => {})});
  assert.equal(await firstPartyCountry(slow.view, 5), '');
  assert.equal(slow.requests[0][1].signal.aborted, true);
});

test('a manual preference set during a pending lookup supersedes its result', async () => {
  const {chooseEntryLocale} = await entry;
  const {rememberLocale} = await preferences;
  let complete;
  const {view, redirects} = windowFor({fetch: () => new Promise(resolve => {complete = resolve;})});
  const pending = chooseEntryLocale(view);
  rememberLocale(view, 'fa-IR');
  complete({ok: true, text: async () => 'loc=AE'});
  assert.equal(await pending, 'fa-IR');
  assert.deepEqual(redirects, []);
});
