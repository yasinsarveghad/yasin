// Shared progressive enhancement for public Journal articles, also usable by
// the live Worker compatibility overlay. The page remains readable without JS.
export function mountJournalContents(doc=document) {
 const article=doc.querySelector('.journal-main .journal-post');
 const prose=article?.querySelector('.journal-prose');
 if(!prose||prose.classList.contains('ys-reader-layout'))return;
 const win=doc.defaultView;
 const native=[...prose.querySelectorAll('.ys-block-toc')];
 const old=prose.querySelector('details.ys-index');
 const headings=[...prose.querySelectorAll('h2,h3')].filter(h=>h.textContent.trim()&&!h.closest('nav,.ys-index,.ys-block-toc,[hidden]'));
 if(!headings.length)return;
 const locale=(article.lang||article.closest('main')?.lang||doc.documentElement.lang||'en').toLowerCase();
 const labels={en:'In this article',fa:'در این مقاله',ar:'في هذا المقال',es:'En este artículo',de:'In diesem Artikel','zh-cn':'本文目录','zh-tw':'本文目錄'};
 const label=labels[locale]||labels[locale.split('-')[0]]||labels.en;
 const styleId='ys-reader-index-css';
 if(!doc.getElementById(styleId)){
  const style=doc.createElement('style');style.id=styleId;style.textContent=`
.ys-reader-layout>.ys-reader-contents{margin:0 0 2rem;display:block;min-inline-size:0;max-inline-size:100%;font-size:.92em;line-height:1.45}
.ys-reader-contents>.ys-index{margin:0;padding:12px;border-radius:18px;background:var(--journal-soft,Canvas);color:var(--journal-ink,CanvasText);border:1px solid var(--journal-line,GrayText)}
.ys-reader-contents summary{cursor:pointer;min-block-size:44px;padding:12px;font-weight:650;overflow-wrap:anywhere}
.ys-reader-contents ol{list-style:none;margin:0;padding:0}
.ys-reader-contents li{margin:0;min-inline-size:0}
.ys-reader-contents li[data-level="3"]{padding-inline-start:12px}
.ys-reader-contents li a{display:block;padding:8px 12px;border-radius:10px;min-block-size:36px;overflow-wrap:anywhere;text-decoration:none;color:inherit}
.ys-reader-contents li a[aria-current="location"]{font-weight:650;background:var(--journal-card,Canvas);box-shadow:inset 2px 0 var(--journal-muted,GrayText)}
.ys-reader-contents:dir(rtl) li a[aria-current="location"]{box-shadow:inset -2px 0 var(--journal-muted,GrayText)}
.ys-reader-contents :is(a,summary):focus-visible{outline:2px solid currentColor;outline-offset:-2px}
.ys-reader-layout :is(h2,h3){scroll-margin-block-start:110px}
.ys-reader-layout [data-ys-native-contents-hidden]{display:none!important}
@media(hover:hover){.ys-reader-contents li a:hover{background:var(--journal-card,Canvas)}}
@media(min-width:1180px){
 .journal-post .journal-prose.ys-reader-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,635px) minmax(0,1fr);gap:24px;width:min(1240px,calc(100% - 48px));align-items:start}
 .ys-reader-layout>.ys-reader-contents{grid-column:1;grid-row:1;position:sticky;inset-block-start:96px;align-self:start;justify-self:end;inline-size:min(100%,248px);max-block-size:calc(100vh - 186px);max-block-size:calc(100dvh - 186px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;font-size:14px;line-height:1.45;margin:0}
 .ys-reader-layout>.ys-reading-copy{grid-column:2;grid-row:1;min-inline-size:0;inline-size:100%;margin-inline:0}
}
@media(prefers-reduced-motion:reduce){.ys-reader-layout,.ys-reader-contents,.ys-reader-contents *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
`;doc.head.append(style);
 }
 const nav=doc.createElement('nav');nav.className='ys-reader-contents';nav.setAttribute('aria-label',label);
 const details=old||doc.createElement('details');details.className='ys-index';
 const oldLinks=[...details.querySelectorAll('a[href^="#"]')];
 const summary=doc.createElement('summary');summary.textContent=label;
 const list=doc.createElement('ol'),links=[];
 const used=new Set([...doc.querySelectorAll('[id]')].filter(n=>!headings.includes(n)).map(n=>n.id));
 headings.forEach((h,i)=>{
  if(!h.id||used.has(h.id)){let id='ys-section-'+(i+1),n=1;while(used.has(id)||doc.getElementById(id))id='ys-section-'+(i+1)+'-'+n++;h.id=id;}
  used.add(h.id);h.tabIndex=-1;
  const fragment='#'+encodeURIComponent(h.id);
  // Preserve old reader event handlers if the legacy auto index already exists.
  const link=oldLinks.find(a=>a.getAttribute('href')===fragment)||doc.createElement('a');
  link.href=fragment;link.textContent=h.textContent.trim();const item=doc.createElement('li');item.dataset.level=h.tagName==='H3'?'3':'2';item.append(link);list.append(item);links.push(link);
  link.addEventListener('click',e=>{
   if(e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
   // Own the fragment jump after the legacy analytics/focus handler. Native
   // smooth anchor scrolling can be lost when a keyboard activation changes
   // focus or while scrolling is in progress. Do not let the global
   // smooth-anchor handler or a second browser default race this jump.
   e.preventDefault();
   const oldURL=win.location.href;
   if(win.location.hash!==fragment)win.history.pushState(win.history.state,'',win.location.pathname+win.location.search+fragment);
   h.focus({preventScroll:true});
   h.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
   // A real fragment change occurred via history.pushState (which does not
   // emit hashchange); synchronize any shared scroll controller afterwards.
   if(oldURL!==win.location.href)win.dispatchEvent(new win.HashChangeEvent('hashchange',{oldURL,newURL:win.location.href}));
   select(i);
  });
 });
 function select(index){links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
 details.replaceChildren(summary,list);nav.append(details);
 let reading=prose.querySelector(':scope > .cms-editorial-copy');
 if(!reading){reading=doc.createElement('div');reading.append(...prose.childNodes);prose.append(reading);}
 reading.classList.add('ys-reading-copy');
 prose.prepend(nav);prose.classList.add('ys-reader-layout');
 // One unified index, no empty native duplicate. Nothing is hidden before the
 // replacement exists and each item has a real, focusable heading destination.
 native.forEach(block=>{block.hidden=true;block.setAttribute('data-ys-native-contents-hidden','');});
 const wide=win.matchMedia('(min-width:1180px)');
 const adapt=()=>{details.open=wide.matches;};adapt();wide.addEventListener('change',adapt);
 let pending=false;
 function update(){pending=false;let active=-1;const padding=parseFloat(win.getComputedStyle(doc.documentElement).scrollPaddingBlockStart)||0;for(let i=0;i<headings.length;i++){const margin=parseFloat(win.getComputedStyle(headings[i]).scrollMarginBlockStart)||0;if(headings[i].getBoundingClientRect().top>padding+margin+25)break;active=i;}select(active);}
 function queue(){if(!pending){pending=true;win.requestAnimationFrame(update);}}
 win.addEventListener('scroll',queue,{passive:true});win.addEventListener('resize',queue);queue();
}
