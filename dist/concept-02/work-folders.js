'use strict';
const WorkFolders=(()=>{let disposers=[];function unmount(){disposers.forEach(fn=>fn());disposers=[]}function render(){
  const regional = window.PortfolioRegional;
  const fa = document.documentElement.lang === 'fa';
  const t = (en, persian) => regional?.t ? regional.t(en, persian) : fa ? persian : en;
  const number = new Intl.NumberFormat(regional?.code || (fa ? 'fa-IR' : 'en'), { minimumIntegerDigits: 2 }).format;
  return `<div class="work-collection"><div class="collection-top"><span>${t("Selected work", "نمونه‌کارهای منتخب")}</span></div>
<section class="folders" aria-label="${t("Work folders", "پوشه‌های نمونه‌کار")}">
<a class="folder-item" data-folder="ys" href="/work/ys-ai-syndicate/"><span class="folder-scene ys" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/artwork/ys-platform.webp" alt="" width="560" height="560" decoding="async"><span class="platform-name">YS Command</span></span><span class="paper paper-b hero-art"><img src="work-assets/artwork/ys-hero.webp" alt="" width="560" height="560" decoding="async"></span><span class="paper paper-c tool-art"><img src="work-assets/artwork/ys-tool.webp" alt="" width="560" height="560" decoding="async"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol"></span><span class="avatar-stack" aria-hidden="true"><span class="avatar avatar-3"><img src="work-assets/avatars/avatar-3-ui.png" alt="" width="160" height="160" decoding="async"></span><span class="avatar avatar-3"><img src="work-assets/avatars/avatar-6-ui.png" alt="" width="160" height="160" decoding="async"></span></span></span></span><span class="folder-caption"><span><strong>${t("AI operations workspace", "محیط مدیریت عملیات هوش مصنوعی")}</strong><small>${t("AI infrastructure · Independent project", "پروژهٔ مستقل در زیرساخت هوش مصنوعی")}</small></span><span class="index" aria-hidden="true">${number(1)}</span></span></a>
<a class="folder-item" data-folder="automation" href="/work/workflow-automation/"><span class="folder-scene automation" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/artwork/automation-platform.webp" alt="" width="560" height="560" decoding="async"><span class="platform-name">n8n</span></span><span class="paper paper-b hero-art"><img src="work-assets/artwork/automation-hero.webp" alt="" width="560" height="560" decoding="async"></span><span class="paper paper-c tool-art"><img src="work-assets/artwork/automation-tool.webp" alt="" width="560" height="560" decoding="async"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol" data-icon="services"></span><span class="avatar-stack" aria-hidden="true"><span class="avatar avatar-1"><img src="work-assets/avatars/avatar-4-ui.png" alt="" width="160" height="160" decoding="async"></span><span class="avatar avatar-2"><img src="work-assets/avatars/avatar-5-ui.png" alt="" width="160" height="160" decoding="async"></span><span class="avatar avatar-1"><img src="work-assets/avatars/avatar-7-ui.png" alt="" width="160" height="160" decoding="async"></span></span></span></span><span class="folder-caption"><span><strong>${t("Workflow automation", "اتوماسیون گردش‌کار")}</strong><small>${t("Processes · APIs · Connected tools", "ترسیم فرایند و n8n")}</small></span><span class="index" aria-hidden="true">${number(2)}</span></span></a>
<a class="folder-item" data-folder="ai" href="/work/ai-systems-and-assistants/"><span class="folder-scene intelligence" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/artwork/ai-platform.webp" alt="" width="560" height="560" loading="lazy" decoding="async"><span class="platform-name">OpenAI</span></span><span class="paper paper-b hero-art"><img src="work-assets/artwork/ai-hero.webp" alt="" width="560" height="560" loading="lazy" decoding="async"></span><span class="paper paper-c tool-art"><img src="work-assets/artwork/ai-tool.webp" alt="" width="560" height="560" loading="lazy" decoding="async"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol">✳</span><span class="avatar-stack" aria-hidden="true"><span class="avatar avatar-1"><img src="work-assets/avatars/avatar-1-ui.png" alt="" width="160" height="160" loading="lazy" decoding="async"></span></span></span></span><span class="folder-caption"><span><strong>${t("AI systems & assistants", "سیستم‌ها و دستیارهای هوش مصنوعی")}</strong><small>${t("Use cases · Context · Human judgment", "دانش، ابزار و بازبینی انسانی")}</small></span><span class="index" aria-hidden="true">${number(3)}</span></span></a>
<a class="folder-item" data-folder="web" href="/work/websites-and-interfaces/"><span class="folder-scene web" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/artwork/web-platform.webp" alt="" width="560" height="560" loading="lazy" decoding="async"><span class="platform-name">Figma</span></span><span class="paper paper-b hero-art"><img src="work-assets/artwork/web-hero.webp" alt="" width="560" height="560" loading="lazy" decoding="async"></span><span class="paper paper-c tool-art"><img src="work-assets/artwork/web-tool.webp" alt="" width="560" height="560" loading="lazy" decoding="async"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol" data-icon="grid"></span><span class="avatar-stack" aria-hidden="true"><span class="avatar avatar-2"><img src="work-assets/avatars/avatar-2-ui.png" alt="" width="160" height="160" loading="lazy" decoding="async"></span><span class="avatar avatar-2"><img src="work-assets/avatars/avatar-8-ui.png" alt="" width="160" height="160" loading="lazy" decoding="async"></span></span></span></span><span class="folder-caption"><span><strong>${t("Websites & interfaces", "وب‌سایت‌ها و رابط‌ها")}</strong><small>${t("Responsive design · Thoughtful interactions", "طراحی واکنش‌گرا و تعامل")}</small></span><span class="index" aria-hidden="true">${number(4)}</span></span></a>
<a class="folder-item" data-folder="strategy" href="/work/business-systems-strategy/"><span class="folder-scene strategy" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/artwork/strategy-platform.webp" alt="" width="560" height="560" loading="lazy" decoding="async"><span class="platform-name">Notion</span></span><span class="paper paper-b hero-art"><img src="work-assets/artwork/strategy-hero.webp" alt="" width="560" height="560" loading="lazy" decoding="async"></span><span class="paper paper-c tool-art"><img src="work-assets/artwork/strategy-tool.webp" alt="" width="560" height="560" loading="lazy" decoding="async"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol" data-icon="services"></span><span class="avatar-stack" aria-hidden="true"><span class="avatar avatar-3"><img src="work-assets/avatars/avatar-9-ui.png" alt="" width="160" height="160" loading="lazy" decoding="async"></span></span></span></span><span class="folder-caption"><span><strong>${t("Business systems strategy", "استراتژی سیستم‌های کسب‌وکار")}</strong><small>${t("Discovery · Architecture · Direction", "فرایند، نیازمندی‌ها و اولویت‌ها")}</small></span><span class="index" aria-hidden="true">${number(5)}</span></span></a>
<a class="folder-item" data-folder="integrations" href="/work/apis-and-integrations/"><span class="folder-scene integrations" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/artwork/integrations-platform.webp" alt="" width="560" height="560" loading="lazy" decoding="async"><span class="platform-name">Postman</span></span><span class="paper paper-b hero-art"><img src="work-assets/artwork/integrations-hero.webp" alt="" width="560" height="560" loading="lazy" decoding="async"></span><span class="paper paper-c tool-art"><img src="work-assets/artwork/integrations-tool.webp" alt="" width="560" height="560" loading="lazy" decoding="async"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol" data-icon="grid"></span><span class="avatar-stack" aria-hidden="true"><span class="avatar avatar-1"><img src="work-assets/avatars/avatar-10-ui.png" alt="" width="160" height="160" loading="lazy" decoding="async"></span></span></span></span><span class="folder-caption"><span><strong>${t("APIs & integrations", "رابط‌های API و یکپارچه‌سازی")}</strong><small>${t("Data · Tools · Connected experiences", "API، اعتبارسنجی و موارد استثنا")}</small></span><span class="index" aria-hidden="true">${number(6)}</span></span></a>
</section></div>`;
}function mount(root){if(!root)return;
const serviceAction=root.parentElement.querySelector('.minimal-work-contact .entry-store');
if(serviceAction){
  const serviceIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7m-3.5-3.5h7"/></svg>';
  import('./glass-action.mjs?v=1').then(async ({glassActionContent,mountGlassAction})=>{
    if(!serviceAction.isConnected)return;
    serviceAction.innerHTML=glassActionContent(serviceAction.textContent,serviceIcon);
    const dispose=await mountGlassAction(serviceAction);
    if(serviceAction.isConnected&&dispose)disposers.push(dispose);
    else dispose?.();
  }).catch(()=>{});
}



const folderSymbolNames={ys:'work',automation:'services',ai:'ai',web:'grid',strategy:'notes',integrations:'link'};
function folderIcon(name){
 if(name==='ai')return `<svg class="interface-symbol symbol-ai" data-symbol="ai" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g data-part="ai-core"><path d="M12 3c1.4 5.1 3.9 7.6 9 9-5.1 1.4-7.6 3.9-9 9-1.4-5.1-3.9-7.6-9-9 5.1-1.4 7.6-3.9 9-9Z"/></g></svg>`;
 if(name==='link')return `<svg class="interface-symbol symbol-link" data-symbol="link" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g data-part="link-a"><path d="m10 13.8-1.9 1.9a3.4 3.4 0 0 1-4.8-4.8l4.1-4.1a3.4 3.4 0 0 1 4.8 0"/></g><g data-part="link-b"><path d="m14 10.2 1.9-1.9a3.4 3.4 0 0 1 4.8 4.8l-4.1 4.1a3.4 3.4 0 0 1-4.8 0"/></g><path d="m8.9 15.1 6.2-6.2"/></svg>`;
 return icon(name);
}
const motionReduced=matchMedia('(prefers-reduced-motion:reduce)');
const folderStates=[];
const mounted=new WeakSet();
function mountFolder(button){
 if(mounted.has(button))return;
 mounted.add(button);
 const symbol=button.querySelector('.folder-symbol');
 symbol.removeAttribute('data-icon');
 symbol.innerHTML=folderIcon(folderSymbolNames[button.dataset.folder]??'work');
 symbol.querySelector('svg').dataset.motion='idle';
 button.addEventListener('pointerenter',event=>{
   if(event.pointerType==='mouse'&&matchMedia('(hover:hover) and (pointer:fine)').matches){
      keyboard=false;playSymbol(symbol);
   }
 });
 let position=0,velocity=0,target=0,frame=0,last=0;
 const a=button.querySelector('.paper-a'),b=button.querySelector('.paper-b'),c=button.querySelector('.paper-c'),front=button.querySelector('.folder-front'),scene=button.querySelector('.folder-scene'),sheen=button.querySelector('.glass-sheen'),avatars=[...button.querySelectorAll('.avatar')];const avatarMotion=avatars.map(()=>({x:0,v:0}));
 function paint(){
 a.style.transform=`translate(${-4*position}px,${4-15*position}px) rotate(${-9-4*position}deg)`;
 b.style.transform=`translateY(${-25*position}px) rotate(${2-position}deg)`;
 c.style.transform=`translate(${4*position}px,${13-12*position}px) rotate(${10+4*position}deg)`;
 front.style.transform=`translateY(${2*position}px) rotateX(${-5.5*position}deg)`;
 scene.style.transform=`translateY(${-2.5*position}px)`;
 sheen.style.transform=`translateX(${-145+position*235}%) rotate(-18deg)`;sheen.style.opacity=String(Math.min(.3,position*.3));
 avatars.forEach((avatar,i)=>{const x=avatarMotion[i].x;avatar.style.transform=`translate(${i*4*x}px,${-(i===1?8:5)*x}px) rotate(${(i%2?3:-3)*x}deg) scale(${1+.035*x})`});
 }

 function tick(now){
 const dt=Math.min((now-last)/1000,.032);last=now;const d=position-target,k=velocity+17*d,decay=Math.exp(-17*dt);position=target+(d+k*dt)*decay;velocity=(velocity-17*k*dt)*decay;
 avatarMotion.forEach((m,i)=>{const omega=19-i*2,d=m.x-target,c=m.v+omega*d,e=Math.exp(-omega*dt);m.x=target+(d+c*dt)*e;m.v=(m.v-omega*c*dt)*e});paint();
 if(Math.abs(position-target)<.001&&Math.abs(velocity)<.02&&avatarMotion.every(m=>Math.abs(m.x-target)<.001&&Math.abs(m.v)<.02)){position=target;velocity=0;avatarMotion.forEach(m=>{m.x=target;m.v=0});frame=0;paint();return}frame=requestAnimationFrame(tick)
 }

 function to(value,instant=false){target=value;if(motionReduced.matches||instant){cancelAnimationFrame(frame);frame=0;position=motionReduced.matches?0:target;velocity=0;avatarMotion.forEach(m=>{m.x=position;m.v=0});paint();return}if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
 button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover) and (pointer:fine)').matches)to(1)});button.addEventListener('pointerleave',()=>to(0));button.addEventListener('pointerdown',()=>to(1.1));button.addEventListener('pointerup',e=>to(e.pointerType==='mouse'?1:0));button.addEventListener('pointercancel',()=>to(0));button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))to(.6,true)});button.addEventListener('blur',()=>to(0));folderStates.push(()=>to(0,true));disposers.push(()=>{cancelAnimationFrame(frame);const svg=button.querySelector('.folder-symbol svg');symbolRuns.get(svg)?.forEach(commitSymbolRest);symbolRuns.delete(svg)});
}
const grid=root.querySelector('.folders');
grid.querySelectorAll('.folder-item').forEach(mountFolder);
const observer=new MutationObserver(records=>{
 for(const {addedNodes} of records)for(const node of addedNodes){
   if(node.parentElement===grid&&node.matches?.('.folder-item'))mountFolder(node);
 }
});
observer.observe(grid,{childList:true});
disposers.push(()=>observer.disconnect());
const onReducedChange=()=>{if(motionReduced.matches)folderStates.forEach(stop=>stop())};motionReduced.addEventListener('change',onReducedChange);disposers.push(()=>motionReduced.removeEventListener('change',onReducedChange));
}return{render,mount,unmount}})();
