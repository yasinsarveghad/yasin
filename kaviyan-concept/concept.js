(()=>{'use strict';
const cloud=(id,index=0)=>{const c=CloudCompanions.cast.find(c=>c.id===id);return `<span class="cloud-character" data-name="${id}" style="--cloud-color:${c.color};--phase:${-index*.29}s"><span class="ground-shadow"></span>${CloudCompanions.character(c)}</span>`};
const trigger=document.createElement('button');trigger.className='concept-library-button';trigger.innerHTML='<i></i> Concept · 12 companions';trigger.setAttribute('aria-haspopup','dialog');document.body.append(trigger);
const dialog=document.createElement('dialog');dialog.className='concept-library';dialog.setAttribute('aria-labelledby','library-title');dialog.innerHTML=`<header><div><small>CHARACTER DESIGN SYSTEM / 02</small><h2 id="library-title">Our cloud companions.</h2><p>All twelve original characters, with their own colour, personality and motion. Five are cast as the agents in this concept.</p></div><button class="library-close" aria-label="Close character library">×</button></header><div class="library-grid">${CloudCompanions.cast.map((c,i)=>`<div class="library-item">${cloud(c.id,i)}<strong>${c.id.toUpperCase()}</strong><p>${c.act}</p></div>`).join('')}</div><p>Independent reference study. Names, sample projects, pricing and testimonials belong to the Kaviyan template and are demonstration content.</p>`;document.body.append(dialog);
trigger.onclick=()=>{dialog.showModal();document.body.style.overflow='hidden'};dialog.querySelector('.library-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{document.body.style.overflow='';trigger.focus()});dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()});
let timer;function toast(message){document.querySelector('.concept-toast')?.remove();const t=document.createElement('div');t.className='concept-toast';t.setAttribute('role','status');t.textContent=message;document.body.append(t);clearTimeout(timer);timer=setTimeout(()=>t.remove(),4200)}
const routes={product:'product',services:'services',projects:'projects',gallery:'gallery',pricing:'pricing',blog:'stories',stories:'stories',about:'team',contact:'contact',faq:'faq'};
// The retained template also navigates on pointer release, before a click event.
const previewLink='#main a[href]:not([data-home-action]),#main [data-nested-link]';
let pressedAction;
window.addEventListener('pointerdown', event=>{
  const action=event.target.closest('a[data-home-action]');
  pressedAction=event.button===0 && action && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
    ? {action,id:event.pointerId,x:event.clientX,y:event.clientY} : undefined;
  if(event.target.closest(previewLink+',a[data-home-destination]')) event.stopImmediatePropagation();
},true);
window.addEventListener('pointerup', event=>{
  if(pressedAction?.id===event.pointerId){
    const {action,x,y}=pressedAction;
    pressedAction=undefined;
    // Framer can replace the entire button slot between press and release.
    if(!action.isConnected && Math.hypot(event.clientX-x,event.clientY-y)<8){
      event.preventDefault();
      event.stopImmediatePropagation();
      location.assign(action.href);
      return;
    }
  }
  if(event.target.closest(previewLink+',a[data-home-destination]')) event.stopImmediatePropagation();
},true);
window.addEventListener('pointercancel',()=>{pressedAction=undefined},true);
window.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.target.closest('.connect-card')&&e.target.closest('#main a[href]:not([data-home-action]),#main [data-nested-link]')){e.preventDefault();e.stopImmediatePropagation();toast('Homepage concept — destination pages are not connected.')}},true);
function openHomeDestination(event, link){
  event.preventDefault();
  event.stopImmediatePropagation();
  if (link.dataset.homeDestination.startsWith('#')) {
    const target = document.getElementById(link.dataset.homeDestination.slice(1));
    target?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  } else location.assign(link.href);
}
window.addEventListener('keydown', event=>{
  if (event.key !== 'Enter' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[data-home-destination]');
  if (link) openHomeDestination(event, link);
},true);
window.addEventListener('click', event=>{
  const link = event.target.closest('a[data-home-destination]');
  if (!link) return;
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
    event.stopImmediatePropagation();
    return;
  }
  openHomeDestination(event, link);
},true);
window.addEventListener('click',e=>{const a=e.target.closest('#main a[href]:not([data-home-action]),#main [data-nested-link]');if(!a||a.closest('.connect-card')||!a.getAttribute('href'))return;e.preventDefault();e.stopImmediatePropagation();toast('Homepage concept — destination pages and external links are not connected.');},true);
window.addEventListener('submit',e=>{if(e.target.id==='portfolio-navigation'||e.target.closest('.connect-card'))return;e.preventDefault();e.stopImmediatePropagation();toast('Concept preview — your message stays on this device and has not been sent.');},true);
const visible=new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('is-resting',!e.isIntersecting)},{rootMargin:'160px'});
new MutationObserver(()=>document.querySelectorAll('.cloud-character:not([data-observed])').forEach(el=>{el.dataset.observed='';visible.observe(el)})).observe(document.body,{childList:true,subtree:true});
document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('paused',document.hidden));
})();
