const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=process.env.CONTACT_ICON_ROOT||path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');

test('Home submit escapes only the legacy submit skin and keeps the original navigation glass action',()=>{
 const buttons=read('concept-02/buttons.css'),css=read('concept-02/home-process-contact.css');
 assert.equal(buttons,read('dist/concept-02/buttons.css'));
 assert.equal(css,read('dist/concept-02/home-process-contact.css'));
 const old='#main button[type="submit"]:not(.home-action)';
 const exception=':where(:not(#contact .connect-card .connect-primary))';
 assert.equal(buttons.split(old+exception).length-1,13);
 assert.equal(buttons.split(old).length-1,13);
 const scope='#main #contact .connect-card button.connect-primary[type="submit"]';
 const variant=(css.match(/\/\* Home contact uses the same native glass action[\s\S]*?(?=#main #projects)/)||[])[0];
 assert.ok(variant);
 assert.ok(variant.includes('--entry-ink: #fff;\n  --entry-store: #171719;'));
 assert.ok(variant.includes('--entry-ink: #171719;\n  --entry-store: #fff;'));
 assert.ok(variant.includes('background: var(--entry-store) !important;'));
 assert.ok(variant.includes(scope+' > .entry-starfield i'));
 assert.ok(variant.includes('from var(--entry-glint-angle)'));
 // Do not recreate the navigation action's existing geometry, hover or motion.
 assert.doesNotMatch(variant,/inline-size:|height:|order:|transition:|opacity:|transform:|animation:/);
 assert.doesNotMatch(variant,/::after|content:/);
 assert.doesNotMatch(css,/The Home contact submit has its own real action icon/);
 for(const line of variant.split('\n').filter(l=>l.trim().startsWith('#')||l.trim().startsWith(':is('))) assert.ok(line.includes(scope),line);
});
test('Native form and exact shared navigation glass renderer remain intact',()=>{
 const card=read('concept-02/connect-card.mjs'),nav=read('concept-02/entry-navigation.mjs'),glass=read('concept-02/glass-action.css');
 assert.match(card,/const submitButton = \(label, icon\) => `<button class="entry-store market-glass-surface connect-primary" type="submit">\$\{glassActionContent\(label, icon\)\}<\/button>`;/);
 assert.match(card,/if \(glass\) mountGlassAction\(glass\)/);
 assert.match(card,/card\.addEventListener\('submit', async event =>/);
 assert.match(card,/form\.setAttribute\('aria-busy','true'\)/);
 assert.match(card,/controls\.forEach\(control => \{ control\.disabled = true; \}\)/);
 assert.match(card,/await submitIntake\(/);
 assert.match(nav,/glassActionContent\(label\('Explore Store'/);
 assert.match(nav,/mountGlassAction\(header\.querySelector\('\.entry-store'\)\)/);
 assert.match(glass,/\.entry-store-icon \{[\s\S]*?inline-size: 0;/);
 assert.match(glass,/\.entry-store:focus-visible \.entry-store-icon \{ inline-size: 38px; \}/);
 assert.match(glass,/\.entry-store:hover \.entry-store-icon \{ inline-size: 38px; \}/);
 assert.match(glass,/entry-rim-sweep/);
 assert.match(glass,/entry-star-twinkle/);
 assert.match(glass,/prefers-reduced-motion: reduce/);
});
