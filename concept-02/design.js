'use strict';
function icons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))}
const products=window.PortfolioStore.catalog.map(p=>({...p,type:'Template',detail:p.platform}));
const assets='../sidefolio/dist/assets/';
const navItems=[{id:'home',label:'Home'},{id:'work',label:'Work'},{id:'store',label:'Store'},{id:'about',label:'About'},{id:'more',label:'More'}];
const destinations=[['home','Home'],['about','About'],['work','Selected work'],['services','Services'],['store','The collection'],['blog','Journal'],['contact','Contact']];
const dock=document.querySelector('[data-dock]'),main=document.querySelector('main');
const regional=window.PortfolioRegional;
const regionalPathFor=route=>route==='home'?'':route==='blog'?'journal':route.replace(/^store(?=\/|$)/,'templates');
const compact=matchMedia('(max-width:1099px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const routeFromHash=()=>{const r=location.hash.replace(/^#\/?/,'');return (r.startsWith('store/')||/^services\/[a-z0-9-]+$/.test(r)||['home','work','store','about','services','blog','contact'].includes(r))?r:'home'};
let renderedURL;
let section=regional?.route||routeFromHash(),category='All',view='grid',keyboard=false,moreOpen=false;
const saved=new Set();
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Match the horizontal glass dock used on the storefront.
function liquidSlots(width,count,active,labelWidth,rtl=false){
  const pad=6,gap=2,inner=Math.max(0,width-pad*2-gap*Math.max(0,count-1));
  const base=inner/Math.max(1,count),minimumTarget=Math.min(44,base);
  const selected=active<0?base:Math.min(Math.max(92,labelWidth+54),Math.max(base,inner-Math.max(0,count-1)*minimumTarget));
  const other=count>1?(inner-(active>=0?selected:base))/(count-1):inner;
  let cursor=pad;
  return Array.from({length:count},(_,i)=>{const w=active<0?base:i===active?selected:other;const left=rtl?width-cursor-w:cursor;cursor+=w+gap;return {left,width:w}});
}

let expanded=false;
const allItems=[...navItems.slice(0,4),{id:'services',label:'Services'},{id:'blog',label:'Journal'},{id:'contact',label:'Contact'}];
const navIcon=id=>id==='blog'?'notes':id==='contact'?'mail':id;
function buildDock(){
 const items=expanded?allItems:navItems;
 dock.dataset.expanded=expanded;dock.querySelector('.dock-extra').inert=!expanded;
 dock.querySelector('.dock-buttons').innerHTML=items.map(item=>`<button type="button" class="liquid-nav-item" data-route="${item.id}" aria-label="${item.label}" title="${item.label}" ${item.id==='more'?'aria-controls="more-panel" aria-expanded="false"':''}><span class="nav-icon">${icon(navIcon(item.id))}</span><span class="liquid-label" aria-hidden="true"><span>${item.label}</span></span></button>`).join('');
}
dock.insertAdjacentHTML('beforeend','<div class="dock-heading" aria-hidden="true">Explore your space</div><div class="dock-extra"><button data-search aria-label="Search">'+icon('search')+'</button><button data-theme aria-label="Switch appearance">'+icon('sun')+'</button><button data-collapse aria-label="Collapse navigation">'+icon('close')+'</button></div>');
function setExpanded(value,focus=false){
 expanded=value&&!compact.matches;buildDock();layoutDock();
 if(focus)(dock.querySelector('[data-selected=true]')||dock.querySelector('[data-route=more]'))?.focus({preventScroll:true});
}
function layoutDock(){
 dock.dataset.axis='horizontal';
 const items=expanded?allItems:navItems;
 const activeSection=section.startsWith('store/')?'store':section;
 const value=moreOpen?'more':items.some(n=>n.id===activeSection)?activeSection:'more';
 const active=Math.max(0,items.findIndex(n=>n.id===value)),buttons=[...dock.querySelectorAll('.liquid-nav-item')];
 if(!buttons.length)return;
 const extent=dock.clientWidth;
 const textWidth=buttons[active].querySelector('.liquid-label>span').scrollWidth;
 const expandedSlot=(extent-150)/buttons.length;
 const slots=expanded
  ? buttons.map((_,i)=>({left:6+i*expandedSlot,width:expandedSlot-2}))
  : liquidSlots(extent,buttons.length,active,textWidth);
 const lens=dock.querySelector('.liquid-lens');
 lens.style.height='52px';
 lens.style.width=slots[active].width+'px';
 lens.style.transform='translateX('+slots[active].left+'px)';
 buttons.forEach((button,i)=>{
  button.dataset.selected=i===active;
  if(i===active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
  if(button.dataset.route==='more')button.setAttribute('aria-expanded',moreOpen);
  button.style.height='52px';
  button.style.width=slots[i].width+'px';
  button.style.transform='translateX('+slots[i].left+'px)';
 });dock.dataset.ready='true';updateEntryRoute?.();
}
let updateEntryRoute;
function revealShell() {
  document.body.dataset.portfolioRendered = '';
  const context = new URLSearchParams(location.search);
  if (section === 'services/' + context.get('service') && context.get('view') === 'plans') {
    main.querySelector('.av-plans')?.scrollIntoView({behavior: 'instant'});
  }
}
function showEntryFallback() {
  document.body.dataset.entryFallback = '';
}
buildDock();
import('/concept-02/entry-navigation.mjs?v=32').then(({mountEntryNavigation}) => {
  updateEntryRoute = mountEntryNavigation({
    dock,
    dialog: document.getElementById('more-panel'),
    navigate,
    openMenu: () => openDialog('more-panel'),
    currentRoute: () => section,
    onReady: () => delete document.body.dataset.entryFallback,
    onStyleError: showEntryFallback,
  });
}).catch(error => {
  showEntryFallback();
  console.error('Unable to load site navigation', error);
});
new ResizeObserver(layoutDock).observe(dock);
if (regional) new MutationObserver(layoutDock).observe(dock.querySelector('.dock-buttons'), {
 childList: true, subtree: true, characterData: true,
});
compact.addEventListener('change',()=>{setExpanded(false);if(document.querySelector('#more-panel').open)document.querySelector('#more-panel').close();layoutDock()});
document.fonts.ready.then(()=>{layoutDock();requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('ui-ready')))});
dock.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&expanded){setExpanded(false);dock.querySelector('[data-route=more]').focus();return}
 const button=e.target.closest('.liquid-nav-item');if(!button)return;
 const buttons=[...dock.querySelectorAll('.liquid-nav-item')],i=buttons.indexOf(button);let next=i;
 const previous='ArrowLeft',following='ArrowRight';
 if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;
 else if(e.key===previous)next=(i-1+buttons.length)%buttons.length;
 else if(e.key===following)next=(i+1)%buttons.length;else return;
 e.preventDefault();buttons[next].focus();
});
document.addEventListener('pointerdown',e=>{if(expanded&&!dock.contains(e.target))setExpanded(false)});
document.addEventListener('keydown',()=>{keyboard=true},true);
document.addEventListener('pointerdown',()=>{keyboard=false},true);
const hero=(eyebrow,title,description,aside='')=>`<section class="hero"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${description}</p>${aside?`<span class="hero-aside">${aside}</span>`:''}</section>`;
function productCard(p){return `<article class="product-card"><button class="product-photo" data-product="${p.id}" aria-label="Preview ${p.name}"><img src="${assets+p.image}" alt="${p.name} product preview" loading="lazy" width="1000" height="747"><span class="corner-arrow">↗</span></button><div class="product-caption"><div><h2><button data-product="${p.id}">${p.name}</button></h2><p>${p.type} &nbsp;·&nbsp; ${p.detail}</p></div><span class="price">$${p.price}</span></div></article>`}
function collectionTools(){return `<div class="toolbar"><div class="filters" role="group" aria-label="Product category">${['All','Template','Component','UI Kit'].map((x,i)=>`<button data-filter="${x}" class="${category===x?'active':''}" aria-pressed="${category===x}">${['All','Templates','Components','UI kits'][i]}</button>`).join('')}</div><div class="collection-controls"><span class="count" role="status"></span><div class="view-toggle" role="group" aria-label="Product layout">${['grid','list'].map(x=>`<button data-view="${x}" aria-label="${x} view" aria-pressed="${view===x}" class="${view===x?'active':''}">${icon(x)}</button>`).join('')}</div></div></div><div class="product-grid ${view}" id="product-grid"></div>`}
const contactStrip=()=>`<section class="contact-strip"><div><h2>Make the complex work simply.</h2><p>AI systems, connected workflows, and websites built around your business.</p></div><button class="simple-link" data-route="contact">Plan a project <span>↗</span></button></section>`;
function contact(){return profileContact()}
let disposeAboutStoryAction;
function render(){
  renderedURL=location.href;
  if(section==='blog'){
    if(!regional)location.replace('/journal/'+location.search);
    else if(regional.path!=='journal')location.replace(regional.href('journal',location.search));
    return;
  }
  if(section==='home'&&(!regional||regional.path)){
    window.showPortfolioWave?.();
    if(regional)location.replace(regional.href('',location.search));
    else if(location.pathname==='/concept-02/')location.reload();
    else location.replace('/concept-02/'+location.search+'#/home');
    return;
  }
  WorkFolders.unmount();window.PortfolioStore?.unmount();
  disposeAboutStoryAction?.();
  disposeAboutStoryAction=undefined;
  const servicesPage=section==='services'||section.startsWith('services/');
  document.body.classList.toggle('services-active',servicesPage);
  document.body.classList.toggle('about-active',section==='about');
  document.body.classList.toggle('work-active',section==='work');
  document.body.classList.toggle('store-active',section==='store'||section.startsWith('store/'));
  const labels={home:'Home',work:'Work',store:'Store',about:'About',services:'Services',blog:'Journal',contact:'Contact'};
  document.title=(section.startsWith('store/')?(window.PortfolioStore.catalog.find(p=>p.id===section.split('/')[1])?.name||'Product'):(labels[section]||'Store'))+' — Yasin Sarveghad';
  if(section==='store'||section.startsWith('store/'))window.PortfolioStore.mount(main,section.split('/')[1]);
  else if(section==='home')main.innerHTML=profileHome();
  else if(section==='work')main.innerHTML=profileWork();
  else if(section==='about'){
    main.innerHTML=profileAbout();
    const action=main.querySelector('.ob-story-action');
    mountAboutStoryAction(action).then(dispose=>{
      if(action.isConnected)disposeAboutStoryAction=dispose;
      else dispose?.();
    }).catch(error=>console.error('Unable to load the About action effect',error));
  }
  else if(servicesPage){main.innerHTML=renderServicePage(section.split('/')[1]);mountServicePage(main);document.title=main.querySelector('h1').textContent+' — Yasin Sarveghad';}
  else main.innerHTML=contact();
  icons(main);if(section==='work')WorkFolders.mount(main.querySelector('.work-collection'));
  document.querySelectorAll('.more-links [data-route]').forEach(b=>{if(b.dataset.route===section)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  layoutDock();
}
function renderProducts(){
  const grid=document.querySelector('#product-grid');if(!grid)return;
  const items=products.filter(p=>category==='All'||category===p.type);
  grid.innerHTML=items.map(productCard).join('');grid.className='product-grid '+view;
  document.querySelector('.count').textContent=String(items.length).padStart(2,'0')+' objects';
}
function navigate(route,{fromHistory=false}={}){
  if(regional){
    if(fromHistory)return;
    const path=regionalPathFor(route);
    if(path===regional.path){
      if(expanded)setExpanded(false);
      document.querySelectorAll('dialog[open]').forEach(dialog=>dismissDialog(dialog));
      window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
      return;
    }
    if(route==='home'||route==='store'||route.startsWith('store/'))window.showPortfolioWave?.();
    location.assign(regional.href(path));
    return;
  }
  const context=new URLSearchParams(location.search);
  const language=context.get('lang') ?? (document.documentElement.lang==='fa'?'fa':null);
  const locale=new URLSearchParams();
  if(language==='en'||language==='fa')locale.set('lang',language);
  const suffix=locale.size?'?'+locale:'';
  if(route==='blog'){location.assign('/journal/'+suffix);return;}
  const storeRoute=route.match(/^store(?:\/([a-z0-9-]+))?$/);
  if(storeRoute&&!context.has('order-preview')){
    window.showPortfolioWave?.();
    location.assign('/templates/'+(storeRoute[1]?storeRoute[1]+'/':'')+suffix);
    return;
  }
  const update=()=>{
    const keepOrder=storeRoute&&context.has('order-preview');
    const search=keepOrder?location.search:suffix;
    if(!fromHistory&&(section!==route||search!==location.search)){
      history.pushState(null,'',location.pathname+search+'#/'+route);
    }
    section=route;
    if(expanded)setExpanded(false);
    document.querySelectorAll('dialog[open]').forEach(d=>d.id==='more-panel'?dismissDialog(d):d.close());
    moreOpen=false;
    render();
    window.dispatchEvent(new Event('portfolio-route-change'));
    window.scrollTo({top:0,behavior:'instant'});
    if(keyboard)main.focus({preventScroll:true});
  };
  const serviceTransition=[section,route].every(path=>path==='services'||path.startsWith('services/'));
  if(!fromHistory&&serviceTransition&&!reduce.matches&&document.startViewTransition&&CSS.supports('selector(:active-view-transition-type(services))')){
    document.startViewTransition({update,types:['services']});
    return;
  }
  update();
  if(!keyboard&&!reduce.matches)main.animate([{opacity:.85},{opacity:1}],{duration:180,easing:'ease'});
}
function openDialog(id){
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  if(id==='more-panel'&&!compact.matches){setExpanded(!expanded,true);return}
  if(expanded)setExpanded(false);
  if(id==='more-panel'){moreOpen=true;layoutDock()}
  const d=document.getElementById(id);d.showModal();document.body.style.overflow='hidden';if(id==='more-panel')presentCard();
}
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.addEventListener('close',()=>{
    if(dialog.id==='more-panel'){moreOpen=false;layoutDock()}
    if(!document.querySelector('dialog[open]'))document.body.style.overflow='';
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissDialog(dialog)}});
});
function openProduct(id){document.querySelectorAll('dialog[open]').forEach(d=>d.close());navigate('store/'+id)}
function pulseIcon(button){playSymbol(button)}
let toastTimer;
function toast(text){const t=document.querySelector('#toast');t.textContent=text;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2800)}
let renderEditorialResults, editorialSearch;
function search(q=''){
  const label=value=>regional?.t?.(value) ?? value;
  const normalize=value=>value.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu,'');
  const needle=normalize(q.trim());
  const items=[...destinations.map(([id,name])=>({kind:'Page',id,name})),...products.map(p=>({kind:p.type,id:p.id,name:p.name}))]
    .filter(item=>normalize([item.name,item.kind,label(item.name),label(item.kind)].join(' ')).includes(needle));
  document.querySelector('#search-results').innerHTML=items.length
    ?items.map(item=>`<button ${item.kind==='Page'?'data-route':'data-product'}="${item.id}"><span>${escapeHTML(label(item.name))}</span><small>${escapeHTML(label(item.kind))} ↗</small></button>`).join('')
    :'<button disabled>'+escapeHTML(label('No results. Try “template” or “about”.'))+'</button>';
  renderEditorialResults?.(q);
}
function openSearch(){
  const input=document.querySelector('#search-input');
  input.value='';
  search();
  openDialog('search-panel');
  input.focus();
  editorialSearch ??= import('/concept-02/cms-search.mjs?v=1').then(({mountEditorialSearch})=>{
    renderEditorialResults=mountEditorialSearch(document.querySelector('#search-panel'));
  }).catch(()=>{editorialSearch=undefined;});
}
document.querySelector('#search-input').addEventListener('input',e=>search(e.target.value));
document.querySelector('#search-input').addEventListener('keydown',e=>{
  const options=[...document.querySelectorAll('#search-results :is(button:not(:disabled),a[href])')];
  const selected=options.findIndex(option=>option.classList.contains('selected'));
  if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();if(!options.length)return;
    const next=selected<0?(e.key==='ArrowDown'?0:options.length-1):(selected+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;
    options.forEach((el,i)=>el.classList.toggle('selected',i===next));options[next].scrollIntoView({block:'nearest'});
  }
  if(e.key==='Enter'){e.preventDefault();options[Math.max(0,selected)]?.click()}
});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();document.querySelector('#search-panel').open?document.querySelector('#search-panel').close():openSearch()}});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.route){
    const route=b.dataset.route;route==='more'?openDialog('more-panel'):navigate(route);
    const persistent=dock.querySelector('[data-route="'+route+'"]')||dock.querySelector('[data-route=more]')||dock.querySelector('[data-collapse]');
    const trigger=b.isConnected&&b.querySelector('svg.interface-symbol')?b:persistent;
    pulseIcon(trigger);
    if(b.closest('dialog')&&persistent&&persistent!==trigger)pulseIcon(persistent);
  }
  if(b.dataset.filter){category=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',el===b)});renderProducts()}
  if(b.dataset.view){playSymbol(b);view=b.dataset.view;document.querySelectorAll('[data-view]').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',el===b)});document.querySelector('#product-grid').className='product-grid '+view}
  if(b.dataset.product)openProduct(b.dataset.product);
  if(b.dataset.save){saved.has(b.dataset.save)?saved.delete(b.dataset.save):saved.add(b.dataset.save);b.textContent=saved.has(b.dataset.save)?'Saved ✓':'Save for later';b.setAttribute('aria-pressed',saved.has(b.dataset.save))}
  if(b.hasAttribute('data-close')){playSymbol(b);dismissDialog(b.closest('dialog'))}
  if(b.hasAttribute('data-collapse')){setExpanded(false);const more=dock.querySelector('[data-route=more]');more.focus();playSymbol(more)}
  if(b.hasAttribute('data-search')){playSymbol(b);openSearch()}
  if(b.hasAttribute('data-theme'))switchTheme(b);
});
document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();main.focus()});
icons();render();revealShell();

