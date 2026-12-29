const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=process.env.CONTACT_ICON_ROOT||path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');

test('Home contact uses a permanently visible real submit icon instead of the masked generic pseudo-arrow',()=>{
 const css=read('concept-02/home-process-contact.css');
 assert.equal(css,read('dist/concept-02/home-process-contact.css'));
 const scope='#main #contact .connect-card button.connect-primary[type="submit"]';
 const rules=(css.match(/\/\* The Home contact submit[\s\S]*?@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\n\}/)||[])[0];
 assert.ok(rules);
 assert.ok(rules.includes(scope+'::after {\n  content: none !important;\n  display: none;'));
 assert.ok(rules.includes(scope+' > .entry-store-icon {\n  order: 1;\n  inline-size: 19px;'));
 assert.ok(rules.includes('opacity: 1;\n  transform: none;\n  color: inherit !important;\n  stroke: currentColor !important;'));
 assert.ok(rules.includes('padding-inline-start: 38px !important;'));
 assert.ok(rules.includes(scope+' > span:not([aria-hidden]),'));
 assert.ok(rules.includes(scope+' > .entry-store-icon > svg > path'));
 assert.ok(rules.includes(scope+':hover > .entry-store-icon > svg'));
 assert.ok(rules.includes('@media (prefers-reduced-motion: reduce)'));
 // This correction must not alter other Store, service, form or navigation icons.
 for(const line of rules.split('\n').filter(l=>l.trim().startsWith('#'))) assert.ok(line.trim().startsWith(scope),line);
});
