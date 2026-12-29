const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');

test('Case-study related posters stay scoped, complete, licensed and synchronized', () => {
  const js=read('work/project.mjs'),css=read('work/project.css');
  assert.equal(js,read('dist/work/project.mjs'));
  assert.equal(css,read('dist/work/project.css'));
  const license=read('work/fonts/OFL-Pacifico.txt');
  assert.equal(license,read('dist/work/fonts/OFL-Pacifico.txt'));
  assert.match(license,/SIL OPEN FONT LICENSE/i);
  assert.match(license,/Pacifico/i);
  const font=css.match(/data:font\/woff;base64,([a-zA-Z0-9+/=]+)/)?.[1];
  assert.ok(font,'local embedded subset');
  const bytes=Buffer.from(font,'base64');
  assert.equal(bytes.toString('ascii',0,4),'wOFF');
  assert.ok(bytes.length<20000,'small font subset');
  const block=js.match(/const relatedPosterLines = Object\.freeze\(\{([\s\S]*?)\}\);/)?.[1];
  assert.ok(block);
  const mapped=[...block.matchAll(/^\s+(\w+):\s+\["([^"]+)",\s*"([^"]+)"\],/gm)];
  const ids=['ys','automation','ai','web','strategy','integrations'];
  const slugs=['ys-ai-syndicate','workflow-automation','ai-systems-and-assistants','websites-and-interfaces','business-systems-strategy','apis-and-integrations'];
  assert.deepEqual(mapped.map(x=>x[1]),ids);
  assert.equal(new Set(mapped.map(x=>x[2]+' '+x[3])).size,6);
  assert.match(js,/main\.querySelectorAll\('\.wk-related-card'\)/);
  assert.match(js,/card\.querySelector\('\.wk-related-image'\)/);
  assert.match(js,/card\.querySelector\('\.wk-related-caption h2'\)/);
  assert.match(js,/art\.setAttribute\('aria-hidden','true'\)/);
  assert.match(js,/previousArtwork\.replaceChildren\(art\)/);
  assert.match(css,/\.wk-related-art::after/);
  assert.match(css,/linear-gradient\(180deg,transparent,var\(--wk-card\)\)/);
  for(const id of ids)assert.ok(css.includes(`[data-theme="dark"] .wk-related-card.wk-${id} .wk-related-art`));
  for(const prefix of ['work/','dist/en-us/work/','dist/fa-ir/work/']) for(const [i,slug] of slugs.entries()) {
    const html=read(prefix+slug+'/index.html');
    const match=html.match(/<nav class="wk-container wk-related wk-section"[^>]*>([\s\S]*?)<\/nav>/);
    assert.ok(match,slug);
    const cards=[...match[1].matchAll(/<a class="wk-related-card wk-(\w+)" href="([^"]+)" rel="(prev|next)" data-wk-reveal="related">/g)];
    assert.equal(cards.length,2,slug);
    for(const [j,offset] of [-1,1].entries()) {
      const expected=(i+offset+6)%6;
      assert.equal(cards[j][1],ids[expected],prefix+slug);
      assert.ok(cards[j][2].endsWith('/work/'+slugs[expected]+'/'),prefix+slug);
      assert.equal(cards[j][3],j?'next':'prev');
    }
  }
  assert.ok(!read('dist/en-us/work/index.html').includes('/work/project.mjs'),'Work index untouched');
});
