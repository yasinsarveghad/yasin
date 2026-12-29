const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('Work related cards use the real header glass action without nested controls',()=>{
 const js=read('work/project.mjs'),css=read('work/project.css');
 assert.equal(js,read('dist/work/project.mjs'));
 assert.equal(css,read('dist/work/project.css'));
 assert.match(js,/import \{glassActionContent, mountGlassAction\} from '\.\.\/concept-02\/glass-action\.mjs\?v=1'/);
 const component=js.match(/\/\/ Use the exact header Explore Store glass content\/optics[\s\S]*?const gallery = main.querySelector/)[0];
 assert.match(component,/main\.querySelectorAll\('\.wk-related-card'\)/);
 assert.match(component,/card\.querySelector\('\.wk-related-action'\)/);
 assert.match(component,/createElement\('span'\)/);
 assert.match(component,/wk-related-glass entry-store market-glass-surface/);
 assert.match(component,/glassActionContent\('', arrow\.outerHTML\)/);
 assert.match(component,/previousLabel\.textContent\.trim\(\)/);
 assert.match(component,/previousControl\.replaceWith\(action\)/);
 assert.match(component,/mountGlassAction\(action\)/);
 assert.doesNotMatch(component,/createElement\('(a|button)'\)|tabIndex|setAttribute\('role'/);
 assert.match(css,/\.wk-related-card:focus-visible \.wk-related-glass/);
 assert.match(css,/\.wk-related-card:hover \.wk-related-glass/);
 assert.match(css,/entry-rim-sweep/);assert.match(css,/entry-star-twinkle/);
 assert.match(css,/@media\(hover:none\),\(pointer:coarse\)/);
 assert.match(css,/\.wk-main\[dir="rtl"\] \.wk-related-glass \.entry-store-icon svg\{scale:-1 1;\}/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});
