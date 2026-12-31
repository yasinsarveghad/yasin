const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
global.window={addEventListener(){}};
global.document={querySelector(){return null},readyState:'complete'};
const moduleP=import('../concept-02/cms-editorial.js');
const base=[{slug:'start-with-the-process',index:0},{slug:'connect-with-intention',index:1},{slug:'make-the-next-step-clear',index:2}];
test('latest articles are dated first, deduplicated with static overrides and respect disabled records',async()=>{
 const {recentJournalEntries}=await moduleP;
 const entries=[
  {slug:'older-post',title:'Older',date:'2026-12-10'},
  {slug:'newest-post',title:'Newest',date:'2026-12-31'},
  {slug:'connect-with-intention',title:'Updated',date:'2026-12-20'},
  {slug:'start-with-the-process',enabled:false},
  {slug:'disabled-post',title:'Hidden',enabled:false,date:'2027-01-01'},
  {slug:'reserved',title:'Undated',date:'2026-02-30'},
  {slug:'all-posts',title:'Reserved',date:'2026-12-31'},
  {slug:'../bad',title:'Invalid',date:'2026-12-31'},
  {slug:'empty-title',title:'',date:'2026-12-31'},
 ];
 const result=recentJournalEntries(base,entries);
 assert.deepEqual(result.map(x=>x.slug),['newest-post','connect-with-intention','older-post','make-the-next-step-clear','reserved']);
 assert.equal(result[1].title,'Updated');assert.equal(result[1].index,1);
 assert.equal(base.length,3);
});
test('missing dates stay stable, same-day order stays deterministic and valid static dates win naturally',async()=>{
 const {recentJournalEntries}=await moduleP;
 assert.deepEqual(recentJournalEntries(base,[]).map(x=>x.slug),base.map(x=>x.slug));
 const result=recentJournalEntries([{slug:'legacy',date:'2026-12-01'},{slug:'undated'}],[{slug:'today-a',title:'A',date:'2026-12-31'},{slug:'today-b',title:'B',date:'2026-12-31'},{slug:'older',title:'Old',date:'2020-01-01'}]);
 assert.deepEqual(result.map(x=>x.slug),['today-a','today-b','legacy','older','undated']);
});
test('same approved Home and Journal runtime integration and mirror parity',()=>{
 const home=fs.readFileSync('concept-02/home-content.mjs','utf8'),journal=fs.readFileSync('concept-02/cms-editorial.js','utf8');
 assert.match(home,/recentJournalEntries\(Object.values\(notes\).slice\(0,3\),published\)/);
 assert.match(home,/filter\(item=>editorialImage\(item.cover\)\|\|journalCover\(item.slug,code\)\)/);
 assert.match(home,/href:browse\?'\/journal\/':'\/journal\/'\+selected.slug\+'\/'/);
 assert.match(journal,/document\.body\.classList\.contains\('journal-home'\)/);
 assert.match(journal,/latestOnly && visibleCount\+\+>=3/);
 assert.match(journal,/topic && topic !== category/);
 for(const p of ['concept-02/cms-editorial.js','concept-02/home-content.mjs'])assert.equal(fs.readFileSync(p,'utf8'),fs.readFileSync('dist/'+p,'utf8'));
});
