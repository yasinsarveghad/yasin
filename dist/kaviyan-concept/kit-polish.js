(()=>{'use strict';
const green=c=>{const n=c.match(/[\d.]+/g);return n&&n.length>=3&&+n[1]>+n[0]*1.18&&+n[1]>+n[2]*1.15};
function tune(root){for(const el of [root,...root.querySelectorAll('*')]){if(!(el instanceof HTMLElement||el instanceof SVGElement)||el.closest('.cloud-character'))continue;const s=getComputedStyle(el);if(green(s.backgroundColor)&&!s.backgroundColor.endsWith(', 0)')){const ink=s.color.match(/[\d.]+/g);el.dataset.uiSurface=ink&&+ink[0]>180?'dark':'light'}else if(s.backgroundImage!=='none'&&[...s.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].some(x=>green(x[0])))el.dataset.uiGlow='';if(green(s.color)||green(s.stroke))el.dataset.uiInk=''}}
function endingArt(main){
 const zone=main.querySelector('section[data-framer-name="CTA"] [data-framer-name="Arc Zone"]');if(!zone||zone.querySelector('.kit-arc'))return;
 const sources=[...new Set([...zone.querySelectorAll('img')].map(x=>x.getAttribute('src')).filter(Boolean))];if(!sources.length)return;
 const arc=document.createElement('div');arc.className='kit-arc';arc.setAttribute('aria-hidden','true');const stage=document.createElement('div');stage.className='kit-arc-stage';arc.append(stage);zone.append(arc);
 const cards=[],ratios=[.8,1.1,.7,1.25,.9,.66,1,1.2];let length=0;for(let i=0;i<48;i++){const width=Math.round(400*ratios[i%8]),card=document.createElement('span');card.className='kit-arc-frame';card.style.width=width+'px';card.style.height='400px';const img=document.createElement('img');img.loading='lazy';img.decoding='async';img.src=sources[i%sources.length];img.alt='';card.append(img);stage.append(card);cards.push({el:card,angle:length+width/2,width});length+=width+22}
 let width=0,height=0,radius=0,scale=1,phase=length/2,progress=0,last=0,raf=0,visible=false;const media=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(){if(!width||!height)return;const loop=length/scale,limit=Math.acos(-1/1.03)-.07,ease=1-(1-progress)**3;for(const card of cards){let angle=(card.angle/scale+phase)%loop;if(angle<0)angle+=loop;angle-=loop/2;const shown=Math.abs(angle)+card.width/scale/2<=limit;card.el.style.visibility=shown?'visible':'hidden';if(!shown)continue;card.el.style.opacity=String(Math.min(1,Math.max(0,progress*3.2-Math.abs(angle)/limit*1.6)));card.el.style.transform=`translate(-50%,-50%) translateZ(${radius-1.03*scale}px) rotateY(${angle*ease}rad) translateZ(${-scale}px)`}}
 function measure(){const box=arc.getBoundingClientRect();width=box.width;height=box.height;radius=Math.max(width,760)*.22;const size=width<810?8:width<1200?7:6;scale=radius*400/(Math.max(24,height*size/100)*2.03);arc.style.perspective=radius+'px';draw()}
 function tick(time){const dt=last?Math.min(.05,(time-last)/1000):0;last=time;progress=media.matches?1:Math.min(1,progress+dt/2.2);if(!media.matches)phase-=5*Math.PI/180*dt*(1-(1-progress)**3);draw();if(visible&&!media.matches)raf=requestAnimationFrame(tick)}
 function sync(){cancelAnimationFrame(raf);last=0;if(media.matches){progress=1;draw()}else if(visible)raf=requestAnimationFrame(tick)}
 new ResizeObserver(measure).observe(arc);new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()},{threshold:.1}).observe(arc);media.addEventListener('change',sync);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);last=0}else sync()});measure();
}

function ready(){const main=document.getElementById('main');if(!main)return;main.querySelectorAll('section[data-framer-name="Numbers"],section[data-framer-name="Platform"],#pricing').forEach(el=>{el.inert=true;el.setAttribute('aria-hidden','true')});endingArt(main);tune(main);new MutationObserver(records=>{const added=new Set;for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)added.add(n);for(const el of added)tune(el);endingArt(main)}).observe(main,{childList:true,subtree:true})}
import('/concept-02/home-ready.mjs?v=1').then(({whenHomeReady}) => whenHomeReady(ready)).catch(() => {
  if(document.readyState==='complete')ready();
  else addEventListener('load',ready,{once:true});
});
})();
