// Clean-room article reference blocks. Layout/interactions were observed in public
// previews; no third-party bundle, demo photography or assets are included.
// The Connect lens uses the site's own licensed/native source behavior.
const field=(key,label,kind='text',extra={})=>({key,label,kind,...extra});
const rows=(key,label,limit,fields,defaults)=>({key,label,kind:'rows',limit,fields,defaults});
export const EDITORIAL_REFERENCE_TYPES=Object.freeze({
 'reference-gallery':{label:'Expanding image gallery',fields:['title','description'],inspector:[
  rows('images','Images',6,[field('image','Image','image'),field('link','Optional link','text',{maxLength:2048})],{image:{url:'',alt:'',caption:''},link:''})
 ]},
 'reference-annotation':{label:'Hand-drawn annotated text',fields:[],inspector:[
  rows('segments','Text and annotations',20,[field('text','Text','text',{maxLength:1000}),field('annotation','Mark','select',{options:['plain','circle']})],{text:'',annotation:'plain'})
 ]},
 'reference-citations':{label:'Inline citations',fields:[],inspector:[
  rows('sources','Sources',12,[field('id','Source ID','text',{maxLength:60}),field('publisher','Publisher','text',{maxLength:120}),field('title','Source title','text',{maxLength:240}),field('url','Source URL','text',{maxLength:2048}),field('description','Preview','text',{maxLength:1000})],{id:'',publisher:'',title:'',url:'',description:''}),
  rows('claims','Article text and source IDs',24,[field('text','Claim text','text',{maxLength:2000}),field('sourceIds','Source IDs, comma separated','text',{maxLength:500})],{text:'',sourceIds:''})
 ]},
 'reference-tabs':{label:'Connect-style content tabs',fields:['title','description'],inspector:[
  field('initialTab','Initially selected tab (0-based)','number',{min:0,max:5}),
  rows('tabs','Tabs',6,[field('label','Tab label','text',{maxLength:100}),field('title','Panel heading','text',{maxLength:160}),field('text','Panel text','text',{maxLength:4000})],{label:'',title:'',text:''})
 ]}
});

