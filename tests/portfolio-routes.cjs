const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const test = require('node:test');
const {runInNewContext} = require('node:vm');

const aliases = import('../locales/route-aliases.mjs');
const paths = import('../locales/locale-paths.mjs');
const localizer = import('../locales/shared-locale-ui.mjs');

test('clean alias output leaves existing service, guide, journal and product detail URLs intact', async () => {
  const [{routeAliasDocuments}, {localePaths}] = await Promise.all([aliases, paths]);
  const origin = 'https://yasin.example';
  const docs = routeAliasDocuments(origin, localePaths);
  const byPath = new Map(docs);
  assert.equal(byPath.size, docs.length);
  for (const name of ['/about/', '/contact/', '/work/', '/guides/', '/services/', '/services/software/',
    '/concept-01/', '/kaviyan-concept/', '/work-folder-concept/', '/sidefolio/dist/']) {
    assert.ok(byPath.has(name), name);
    assert.match(byPath.get(name), /noindex,follow/);
    assert.match(byPath.get(name), /locale-entry\.mjs\?v=6/);
  }
  assert.ok(byPath.get('/fa-ir/store/').includes('rel="canonical" href="' + origin + '/fa-ir/templates/"'));
  for (const name of ['/services/mobile-apps/', '/services/request/', '/journal/', '/templates/', '/templates/aspectly-pro/',
    '/guides/modern-business-websites/', '/en-us/services/', '/en-us/guides/modern-business-websites/',
    '/concept-01/components.html', '/sidefolio/dist/fonts.css', '/kaviyan-concept/portfolio-nav.js']) {
    assert.equal(byPath.has(name), false, name);
  }
});

test('an explicitly prefixed alias switches directly without locale requests and preserves query and hash', async () => {
  const [{routeAliasDocuments}, {localePaths}] = await Promise.all([aliases, paths]);
  const html = new Map(routeAliasDocuments('https://yasin.example', localePaths)).get('/fa-ir/store/');
  assert.doesNotMatch(html, /locale-entry\.mjs/);
  const query = '?lang=en&theme=dark&tag=a&tag=b';
  const redirects = [];
  const root = {dataset: {}};
  const location = {search: query, hash: '#catalog', replace: url => redirects.push(url)};
  const boot = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  runInNewContext(boot, {document: {documentElement: root}, location, URLSearchParams});
  assert.deepEqual(redirects, ['/fa-ir/templates/?theme=dark&tag=a&tag=b#catalog']);
  assert.equal(root.dataset.theme, 'dark');
});

test('localized links use the clean route and retain intended locale, repeated search keys and sections', async () => {
  const {localizeApprovedHref} = await localizer;
  const regional = {code: 'es-MX', path: 'services'};
  const source = readFileSync(join(__dirname, '../locales/shared-locale-bootstrap.js'), 'utf8');
  runInNewContext(source, {window: {PortfolioRegional: regional}, document: {documentElement: {dataset: {}}},
    location: {search: ''}, URLSearchParams});
  const base = 'https://yasin.example/concept-02/';
  const cases = [
    ['/about/', '/es-mx/about/'],
    ['/contact/?intent=collaboration', '/es-mx/contact/?intent=collaboration'],
    ['/work/#gallery', '/es-mx/work/#gallery'],
    ['/#/home#product', '/es-mx/#product'],
    ['/services/software/index.html?tag=a&tag=b#plans', '/es-mx/services/software/?tag=a&tag=b#plans'],
    ['/concept-02/?service=software&plan=professional#/services/request', '/es-mx/services/request/?service=software&plan=professional'],
    ['#/services/mobile-apps#app-platforms', '/es-mx/guides/mobile-app-development-guide/#platforms'],
    ['/es-Mx/services/index.html?category=systems', '/es-mx/services/?category=systems'],
    ['/fa-ir/portfolio?tag=a&tag=b#gallery', '/fa-ir/work/?tag=a&tag=b#gallery'],
    ['?category=systems#catalog', '/es-mx/services/?category=systems#catalog'],
    ['/concept-02/work-assets/artwork/ys-hero.webp', '/concept-02/work-assets/artwork/ys-hero.webp'],
    ['/kaviyan-concept/projects/fit-for-any-forecast', '/es-mx/work/'],
    ['/kaviyan-concept/services/brand-kit-setup', '/es-mx/services/'],
    ['/concept-02/?order-preview=1#/store/aspectly-pro', '/concept-02/?order-preview=1#/store/aspectly-pro'],
    ['https://outside.example/services/', 'https://outside.example/services/'],
    ['#plans', '#plans'],
  ];
  for (const [input, expected] of cases) assert.equal(localizeApprovedHref(input, base, regional), expected, input);
  assert.equal(regional.href('services?note=why?&tag=x#plans#detail', {tag: 'a'}),
    '/es-mx/services/?note=why%3F&tag=a#plans#detail');
});
