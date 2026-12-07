const assert = require('node:assert/strict');
const {mkdtemp, mkdir, readFile, rm, writeFile} = require('node:fs/promises');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const test = require('node:test');

const originModule = import('../dashboard/worker/site-origin.mjs');
const buildModule = import('../scripts/site-origin.mjs');
const custom = 'https://portfolio.example';

test('site origin accepts an HTTPS root or an HTTP loopback', async () => {
  const {getSiteOrigin} = await originModule;
  assert.equal(getSiteOrigin(custom + '/'), custom);
  assert.equal(getSiteOrigin('http://127.0.0.1:4185'), 'http://127.0.0.1:4185');
  for (const value of ['', 'https://example.com/path/', 'https://user@example.com',
    'https://example.com/?q=test', 'https://example.com%22', 'http://example.com', '/relative']) assert.throws(() => getSiteOrigin(value), /SITE_ORIGIN/);
});

test('the deploy copy rewrites SEO, aliases, and assets to a custom site origin', async t => {
  const {DEFAULT_SITE_ORIGIN} = await originModule;
  const {configureStaticOrigin} = await buildModule;
  const path = await mkdtemp(join(tmpdir(), 'yasin-site-origin-'));
  t.after(() => rm(path, {recursive:true, force:true}));
  await mkdir(join(path, 'fa-ir'));
  const files = [
    ['fa-ir/index.html', '<link rel="canonical" href="' + DEFAULT_SITE_ORIGIN + '/fa-ir/"><meta property="og:image" content="' + DEFAULT_SITE_ORIGIN + '/cover.webp">'],
    ['sitemap.xml', '<loc>' + DEFAULT_SITE_ORIGIN + '/fa-ir/</loc>'],
    ['robots.txt', 'Sitemap: ' + DEFAULT_SITE_ORIGIN + '/sitemap.xml'],
    ['runtime.mjs', 'const canonical = "' + DEFAULT_SITE_ORIGIN + '"; const unrelated = "' + DEFAULT_SITE_ORIGIN + '.example";'],
  ];
  for (const [name, content] of files) await writeFile(join(path, name), content);
  await configureStaticOrigin(path, custom);
  for (const [name] of files) {
    const content = await readFile(join(path, name), 'utf8');
    assert.ok(content.includes(custom), name);
    assert.ok(!content.includes(DEFAULT_SITE_ORIGIN + '/'), name);
  }
  assert.ok((await readFile(join(path, 'runtime.mjs'), 'utf8')).includes(DEFAULT_SITE_ORIGIN + '.example'));
});

test('stored CMS URLs on the former public origin follow the new host', async () => {
  const {DEFAULT_SITE_ORIGIN, portableContentURLs} = await originModule;
  const data = {
    cover:DEFAULT_SITE_ORIGIN + '/cms/media/portrait.webp',
    gallery:['https://images.example/portrait.webp', custom + '/work/assets/example.webp'],
    galleryAlt:['External portrait', 'Work example'],
    actionUrl:DEFAULT_SITE_ORIGIN + '/contact/?topic=design#message',
  };
  assert.deepEqual(portableContentURLs(data, custom), {
    ...data, cover:'/cms/media/portrait.webp',
    gallery:['https://images.example/portrait.webp', '/work/assets/example.webp'],
    actionUrl:'/contact/?topic=design#message',
  });
  assert.equal(portableContentURLs(data, DEFAULT_SITE_ORIGIN), data);
});
