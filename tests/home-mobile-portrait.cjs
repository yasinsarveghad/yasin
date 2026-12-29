const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p));
const assets = 'kaviyan-concept/tecreate-assets/';
const mobile = [
 ['helloyasin-mobile-hero-480.webp','94accf6328d8da6e0e5a197376945c81c8b0c722553bbeb0aef8e81dc5227f85'],
 ['helloyasin-mobile-hero-768.webp','47ec9d19290b0fb98253e3af4cb99ed424b9674e96e42a822368a3b5f34ae50e'],
];
test('approved mobile portraits remain present with exact original image bytes', () => {
 for (const [name, sha] of mobile) {
  const source = read(assets + name);
  assert.equal(crypto.createHash('sha256').update(source).digest('hex'),sha);
  assert.deepEqual(read('dist/'+assets+name), source);
 }
});
test('every localized home uses dedicated portrait only below 600px', () => {
 const markets=fs.readdirSync(path.join(root,'dist')).filter(name=>/^[a-z]{2}-[a-z]{2}$/.test(name));
 assert.equal(markets.length,20);
 for (const p of ['concept-02/home.html','dist/concept-02/home.html', ...markets.map(m=>'dist/'+m+'/index.html')]) {
  const html=read(p).toString('utf8');
  assert.match(html, /<source media="\(max-width: 599px\)" srcset="\/kaviyan-concept\/tecreate-assets\/helloyasin-mobile-hero-480\.webp 480w, \/kaviyan-concept\/tecreate-assets\/helloyasin-mobile-hero-768\.webp 768w"/,p);
  assert.match(html, /<link rel="preload" as="image" imagesrcset="\/kaviyan-concept\/tecreate-assets\/helloyasin-mobile-hero-480\.webp 480w, \/kaviyan-concept\/tecreate-assets\/helloyasin-mobile-hero-768\.webp 768w"[^>]+media="\(max-width: 599px\)"/,p);
  assert.match(html, /class="te-person te-person-right" src="\/kaviyan-concept\/tecreate-assets\/yasin-suit-cutout\.webp"/,p);
 }
});
