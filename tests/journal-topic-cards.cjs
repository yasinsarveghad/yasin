const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = p => fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('Journal topic cards are home-only, keep existing link semantics and locale coverage', () => {
  const module=read('journal/journal.mjs'),css=read('journal/journal.css'),cms=read('concept-02/cms-editorial.js');
  assert.equal(module,read('dist/journal/journal.mjs'));
  assert.equal(css,read('dist/journal/journal.css'));
  assert.equal(cms,read('dist/concept-02/cms-editorial.js'));
  assert.match(module,/\.journal-page\.journal-home \.journal-topics/);
  assert.match(module,/link\.dataset\.cmsCategory \|\| 'all'/);
  assert.match(module,/aria-labelledby/);assert.match(module,/aria-describedby/);
  assert.match(module,/IntersectionObserver/);assert.match(module,/!preference\.matches/);
  assert.match(module,/observer\.unobserve\(target\)/);
  assert.match(css,/repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(css,/@media\(max-width:930px\)/);assert.match(css,/@media\(max-width:570px\)/);
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.match(cms,/link\.querySelector\('\.ys-topic-title'\) \|\| link/);
  for(const language of ['en','fa','ar','de','es',"'zh-cn'","'zh-tw'"]) assert.ok(module.includes(language+':['),language);
  const pages=['journal/index.html','dist/journal/index.html',...fs.readdirSync(path.join(__dirname,'../dist')).map(dir=>'dist/'+dir+'/journal/index.html').filter(p=>fs.existsSync(path.join(__dirname,'..',p)))];
  assert.equal(pages.length,22);
  for(const page of pages){
    const h=read(page);assert.match(h,/journal-page journal-home/);
    // Keep all four approved responsive cover references when changing only topic cards.
    const covers=[...h.matchAll(/<div class="journal-cover" data-ys-cover><img[^>]+>/g)];
    assert.equal(covers.length,4,page);
    for(const cover of covers) {assert.match(cover[0],/srcset="[^"]*-480\.webp[^"]*-960\.webp[^"]*1440w"/);assert.match(cover[0],/width="1440" height="960"/);}
    const nav=h.match(/<nav class="journal-topics"[^>]*>(.*?)<\/nav>/s)?.[1];
    assert.ok(nav,page);
    const links=[...nav.matchAll(/href="([^"]+)"/g)].map(x=>x[1]);
    assert.equal(links.length,4,page);
    for(const [i,endpoint] of ['all-posts','topics/ai-systems','topics/automation','topics/interface-design'].entries())assert.ok(links[i].endsWith('/journal/'+endpoint+'/'),page);
    for(const url of ['journal/journal.css','journal/journal.mjs','concept-02/cms-editorial.js']) assert.ok(h.includes('/'+url+'?v=journal-topics-57'),page);
  }
  const archive=read('journal/all-posts/index.html');
  assert.ok(!archive.includes('journal-topics-57'));
});
