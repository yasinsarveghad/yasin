const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const {runInNewContext} = require('node:vm');

const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name));
const icon = '/concept-02/favicon/favicon.svg?v=yasin-4';
const touchIcon = '/concept-02/favicon/favicon-light-180.png?v=yasin-4';
const retiredEntries = new Map([
  ['concept-01/index.html', '/en-us/'],
  ['kaviyan-concept/index.html', '/en-us/'],
  ['work-folder-concept/index.html', '/en-us/work/'],
  ['sidefolio/dist/index.html', '/en-us/templates/'],
]);

function indexPages(directory) {
  return fs.readdirSync(path.join(root, directory), {withFileTypes: true}).flatMap(entry => {
    const name = path.join(directory, entry.name);
    if (entry.isDirectory()) return indexPages(name);
    return entry.name === 'index.html' ? [name] : [];
  });
}

test('public routes use the same favicon and touch icon', () => {
  const pages = ['index.html', 'concept-02/index.html', 'concept-02/home.html',
    'concept-02/portfolio-shell.html', ...['journal', 'services', 'templates', 'work'].flatMap(indexPages)];
  for (const page of pages) {
    const head = read(page).toString().split('</head>')[0];
    const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(match => match[0]);
    for (const [rel, expected] of [['icon', icon], ['apple-touch-icon', touchIcon]]) {
      const candidates = links.filter(link => link.includes('rel="' + rel + '"'));
      if (page === 'index.html' && rel === 'icon') {
        const raster = '/concept-02/favicon/ys-192.png';
        assert.ok(candidates.shift()?.includes('type="image/png" sizes="192x192" href="' + raster + '"'));
        const png = read(raster.slice(1));
        assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [192, 192]);
      }
      assert.equal(candidates.length, 1, page + ' ' + rel);
      assert.ok(candidates[0].includes('href="' + expected + '"'), page);
      assert.ok(fs.existsSync(path.join(root, expected.slice(1).split('?')[0])), expected);
    }
  }
  assert.deepEqual(read('favicon.ico'), read('concept-02/favicon/favicon.ico'));
});

test('manifest matches source checksums and deployed copies', () => {
  const manifest = JSON.parse(read('FILE-MANIFEST.json'));
  const hasDeployTree = fs.existsSync(path.join(root, 'dist/index.html'));
  for (const [file, expected] of Object.entries(manifest)) {
    const source = read(file);
    assert.equal(createHash('sha256').update(source).digest('hex'), expected, file);
    if (hasDeployTree && fs.existsSync(path.join(root, 'dist', file))) {
      const deployed = read(path.join('dist', file));
      const redirect = retiredEntries.get(file);
      if (redirect) {
        assert.match(deployed.toString(), /<meta name="robots" content="noindex,follow">/, file);
        assert.ok(deployed.includes(`href="https://yasin.titanaraino.chatgpt.site${redirect}"`), file);
      } else {
        assert.deepEqual(deployed, source, file);
      }
    }
  }
  if (hasDeployTree) assert.deepEqual(read('dist/FILE-MANIFEST.json'), read('FILE-MANIFEST.json'));
});

test('Home components mount once even when the browser has no hydration mark', () => {
  const source = read('concept-02/home-ready.mjs').toString().replace('export function ', 'function ');
  const events = new Map(), timers = new Map();
  let observed, mounted = 0, timerId = 0;
  const hydration = new Map();
  const context = {
    performance: {getEntriesByName: name => hydration.get(name) ?? []},
    document: {readyState: 'loading'},
    window: {
      addEventListener: (name, callback) => events.set(name, callback),
      removeEventListener: name => events.delete(name),
    },
    setTimeout(callback) {timers.set(++timerId, callback); return timerId;},
    clearTimeout(id) {timers.delete(id);},
    PerformanceObserver: class {
      constructor(callback) {observed = callback;}
      observe() {}
      disconnect() {}
    },
    mount() {mounted++;},
  };
  runInNewContext(source + '\nwhenHomeReady(mount)', context);
  events.get('load')();
  timers.get(timerId)();
  observed({getEntriesByName: () => [1]});
  assert.equal(mounted, 1);
  assert.equal(timers.size, 0);

  context.PerformanceObserver = undefined;
  context.document.readyState = 'complete';
  runInNewContext(source + '\nwhenHomeReady(mount)', {...context});
  timers.get(timerId)();
  assert.equal(mounted, 2);
});

test('native fragment navigation stays on the localized shell with a different asset base', () => {
  const source = read('concept-02/site-scroll.mjs').toString();
  const location = new URL('https://yasin.example/fa-ir/services/mobile-apps/?theme=dark');
  const events = new Map();
  const link = {hash: '#content', pathname: '/concept-02/', search: '', target: '', hasAttribute: () => false};
  let focused = false, scrolled = false, redirected, prevented = false;
  const target = {
    matches: () => false, hasAttribute: () => false,
    focus() {focused = true;}, scrollIntoView() {scrolled = true;},
  };
  runInNewContext(source, {
    location, navigator: {connection: {saveData: true}},
    document: {
      body: {hasAttribute: () => false},
      addEventListener: (name, callback) => events.set(name, callback),
      getElementById: name => name === 'content' ? target : null,
    },
    history: {pushState(_state, _unused, href) {redirected = href;}},
    window: {addEventListener() {}},
    matchMedia: () => ({matches: true, addEventListener() {}}),
    cancelAnimationFrame() {},
  });
  events.get('click')({button: 0, target: {closest: () => link}, preventDefault() {prevented = true;}});
  assert.equal(redirected, '/fa-ir/services/mobile-apps/?theme=dark#content');
  assert.ok(prevented && focused && scrolled);
});
