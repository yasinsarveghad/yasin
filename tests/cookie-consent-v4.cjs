const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'..');
const mod = import('../concept-02/cookie-consent.mjs');

test('dist mirrors the approved consent source and all active entry points', () => {
  for (const name of ['concept-02/cookie-consent.css','concept-02/cookie-consent.mjs','concept-02/site-footer.mjs',
    'locales/shared-locale-bootstrap.js','locales/regional.mjs','privacy/index.html']) {
    assert.deepEqual(fs.readFileSync(path.join(root,name)),fs.readFileSync(path.join(root,'dist',name)),name);
  }
  for(const name of ['concept-02/site-footer.mjs','locales/shared-locale-bootstrap.js','locales/regional.mjs','privacy/index.html']) {
    assert.match(fs.readFileSync(path.join(root,name),'utf8'), /cookie-consent\.mjs\?v=ys-cookie-v4/);
  }
});

test('missing, malformed and persisted explicit choices are distinguishable', async () => {
  const {readConsentChoice,PURPOSE,COOKIE}=await mod;
  assert.equal(PURPOSE,'tEtQ');
  assert.equal(COOKIE,'zaraz-consent');
  assert.equal(readConsentChoice(''),undefined);
  assert.equal(readConsentChoice('other=1; zaraz-consent={}'),undefined);
  assert.equal(readConsentChoice('zaraz-consent={"tEtQ":"false"}'),undefined);
  assert.equal(readConsentChoice('zaraz-consent={"tEtQ":true,"other":3}'),undefined);
  assert.equal(readConsentChoice('zaraz-consent=%zz'),undefined);
  assert.equal(readConsentChoice('zaraz-consent={"tEtQ":false}'),false);
  assert.equal(readConsentChoice('other=1; zaraz-consent=%7B%22tEtQ%22%3Atrue%7D'),true);
});

test('binary UI only interoperates with the known real Analytics purpose', async () => {
  const {validEngine}=await mod;
  const api={APIReady:true,purposes:{tEtQ:{name:{en:'Analytics'}}},set(){},get(){return false},sendQueuedEvents(){}};
  assert.equal(validEngine(api),true);
  assert.equal(validEngine({...api,APIReady:false}),false);
  assert.equal(validEngine({...api,purposes:{other:{name:{en:'Analytics'}}}}),false);
  assert.equal(validEngine({...api,purposes:{tEtQ:{name:{en:'Marketing'}}}}),false);
  assert.equal(validEngine({...api,purposes:{...api.purposes,other:{name:{en:'Advertising'}}}}),false);
  assert.equal(validEngine({...api,set:null}),false);
});

test('all twenty markets use seven localized copy packs and preserve two equal decisions', async () => {
  const {COPY,languageFor}=await mod;
  const map={
    en:['en-US','en-GB','en-CA','en-AU','en-AE'],
    es:['es-ES','es-MX','es-CO','es-CL','es-AR'],
    de:['de-DE','de-AT','de-CH'],
    'zh-cn':['zh-CN'],'zh-tw':['zh-TW'],fa:['fa-IR'],ar:['ar-AE','ar-SA','ar-QA','ar-KW']
  };
  assert.equal(Object.values(map).flat().length,20);
  assert.equal(Object.keys(COPY).length,7);
  for(const [language,codes] of Object.entries(map)) {
    assert.equal(Object.keys(COPY[language]).length,7);
    for(const code of codes)assert.equal(languageFor(code),language);
  }
  const css=fs.readFileSync(path.join(root,'concept-02/cookie-consent.css'),'utf8');
  assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css,/ys-cookie-breathe 2\.8s/);
  assert.match(css,/prefers-reduced-motion:reduce/);
  const source=fs.readFileSync(path.join(root,'concept-02/cookie-consent.mjs'),'utf8');
  assert.match(source,/actions\.append\(accept,reject\)/);
  assert.doesNotMatch(source,/document\.cookie\s*=|doc\.cookie\s*=|setAll\(true\)|showModal\(/);
});

test('legacy interactive checkouts, 404 and standalone previews load consent without blocking the original script', async () => {
  const paths = ['concept-02/site-scroll.mjs','concept-02/not-found.mjs',
    'cloud-companions/index.html','concept-01/components.html','concept-02/devices.html',
    'concept-02/favicon/preview.html','concept-02/symbols.html'];
  for (const name of paths) {
    const source=fs.readFileSync(path.join(root,name),'utf8');
    assert.deepEqual(fs.readFileSync(path.join(root,name)),fs.readFileSync(path.join(root,'dist',name)),name);
    assert.match(source,/cookie-consent\.mjs\?v=ys-cookie-v4/,name);
    if (name.endsWith('.mjs')) assert.match(source,/void import\(.+cookie-consent.+\)\.catch\(\(\) => \{\}\)/,name);
    else assert.match(source,/<script type="module" src="\/concept-02\/cookie-consent\.mjs\?v=ys-cookie-v4"><\/script><\/head>/,name);
  }
  const {mountCookieConsent}=await mod;
  assert.equal(mountCookieConsent({top:{},self:{}},null),undefined,'iframe must not mount another banner');
});