const invalid=()=>{throw Error('Invalid editorial reference component.');};
function str(value,max=2048){if(value===undefined||value===null)return '';if(typeof value!=='string'||value.length>max)invalid();return value;}
function array(value,max){if(value===undefined)return [];if(!Array.isArray(value)||value.length>max||value.some(v=>!v||typeof v!=='object'||Array.isArray(v)))invalid();return value;}
const approvedImage=/^\/(?:concept-02|guides|work|journal|sidefolio|assets|templates|design-system|kaviyan-concept\/tecreate-assets)\//;
const mediaImage=/^\/(?:cms\/)?media\/[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:webp|png|jpg|gif|avif)$/i;
function url(value,image=false){
 const s=str(value,2048);if(!s)return '';
 if(/[\s<>"'\\\u0000-\u001f]/u.test(s)||s.startsWith('//'))invalid();
 if(!image&&s.startsWith('#'))return s;
 if(!s.startsWith('/')&&!/^https:\/\//i.test(s))invalid();
 let u;try{u=new URL(s,'https://helloyasin.com');}catch{invalid();}
 if(u.protocol!=='https:'||u.username||u.password)invalid();
 if(image&&s.startsWith('/')&&!approvedImage.test(u.pathname)&&!mediaImage.test(u.pathname))invalid();
 return s;
}
function image(row){
 if(row!==undefined&&(!row||typeof row!=='object'||Array.isArray(row)))invalid();
 row=row||{};
 return {url:url(row.url,true),alt:str(row.alt,240),caption:str(row.caption,1000)};
}
function ids(value){
 if(value===undefined||value==='')return [];
 const list=Array.isArray(value)?value:typeof value==='string'?value.split(','):invalid();
 if(list.length>12||list.some(v=>typeof v!=='string'))invalid();
 return [...new Set(list.map(s=>s.trim()).filter(Boolean))];
}
export function normalizeEditorialReference(block,result){
 switch(block.type){
  case 'reference-gallery':
   return {...result,images:array(block.images,6).map(row=>({image:image(row.image),link:url(row.link)}))};
  case 'reference-annotation':{
   const segments=array(block.segments,20).map(row=>{const mark=row.annotation??'plain';if(!['plain','circle'].includes(mark))invalid();return {text:str(row.text,1000),annotation:mark};});
   if(segments.reduce((n,s)=>n+s.text.length,0)>16000)invalid();
   return {...result,segments};
  }
  case 'reference-citations':{
   const known=new Set();
   const sources=array(block.sources,12).map((row,index)=>{
    const id=str(row.id,60).trim()||'source-'+(index+1);
    if(!/^[A-Za-z0-9-]{1,60}$/.test(id)||known.has(id))invalid();
    known.add(id);
    return {id,publisher:str(row.publisher,120),title:str(row.title,240),url:url(row.url),description:str(row.description,1000)};
   });
   const claims=array(block.claims,24).map(row=>{
    const sourceIds=ids(row.sourceIds);
    if(sourceIds.some(id=>!known.has(id)))invalid();
    return {text:str(row.text,2000),sourceIds:sourceIds.join(', ')};
   });
   if(claims.reduce((n,c)=>n+c.text.length,0)>16000)invalid();
   return {...result,sources,claims};
  }
  case 'reference-tabs':{
   const tabs=array(block.tabs,6).map(row=>({label:str(row.label,100),title:str(row.title,160),text:str(row.text,4000)}));
   const selected=block.initialTab??0;
   if(typeof selected!=='number'||!Number.isInteger(selected)||selected<0||selected>5||selected>=Math.max(1,tabs.length))invalid();
   return {...result,tabs,initialTab:selected};
  }
  default:return result;
 }
}

const words={
 en:{gallery:'Image gallery',open:'Open image link',sources:'sources',source:'Source',tabs:'Content tabs',tab:'Tab',noImage:'Image not yet selected'},
 fa:{gallery:'گالری تصاویر',open:'باز کردن پیوند تصویر',sources:'منابع',source:'منبع',tabs:'زبانه‌های محتوا',tab:'زبانه',noImage:'هنوز تصویری انتخاب نشده'},
 ar:{gallery:'معرض الصور',open:'فتح رابط الصورة',sources:'المصادر',source:'المصدر',tabs:'علامات تبويب المحتوى',tab:'علامة تبويب',noImage:'لم يتم اختيار صورة'},
 es:{gallery:'Galería de imágenes',open:'Abrir enlace de imagen',sources:'fuentes',source:'Fuente',tabs:'Pestañas de contenido',tab:'Pestaña',noImage:'Imagen sin seleccionar'},
 de:{gallery:'Bildergalerie',open:'Bildlink öffnen',sources:'Quellen',source:'Quelle',tabs:'Inhaltsregister',tab:'Register',noImage:'Noch kein Bild ausgewählt'},
 fr:{gallery:'Galerie d’images',open:'Ouvrir le lien de l’image',sources:'sources',source:'Source',tabs:'Onglets de contenu',tab:'Onglet',noImage:'Image non sélectionnée'},
 zh:{gallery:'图片库',open:'打开图片链接',sources:'个来源',source:'来源',tabs:'内容选项卡',tab:'选项卡',noImage:'尚未选择图片'},
 ru:{gallery:'Галерея изображений',open:'Открыть ссылку',sources:'источников',source:'Источник',tabs:'Вкладки',tab:'Вкладка',noImage:'Изображение не выбрано'}
};
export function renderEditorialReference(block,{origin,previewMediaOrigin='',lang='en',escapeHTML:e,safeURL,richInline,paragraphs}){
 const locale=words[String(lang).split('-')[0]]||words.en;
 const id='ys-ref-'+String(block.id||'block').replace(/[^A-Za-z0-9-]/g,'');
 const title=block.title?'<h3 class="ys-ref-heading">'+e(block.title)+'</h3>':'';
 const description=block.description?'<p class="ys-ref-description">'+richInline(block.description,origin)+'</p>':'';
 const xurl=(s,img=false)=>safeURL(s||'',origin,img,previewMediaOrigin)||'';
 if(block.type==='reference-gallery'){
  const cards=(block.images||[]).filter(row=>row.image?.url);
  const content=cards.map((row,i)=>{
   const photo=row.image;const src=xurl(photo.url,true);if(!src)return '';
   const link=xurl(row.link),alt=photo.alt||'',cap=photo.caption||'';
   const media='<img src="'+e(src)+'" alt="'+e(alt)+'" loading="lazy" decoding="async" draggable="false">';
   return '<figure class="ys-ref-gallery-strip" data-gallery-item'+(!link?' tabindex="0"':'')+'>'+
    (link?'<a href="'+e(link)+'" aria-label="'+e(alt||cap||locale.open)+'">'+media+'</a>':media)+
    (cap?'<figcaption class="ys-ref-gallery-caption">'+e(cap)+'</figcaption>':'')+'</figure>';
  }).join('');
  return '<section class="ys-ref-editorial ys-ref-gallery" data-editorial-reference="gallery" aria-label="'+e(block.title||locale.gallery)+'">'+title+description+
   (content?'<div class="ys-ref-gallery-row">'+content+'</div>':'<p class="ys-ref-empty">'+e(locale.noImage)+'</p>')+'</section>';
 }
 if(block.type==='reference-annotation'){
  const segments=block.segments||[];
  const text=segments.map((segment,index)=>{
   const punct=/^[.,!?;:)\]،؛؟]+/u;
   const previous=segments[index-1],next=segments[index+1];
   const raw=String(segment.text||'');
   // Punctuation following an enclosing mark belongs to the same inline unit
   // rather than the next line. It remains outside the drawn stroke.
   if(segment.annotation!=='circle'||!raw.trim()){
    const joined=previous?.annotation==='circle'&&String(previous.text||'').trim()?raw.replace(punct,''):raw;
    return e(joined);
   }
   const punctuation=next?.annotation!=='circle'?(String(next?.text||'').match(punct)?.[0]||''):'';
   const mark='<span class="ys-ref-annotation-mark">'+e(raw)+'<svg aria-hidden="true" focusable="false" viewBox="0 0 160 58" preserveAspectRatio="none"><path pathLength="1" d="M76 5 C35 1 5 10 4 28 C1 49 43 56 84 55 C125 54 158 44 157 28 C156 8 118 1 76 5 C60 6 50 8 43 10" /></svg></span>';
   return punctuation?'<span class="ys-ref-annotation-unit">'+mark+e(punctuation)+'</span>':mark;
  }).join('');
  return '<div class="ys-ref-editorial ys-ref-annotation" data-editorial-reference="annotation"><p>'+text+'</p></div>';
 }
 if(block.type==='reference-citations'){
  const sources=block.sources||[],map=new Map(sources.map(s=>[s.id,s]));
  const label=s=>s.publisher||s.title||locale.source;
  const initial=s=>Array.from(label(s).trim())[0]?.toUpperCase()||'•';
  const avatar=s=>'<span class="ys-ref-source-avatar" aria-hidden="true">'+e(initial(s))+'</span>';
  const link=s=>{const href=xurl(s.url);const title=e(s.title||s.publisher||locale.source);return href?'<a href="'+e(href)+'" rel="noopener noreferrer">'+title+'</a>':'<span>'+title+'</span>';};
  const sourceRow=(s,number)=>'<span class="ys-ref-source-record">'+
   '<span class="ys-ref-source-publisher">'+avatar(s)+'<span>'+e(label(s))+'</span>'+(number?'<span class="ys-ref-source-index">'+number+'</span>':'')+'</span>'+
   '<span class="ys-ref-source-title">'+link(s)+'</span>'+
   (s.description?'<span class="ys-ref-source-desc">'+e(s.description)+'</span>':'')+'</span>';
  const claims=(block.claims||[]).map((claim,i)=>{
   const cited=String(claim.sourceIds||'').split(',').map(s=>map.get(s.trim())).filter(Boolean);
   const value='<span class="ys-ref-claim-text">'+richInline(claim.text||'',origin)+'</span>';
   if(!cited.length)return '<span class="ys-ref-claim">'+value+'</span>';
   const popId=id+'-cite-'+i,one=cited[0];
   const chip=avatar(one)+'<span>'+e(label(one))+'</span>'+(cited.length>1?'<span class="ys-ref-cite-more" aria-hidden="true">+'+(cited.length-1)+'</span>':'');
   return '<span class="ys-ref-claim">'+value+' <span class="ys-ref-cite-wrap" data-cite-wrap>'+
    '<button type="button" class="ys-ref-cite-chip" data-cite-chip aria-expanded="false" aria-controls="'+popId+'" aria-label="'+e(cited.map(label).join(', '))+'">'+chip+'</button>'+
    '<span class="ys-ref-cite-pop" data-cite-pop role="group" id="'+popId+'" aria-label="'+e(locale.source)+'" hidden>'+cited.map(s=>sourceRow(s,sources.indexOf(s)+1)).join('')+'</span></span></span>';
  }).join(' ');
  const disclosures=sources.length?'<details class="ys-ref-cite-sources"><summary><span class="ys-ref-source-stack" aria-hidden="true">'+sources.slice(0,4).map(avatar).join('')+'</span><span>'+sources.length+' '+e(locale.sources)+'</span><svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-linecap="round"/></svg></summary><ul>'+sources.map(s=>'<li>'+sourceRow(s)+'</li>').join('')+'</ul></details>':'';
  return '<section class="ys-ref-editorial ys-ref-citations" data-editorial-reference="citations"><p class="ys-ref-citation-body">'+claims+'</p>'+disclosures+'</section>';
 }
 if(block.type==='reference-tabs'){
  const tabs=block.tabs||[];
  const initial=Math.min(Math.max(0,block.initialTab||0),Math.max(0,tabs.length-1));
  const controls=tabs.map((t,i)=>'<button type="button" role="tab" id="'+id+'-tab-'+i+'" aria-controls="'+id+'-panel-'+i+'" aria-selected="'+(i===initial)+'" tabindex="'+(i===initial?0:-1)+'" data-ref-tab="'+i+'">'+e(t.label||locale.tab+' '+(i+1))+'</button>').join('');
  const panels=tabs.map((t,i)=>'<div class="ys-ref-tab-panel" role="tabpanel" id="'+id+'-panel-'+i+'" aria-labelledby="'+id+'-tab-'+i+'" data-ref-panel="'+i+'" tabindex="0">'+(t.title?'<h4>'+e(t.title)+'</h4>':'')+paragraphs(t.text||'',origin)+'</div>').join('');
  return '<section class="ys-ref-editorial ys-ref-tabs" data-editorial-reference="tabs" data-initial-tab="'+initial+'">'+title+description+
   '<div class="ys-ref-tab-track" role="tablist" aria-label="'+e(block.title||locale.tabs)+'"><span class="ys-ref-tab-lens" aria-hidden="true"></span>'+controls+'</div>'+
   '<div class="ys-ref-tab-viewport">'+panels+'</div></section>';
 }
 return '';
}

// Keep this mount function entirely self-contained: the public worker serializes
// it directly and the private Studio can use the same code for its live preview.
export function mountEditorialReference(root,{staticPreview=false}={}){
 const container=root||document;
 const doc=container.ownerDocument||(container.nodeType===9?container:document);
 const win=doc.defaultView||window;
 const media=win.matchMedia?.('(prefers-reduced-motion: reduce)');
 const reduce=()=>staticPreview||!!media?.matches;
 const blocks=[...(container.matches?.('[data-editorial-reference]')?[container]:[]),...container.querySelectorAll('[data-editorial-reference]')];
 for(const block of blocks){
  if(block.dataset.editorialMounted==='true')continue;
  block.dataset.editorialMounted='true';
  if(staticPreview)block.dataset.editorialStatic='true';
  if(block.dataset.editorialReference==='gallery'){
   if(staticPreview)continue;
   const items=[...block.querySelectorAll('[data-gallery-item]')];
   const set=(active)=>items.forEach(item=>item.classList.toggle('is-expanded',item===active));
   block.addEventListener('pointerover',event=>{if(event.pointerType==='touch')return;const item=event.target.closest('[data-gallery-item]');if(item)set(item);});
   block.addEventListener('pointerleave',()=>{const focused=items.find(item=>item.contains(doc.activeElement));set(focused);});
   block.addEventListener('focusin',event=>{const item=event.target.closest('[data-gallery-item]');if(item)set(item);});
   block.addEventListener('focusout',event=>{if(!block.contains(event.relatedTarget))set(null);});
   continue;
  }
  if(block.dataset.editorialReference==='annotation'){
   // Measure the authored phrase after font/layout changes. The enclosing
   // loop follows the observed reference proportions (1.2em glyph height,
   // outward 0.4em/0.3em radii and a little overlapping hand-drawn stroke).
   const marks=[...block.querySelectorAll('.ys-ref-annotation-mark')];
   const drawGeometry=mark=>{
    const svg=mark.querySelector('svg'),path=svg?.querySelector('path');
    const box=mark.getBoundingClientRect(),em=parseFloat(win.getComputedStyle(mark).fontSize);
    if(!path||!box.width||!em)return;
    const h=em*1.2,w=box.width,rx=w/2+h*.4,ry=h/2+h*.3,coords=[];
    const tilt=.012+((mark.textContent||'').length%7)*.004;
    for(let i=0;i<=48;i++){
     const progress=i/48,a=-Math.PI*.62+progress*Math.PI*2.08;
     const drift=.96+progress*.12+Math.sin(a*3)*.015;
     const dx=Math.cos(a)*rx*drift,dy=Math.sin(a)*ry*drift;
     coords.push((w/2+dx).toFixed(2)+' '+(h/2+dy+dx*tilt).toFixed(2));
    }
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    path.setAttribute('d','M'+coords.join(' L'));
    mark.style.setProperty('--ys-ref-pen-height',h+'px');
    mark.style.setProperty('--ys-ref-pen-top',((box.height-h)/2)+'px');
    mark.style.setProperty('--ys-ref-pen-width',Math.max(1.5,h*.075)+'px');
    mark.dataset.ysRefPenMeasured='true';
   };
   for(const mark of marks)drawGeometry(mark);
   if(win.ResizeObserver){
    const resizer=new win.ResizeObserver(entries=>{for(const entry of entries){if(!entry.target.isConnected){resizer.unobserve(entry.target);continue;}drawGeometry(entry.target);}});
    for(const mark of marks)resizer.observe(mark);
   }
   // CSS renders completed marks without JS/reduced motion; reveal on entry.
   if(reduce()||!win.IntersectionObserver)continue;
   for(const mark of marks)mark.classList.add('ys-ref-draw-pending');
   const observer=new win.IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
     entry.target.classList.remove('ys-ref-draw-pending');
     entry.target.classList.add('ys-ref-draw-reveal');
     observer.unobserve(entry.target);
    }
   },{threshold:.35});
   for(const mark of marks)observer.observe(mark);
   continue;
  }
  if(block.dataset.editorialReference==='citations'){
   if(staticPreview)continue;
   const wraps=[...block.querySelectorAll('[data-cite-wrap]')];let open=null,pinned=false,suppressFocus=false,openTimer,closeTimer,lastClosed=0; 
   const clear=()=>{win.clearTimeout(openTimer);win.clearTimeout(closeTimer);};
   const ease='cubic-bezier(.23,1,.32,1)';
   function close(restore=false,immediate=false){
    clear();if(!open)return;
    const wrap=open,btn=wrap.querySelector('[data-cite-chip]'),pop=wrap.querySelector('[data-cite-pop]');
    btn.setAttribute('aria-expanded','false');wrap.closest('.ys-ref-claim')?.classList.remove('is-cited');
    open=null;pinned=false;lastClosed=Date.now();
    const hide=()=>{if(open!==wrap)pop.hidden=true;};
    if(immediate||reduce()||!pop.animate)hide();
    else pop.animate([{opacity:1,scale:1},{opacity:0,scale:.97}],{duration:100,easing:ease,fill:'forwards'}).finished.then(hide).catch(hide);
    if(restore){suppressFocus=true;btn.focus({preventScroll:true});suppressFocus=false;}
   }
   function show(wrap,pin=false){
    clear();if(!wrap.isConnected)return;
    if(open===wrap){pinned=pinned||pin;return;}
    const previous=open&&open!==wrap?open.querySelector('[data-cite-pop]').getBoundingClientRect():null;
    if(open!==wrap)close(false,true);
    open=wrap;pinned=pin||pinned;
    const btn=wrap.querySelector('[data-cite-chip]'),pop=wrap.querySelector('[data-cite-pop]');
    pop.getAnimations?.().forEach(a=>a.cancel());
    btn.setAttribute('aria-expanded','true');pop.hidden=false;wrap.closest('.ys-ref-claim')?.classList.add('is-cited');
    pop.style.setProperty('--ys-cite-shift','0px');pop.classList.remove('is-below');
    const bounds=pop.getBoundingClientRect(),viewport=doc.documentElement.clientWidth;
    const shift=bounds.left<12?12-bounds.left:bounds.right>viewport-12?viewport-12-bounds.right:0;
    pop.style.setProperty('--ys-cite-shift',shift+'px');
    if(bounds.top<12)pop.classList.add('is-below');
    if(!reduce()&&pop.animate){
     const next=pop.getBoundingClientRect();
     if(previous?.width)pop.animate([{translate:(previous.left-next.left)+'px '+(previous.top-next.top)+'px'},{translate:'0 0'}],{duration:220,easing:ease});
     else pop.animate([{opacity:0,scale:.97},{opacity:1,scale:1}],{duration:140,easing:ease});
     pop.querySelectorAll('.ys-ref-source-record').forEach(r=>r.animate?.([{opacity:0,filter:'blur(2px)'},{opacity:1,filter:'blur(0px)'}],{duration:160,easing:ease}));
    }
   }
   function schedule(wrap){
    clear();
    if(open===wrap)return;
    if(open||Date.now()-lastClosed<400||reduce())show(wrap);
    else openTimer=win.setTimeout(()=>show(wrap),120);
   }
   function scheduleClose(wrap){
    clear();
    if(open!==wrap||pinned)return;
    closeTimer=win.setTimeout(()=>{if(open===wrap&&!wrap.contains(doc.activeElement))close();},reduce()?0:90);
   }
   for(const wrap of wraps){
    const btn=wrap.querySelector('[data-cite-chip]');
    wrap.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'&&!pinned)schedule(wrap);});
    wrap.addEventListener('pointerleave',()=>{if(open===wrap&&!pinned&&!wrap.contains(doc.activeElement))scheduleClose(wrap);else if(open!==wrap)clear();});
    wrap.addEventListener('focusin',()=>{if(!suppressFocus)show(wrap);});
    wrap.addEventListener('focusout',event=>{if(open===wrap&&!wrap.contains(event.relatedTarget))close();});
    btn.addEventListener('click',()=>{if(open===wrap&&pinned){close();return;}show(wrap,true);});
    wrap.addEventListener('keydown',event=>{if(event.key==='Escape'&&open===wrap){event.preventDefault();close(true);}});
   }
   const detail=block.querySelector('.ys-ref-cite-sources'),summary=detail?.querySelector('summary'),list=detail?.querySelector('ul');let disclosureMotion;
   if(summary&&list&&list.animate)summary.addEventListener('click',event=>{
    if(reduce())return;
    event.preventDefault();disclosureMotion?.cancel();const isOpen=detail.open;
    if(!isOpen)detail.open=true;
    const height=list.scrollHeight+'px';list.style.overflow='hidden';
    disclosureMotion=list.animate(isOpen?[{height,opacity:1},{height:'0px',opacity:0}]:[{height:'0px',opacity:0},{height,opacity:1}],{duration:220,easing:ease});
    disclosureMotion.finished.then(()=>{if(isOpen)detail.open=false;list.style.removeProperty('overflow');}).catch(()=>list.style.removeProperty('overflow'));
   });
   block.addEventListener('pointerdown',event=>{if(open&&!event.target.closest('[data-cite-wrap]'))close();});
   continue;
  }
  if(block.dataset.editorialReference==='tabs'){
   const track=block.querySelector('.ys-ref-tab-track'),lens=track?.querySelector('.ys-ref-tab-lens');
   const tabs=[...block.querySelectorAll('[data-ref-tab]')],panels=[...block.querySelectorAll('[data-ref-panel]')];
   const viewport=block.querySelector('.ys-ref-tab-viewport');if(!track||!lens||!tabs.length||!viewport)continue;
   let active=Math.min(Math.max(0,Number(block.dataset.initialTab)||0),tabs.length-1);
   let lensMotion,incoming,heightMotion;
   function lensPosition(previous){
    lensMotion?.cancel();
    const left=tabs[active].offsetLeft,width=tabs[active].offsetWidth;
    lens.style.left=left+'px';lens.style.width=width+'px';
    if(!previous?.width||reduce()||!lens.animate)return;
    const oldLeft=previous.left-track.getBoundingClientRect().left;
    lensMotion=lens.animate([{left:oldLeft+'px',width:previous.width+'px'},{left:left+'px',width:width+'px'}],{duration:560,easing:'cubic-bezier(.42,0,.22,1)'});
    lensMotion.onfinish=()=>lensPosition();
   }
   function position(animate=false,next=active){
    const previous=animate?lens.getBoundingClientRect():null,old=active,oldHeight=viewport.getBoundingClientRect().height;
    incoming?.cancel();heightMotion?.cancel();
    // Remove previous fades when a transition is interrupted.
    for(const previousPanel of viewport.querySelectorAll('.ys-ref-tab-outgoing'))previousPanel.remove();
    if(animate&&next!==old&&!reduce()&&panels[old]?.animate){
     const outgoing=panels[old].cloneNode(true);
     outgoing.removeAttribute('id');outgoing.removeAttribute('aria-labelledby');outgoing.removeAttribute('data-ref-panel');outgoing.removeAttribute('role');outgoing.tabIndex=-1;outgoing.setAttribute('aria-hidden','true');outgoing.inert=true;
     for(const child of outgoing.querySelectorAll('[id]'))child.removeAttribute('id');
     outgoing.classList.add('ys-ref-tab-outgoing');viewport.append(outgoing);
     outgoing.animate([{opacity:1},{opacity:0,translate:'0 '+(next>old?-5:5)+'px'}],{duration:160,fill:'forwards'}).finished.then(()=>outgoing.remove()).catch(()=>{});
    }
    active=next;
    tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===active));tab.tabIndex=i===active?0:-1;});
    panels.forEach((panel,i)=>{panel.hidden=i!==active;});
    lensPosition(previous);
    const panel=panels[active];
    if(animate&&next!==old&&!reduce()&&panel.animate){
     const direction=next>old?1:-1;
     incoming=panel.animate([{opacity:0,translate:'0 '+(direction*8)+'px'},{opacity:1,translate:'0 0'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'});
     if(oldHeight&&viewport.animate)heightMotion=viewport.animate([{height:oldHeight+'px'},{height:panel.offsetHeight+'px'}],{duration:360,easing:'cubic-bezier(.22,1,.36,1)'});
    }
   }
   position(false);
   if(win.ResizeObserver){const observer=new win.ResizeObserver(()=>{if(!track.isConnected){observer.disconnect();return;}if(lensMotion?.playState!=='running')lensPosition();});observer.observe(track);tabs.forEach(tab=>observer.observe(tab));}
   if(staticPreview)continue;
   tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{if(i!==active)position(true,i);}));
   track.addEventListener('keydown',event=>{
    const i=tabs.indexOf(event.target);if(i<0)return;
    const rtl=win.getComputedStyle(track).direction==='rtl';let next=i;
    if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;
    else if(event.key==='ArrowRight')next=(i+(rtl?-1:1)+tabs.length)%tabs.length;
    else if(event.key==='ArrowLeft')next=(i+(rtl?1:-1)+tabs.length)%tabs.length;else return;
    event.preventDefault();position(true,next);tabs[next].focus();
   });
  }
 }
}

