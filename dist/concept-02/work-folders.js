'use strict';
const WorkFolders=(()=>{let disposers=[];function unmount(){disposers.forEach(fn=>fn());disposers=[]}function render(){
  const regional = window.PortfolioRegional;
  const fa = document.documentElement.lang === 'fa';
  const t = (en, persian) => regional?.t ? regional.t(en, persian) : fa ? persian : en;
  const number = new Intl.NumberFormat(regional?.code || (fa ? 'fa-IR' : 'en'), { minimumIntegerDigits: 2 }).format;
  return `<div class="work-collection"><div class="collection-top"><span>${t("Selected work", "نمونه‌کارهای منتخب")}</span></div>
<section class="folders" aria-label="${t("Work folders", "پوشه‌های نمونه‌کار")}">
<a class="folder-item" data-case-study data-folder="ys" style="--case-accent:#2864E6" href="/work/ys-ai-syndicate/"><span class="folder-scene ys" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/cases/ys-platform.webp" srcset="work-assets/cases/ys-platform-480.webp 480w, work-assets/cases/ys-platform.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async"></span><span class="paper paper-b hero-art"><img src="work-assets/cases/ys-hero.webp" srcset="work-assets/cases/ys-hero-480.webp 480w, work-assets/cases/ys-hero.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async"></span><span class="paper paper-c tool-art"><img src="work-assets/cases/ys-tool.webp" srcset="work-assets/cases/ys-tool-480.webp 480w, work-assets/cases/ys-tool.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol"></span><span class="case-tag" aria-hidden="true">AI</span></span></span><span class="folder-caption"><span><strong>${t("Titana Intelligence Hub", "مرکز هوشمندی تیتانا")}</strong><small>${t("AI operations · Agent workspace · Human oversight", "عملیات هوش مصنوعی · فضای کاری ایجنت‌ها · نظارت انسانی")}</small></span><span class="index" aria-hidden="true">${number(1)}</span></span></a>
<a class="folder-item" data-case-study data-folder="automation" style="--case-accent:#129F86" href="/work/workflow-automation/"><span class="folder-scene automation" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/cases/automation-platform.webp" srcset="work-assets/cases/automation-platform-480.webp 480w, work-assets/cases/automation-platform.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async"></span><span class="paper paper-b hero-art"><img src="work-assets/cases/automation-hero.webp" srcset="work-assets/cases/automation-hero-480.webp 480w, work-assets/cases/automation-hero.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async"></span><span class="paper paper-c tool-art"><img src="work-assets/cases/automation-tool.webp" srcset="work-assets/cases/automation-tool-480.webp 480w, work-assets/cases/automation-tool.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol"></span><span class="case-tag" aria-hidden="true">DATA</span></span></span><span class="folder-caption"><span><strong>${t("Titana Data", "تیتانا دیتا")}</strong><small>${t("Data infrastructure · APIs · Catalog synchronization", "زیرساخت داده · API · همگام‌سازی کاتالوگ")}</small></span><span class="index" aria-hidden="true">${number(2)}</span></span></a>
<a class="folder-item" data-case-study data-folder="ai" style="--case-accent:#59A54D" href="/work/ai-systems-and-assistants/"><span class="folder-scene intelligence" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/cases/ai-platform.webp" srcset="work-assets/cases/ai-platform-480.webp 480w, work-assets/cases/ai-platform.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="paper paper-b hero-art"><img src="work-assets/cases/ai-hero.webp" srcset="work-assets/cases/ai-hero-480.webp 480w, work-assets/cases/ai-hero.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="paper paper-c tool-art"><img src="work-assets/cases/ai-tool.webp" srcset="work-assets/cases/ai-tool-480.webp 480w, work-assets/cases/ai-tool.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol"></span><span class="case-tag" aria-hidden="true">B2B</span></span></span><span class="folder-caption"><span><strong>${t("ASIDAAT", "ASIDAAT")}</strong><small>${t("Agricultural B2B · Multilingual website · CMS", "کشاورزی B2B · وب‌سایت چندزبانه · سیستم مدیریت محتوا")}</small></span><span class="index" aria-hidden="true">${number(3)}</span></span></a>
<a class="folder-item" data-case-study data-folder="web" style="--case-accent:#CADB39" href="/work/websites-and-interfaces/"><span class="folder-scene web" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/cases/web-platform.webp" srcset="work-assets/cases/web-platform-480.webp 480w, work-assets/cases/web-platform.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="paper paper-b hero-art"><img src="work-assets/cases/web-hero.webp" srcset="work-assets/cases/web-hero-480.webp 480w, work-assets/cases/web-hero.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="paper paper-c tool-art"><img src="work-assets/cases/web-tool.webp" srcset="work-assets/cases/web-tool-480.webp 480w, work-assets/cases/web-tool.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol"></span><span class="case-tag" aria-hidden="true">SPORT</span></span></span><span class="folder-caption"><span><strong>${t("Moein Abdi", "معین عبدی")}</strong><small>${t("Athlete brand · Bilingual website · Editorial experience", "برند ورزشکار · وب‌سایت دوزبانه · تجربه ادیتوریال")}</small></span><span class="index" aria-hidden="true">${number(4)}</span></span></a>
<a class="folder-item" data-case-study data-folder="strategy" style="--case-accent:#8D62DF" href="/work/business-systems-strategy/"><span class="folder-scene strategy" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/cases/strategy-platform.webp" srcset="work-assets/cases/strategy-platform-480.webp 480w, work-assets/cases/strategy-platform.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="paper paper-b hero-art"><img src="work-assets/cases/strategy-hero.webp" srcset="work-assets/cases/strategy-hero-480.webp 480w, work-assets/cases/strategy-hero.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="paper paper-c tool-art"><img src="work-assets/cases/strategy-tool.webp" srcset="work-assets/cases/strategy-tool-480.webp 480w, work-assets/cases/strategy-tool.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol"></span><span class="case-tag" aria-hidden="true">CMS</span></span></span><span class="folder-caption"><span><strong>${t("YS Publishing Studio", "استودیوی انتشار YS")}</strong><small>${t("Editorial system · Structured content · Interactive publishing", "سیستم ادیتوریال · محتوای ساختاریافته · انتشار تعاملی")}</small></span><span class="index" aria-hidden="true">${number(5)}</span></span></a>
<a class="folder-item" data-case-study data-folder="integrations" style="--case-accent:#EC836D" href="/work/apis-and-integrations/"><span class="folder-scene integrations" aria-hidden="true"><span class="folder-back"></span><span class="paper paper-a platform-art"><img src="work-assets/cases/integrations-platform.webp" srcset="work-assets/cases/integrations-platform-480.webp 480w, work-assets/cases/integrations-platform.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="paper paper-b hero-art"><img src="work-assets/cases/integrations-hero.webp" srcset="work-assets/cases/integrations-hero-480.webp 480w, work-assets/cases/integrations-hero.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="paper paper-c tool-art"><img src="work-assets/cases/integrations-tool.webp" srcset="work-assets/cases/integrations-tool-480.webp 480w, work-assets/cases/integrations-tool.webp 960w" sizes="(max-width:599px) 140px, (max-width:1099px) 200px, 250px" alt="" width="960" height="1200" decoding="async" loading="lazy"></span><span class="folder-front"><span class="folder-seam"></span><span class="glass-sheen" aria-hidden="true"></span><span class="front-symbol folder-symbol"></span><span class="case-tag" aria-hidden="true">CRM</span></span></span><span class="folder-caption"><span><strong>${t("YS Sales Intelligence", "سیستم هوشمندی فروش YS")}</strong><small>${t("Sales research · CRM workflows · Decision support", "تحقیقات فروش · فرایندهای CRM · پشتیبانی تصمیم‌گیری")}</small></span><span class="index" aria-hidden="true">${number(6)}</span></span></a>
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



const folderSymbolNames={ys:'work',automation:'link',ai:'grid',web:'work',strategy:'notes',integrations:'services'};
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
