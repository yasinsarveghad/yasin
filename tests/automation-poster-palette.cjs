'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const repo = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(repo, 'concept-02/market-store.css'), 'utf8');
const dist = fs.readFileSync(path.join(repo, 'dist/concept-02/market-store.css'), 'utf8');
const assetsDir = path.join(repo, 'concept-02/store-assets/offerings');
const assets = fs.readdirSync(assetsDir).filter(x => /^workflow-.*\.webp$/.test(x));
const covers = assets.filter(x => !/-detail-/.test(x)).sort();
assert.equal(covers.length, 20);
assert.equal(assets.length, 80);
const start = css.indexOf('/* V57 — automation artwork only.');
assert.ok(start >= 0, 'Missing automation palette section');
const rules = Array.from(css.slice(start).matchAll(/img\[src\*="\/concept-02\/store-assets\/offerings\/(workflow-[a-z-]+)\.webp"\],\s*img\[src\*="\/concept-02\/store-assets\/offerings\/\1-detail-"\]\s*\{\s*filter: url\("([^"]+)"\) !important;\s*\}/g));
assert.equal(rules.length, covers.length, 'Every cover and its detail variants require a palette rule');
assert.deepEqual(rules.map(m => m[1] + '.webp').sort(), covers);
assert.equal(new Set(rules.map(m => m[2])).size, 20, 'No repeated palette filter');
for (const [,slug,url] of rules) {
  assert.ok(url.startsWith('data:image/svg+xml,') && url.endsWith('#p'));
  const svg = decodeURIComponent(url.slice('data:image/svg+xml,'.length, -2));
  assert.match(svg, /color-interpolation-filters="sRGB"/);
  assert.match(svg, /result="mask"/);
  assert.match(svg, /in="accent" in2="SourceGraphic" operator="over"/);
  assert.doesNotMatch(svg, /<animate|animateTransform|href=|<script/);
  for (let n=1;n<=3;n++) assert.ok(assets.includes(slug + '-detail-' + n + '.webp'));
}
assert.equal(dist, css, 'Source/dist CSS must match to avoid stale deployed visuals');
console.log('Automation poster palette: 20 unique and exact asset-scoped rules, 80 original WebP variants, no animation, source/dist identical.');