export function markdownEditorialReference(block){
 const heading=block.title?'### '+block.title+'\n\n':'';
 const description=block.description?block.description+'\n\n':'';
 const label=s=>String(s||'').replace(/[\[\]\n\r]/g,' ');
 const safe=(s,img=false)=>{try{return url(s,img);}catch{return '';}};
 if(block.type==='reference-gallery')return heading+description+(block.images||[]).map(row=>{
  const photo=row.image||{},src=safe(photo.url,true),link=safe(row.link);
  return [src?'!['+label(photo.alt)+']('+src+')':'',photo.caption||'',link?'['+label(photo.alt||photo.caption||'Image link')+']('+link+')':''].filter(Boolean).join('\n\n');
 }).filter(Boolean).join('\n\n');
 if(block.type==='reference-annotation')return (block.segments||[]).map(s=>s.text||'').join('');
 if(block.type==='reference-citations'){
  const sources=block.sources||[];
  const claims=(block.claims||[]).map(c=>{
   const ids=String(c.sourceIds||'').split(',').map(x=>x.trim()).filter(Boolean);
   const names=ids.map(id=>sources.find(s=>s.id===id)).filter(Boolean).map(s=>label(s.publisher||s.title||s.id));
   return (c.text||'')+(names.length?' ['+names.join('; ')+']':'');
  }).join(' ');
  const list=sources.map(s=>{const title=label(s.title||s.publisher||s.id),href=safe(s.url);return '- '+(href?'['+title+']('+href+')':title)+(s.publisher&&s.publisher!==s.title?' — '+s.publisher:'')+(s.description?' — '+s.description:'');}).join('\n');
  return [claims,list].filter(Boolean).join('\n\n');
 }
 if(block.type==='reference-tabs')return heading+description+(block.tabs||[]).map(t=>[t.label?'#### '+t.label:'',t.title||'',t.text||''].filter(Boolean).join('\n\n')).filter(Boolean).join('\n\n');
 return '';
}
