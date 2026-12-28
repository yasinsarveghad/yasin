const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const css = fs.readFileSync(path.join(__dirname,'..','concept-02','market-store.css'),'utf8').split('/* V48:')[1];
test('Store phone footer uses content-fitting rows and equally sized 44px controls',()=>{
  assert.match(css,/@media \(max-width: 600px\)/);
  assert.match(css,/--card-price-height: 44px;/);
  assert.match(css,/--card-buy-height: 44px;/);
  assert.match(css,/grid-template-rows: minmax\(44px,max-content\) minmax\(44px,max-content\);/);
  assert.match(css,/var\(--card-hover,0\)/);
});
test('Only workflow cover art gets the compact 8–10 percent scale adjustment',()=>{
  assert.match(css,/\[data-offering-card=automation\] \.market-photo img \{\s*transform: translateY\(-5%\) scale\(\.92\);/);
  assert.match(css,/@media \(max-width: 380px\)/);
  assert.match(css,/transform: translateY\(-5\.5%\) scale\(\.90\)/);
});
