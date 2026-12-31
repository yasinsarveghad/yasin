const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const path = require('node:path');
const root = path.join(__dirname,'..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const home = read('concept-02/home-content.mjs');
const homeCss = read('concept-02/home-studio.css');
const profile = read('concept-02/profile.js');
const services = read('concept-02/services-page.css');
const pairs = [['websites','campaign-production'],['interface-design','template-design'],['automation','localization-at-scale'],['ai-systems','team-onboarding']];
test('Home only exposes exactly four featured service routes across SSR/Framer link variants',()=>{
  assert.match(home,/const featuredServiceSlugs = \['websites', 'interface-design', 'automation', 'ai-systems'\]/);
  const scoped = homeCss.slice(homeCss.indexOf('/* Home only:'));
  const allowlist = scoped.split('))) { display: none !important; }')[0];
  assert.match(allowlist,/#main #services \[data-framer-name="Service List"\] > :is\(\.ssr-variant, \[data-framer-name="Service Tile"\]\):not\(:has\(a:is\(/);
  for(const [index,[slug,key]] of pairs.entries()){
    assert.ok(allowlist.includes('[href$="/services/'+slug+'/"]'));
    assert.ok(allowlist.includes('[data-original-home-href="./services/'+key+'"]'));
    assert.ok(scoped.includes('--ys-featured-number: "0'+(index+1)+'"'));
  }
  assert.equal([...allowlist.matchAll(/\[data-original-home-href=/g)].length,4);
  assert.match(home,/text\(number, String\(featuredIndex \+ 1\)\.padStart\(2, '0'\)\)/);
  assert.match(home,/anchor\.dataset\.homeFeaturedNumberReady = ''/);
});
test('About removes only the three-portrait gallery; keeps hero, practical sections and contact',()=>{
  assert.doesNotMatch(profile,/class="ob-gallery ob-reveal"|about-navy-profile\.webp|about-brown-hoodie\.webp|about-mint-profile\.webp/);
  assert.match(profile,/about-gray-blazer\.webp/);
  assert.match(profile,/class="ob-practice"/);
  assert.match(profile,/data-connect-card/);
});
test('Services header copy inverts color in the hero scope only',()=>{
  const scoped=services.slice(services.indexOf('/* Services catalog hero only:'));
  assert.match(scoped,/\.av-services \.av-services-hero \{\s*--av-hero-copy-ink: #fff/);
  assert.match(scoped,/:is\(html\[data-theme="dark"\], body\.dark\) \.av-services \.av-services-hero \{\s*--av-hero-copy-ink: #000/);
  assert.match(scoped,/\.av-services \.av-services-hero h1/);
  assert.match(scoped,/\.av-services \.av-services-hero-side p/);
  assert.match(scoped,/\.av-services \.av-services-hero a\.av-hero-pill/);
  assert.doesNotMatch(scoped,/entry-navigation|av-filter-bar|av-card/);
});
test('All four deployable assets match source byte-for-byte',()=>{
  for(const f of ['home-content.mjs','home-studio.css','profile.js','services-page.css'])
    assert.equal(read('concept-02/'+f),read('dist/concept-02/'+f),f);
});
