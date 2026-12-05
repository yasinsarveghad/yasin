const assert = require('node:assert/strict');
const test = require('node:test');

const origin = 'https://example.test';
const bridge = import('../concept-02/legacy-market-route.mjs');
const registry = import('../locales/markets.mjs');

test('language choices retain the matching page and its supported context', async () => {
  const {legacyRegionalPath, legacyMarketPickerURL} = await bridge;
  const cases = [
    ['/concept-02/#/home', ''],
    ['/concept-02/#/services/websites', 'services/websites'],
    ['/concept-02/#/store/aspectly-pro', 'templates/aspectly-pro'],
    ['/concept-02/#/blog', 'journal'],
    ['/guides/ui-ux-design-before-development/fa/#related', 'guides/ui-ux-design-before-development#related'],
    ['/templates/#market-catalog', 'templates#catalog'],
    ['/templates/aspectly-pro/checkout/', 'templates/aspectly-pro/checkout'],
    ['/services/mobile-apps/fa/', 'services/mobile-apps'],
    ['/work/workflow-automation/', 'work/workflow-automation'],
    ['/journal/connect-with-intention/', 'journal/connect-with-intention'],
    ['/journal/topics/ai-systems/', 'journal/topics/ai-systems'],
    ['/journal/all-posts/', 'journal/all-posts'],
    ['/services/request/?service=software&product=aspectly-pro&theme=dark', 'services/request?service=software&product=aspectly-pro&theme=dark'],
  ];
  for (const [url, expected] of cases) {
    assert.equal(legacyRegionalPath(new URL(url, origin)), expected, url);
  }
  assert.equal(legacyMarketPickerURL(new URL('/services/mobile-apps/fa/', origin), '', 'fa'),
    '/markets/fa/?from=services%2Fmobile-apps');
  assert.equal(legacyMarketPickerURL(new URL('/services/request/?service=software&theme=dark', origin), '', 'en'),
    '/markets/?from=services%2Frequest&service=software&theme=dark');
  assert.equal(legacyMarketPickerURL(new URL('/templates/?theme=dark', origin), '', 'fa', 'light'),
    '/markets/fa/?from=templates&theme=light');
});

test('a manual language choice falls back to an existing section for a removed route', async () => {
  const {legacyRegionalRoute, legacyRegionalPath, legacyMarketPickerURL} = await bridge;
  const unavailable = new URL('/concept-02/#/services/retired', origin);
  assert.equal(legacyRegionalRoute(unavailable), 'services/retired');
  assert.equal(legacyRegionalPath(unavailable), 'services');
  assert.equal(legacyMarketPickerURL(unavailable), '/markets/?from=services');
  const invalidRequest = new URL('/services/request/?service=retired&product=removed&theme=unknown', origin);
  assert.equal(legacyRegionalPath(invalidRequest, '', 'dark'), 'services/request?theme=dark');
});

test('region-directory choices return to the source page with approved filters, stage and anchor', async () => {
  const [{legacyMarketPickerURL, marketDirectoryContext}, {routeFor}] = await Promise.all([bridge, registry]);
  const cases = [
    ['/es-mx/?utm_source=newsletter#faq', '', '/de-ch/?utm_source=newsletter#faq'],
    ['/es-mx/services/?category=systems', 'services', '/de-ch/services/?category=systems'],
    ['/es-mx/services/software/?service=software&plan=professional&view=plans', 'services/software',
      '/de-ch/services/software/?service=software&plan=professional&view=plans'],
    ['/es-mx/services/request/?service=software&plan=professional&theme=dark', 'services/request',
      '/de-ch/services/request/?service=software&plan=professional&theme=dark'],
    ['/es-mx/templates/?category=e-commerce#market-catalog', 'templates', '/de-ch/templates/?category=e-commerce#market-catalog'],
    ['/es-mx/templates/aspectly-pro/checkout/?setup=self&theme=dark#review', 'templates/aspectly-pro/checkout',
      '/de-ch/templates/aspectly-pro/checkout/?theme=dark&setup=self#review'],
    ['/es-mx/guides/workflow-automation-guide/?utm_term=a&utm_term=b#related', 'guides/workflow-automation-guide',
      '/de-ch/guides/workflow-automation-guide/?utm_term=a&utm_term=b#related'],
  ];
  for (const [path, exactPath, target] of cases) {
    const directory = new URL(legacyMarketPickerURL(new URL(path, origin), '', 'es', undefined, exactPath), origin);
    assert.equal(directory.pathname, '/markets/es/');
    const {route, forwarded, anchor} = marketDirectoryContext(directory.searchParams);
    assert.equal(routeFor('de-CH', route + (forwarded.size ? '?' + forwarded : '') + anchor), target, path);
  }

  const invalid = marketDirectoryContext(new URLSearchParams({from: '//example.net', anchor: 'faq', setup: 'self', theme: 'dark'}));
  assert.equal(invalid.route, '');
  assert.equal(invalid.anchor, '');
  assert.equal(invalid.forwarded.toString(), 'theme=dark');
});

test('approved header choices on the directory use the original page context', async () => {
  const {legacyMarketPickerURL, regionalSwitchPath} = await bridge;
  const location = new URL('/markets/es/?from=services%2Fsoftware&service=software&plan=professional&view=plans&theme=dark&anchor=plans#regional-market-grid', origin);
  assert.equal(regionalSwitchPath(location, 'markets', 'light', 'markets'),
    'services/software?service=software&plan=professional&view=plans&theme=light#plans');
  assert.equal(legacyMarketPickerURL(location, 'markets', 'es', 'light', 'markets'),
    '/markets/es/?service=software&plan=professional&view=plans&theme=light&from=services%2Fsoftware&anchor=plans#regional-market-grid');
});