const card=document.querySelector('#more-panel');
let cardY=0,cardV=0,cardTarget=0,cardFrame=0,cardLast=0,cardClosing=false,drag=null;
function paintCard(){card.style.transform='translateY('+cardY+'px)';card.style.setProperty('--card-progress',Math.max(0,Math.min(1,1-cardY/(card.offsetHeight+30))))}
function cardTick(now){
 const dt=Math.min((now-cardLast)/1000,.032);cardLast=now;
 // Exact critically damped integration (omega=21), independent of refresh rate.
 const displacement=cardY-cardTarget,c=cardV+21*displacement,decay=Math.exp(-21*dt);
 cardY=cardTarget+(displacement+c*dt)*decay;
 cardV=(cardV-21*c*dt)*decay;paintCard();
 if(Math.abs(cardY-cardTarget)<.3&&Math.abs(cardV)<3){
  cardY=cardTarget;cardV=0;paintCard();cardFrame=0;
  if(cardClosing)card.close();return;
 }
 cardFrame=requestAnimationFrame(cardTick);
}
function springCard(target,closing=false){
 cardTarget=target;cardClosing=closing;
 if(reduce.matches){cancelAnimationFrame(cardFrame);cardFrame=0;cardY=target;cardV=0;paintCard();if(closing)card.close();return}
 if(!cardFrame){cardLast=performance.now();cardFrame=requestAnimationFrame(cardTick)}
}
function presentCard(){cancelAnimationFrame(cardFrame);cardFrame=0;cardY=card.offsetHeight+30;cardV=0;paintCard();springCard(0)}
function dismissDialog(dialog){if(dialog===card)springCard(card.offsetHeight+30,true);else dialog.close()}
card.addEventListener('cancel',e=>{e.preventDefault();dismissDialog(card)});
card.addEventListener('close',()=>{cancelAnimationFrame(cardFrame);cardFrame=0;cardClosing=false});
const handle=card.querySelector('.card-drag');
handle.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;cancelAnimationFrame(cardFrame);cardFrame=0;cardClosing=false;
 handle.setPointerCapture(e.pointerId);drag={id:e.pointerId,start:e.clientY,offset:cardY,last:e.clientY,time:e.timeStamp};cardV=0;
});
handle.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const next=drag.offset+e.clientY-drag.start;cardY=next<0?next*.18:next;
 const dt=(e.timeStamp-drag.time)/1000;if(dt>0)cardV=(e.clientY-drag.last)/dt;
 drag.last=e.clientY;drag.time=e.timeStamp;paintCard();
});
function releaseCard(e){
 if(!drag||drag.id!==e.pointerId)return;
 if(e.timeStamp-drag.time>90)cardV=0;
 const close=e.type!=='pointercancel'&&cardY+cardV*.18>card.offsetHeight*.23;
 drag=null;springCard(close?card.offsetHeight+30:0,close);
}
handle.addEventListener('pointerup',releaseCard);handle.addEventListener('pointercancel',releaseCard);



function syncHistory(){
  if(!regional&&location.href!==renderedURL)navigate(routeFromHash(),{fromHistory:true});
}
window.addEventListener('popstate',syncHistory);
window.addEventListener('hashchange',syncHistory);

window.addEventListener('portfolio-context-change',()=>{if(section==='store'||section.startsWith('store/')||((section==='about'||section==='services'||section.startsWith('services/'))&&main.querySelector('.obsidian-about,.av-services')?.dir!==(document.documentElement.lang==='fa'?'rtl':'ltr')))render()});
