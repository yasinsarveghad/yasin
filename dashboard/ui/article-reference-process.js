// Original reference-style YS article components. Public design references:
// scroll-timeline (21st.dev/@ibrandify), sprint-task-checklist (21st.dev/@cnippet-dev),
// code-block (21st.dev/@educalvolpz), ink-orbit-features (21st.dev/@kedhareswer).
// Layout/motion recreated independently; no third-party source or assets embedded.
const accents=['blue','teal','violet','mono'];
const accent={key:'accent',label:'Accent',kind:'select',options:accents};
const text=(key,label,maxLength=120)=>({key,label,kind:'text',maxLength});
const number=(key,label,min=0,max=1e12)=>({key,label,kind:'number',min,max});
const select=(key,label,options)=>({key,label,kind:'select',options});
const image=(key,label)=>({key,label,kind:'image'});
const rows=(key,label,limit,fields,defaults)=>({key,label,kind:'rows',limit,fields,defaults});
export const PROCESS_REFERENCE_TYPES=Object.freeze({
 refTimeline:{label:'Scroll timeline',fields:['title','text'],inspector:[
  accent,rows('milestones','Milestones',16,[text('date','Date',48),text('title','Milestone'),text('text','Description',1000)],{date:'',title:'',text:''})]},
 refChecklist:{label:'Sprint checklist',fields:['title','resetLabel','completionText'],inspector:[
  accent,rows('tasks','Tasks',24,[text('label','Task',240),select('priority','Priority',['high','medium','low']),select('checked','Initial state',['open','done'])],{label:'',priority:'medium',checked:'open'})]},
 refCodePanel:{label:'Highlighted code block',fields:['filename','language','text','highlightLines'],inspector:[
  select('typing','Typing reveal',['off','on']),accent]},
 refCollaborationHub:{label:'Collaboration and reporting',fields:['title','text','hubLabel','reportTitle','reportText','rightTitle','rightText'],inspector:[
  accent,rows('people','Team members',5,[text('name','Name',80),text('status','Status',100),select('presence','Presence',['unknown','online','offline']),image('avatar','Avatar')],{name:'',status:'',presence:'unknown',avatar:{url:'',alt:'',caption:''}}),
  rows('series','Report values',8,[text('label','Label',60),number('value','Value')],{label:'',value:0})]},
 refIntegrationsHub:{label:'Integrations hub',fields:['title','text','hubLabel','syncLabel'],inspector:[
  accent,rows('tools','Connections',4,[text('label','Tool',80),select('icon','Icon',['grid','triangle','document','search','custom']),image('image','Custom icon')],{label:'',icon:'grid',image:{url:'',alt:'',caption:''}})]},
 refForecastChart:{label:'Predictive forecast',fields:['title','text','unit','forecastLabel'],inspector:[
  accent,rows('series','Forecast data',36,[text('label','Period',64),number('value','Value',-1e12,1e12),select('kind','Series',['observed','forecast'])],{label:'',value:0,kind:'observed'})]},
});
const invalid=()=>{throw new Error('Invalid reference article component');};
function str(v,max=2048){if(v==null)return '';if(typeof v!=='string'||v.length>max)return invalid();return v;}
function num(v,min=0,max=1e12){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)return invalid();return v;}
function enumValue(v,allowed,defaultValue){if(v===undefined||v==='')return defaultValue;if(!allowed.includes(v))return invalid();return v;}
function list(v,max,clean){if(v===undefined)return [];if(!Array.isArray(v)||v.length>max)return invalid();return v.map(r=>{if(!r||typeof r!=='object'||Array.isArray(r))return invalid();return clean(r)});}
function media(v){
 if(v===undefined||v===null)return {url:'',alt:'',caption:''};if(typeof v!=='object'||Array.isArray(v))return invalid();
 const url=str(v.url,2048);
 if(url){if(/[\s<>"'\\\u0000-\u001f]/u.test(url)||url.startsWith('//'))return invalid();
  let u;try{u=new URL(url,'https://helloyasin.com')}catch{return invalid();}
  if(u.protocol!=='https:'||u.username||u.password)return invalid();
  if(url.startsWith('/')&&!/^\/(?:media|cms\/media|journal|concept-02|guides|work|sidefolio|assets|templates|design-system|kaviyan-concept\/tecreate-assets)\//.test(u.pathname))return invalid();
  if(/^\/(?:cms\/)?media\//.test(u.pathname)&&!/^\/(?:cms\/)?media\/[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:webp|png|jpg|gif|avif)$/i.test(u.pathname))return invalid();
 }
 return {url,alt:str(v.alt,240),caption:str(v.caption,1000)};
}
export function normalizeProcessReference(block,result){
 if(!Object.prototype.hasOwnProperty.call(PROCESS_REFERENCE_TYPES,block.type))return result;
 result.accent=enumValue(block.accent,accents,'blue');
 switch(block.type){
 case 'refTimeline':result.milestones=list(block.milestones,16,r=>({date:str(r.date,48),title:str(r.title,120),text:str(r.text,1000)}));break;
 case 'refChecklist':result.tasks=list(block.tasks,24,r=>({label:str(r.label,240),priority:enumValue(r.priority,['high','medium','low'],'medium'),checked:enumValue(r.checked,['open','done'],'open')}));break;
 case 'refCodePanel':{
  result.filename=str(block.filename,120);result.language=str(block.language,32);if(!/^[a-zA-Z0-9_+-]{0,32}$/.test(result.language))return invalid();result.highlightLines=str(block.highlightLines,240);
  if(result.highlightLines&&!/^[\d,\s-]*$/.test(result.highlightLines))return invalid();
  result.typing=enumValue(block.typing,['off','on'],'off');break;}
 case 'refCollaborationHub':
  result.people=list(block.people,5,r=>({name:str(r.name,80),status:str(r.status,100),presence:enumValue(r.presence,['unknown','online','offline'],'unknown'),avatar:media(r.avatar)}));
  result.series=list(block.series,8,r=>({label:str(r.label,60),value:num(r.value??0)}));break;
 case 'refIntegrationsHub':
  result.tools=list(block.tools,4,r=>({label:str(r.label,80),icon:enumValue(r.icon,['grid','triangle','document','search','custom'],'grid'),image:media(r.image)}));break;
 case 'refForecastChart':
  result.series=list(block.series,36,r=>({label:str(r.label,64),value:num(r.value??0,-1e12,1e12),kind:enumValue(r.kind,['observed','forecast'],'observed')}));break;
 }
 return result;
}
const L={
 en:{remaining:'remaining',done:'All tasks complete!',reset:'Reset',copy:'Copy code',copied:'Copied',failed:'Could not copy',forecast:'Forecast',data:'Chart data',period:'Period',value:'Value',sync:'Syncing',person:'Team member',preview:'Preview'},
 fa:{remaining:'باقی‌مانده',done:'همهٔ کارها تکمیل شد!',reset:'بازنشانی',copy:'کپی کد',copied:'کپی شد',failed:'کپی انجام نشد',forecast:'پیش‌بینی',data:'داده‌های نمودار',period:'دوره',value:'مقدار',sync:'همگام‌سازی',person:'عضو تیم',preview:'پیش‌نمایش'},
 ar:{remaining:'متبقية',done:'اكتملت جميع المهام!',reset:'إعادة ضبط',copy:'نسخ الرمز',copied:'تم النسخ',failed:'تعذر النسخ',forecast:'التوقع',data:'بيانات المخطط',period:'الفترة',value:'القيمة',sync:'مزامنة',person:'عضو الفريق',preview:'معاينة'}
};
function highlight(code,esc){
 const re=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$|#[^\n]*$|<\/?[A-Za-z][\w.-]*|\b[A-Za-z][\w-]*(?==)|\b(?:import|export|from|const|let|var|function|return|class|async|await|if|else|true|false|null|def|print|for|while|new)\b|\b\d+(?:\.\d+)?\b)/gm;
 let out='',i=0;
 for(const m of code.matchAll(re)){out+=esc(code.slice(i,m.index));const v=m[0];let kind=/^["']/.test(v)?'str':/^\/\//.test(v)||/^#/.test(v)?'comment':/^\d/.test(v)?'number':/^</.test(v)?'tag':'keyword';out+='<span class="ys-ref-code-'+kind+'">'+esc(v)+'</span>';i=m.index+v.length;}
 return out+esc(code.slice(i));
}
function selectedLines(value){const out=new Set();for(const part of String(value||'').split(/[,\s]+/)){if(!part)continue;const m=/^(\d{1,5})(?:-(\d{1,5}))?$/.exec(part);if(!m)continue;const a=Number(m[1]),b=Math.min(a+300,Number(m[2]||a));for(let n=a;n<=b&&n<=2000;n++)out.add(n);}return out;}
function forecastPlot(b,esc,labels){
 const rows=b.series||[];if(!rows.length)return '';
 const W=440,H=210,L=4,R=436,T=16,B=190;
 const low=Math.min(...rows.map(r=>r.value),0),high=Math.max(1,...rows.map(r=>r.value)),diff=high-low||1;
 const coords=rows.map((r,i)=>[L+(R-L)*(rows.length===1?.5:i/(rows.length-1)),B-(B-T)*(r.value-low)/diff]);
 const path=coords.map(([x,y],i)=>{if(!i)return 'M'+x+' '+y;const [px,py]=coords[i-1],m=(px+x)/2;return 'C'+m+' '+py+' '+m+' '+y+' '+x+' '+y;}).join(' ');
 const first=coords[0],last=coords[coords.length-1],firstForecast=rows.findIndex(r=>r.kind==='forecast'),divider=firstForecast>0?coords[firstForecast][0]:null;
 const valueText=r=>(b.forecastLabel&&r.kind==='forecast'?b.forecastLabel:r.label)+' '+(b.unit==='%'&&r.value>0?'+':'')+String(r.value)+(b.unit||'');
 const points=coords.map(([x,y],i)=>'<circle class="ys-ref-forecast-point" data-ref-forecast-point="'+i+'" data-ref-x="'+x+'" data-ref-y="'+y+'" data-ref-label="'+esc(rows[i].label)+'" data-ref-value="'+esc(String(rows[i].value))+'" data-ref-display="'+esc(valueText(rows[i]))+'" cx="'+x+'" cy="'+y+'" r="3" />').join('');
 const grid=[58,111,164].map(y=>'<path d="M'+L+' '+y+'H'+R+'" class="ys-ref-grid"/>').join('');
 const table='<details class="ys-ref-data ys-ref-forecast-data"><summary>'+esc(labels.data)+'</summary><table><thead><tr><th>'+esc(labels.period)+'</th><th>'+esc(labels.value)+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+esc(r.label)+'</th><td>'+esc(String(r.value)+(b.unit||''))+'</td></tr>').join('')+'</tbody></table></details>';
 return '<svg class="ys-ref-forecast-plot" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(labels.forecast)+'" data-ref-forecast-svg>'+grid+'<path class="ys-ref-area" d="'+path+'V'+B+'H'+first[0]+'Z"/><path class="ys-ref-forecast-line" d="'+path+'"/>'+(divider!==null?'<path class="ys-ref-forecast-divider" d="M'+divider+' '+T+'V'+B+'"/><text class="ys-ref-svg-label" x="'+Math.max(L,divider-6)+'" y="'+(B-6)+'" text-anchor="end">'+esc(labels.forecast)+'</text>':'')+points+'<circle data-ref-forecast-halo class="ys-ref-marker-halo" cx="'+last[0]+'" cy="'+last[1]+'" r="12"/><circle data-ref-forecast-active class="ys-ref-marker" cx="'+last[0]+'" cy="'+last[1]+'" r="6"/></svg><output class="ys-ref-forecast-badge" data-ref-forecast-output>'+esc(valueText(rows[rows.length-1]))+'</output><label class="ys-ref-scrub"><span class="ys-component-sr">'+esc(labels.period)+'</span><input aria-label="'+esc(labels.period)+'" data-ref-forecast-range type="range" min="0" max="'+Math.max(0,rows.length-1)+'" step="1" value="'+(rows.length-1)+'"></label>'+table;
}
export function renderProcessReference(b,h){
 const {origin,previewMediaOrigin,lang,escapeHTML:esc,richInline,paragraphs,safeURL}=h;
 const labels=L[String(lang).toLowerCase().split('-')[0]]||L.en,rt=v=>richInline(v||'',origin),p=v=>paragraphs(v||'',origin);
 const head=()=> (b.title?'<h3>'+rt(b.title)+'</h3>':'')+(b.text?'<div class="ys-ref-intro">'+p(b.text)+'</div>':'');
 const wrap=(cls,html)=>'<section class="ys-ref-process '+cls+'" data-ref-accent="'+esc(b.accent||'blue')+'">'+html+'</section>';
 const mediaImg=(a,cls)=>{const src=safeURL(a?.url||'',origin,true,previewMediaOrigin);return src?'<img class="'+cls+'" src="'+esc(src)+'" alt="'+esc(a.alt||'')+'" decoding="async" loading="lazy" referrerpolicy="no-referrer">':'';};
 if(b.type==='refTimeline')return wrap('ys-ref-timeline',(b.title||b.text?'<header>'+head()+'</header>':'')+'<div data-ref-timeline class="ys-ref-timeline-track"><div aria-hidden="true" class="ys-ref-timeline-rail"><i data-ref-timeline-progress></i></div><ol class="ys-ref-timeline-list">'+b.milestones.map((m,i)=>'<li class="ys-ref-milestone" data-ref-milestone><span class="ys-ref-milestone-dot" aria-hidden="true"></span><div class="ys-ref-milestone-copy">'+(m.date?'<span class="ys-ref-date">'+esc(m.date)+'</span>':'')+(m.title?'<h4>'+rt(m.title)+'</h4>':'')+p(m.text)+'</div></li>').join('')+'</ol></div>');
 if(b.type==='refChecklist'){
  const remaining=b.tasks.filter(t=>t.checked!=='done').length;
  return wrap('ys-ref-checklist','<div data-ref-checklist data-ref-remaining="'+esc(labels.remaining)+'" data-ref-complete="'+esc(b.completionText||labels.done)+'"><header class="ys-ref-check-head"><h3>'+rt(b.title||'Checklist')+'</h3><span data-ref-check-count aria-live="polite">'+remaining+' '+esc(labels.remaining)+'</span></header><ul class="ys-ref-check-list">'+b.tasks.map(t=>'<li><label class="ys-ref-check-row"><input type="checkbox" data-ref-task data-initial="'+(t.checked==='done'?'done':'open')+'"'+(t.checked==='done'?' checked':'')+'><span class="ys-ref-check-label">'+rt(t.label)+'</span><span class="ys-ref-priority ys-ref-priority-'+esc(t.priority)+'">'+esc(t.priority)+'</span></label></li>').join('')+'</ul><div data-ref-check-celebrate class="ys-ref-celebrate" role="status"'+(remaining?' hidden':'')+'>'+esc(b.completionText||labels.done)+'</div><button class="ys-ref-reset" data-ref-check-reset type="button">'+esc(b.resetLabel||labels.reset)+'</button></div>');
 }
 if(b.type==='refCodePanel'){
  const code=String(b.text||''),lineNos=selectedLines(b.highlightLines),lines=code.split('\n').slice(0,2000);
  return wrap('ys-ref-code','<div data-ref-code data-ref-source="'+esc(JSON.stringify(code))+'" data-ref-typing="'+esc(b.typing)+'"><header class="ys-ref-code-head"><span><strong>'+esc(b.filename||'code')+'</strong> <span class="ys-ref-code-lang">'+esc(b.language||'')+'</span></span><button class="ys-ref-code-copy" data-ref-copy type="button" aria-label="'+esc(labels.copy)+'" data-ref-copied="'+esc(labels.copied)+'" data-ref-failed="'+esc(labels.failed)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg><svg class="ys-ref-copy-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg></button></header><pre dir="ltr" tabindex="0"><code>'+lines.map((l,i)=>'<span class="ys-ref-code-line'+(lineNos.has(i+1)?' ys-ref-code-highlight':'')+'" data-ref-line><span aria-hidden="true" class="ys-ref-line-number">'+(i+1)+'</span><span class="ys-ref-code-text">'+(highlight(l,esc)||' ')+'</span></span>').join('')+'</code></pre><output class="ys-component-sr" data-ref-copy-status aria-live="polite"></output></div>');
 }
 if(b.type==='refCollaborationHub'){
  const max=Math.max(1,...b.series.map(v=>v.value)),people=b.people,series=b.series;
  const portrait=i=>'<svg class="ys-ref-avatar ys-ref-avatar-fallback" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#d2d3d5"/><path d="M4 40Q5 28 20 27Q35 28 36 40" fill="'+['#353d48','#9fa4ac','#79828e','#353d48','#59616e'][i%5]+'"/><ellipse cx="20" cy="18" rx="8" ry="10" fill="#c6a792"/><path d="M12 17Q10 7 20 7Q31 7 28 18L25 13Q20 9 15 13Z" fill="'+['#30343a','#79675e','#3f4148','#3d3534','#454040'][i%5]+'"/><path d="M16 19h1m6 0h1" stroke="#42454a" stroke-linecap="round"/><path d="M18 23q2 2 4 0" fill="none" stroke="#78665f" stroke-linecap="round"/></svg>';
  const avatars=people.map((a,i)=>'<li class="ys-ref-person ys-ref-person-'+i+'" data-ref-presence="'+esc(a.presence||'unknown')+'">'+(mediaImg(a.avatar,'ys-ref-avatar')||portrait(i))+'<span class="ys-ref-person-dot" aria-hidden="true"></span><span class="ys-component-sr">'+esc(a.name+' '+a.status)+'</span></li>').join('');
  const report='<svg viewBox="0 0 150 56" role="img" aria-label="'+esc(b.reportTitle||labels.data)+'">'+series.map((r,i)=>{const w=88/Math.max(1,series.length),ht=48*r.value/max;return '<g><title>'+esc(r.label+' '+String(r.value))+'</title><rect class="ys-ref-report-bar" x="'+(4+i*w)+'" y="'+(54-ht)+'" width="'+(w*.68)+'" height="'+ht+'" rx=".5"/></g>'}).join('')+'<path class="ys-ref-report-small-lines" d="M98 17h45M98 28h36M98 39h42"/></svg>';
  const mark=esc((b.hubLabel||'YS').slice(0,1).toUpperCase());
  const routes=['M149 88C224 88 261 130 336 130','M149 95C229 95 264 155 336 155','M484 130C526 130 540 112 577 112','M484 155C533 155 533 174 577 174'];
  const rays='<path class="ys-ref-hub-ray" d="M408 142L143 0H212ZM408 142L295 0H330ZM408 142L373 0H391ZM408 142L451 0H465ZM408 142L520 0H552ZM408 142L671 0H704L721 44Z"/>';
  const branches=['M74 49L133 90','M133 28V90','M192 52L133 90','M58 119L133 90','M187 145L133 90'].slice(0,people.length).map(d=>'<path class="ys-ref-hub-branch" d="'+d+'"/>').join('');
  const paths=routes.map((d,i)=>'<path class="ys-ref-path'+(i%2?' ys-ref-path-dash':'')+'" d="'+d+'"/><circle class="ys-ref-pulse" r="2.8"><animateMotion dur="'+(i%2?'3.6':'3.2')+'s" begin="-'+(i*.6+.1)+'s" repeatCount="indefinite" path="'+d+'"/></circle>').join('');
  return wrap('ys-ref-collaboration','<div class="ys-ref-hub-visual" data-ref-hub><svg class="ys-ref-hub-links" viewBox="0 0 820 236" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+rays+branches+paths+'</svg><ul class="ys-ref-team" aria-label="'+esc(labels.person)+'">'+avatars+'<li class="ys-ref-team-center">'+mark+'</li></ul><div class="ys-ref-hub-main"><span class="ys-ref-hub-mark" aria-hidden="true">'+mark+'</span><strong>'+rt(b.hubLabel||'YS')+'</strong><span class="ys-ref-hub-chevron" aria-hidden="true">›</span></div><div class="ys-ref-report-stack"><div class="ys-ref-report-shadow"></div><div class="ys-ref-report-shadow ys-ref-report-shadow-two"></div><div class="ys-ref-report"><small>'+esc(b.reportTitle||labels.data)+'</small><div class="ys-ref-report-lines"><i aria-hidden="true"></i><i aria-hidden="true"></i>'+(b.reportText?'<span class="ys-ref-report-text">'+esc(b.reportText)+'</span>':'<i aria-hidden="true"></i>')+'</div>'+report+'</div></div></div><div class="ys-ref-hub-copy"><div><h3>'+rt(b.title)+'</h3>'+p(b.text)+'</div><div><h3>'+rt(b.rightTitle)+'</h3>'+p(b.rightText)+'</div></div><details class="ys-ref-data ys-ref-systems-data"><summary>'+esc(labels.data)+'</summary>'+p(b.reportText)+'<ul>'+series.map(r=>'<li>'+esc(r.label)+': '+esc(String(r.value))+'</li>').join('')+'</ul></details>');
 }
 if(b.type==='refIntegrationsHub'){
  const icons={grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',triangle:'<path d="M12 3 2 21h20L12 3ZM12 3l4 18"/>',document:'<path d="M7 3h7l5 5v13H5V3h2Zm7 0v5h5M8 12h8M8 16h8"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/>'};
  const routes=['M124 75H188V138H254','M124 201H188V138H254','M254 138H319V75H383','M254 138H319V201H383'];
  const paths=routes.slice(0,b.tools.length).map((d,i)=>'<path data-ref-orbit-path="'+i+'" d="'+d+'"/><circle data-ref-orbit-pulse="'+i+'" class="ys-ref-orbit-pulse" r="3.1"><animateMotion dur="1.8s" repeatCount="indefinite" path="'+d+'"/></circle>').join('');
  return wrap('ys-ref-integrations','<div class="ys-ref-orbit" data-ref-integrations data-ref-sync="'+esc(b.syncLabel||labels.sync)+'"><svg viewBox="0 0 508 260" preserveAspectRatio="xMidYMid meet" class="ys-ref-orbit-links" aria-hidden="true">'+paths+'</svg><div class="ys-ref-orbit-center">'+esc(b.hubLabel||'YS')+'</div>'+b.tools.map((t,i)=>'<div class="ys-ref-orbit-node ys-ref-orbit-'+i+'" data-ref-orbit-node="'+i+'" data-ref-label="'+esc(t.label)+'"><span class="ys-ref-orbit-tool">'+(t.icon==='custom'?mediaImg(t.image,'ys-ref-orbit-image')||esc(t.label.slice(0,2)):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[t.icon]+'</svg>')+'</span><small>'+esc(t.label)+'</small></div>').join('')+'<span class="ys-ref-orbit-caption" data-ref-orbit-caption>'+esc(b.syncLabel||labels.sync)+'</span></div><div class="ys-ref-system-copy">'+head()+'</div>');
 }
 if(b.type==='refForecastChart')return wrap('ys-ref-forecast','<div data-ref-forecast>'+forecastPlot(b,esc,labels)+'</div><div class="ys-ref-system-copy">'+head()+'</div>');
 return '';
}

export function markdownProcessReference(b){
 const title=b.title?'### '+b.title+'\n\n':'';
 const rows=(a,fn)=>(a||[]).map(fn).join('\n');
 const image=a=>a?.url?'!['+String(a.alt||'').replace(/[\]\n]/g,' ')+']('+a.url+') '+(a.caption||''):'';
 const fence=String.fromCharCode(96).repeat(3);
 switch(b.type){
 case 'refTimeline':return title+(b.text||'')+'\n\n'+rows(b.milestones,m=>'- '+m.date+' · '+m.title+': '+m.text);
 case 'refChecklist':return title+rows(b.tasks,t=>'- ['+(t.checked==='done'?'x':' ')+'] '+t.label+' ('+t.priority+')');
 case 'refCodePanel':return (b.filename?'**'+b.filename+'**\n\n':'')+fence+(b.language||'')+'\n'+String(b.text||'').split(fence).join(String.fromCharCode(96)+' '+String.fromCharCode(96)+' '+String.fromCharCode(96))+'\n'+fence;
 case 'refCollaborationHub':return title+(b.text||'')+'\n\n'+(b.hubLabel||'')+'\n'+rows(b.people,t=>'- '+t.name+' · '+t.status+' '+image(t.avatar))+'\n\n'+(b.rightTitle||'')+'\n'+(b.rightText||'')+'\n'+(b.reportTitle||'')+'\n'+(b.reportText||'')+'\n'+rows(b.series,r=>'- '+r.label+': '+r.value);
 case 'refIntegrationsHub':return title+(b.text||'')+'\n\n'+(b.hubLabel||'')+'\n'+rows(b.tools,t=>'- '+t.label+' '+image(t.image));
 case 'refForecastChart':return title+(b.text||'')+'\n\n'+rows(b.series,r=>'- '+r.label+': '+r.value+' '+(b.unit||'')+' ('+r.kind+')');
 default:return '';
 }
}

// Browser runtime, self-contained for serialization by the Worker. Only local reader state.
export function mountProcessReference(root,{staticPreview=false}={}){
 const all=(host,sel)=>Array.from(host.querySelectorAll(sel)),one=(host,sel)=>host.querySelector(sel);
 const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const setUp=(selector,fn)=>all(root,selector).forEach(host=>{if(host.dataset.refProcessMounted)return;host.dataset.refProcessMounted='1';fn(host);});
 setUp('[data-ref-timeline]',host=>{
  const items=all(host,'[data-ref-milestone]'),bar=one(host,'[data-ref-timeline-progress]');
  if(staticPreview||reduced()||typeof window==='undefined')return;
  host.classList.add('ys-ref-timeline-enhanced');
  let frame=0;const paint=()=>{frame=0;if(!host.isConnected)return;const box=bar?.parentElement?.getBoundingClientRect()||host.getBoundingClientRect(),at=window.innerHeight*.55;
   const progress=Math.max(0,Math.min(1,(at-box.top)/Math.max(1,box.height)));bar?.style.setProperty('--ys-ref-progress',String(progress));
   items.forEach(item=>{const r=item.getBoundingClientRect();item.classList.toggle('ys-ref-is-revealed',r.top<at);});};
  const queue=()=>{if(!host.isConnected){window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);return;}if(!frame)frame=requestAnimationFrame(paint);};
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});paint();
 });
 setUp('[data-ref-checklist]',host=>{
  const inputs=all(host,'[data-ref-task]'),count=one(host,'[data-ref-check-count]'),celebrate=one(host,'[data-ref-check-celebrate]');
  const draw=()=>{const left=inputs.filter(i=>!i.checked).length;if(count)count.textContent=left+' '+host.dataset.refRemaining;
   inputs.forEach(i=>i.closest('label')?.classList.toggle('ys-ref-done',i.checked));if(celebrate)celebrate.hidden=left!==0;};
  inputs.forEach(i=>{i.addEventListener('change',draw);if(staticPreview)i.disabled=true;});
  const reset=one(host,'[data-ref-check-reset]');reset?.addEventListener('click',()=>{inputs.forEach(i=>i.checked=i.dataset.initial==='done');draw()});if(staticPreview&&reset)reset.disabled=true;draw();
 });
 setUp('[data-ref-code]',host=>{
  const copy=one(host,'[data-ref-copy]'),status=one(host,'[data-ref-copy-status]'),labelsCopy=copy?.getAttribute('aria-label')||'Copy code';
  if(staticPreview){if(copy)copy.disabled=true;return;}
  copy?.addEventListener('click',async()=>{try{const code=JSON.parse(host.dataset.refSource||'""');await navigator.clipboard.writeText(code);if(status)status.textContent=copy.dataset.refCopied;copy.classList.add('ys-ref-copied');copy.setAttribute('aria-label',copy.dataset.refCopied);setTimeout(()=>{copy.classList.remove('ys-ref-copied');copy.setAttribute('aria-label',labelsCopy);},1200);}catch{if(status)status.textContent=copy.dataset.refFailed;}});
  if(host.dataset.refTyping==='on'&&!reduced()){const reveal=()=>{all(host,'[data-ref-line]').forEach((el,i)=>{el.style.setProperty('--ys-ref-line-delay',Math.min(i*45,1000)+'ms');});host.classList.add('ys-ref-type-on');};if(typeof IntersectionObserver==='function'){const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){observer.disconnect();reveal();}},{threshold:.1});observer.observe(host);}else reveal();}
 });
 setUp('[data-ref-integrations]',host=>{
  const nodes=all(host,'[data-ref-orbit-node]'),paths=all(host,'[data-ref-orbit-path]'),caption=one(host,'[data-ref-orbit-caption]');
  let index=Math.min(2,nodes.length-1),timer=0;
  const pulses=all(host,'[data-ref-orbit-pulse]');const draw=()=>{nodes.forEach((n,i)=>n.classList.toggle('ys-ref-active',i===index));paths.forEach((n,i)=>n.classList.toggle('ys-ref-active',i===index));pulses.forEach((n,i)=>n.classList.toggle('ys-ref-active',i===index));if(caption&&nodes[index])caption.textContent=host.dataset.refSync+' · '+nodes[index].dataset.refLabel.toLowerCase();};draw();
  if(!nodes.length||staticPreview||reduced()){one(host,'svg')?.pauseAnimations?.();return;}
  const tick=()=>{if(!host.isConnected){clearInterval(timer);observer?.disconnect();return;}index=(index+1)%nodes.length;draw();};
  let observer=null;if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(entries=>{if(!host.isConnected){clearInterval(timer);observer.disconnect();return;}if(entries[0].isIntersecting){if(!timer)timer=setInterval(tick,1800);}else{clearInterval(timer);timer=0;}},{threshold:.1});observer.observe(host);}
  else timer=setInterval(tick,1800);
  host.addEventListener('focusin',()=>{clearInterval(timer);timer=0;});nodes.forEach((node,i)=>{node.addEventListener('pointerenter',()=>{clearInterval(timer);timer=0;index=i;draw();});node.addEventListener('pointerleave',()=>{if(host.isConnected&&!timer)timer=setInterval(tick,1800);});});
 });
 setUp('[data-ref-forecast]',host=>{
  const svg=one(host,'[data-ref-forecast-svg]'),points=all(host,'[data-ref-forecast-point]'),marker=one(host,'[data-ref-forecast-active]'),halo=one(host,'[data-ref-forecast-halo]'),output=one(host,'[data-ref-forecast-output]'),range=one(host,'[data-ref-forecast-range]');
  if(!points.length||!range)return;
  const paint=i=>{const point=points[Math.max(0,Math.min(points.length-1,Number(i)))];if(!point)return;range.value=point.dataset.refForecastPoint;range.setAttribute('aria-valuetext',point.dataset.refDisplay);for(const node of [marker,halo]){node?.setAttribute('cx',point.dataset.refX);node?.setAttribute('cy',point.dataset.refY);}if(output){output.textContent=point.dataset.refDisplay;output.style.setProperty('--ref-tip-x',(Number(point.dataset.refX)/440*100)+'%');output.style.setProperty('--ref-tip-y',(Number(point.dataset.refY)/210*100)+'%');}};
  range.addEventListener('input',()=>paint(range.value));paint(range.value);
  if(staticPreview){range.disabled=true;return;}
  svg?.addEventListener('pointermove',ev=>{const rect=svg.getBoundingClientRect();if(!rect.width)return;const x=(ev.clientX-rect.left)/rect.width*440;let nearest=points[0];for(const point of points){if(Math.abs(Number(point.dataset.refX)-x)<Math.abs(Number(nearest.dataset.refX)-x))nearest=point;}paint(nearest.dataset.refForecastPoint);});
 });
 // Motion-safe fallback for continuously moving SVG pulses.
 all(root,'[data-ref-hub]').forEach(host=>{if(staticPreview||reduced())host.querySelector('svg')?.pauseAnimations?.();});
}

