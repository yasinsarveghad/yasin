const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs'),path=require('node:path');
const shared=import('../dashboard/ui/article-reference-editorial.js');
const origin='https://helloyasin.com';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const context={origin,previewMediaOrigin:'https://studio.example.com',lang:'en',escapeHTML:e,
 safeURL:(s,base,isImage,preview)=>{if(!s||/javascript:|^\/\//i.test(s))return '';if(s.startsWith('/cms/media/'))return preview+s.replace('/cms/media/','/media/');return s;},
 richInline:e,paragraphs:t=>'<p>'+e(t)+'</p>'
};
const id='editorial-test';
function base(type,extra={}){return {id,type,...extra};}
test('four independent editable reference block kinds retain drafts and inspector rows',async()=>{
 const {EDITORIAL_REFERENCE_TYPES,normalizeEditorialReference}=await shared;
 assert.deepEqual(Object.keys(EDITORIAL_REFERENCE_TYPES),['reference-gallery','reference-annotation','reference-citations','reference-tabs']);
 for(const [type,def] of Object.entries(EDITORIAL_REFERENCE_TYPES)){
  assert.ok(def.inspector.length);
  const clean=normalizeEditorialReference(base(type),base(type));
  assert.equal(clean.id,id);assert.equal(clean.type,type);
 }
 assert.equal(EDITORIAL_REFERENCE_TYPES['reference-gallery'].inspector[0].fields[0].kind,'image');
});
test('gallery validates nested editable media and link, preserves alt and caption, escapes author text',async()=>{
 const {normalizeEditorialReference,renderEditorialReference}=await shared;
 const model=base('reference-gallery',{title:'<script>',description:'A gallery',images:[{image:{url:'/cms/media/c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png',alt:'<image>',caption:'Caption'},link:'https://example.com/visit'}]});
 const clean=normalizeEditorialReference(model,base(model.type,{title:model.title,description:model.description}));
 assert.equal(clean.images[0].image.caption,'Caption');
 const html=renderEditorialReference(clean,context);
 assert.match(html,/data-gallery-item/);assert.match(html,/https:\/\/studio\.example\.com\/media\//);
 assert.match(html,/alt="&lt;image&gt;"/);assert.match(html,/href="https:\/\/example\.com\/visit"/);
 assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>|onerror=|data:image/);
 for(const img of ['javascript:alert(1)','//example.com/x.png','/private/x.png','https://a:b@example.com/x'])assert.throws(()=>normalizeEditorialReference(base('reference-gallery',{images:[{image:{url:img}}]}),base('reference-gallery')));
 assert.throws(()=>normalizeEditorialReference(base('reference-gallery',{images:[{image:{url:'/journal/a.png'},link:'javascript:alert(1)'}]}),base('reference-gallery')));
 assert.throws(()=>normalizeEditorialReference(base('reference-gallery',{images:Array(7).fill({image:{}})}),base('reference-gallery')));
});
test('annotation renders authored phrase and hand-drawn inline SVG, never arbitrary markup',async()=>{
 const {normalizeEditorialReference,renderEditorialReference}=await shared;
 const model=base('reference-annotation',{segments:[{text:'Before ',annotation:'plain'},{text:'<circle me>',annotation:'circle'},{text:'.',annotation:'plain'}]});
 const clean=normalizeEditorialReference(model,base(model.type));
 const html=renderEditorialReference(clean,context);
 assert.match(html,/ys-ref-annotation-mark/);assert.match(html,/&lt;circle me&gt;/);
 assert.match(html,/pathLength="1"/);assert.match(html,/aria-hidden="true"/);
 assert.doesNotMatch(html,/<circle me>|<script>|style="/);
 assert.throws(()=>normalizeEditorialReference(base('reference-annotation',{segments:[{text:'no',annotation:'svg'}]}),base('reference-annotation')));
});
test('citation chips refer to known sources, render escaped metadata and list, and accept draft inputs',async()=>{
 const {normalizeEditorialReference,renderEditorialReference}=await shared;
 const model=base('reference-citations',{sources:[{id:'s1',publisher:'<publisher>',title:'Evidence',url:'https://example.com/source',description:'A source'},{id:'s2',publisher:'Next',title:'More'}],claims:[{text:'Claim <unsafe>',sourceIds:'s1, s2, s1'},{text:'Standalone'}]});
 const clean=normalizeEditorialReference(model,base(model.type));
 assert.equal(clean.claims[0].sourceIds,'s1, s2');
 const html=renderEditorialReference(clean,context);
 assert.match(html,/aria-expanded="false"/);assert.match(html,/aria-controls="ys-ref-editorial-test-cite-0"/);
 assert.match(html,/data-cite-pop role="group"/);assert.match(html,/<details class="ys-ref-cite-sources">/);
 assert.match(html,/href="https:\/\/example\.com\/source"/);assert.match(html,/&lt;unsafe&gt;/);
 assert.match(html,/&lt;publisher&gt;/);assert.doesNotMatch(html,/<unsafe>|<publisher>|javascript:/);
 assert.throws(()=>normalizeEditorialReference({...model,claims:[{text:'bad',sourceIds:'missing'}]},base(model.type)));
 assert.throws(()=>normalizeEditorialReference({...model,sources:[{id:'a'},{id:'a'}]},base(model.type)));
 assert.throws(()=>normalizeEditorialReference({...model,sources:[{id:'s1',url:'javascript:alert(1)'},{id:'s2'}]},base(model.type)));
 assert.match(renderEditorialReference(clean,{...context,lang:'fa-ir'}),/منابع/);
});
test('Connect tabs preserve every panel as a no-JS reading fallback and safe keyboard contract',async()=>{
 const {normalizeEditorialReference,renderEditorialReference,mountEditorialReference}=await shared;
 const model=base('reference-tabs',{tabs:[{label:'First',title:'Panel 1',text:'<unsafe>'},{label:'Second',text:'Second panel'}],initialTab:1});
 const clean=normalizeEditorialReference(model,base(model.type));
 const html=renderEditorialReference(clean,context);
 assert.match(html,/class="ys-ref-tab-lens"/);assert.match(html,/id="ys-ref-editorial-test-tab-1" aria-controls="ys-ref-editorial-test-panel-1" aria-selected="true" tabindex="0"/);
 assert.match(html,/role="tabpanel"/);assert.match(html,/&lt;unsafe&gt;/);assert.match(html,/Second panel/);
 assert.doesNotMatch(html,/<unsafe>|data-ref-panel="1" hidden/);
 assert.throws(()=>normalizeEditorialReference({...model,initialTab:6},base(model.type)));
 assert.throws(()=>normalizeEditorialReference({...model,initialTab:1.2},base(model.type)));
 assert.doesNotThrow(()=>new Function('return ('+mountEditorialReference.toString()+')'));
 const source=mountEditorialReference.toString();
 assert.match(source,/duration:560,easing:'cubic-bezier\(\.42,0,\.22,1\)'/);
 assert.match(source,/ArrowRight/);assert.match(source,/prefers-reduced-motion/);
});
test('scoped CSS preserves gallery and native Connect timings, no third-party assets',()=>{
 const css=fs.readFileSync(path.join(__dirname,'../dashboard/ui/article-reference-editorial.css'),'utf8');
 assert.match(css,/height:400px/);assert.match(css,/transition:width \.5s/);assert.match(css,/box-shadow:0 6px 48px #8a62e6/);
 assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/data-theme="dark"/);
 assert.doesNotMatch(css,/@import|https?:\/\/|url\(/);
});

test('markdown fallback includes the authored content from every new block',async()=>{
 const {markdownEditorialReference}=await shared;
 assert.match(markdownEditorialReference(base('reference-gallery',{images:[{image:{url:'/journal/a.png',alt:'Alt',caption:'Caption'},link:'https://example.com/'}]})),/!\[Alt\]\(\/journal\/a\.png\)[\s\S]*Caption/);
 assert.equal(markdownEditorialReference(base('reference-annotation',{segments:[{text:'plain '},{text:'circle'}]})),'plain circle');
 assert.match(markdownEditorialReference(base('reference-citations',{sources:[{id:'s1',publisher:'Publisher',title:'Title',url:'https://example.com/'}],claims:[{text:'Claim',sourceIds:'s1'}]})),/Claim \[Publisher\][\s\S]*\[Title\]\(https:\/\/example\.com\/\)/);
 assert.match(markdownEditorialReference(base('reference-tabs',{tabs:[{label:'One',title:'Heading',text:'Body'}]})),/#### One[\s\S]*Heading[\s\S]*Body/);
});

test('approved reference framing and timings remain measurable in the editorial module',async()=>{
 const {renderEditorialReference,normalizeEditorialReference,mountEditorialReference}=await shared;
 const model=base('reference-gallery',{title:'Selected work',images:Array.from({length:6},(_,i)=>({image:{url:'/journal/sample-'+i+'.webp',alt:'Photo '+i,caption:''},link:''}))});
 const html=renderEditorialReference(normalizeEditorialReference(model,model),context);
 assert.equal((html.match(/data-gallery-item/g)||[]).length,6);
 const css=fs.readFileSync(path.join(__dirname,'../dashboard/ui/article-reference-editorial.css'),'utf8');
 assert.match(css,/padding-block:48px/);assert.match(css,/max-width:1024px/);assert.match(css,/height:400px/);
 assert.match(css,/min-height:420px;padding:40px/);assert.match(css,/max-width:576px/);assert.match(css,/text-wrap:balance/);
 assert.match(css,/ys-ref-pen-draw 520ms cubic-bezier\(\.65,0,\.35,1\)/);
 assert.match(css,/width:min\(288px,calc\(100vw - 24px\)\)/);
 const js=mountEditorialReference.toString();
 for(const t of ['duration:560','duration:220','duration:140','duration:160','wrap),120','?0:90','<400'])assert.ok(js.includes(t),t);
 assert.match(js,/ysRefPenMeasured/);
});

test('punctuation following a hand-drawn phrase is joined to prevent orphaned marks',async()=>{
 const {renderEditorialReference,normalizeEditorialReference}=await shared;
 const model=base('reference-annotation',{segments:[{text:'Review first',annotation:'circle'},{text:', then continue.',annotation:'plain'}]});
 assert.match(renderEditorialReference(normalizeEditorialReference(model,model),context),/ys-ref-annotation-unit[\s\S]*<\/svg><\/span>,<\/span> then continue/);
});
