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
 assert.deepEqual(result.map(x=>x.slug),['newest-post','connect-with-intention','older-post','reserved','make-the-next-step-clear']);
 assert.equal(result[1].title,'Updated');assert.equal(result[1].index,1);
 assert.equal(base.length,3);
});
test('missing dates stay stable, same-day order stays deterministic and valid static dates win naturally',async()=>{
 const {recentJournalEntries}=await moduleP;
 assert.deepEqual(recentJournalEntries(base,[]).map(x=>x.slug),base.map(x=>x.slug));
 const result=recentJournalEntries([{slug:'legacy',date:'2026-12-01'},{slug:'undated'}],[{slug:'today-a',title:'A',date:'2026-12-31'},{slug:'today-b',title:'B',date:'2026-12-31'},{slug:'older',title:'Old',date:'2020-01-01'}]);
 assert.deepEqual(result.map(x=>x.slug),['today-a','today-b','legacy','older','undated']);
});
test('undated CMS public items stay discoverable before legacy without invented dates or revision sorting',async()=>{
 const {recentJournalEntries}=await moduleP;
 const records=[
  {slug:'newest-dated',title:'Dated',date:'2026-12-31',revision:1},
  {slug:'ai-workflow-interactive-studio-demo',title:'Second in prior snapshot',date:'',revision:2,enabled:true,cover:''},
  {slug:'ai-workflow-automation-pilot',title:'First in prior snapshot',date:'',revision:3,enabled:true,cover:''},
  {slug:'connect-with-intention',title:'Undated published override',date:'',revision:99,enabled:true},
  {slug:'disabled-record',title:'Disabled',date:'',enabled:false}
 ];
 const before=JSON.stringify(records);
 const sorted=recentJournalEntries(base,records);
 assert.deepEqual(sorted.map(x=>x.slug),['newest-dated','ai-workflow-interactive-studio-demo','ai-workflow-automation-pilot','connect-with-intention','start-with-the-process','make-the-next-step-clear']);
 assert.deepEqual(sorted.slice(1,4).map(x=>x.date),['','','']);
 assert.equal(JSON.stringify(records),before,'sorting never mutates publication records');
 assert.deepEqual(recentJournalEntries(base,[]).map(x=>x.slug),base.map(x=>x.slug));
 const apiOrder=[records[2],records[1]];
 assert.deepEqual(recentJournalEntries(base,apiOrder).slice(0,2).map(x=>x.slug),apiOrder.map(x=>x.slug));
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

test('generated Home glass anchors are not reinterpreted as original article slots',()=>{
 const home=fs.readFileSync('concept-02/home-content.mjs','utf8');
 const start=home.indexOf("for (const anchor of main.querySelectorAll('a[href], a[data-original-home-href]'))");
 assert.ok(start>=0);
 const loop=home.slice(start,home.indexOf('setCopy();',start));
 assert.ok(loop.indexOf("if (anchor.matches('.home-action')) continue;")>=0);
 assert.ok(loop.indexOf("if (anchor.matches('.home-action')) continue;")<loop.indexOf('const href = anchor.dataset.originalHomeHref'));
 assert.ok(loop.indexOf("if (anchor.matches('.home-action')) continue;")<loop.indexOf('updateNote(anchor,note)'));
 const actions=fs.readFileSync('concept-02/home-actions.mjs','utf8');
 assert.match(actions,/state\.action\.getAttribute\('href'\) !== href\) state\.action\.href = href/);
 assert.equal(home,fs.readFileSync('dist/concept-02/home-content.mjs','utf8'));
});
