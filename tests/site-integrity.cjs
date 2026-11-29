const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name));
const icon = '/concept-02/favicon/favicon.svg?v=yasin-4';
const touchIcon = '/concept-02/favicon/favicon-light-180.png?v=yasin-4';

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
      assert.deepEqual(read(path.join('dist', file)), source, file);
    }
  }
  if (hasDeployTree) assert.deepEqual(read('dist/FILE-MANIFEST.json'), read('FILE-MANIFEST.json'));
});
