const assert = require('node:assert/strict');
const test = require('node:test');

const search = import('../concept-02/cms-search.mjs');

test('editorial search only indexes published editorial records and searchable public text', async () => {
  const {editorialSearchIndex} = await search;
  const kinds = [];
  const cms = {list(kind) {
    kinds.push(kind);
    if (kind === 'articles') return [
      {slug:'cafe-design', title:'Café design', summary:'Planning coffee service', tags:['Menu planning']},
      {slug:'offers', title:'Retired', enabled:false},
      {slug:'tomorrow', title:'Future work', status:'draft'},
      {slug:'hidden', title:'Unpublished', published:false},
      {slug:'index', title:'Route collision'},
      {slug:'../settings', title:'Invalid path'},
    ];
    if (kind === 'work') return [{slug:'inventory-ui', title:'طراحی فروشگاه', summary:'طراحی يك كالا', draft:{title:'Private draft'}}];
    return [{slug:'mobile-start', title:'Planning for mobile', body:'Omitted full text', adminNotes:'Internal notes'}];
  }};
  const entries = editorialSearchIndex(cms, (en, fa) => fa);
  assert.deepEqual(kinds, ['articles', 'work', 'guides']);
  assert.deepEqual(entries.map(item => item.path), ['journal/cafe-design','work/inventory-ui','guides/mobile-start']);
  assert.equal(entries[0].category, 'مجله');
  assert.match(entries[0].searchable, /cafe design.*planning coffee service.*menu planning/);
  assert.match(entries[1].searchable, /طراحی یک کالا/);
  assert.doesNotMatch(entries.map(item => item.searchable).join(' '), /private draft|omitted full text|internal notes/);
  assert.deepEqual(editorialSearchIndex(undefined, title => title), []);
});

test('editorial links keep the regional route and the Persian source guide fallback', async () => {
  const {editorialHref} = await search;
  const regional = {href: path => '/de-ch/' + path + '/'};
  assert.equal(editorialHref('journal/cafe-design', regional, 'de', ''), '/de-ch/journal/cafe-design/');
  assert.equal(editorialHref('work/inventory-ui', regional, 'de', ''), '/de-ch/work/inventory-ui/');
  assert.equal(editorialHref('guides/mobile-start', undefined, 'fa', ''), '/guides/mobile-start/fa/?lang=fa');
  assert.equal(editorialHref('work/inventory-ui', undefined, 'fa', ''), '/work/inventory-ui/?lang=fa');
  assert.equal(editorialHref('guides/mobile-start', undefined, 'fa', '?lang=en'), '/guides/mobile-start/?lang=en');
  assert.equal(editorialHref('journal/cafe-design', undefined, 'en', ''), '/journal/cafe-design/');
});
