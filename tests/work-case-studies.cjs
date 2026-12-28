const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('six actual work cases have complete copy in every language and preserve route IDs',async()=>{
  const {projects,caseLanguages}=await import('../work/projects.mjs');
  assert.deepEqual(projects.map(p=>p.slug),['ys-ai-syndicate','workflow-automation','ai-systems-and-assistants','websites-and-interfaces','business-systems-strategy','apis-and-integrations']);
  assert.deepEqual(projects.map(p=>p.en.title),['Titana Intelligence Hub','Titana Data','ASIDAAT','Moein Abdi','YS Publishing Studio','YS Sales Intelligence']);
  for(const p of projects)for(const l of caseLanguages){
    const c=p[l];assert(c,p.id+' '+l);
    for(const k of ['title','intro','kind','role','focus','caption','brief','medium','tools','outcome']) assert(typeof c[k]==='string'&&c[k].trim(),p.id+' '+l+' '+k);
    assert.equal(c.story.length,3); assert.equal(c.highlights.length,3); assert.equal(c.features.length,4); assert.equal(c.views.length,3); assert.equal(c.alts.length,3);
  }
  assert.equal(caseLanguages.length,7);
});
test('all case study assets have optimized 480px and 960px 4:5 WebP versions',async()=>{
  const {projects}=await import('../work/projects.mjs');
  for(const p of projects) for(const v of ['platform','hero','tool'])for(const suffix of ['','-480']){
    const b=fs.readFileSync(path.join(root,'concept-02/work-assets/cases',p.id+'-'+v+suffix+'.webp'));
    assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
    assert(b.length < (suffix?90000:200000),p.id+' '+v+' '+suffix+' exceeds optimization budget');
  }
});
test('work index uses separate typography covers, original middle art, and restored character groups',async()=>{
  const {projects}=await import('../work/projects.mjs');
  const js=read('concept-02/work-folders.js'); const rendered=vm.runInNewContext(js+'\nWorkFolders.render()',{window:{PortfolioRegional:{code:'en-US',t:a=>a}},document:{documentElement:{lang:'en'}},Intl});
  assert.equal((rendered.match(/data-case-study/g)||[]).length,6);
  assert.equal((rendered.match(/src="work-assets\/cases\//g)||[]).length,18);
  assert.equal((rendered.match(/class="avatar-stack"/g)||[]).length,6);
  assert.equal((rendered.match(/src="work-assets\/avatars\/avatar-\d+-ui.png"/g)||[]).length,10);
  assert.equal((rendered.match(/src="work-assets\/cases\/typography\//g)||[]).length,12);
  assert.doesNotMatch(rendered,/work-assets\/artwork/);
  const groups={ys:[3,6],automation:[4,5,7],ai:[1],web:[2,8],strategy:[9],integrations:[10]};
  for(const [id,avatars] of Object.entries(groups)){
    const card=rendered.match(new RegExp('data-folder="'+id+'"[^]*?</a>'))[0];
    assert(card.includes('work-assets/cases/'+id+'-hero.webp'));
    for(const side of ['left','right']){
      const file='concept-02/work-assets/cases/typography/'+id+'-'+side+'.webp';
      const b=fs.readFileSync(path.join(root,file));
      assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length<30000);
      assert(card.includes(file.replace('concept-02/','')));
    }
    assert.deepEqual([...card.matchAll(/avatar-(\d+)-ui\.png/g)].map(x=>Number(x[1])),avatars);
  }
  for(const p of projects){assert(rendered.includes(p.en.title));assert(rendered.includes('/work/'+p.slug+'/'));assert(rendered.includes('data-folder="'+p.id+'"'))}
});
test('each detail includes three honest visual views, capabilities, evidence and a clear contact CTA',async()=>{
 const {projects}=await import('../work/projects.mjs');
 for(const p of projects){
  const html=read('work/'+p.slug+'/index.html');
  assert(html.includes(p.en.title));assert(html.includes('wk-feature-grid'));assert(html.includes('wk-evidence'));assert(html.includes('wk-project-cta'));
  assert(html.includes('Illustrative product views'));assert.equal((html.match(/class="wk-view-panel/g)||[]).length,6);
  assert(html.includes('/concept-02/work-assets/cases/'+p.id+'-hero.webp'));
  assert.doesNotMatch(html,/github\.com\/yasinsarveghad\/(?:tatna-data|titana-ai-platform|asiidat)|admin\.helloyasin\.com\/sales/);
 }
});

test('Work folder art preserves its native ratio and never crops the safe typography margins',()=>{
 const css=read('concept-02/work-folders.css');
 const paper=css.match(/\.work-collection \.folder-item\[data-case-study\] \.paper\s*\{([^}]+)\}/);
 const art=css.match(/\.work-collection \.folder-item\[data-case-study\] \.paper img\s*\{([^}]+)\}/);
 assert(paper && /height:\s*auto/.test(paper[1]) && /aspect-ratio:\s*4\/5/.test(paper[1]));
 assert(art && /object-fit:\s*contain/.test(art[1]));
 assert.doesNotMatch(art[1],/object-fit:\s*cover/);
 assert.match(css,/\.case-tag \{\s*top:25px;bottom:auto;padding:0;border:0;border-radius:0;background:none;box-shadow:none;/);
});

test('Work top category is field-free, readable, and shares avatar logical inset in both themes',()=>{
 const css=read('concept-02/work-folders.css');
 assert.match(css,/\.case-tag \{\s*top:25px;bottom:auto;padding:0;border:0;border-radius:0;background:none;box-shadow:none;\s*font-size:12px;line-height:1\.25;/);
 assert.match(css,/body\.dark \.work-collection \.folder-item\[data-case-study\] \.case-tag \{ background:none; \}/);
 assert.match(css,/\.case-tag \{ top:15px;bottom:auto;font-size:10px;gap:5px; \}/);
 assert.match(css,/\.avatar-stack \{ left:auto;inset-inline-start:25px;bottom:22px; \}/);
 assert.match(css,/\.avatar-stack \{ left:auto;inset-inline-start:12px;bottom:14px; \}/);
 assert.match(css,/\.folder-front>\.folder-symbol \{ left:auto;right:auto;inset-inline-end:25px; \}/);
 assert.match(css,/\.folder-front>\.folder-symbol \{ inset-inline-end:15px; \}/);
 assert.match(css,/\.folder-front>\.folder-symbol \{ inset-inline-end:12px; \}/);
});
