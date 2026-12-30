/*
 * YS Journal data references. Clean-room implementation of the approved visual
 * concepts (Corbel dashboard / Analytics Bento / Compare07 / Reveal2).
 * No third-party preview bundle, source implementation, icons or photos used.
 * Geometry is generated from validated editorial data; no chart library.
 */
const t=(key,label,maxLength=120,defaults='')=>({key,label,kind:'text',maxLength,defaults});
const n=(key,label,min=0,max=1e12,defaults=0)=>({key,label,kind:'number',min,max,defaults});
const c=(key,label,defaults='#126de0')=>({key,label,kind:'color',defaults});
const s=(key,label,options,defaults)=>({key,label,kind:'select',options,defaults});
const image=(key,label)=>({key,label,kind:'image',defaults:{url:'',alt:'',caption:''}});
const rows=(fields,initial,limit=24)=>({key:'rows',label:'Data rows',kind:'rows',fields,defaults:Object.fromEntries(fields.map(f=>[f.key,f.defaults??(f.kind==='number'?0:'')])),initial,limit});
const title=t('title','Title',160),value=t('value','Display value',80),delta=t('delta','Change label',80),comparison=t('comparison','Comparison label',160),caption=t('text','Description',1200),unit=t('unit','Unit',24),linkText=t('linkText','Link label',100),linkUrl=t('linkUrl','Link URL',2048);
const accent=s('accent','Chart accent',['blue','teal','violet','mono'],'blue');
const direction=s('direction','Change indicator',['up','down','neutral'],'up');
const label=t('label','Label',120);
const points=rows([label,n('value','Value')],[{label:'Jan',value:22},{label:'Feb',value:35},{label:'Mar',value:28},{label:'Apr',value:49},{label:'May',value:57},{label:'Jun',value:68}],24);
const define=(label,all)=>({label,fields:all.filter(f=>f.kind==='text').map(f=>f.key),inspector:all});
const metricFields=[title,value,delta,comparison,linkText,linkUrl,direction,accent];
const year=t('year','Current period',60,'Current'),priorYear=t('previousYear','Previous period',60,'Previous');
const defaultMonths=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const chartRows=defaultMonths.map((label,i)=>({label,value:[18,23,27,25,30,38,34,32,36,39.5,42,49][i],prior:[11,20,19,21,24,29,31,27,30,31,36,38][i],orders:Math.round((i+1)*42)}));
const days=['mon','tue','wed','thu','fri','sat','sun'];
const defaultHeat=['12 AM – 8 AM','8 AM – 12 PM','12 PM – 4 PM','4 PM – 12 AM'].map((label,i)=>Object.assign({label},Object.fromEntries(days.map((day,j)=>[day,Math.round((i+1)*1500+j*300+((i*j)%3)*600)]))));
const defaultTreemap=[['DevOps','Engineering',551,2010,22000,'#7850cb'],['Design','Product',509,1830,20400,'#76d7b4'],['SMM','Growth',445,1510,18100,'#edb75f'],['Support','Ops',380,1400,13400,'#adb5c2'],['Research','Product',353,1000,12300,'#76d7b4'],['Testing','Engineering',532,2050,23600,'#7850cb'],['Backend','Engineering',498,1950,21800,'#7850cb'],['Frontend','Engineering',412,1650,18000,'#7850cb'],['Brand','Brand',331,1100,11000,'#e87982'],['SEO','Growth',290,1250,9800,'#edb75f']].map(([label,category,weekly,monthly,yearly,color])=>({label,category,weekly,monthly,yearly,color}));
export const DATA_REFERENCE_TYPES=Object.freeze({
 refKpiBars:define('KPI · mini bars',[...metricFields,points]),
 refKpiSpark:define('KPI · sparkline',[...metricFields,points]),
 refKpiRing:define('KPI · progress ring',[...metricFields,n('progress','Progress (%)',0,100,0)]),
 refKpiConversion:define('KPI · conversion bars',[...metricFields,points]),
 refScoreGauge:define('Score · semicircle gauge',[title,n('value','Score',0,1e9,0),n('max','Maximum',1,1e9,100),delta,direction,t('status','Status',160),caption,linkText,linkUrl,accent]),
 refAnnualBars:define('Chart · annual columns',[title,t('subtitle','Subtitle',160),year,priorYear,unit,accent,rows([label,n('value','Current period value'),n('prior','Previous period value'),n('orders','Orders')],chartRows,24)]),
 refHeatmap:define('Chart · time heatmap',[title,unit,accent,...days.map((k,i)=>t(k+'Label','Column '+(i+1),32,['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i])),rows([label,...days.map(d=>n(d,d.toUpperCase()))],defaultHeat,12)]),
 refDonut:define('Chart · segmented donut',[title,value,delta,comparison,direction,unit,rows([label,n('value','Value'),c('color','Segment color')],[{label:'Website',value:162400,color:'#126de0'},{label:'In store',value:41440,color:'#91baf3'},{label:'Click & collect',value:11020,color:'#7850cb'}],12)]),
 refRevenueTrend:define('Chart · scrubbable revenue trend',[title,value,delta,caption,direction,unit,t('periodLabel','Period label',80,'Last 30 days'),accent,points]),
 refSessionWaves:define('Chart · session waves',[title,value,delta,caption,direction,unit,t('desktopLabel','First series',80,'Desktop'),t('mobileLabel','Second series',80,'Mobile'),t('priorLabel','Historical series',80,'Prior period'),accent,rows([label,n('desktop','Desktop'),n('mobile','Mobile'),n('priorDesktop','Prior desktop'),n('priorMobile','Prior mobile')],Array.from({length:10},(_,i)=>({label:String(i+1),desktop:40+Math.round(35*Math.sin(i/9*Math.PI)),mobile:28+Math.round(14*Math.sin(i/9*Math.PI*2)),priorDesktop:35+Math.round(28*Math.sin(i/9*Math.PI)),priorMobile:23+Math.round(10*Math.sin(i/9*Math.PI*2))})),32)]),
 refTreemap:define('Chart · reflow treemap',[title,t('weeklyLabel','Weekly label',80,'Weekly'),t('monthlyLabel','Monthly label',80,'Monthly'),t('yearlyLabel','Yearly label',80,'Yearly'),t('weeklyValue','Weekly display value',80),t('monthlyValue','Monthly display value',80),t('yearlyValue','Yearly display value',80),unit,rows([label,t('category','Category',80),n('weekly','Weekly'),n('monthly','Monthly'),n('yearly','Yearly'),c('color','Category color')],defaultTreemap,24)]),
 refSeasonality:define('Chart · seasonality radar',[title,year,priorYear,unit,accent,t('averageLabel','Average label',80,'Monthly average'),t('average','Average display value',80),t('totalLabel','Total label',80,'Year total'),t('total','Total display value',80),t('priorAverage','Previous average',80),t('priorTotal','Previous total',80),rows([label,n('value','Current value'),n('prior','Previous value')],chartRows.map(p=>({label:p.label,value:p.value,prior:p.prior})),24)]),
 refCompare:define('Comparison · feature table',[title,caption,t('featureHeading','Feature heading',100,'Features'),t('headingA','First column heading',100),t('headingB','Second column heading',100),t('meaningHeading','Meaning heading',100,'What this means for you'),image('iconA','First column icon'),image('iconB','Second column icon'),rows([t('feature','Feature',240),t('a','First value',600),t('b','Second value',600),t('meaning','Meaning',600)],[],24)]),
 refReveal:define('Comparison · draggable image reveal',[title,caption,t('badge','Badge',80,'Compare'),t('beforeLabel','Before label',80,'Before'),t('afterLabel','After label',80,'After'),image('before','Before image'),image('after','After image'),n('position','Initial split (%)',0,100,50),accent,rows([t('title','Feature title',140),t('text','Feature description',500)],[],8)])
});
const safeText=(v,limit)=>{if(typeof v!=='string'||v.length>limit)throw Error('Invalid data reference text');return v;};
const safeNumber=(v,min,max)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw Error('Invalid data reference number');return v;};
const imagePath=/^\/(?:concept-02|guides|work|journal|sidefolio|assets|templates|design-system|kaviyan-concept\/tecreate-assets)\//;
const mediaPath=/^\/(?:cms\/)?media\/[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:webp|png|jpg|gif|avif)$/i;
function validateURL(v,isImage=false){
 v=safeText(v,2048);if(!v)return v;
 if(/[\s<>"'\\\u0000-\u001f]/u.test(v)||v.startsWith('//'))throw Error('Invalid reference URL');
 if(!isImage&&v.startsWith('#'))return v;
 if(!v.startsWith('/')&&!/^https:\/\//i.test(v))throw Error('Invalid reference URL');
 let u;try{u=new URL(v,'https://helloyasin.com')}catch{throw Error('Invalid reference URL')}
 if(u.protocol!=='https:'||u.username||u.password)throw Error('Invalid reference URL');
 if(isImage&&v.startsWith('/')&&!imagePath.test(u.pathname)&&!mediaPath.test(u.pathname))throw Error('Invalid reference image');
 return v;
}
function cleanField(f,v){
 if(f.kind==='text')return f.key==='linkUrl'?validateURL(v):safeText(v,f.maxLength||2048);
 if(f.kind==='number')return safeNumber(v,f.min??0,f.max??1e12);
 if(f.kind==='color'){if(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v))throw Error('Invalid chart color');return v.toLowerCase()}
 if(f.kind==='select'){if(!f.options.some(x=>(typeof x==='string'?x:x.value)===v))throw Error('Invalid chart option');return v}
 if(f.kind==='image'){
  if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid reference media');
  return {url:validateURL(v.url??'',true),alt:safeText(v.alt??'',240),caption:safeText(v.caption??'',1000)};
 }
 if(f.kind==='rows'){
  if(!Array.isArray(v)||v.length>f.limit)throw Error('Invalid reference data rows');
  return v.map(row=>{if(!row||typeof row!=='object'||Array.isArray(row))throw Error('Invalid reference row');const r={};for(const field of f.fields){const val=row[field.key]??(field.kind==='number'?field.defaults??0:field.kind==='color'?field.defaults??'#126de0':'');r[field.key]=cleanField(field,val)}return r;});
 }
 throw Error('Invalid reference field');
}
export function normalizeDataReference(block,result={id:block?.id,type:block?.type}){
 const desc=Object.hasOwn(DATA_REFERENCE_TYPES,block?.type)?DATA_REFERENCE_TYPES[block.type]:null;if(!desc)throw Error('Invalid data reference type');
 for(const f of desc.inspector){
  const supplied=block[f.key];
  if(supplied===undefined){
   if(f.kind==='text')result[f.key]=safeText(result[f.key]??f.defaults??'',f.maxLength||2048);
   else if(f.kind==='number'||f.kind==='select')result[f.key]=cleanField(f,f.defaults);
   else if(f.kind==='rows')result[f.key]=[];
   else if(f.kind==='image')result[f.key]={url:'',alt:'',caption:''};
  }else result[f.key]=cleanField(f,supplied);
 }
 if(block.type==='refScoreGauge'&&result.value>result.max)throw Error('Score exceeds maximum');
 return result;
}
const E=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const number=(v)=>Number.isFinite(v)?v:0;
const fmt=(v,lang='en')=>{try{return new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format(number(v))}catch{return String(number(v))}};
const compact=(v,lang)=>{try{return new Intl.NumberFormat(lang,{notation:'compact',maximumFractionDigits:1}).format(number(v))}catch{return fmt(v,lang)}};
const msg=(lang,key)=>({en:{data:'View data',empty:'Add data to display this component.',media:'Add before and after images.',position:'Reveal position',period:'Select period',reset:'Reset',value:'Value',previous:'Previous',label:'Label',orders:'Orders',source:'Source',share:'Share',score:'Score',max:'Maximum',image:'Image',trend:'Trend'},fa:{data:'مشاهده داده‌ها',empty:'برای نمایش این کامپوننت داده اضافه کنید.',media:'تصاویر قبل و بعد را اضافه کنید.',position:'موقعیت نمایش',period:'انتخاب دوره',reset:'بازنشانی',value:'مقدار',previous:'قبلی',label:'عنوان',orders:'سفارش‌ها',source:'منبع',share:'سهم',score:'امتیاز',max:'حداکثر',image:'تصویر',trend:'روند'},ar:{data:'عرض البيانات',empty:'أضف بيانات لعرض هذا المكوّن.',media:'أضف صور قبل وبعد.',position:'موضع الكشف',period:'اختر الفترة',reset:'إعادة ضبط',value:'القيمة',previous:'السابق',label:'العنوان',orders:'الطلبات',source:'المصدر',share:'الحصة',score:'النتيجة',max:'الحد الأقصى',image:'صورة',trend:'الاتجاه'}}[String(lang).split('-')[0]]||{data:'View data',empty:'Add data to display this component.',media:'Add before and after images.',position:'Reveal position',period:'Select period',reset:'Reset',value:'Value',previous:'Previous',label:'Label',orders:'Orders',source:'Source',share:'Share',score:'Score',max:'Maximum',image:'Image',trend:'Trend'})[key];
const safeToken=(c)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#126de0';
const chartColor=accent=>({blue:'#126de0',teal:'#108571',violet:'#7850cb',mono:'#7c8493'}[accent]||'#126de0');
const chartUID=b=>'ys-ref-'+String(b.id||'chart').replace(/[^a-zA-Z0-9-]/g,'');
const empty=(lang)=>'<p class="ys-ref-empty">'+E(msg(lang,'empty'))+'</p>';
const td=(v,lang)=>typeof v==='number'?E(fmt(v,lang)):E(v);
function dataTable(head,rows,lang){
 if(!rows.length)return '';
 return '<details class="ys-ref-data"><summary>'+E(msg(lang,'data'))+'</summary><div class="ys-ref-table-scroll" tabindex="0" role="region" aria-label="'+E(msg(lang,'data'))+'"><table><thead><tr>'+head.map(h=>'<th scope="col">'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+td(v,lang)+'</th>':'<td>'+td(v,lang)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';
}
function link(b,o){const url=o.safeURL?.(b.linkUrl,o.origin);return url&&b.linkText?'<a class="ys-ref-link" href="'+E(url)+'">'+E(b.linkText)+' <span aria-hidden="true">→</span></a>':'';}
function titleHTML(b){return b.title?'<h3 class="ys-ref-title">'+E(b.title)+'</h3>':'';}
function deltaHTML(b){if(!b.delta)return '';return '<span class="ys-ref-delta ys-ref-delta-'+E(b.direction||'up')+'"><span aria-hidden="true">'+({up:'↑',down:'↓',neutral:'·'}[b.direction]||'↑')+'</span> '+E(b.delta)+'</span>';}
function svgOpen(viewBox,label,extra=''){return '<svg xmlns="http://www.w3.org/2000/svg" class="ys-ref-svg '+extra+'" viewBox="'+viewBox+'" role="group" aria-label="'+E(label)+'" direction="ltr">';}
const arc=(cx,cy,r,a)=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)];
const arcPath=(cx,cy,r,start,end)=>{let [x,y]=arc(cx,cy,r,start),[x2,y2]=arc(cx,cy,r,end);return 'M'+x+' '+y+' A'+r+' '+r+' 0 '+(end-start>180?1:0)+' 1 '+x2+' '+y2;};
const pct=(v,max)=>Math.max(0,Math.min(100,max?100*v/max:0));
function smoothPath(points,closed=false){
 if(!points.length)return '';if(points.length===1)return 'M'+points[0].join(' ');
 let d='M'+points[0].join(' ');const len=points.length;
 const get=i=>points[closed?(i+len)%len:Math.max(0,Math.min(len-1,i))];
 for(let i=0;i<(closed?len:len-1);i++){
  let a=get(i-1),b=get(i),c=get(i+1),e=get(i+2);
  d+=' C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6].join(' ')+' '+[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6].join(' ')+' '+c.join(' ');
 }
 return closed?d+'Z':d;
}
const mark=(label,content)=>'<g class="ys-ref-mark" tabindex="0" role="img" aria-label="'+E(label)+'"><title>'+E(label)+'</title>'+content+'</g>';
function miniBar(b,lang){
 const data=b.rows||[],max=Math.max(1,...data.map(r=>r.value)),small=b.type==='refKpiConversion',w=small?100:96,h=64,step=w/Math.max(1,data.length),bw=Math.min(small?8:20,step*.72);
 return svgOpen('0 0 '+w+' '+h,b.title,'ys-ref-mini')+data.map((r,i)=>{
  const y=8+(h-16)*(1-r.value/max),height=Math.max(1,h-8-y),x=step*(i+.5)-bw/2,col=i===data.length-1?'var(--ys-ref-accent)':'var(--ys-ref-accent-soft)';
  return mark(r.label+' · '+fmt(r.value,lang),'<rect x="'+x+'" y="8" width="'+bw+'" height="'+(h-16)+'" rx="'+Math.min(8,bw/2)+'" fill="currentColor" opacity=".10"/><rect class="ys-ref-grow" x="'+x+'" y="'+y+'" width="'+bw+'" height="'+height+'" rx="'+Math.min(8,bw/2)+'" fill="'+col+'"/>');
 }).join('')+'</svg>';
}
function miniSpark(b,lang){
 const data=b.rows||[],max=Math.max(1,...data.map(r=>r.value)),points=data.map((r,i)=>[6+i*108/Math.max(1,data.length-1),57-46*r.value/max]),path=smoothPath(points),last=points.at(-1),id=chartUID(b)+'-spark';
 return svgOpen('0 0 120 68',b.title,'ys-ref-mini')+'<defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--ys-ref-accent)" stop-opacity=".24"/><stop offset="1" stop-color="var(--ys-ref-accent)" stop-opacity="0"/></linearGradient></defs>'+(last?'<path d="'+path+' V63 H'+points[0][0]+'Z" fill="url(#'+id+')"/><path class="ys-ref-trace" pathLength="1" d="'+path+'" stroke="var(--ys-ref-accent)" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="4" fill="var(--ys-ref-accent)" stroke="var(--ys-ref-surface)" stroke-width="2"/>':'')+'</svg>';
}
function miniRing(b,lang){return svgOpen('0 0 80 80',b.title,'ys-ref-mini ys-ref-ring')+'<circle cx="40" cy="40" r="31" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="8"/><circle class="ys-ref-ring-trace" cx="40" cy="40" r="31" fill="none" stroke="var(--ys-ref-accent)" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="'+b.progress+' 100" transform="rotate(-90 40 40)"/><text x="40" y="45" text-anchor="middle" fill="currentColor" font-size="15" font-weight="650">'+E(fmt(b.progress,lang))+'%</text></svg>';}
function metric(b,o){const visual=b.type==='refKpiRing'?miniRing(b,o.lang):!(b.rows||[]).length?empty(o.lang):b.type==='refKpiSpark'?miniSpark(b,o.lang):miniBar(b,o.lang);
 return titleHTML(b)+'<div class="ys-ref-kpi"><div><p class="ys-ref-value" data-ref-count>'+E(b.value)+'</p><div class="ys-ref-change">'+deltaHTML(b)+' <span>'+E(b.comparison)+'</span></div></div><div class="ys-ref-mini-wrap">'+visual+'</div></div>'+link(b,o)+(b.type==='refKpiRing'?'':dataTable([msg(o.lang,'label'),msg(o.lang,'value')],(b.rows||[]).map(r=>[r.label,r.value]),o.lang));
}
function gauge(b,o){
 const x=160,y=157,r=118,ratio=pct(b.value,b.max),end=180+ratio*1.8,p=arc(x,y,r,end),id=chartUID(b)+'-gauge';
 const ticks=Array.from({length:37},(_,i)=>{let a=180+i*5,q=arc(x,y,137,a),z=arc(x,y,146,a);return '<path d="M'+q.join(' ')+'L'+z.join(' ')+'" stroke="currentColor" stroke-opacity="'+(i/36*100<=ratio?'.75':'.17')+'" stroke-width="2.7" stroke-linecap="round"/>';}).join('');
 return titleHTML(b)+svgOpen('0 0 320 178',b.title,'ys-ref-gauge-svg')+'<defs><linearGradient id="'+id+'" x1="0" x2="1"><stop stop-color="var(--ys-ref-accent-soft)"/><stop offset="1" stop-color="var(--ys-ref-accent)"/></linearGradient></defs>'+ticks+'<path d="'+arcPath(x,y,r,180,360)+'" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="20" stroke-linecap="round"/>'+(ratio?'<path class="ys-ref-trace" pathLength="1" d="'+arcPath(x,y,r,180,end)+'" fill="none" stroke="url(#'+id+')" stroke-width="20" stroke-linecap="round"/>':'')+'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="12" fill="var(--ys-ref-surface)" stroke="currentColor" stroke-width="4"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="currentColor"/><text data-ref-count x="160" y="145" font-size="40" font-weight="650" fill="currentColor" text-anchor="middle">'+E(fmt(b.value,o.lang))+'</text></svg><div class="ys-ref-gauge-label">'+deltaHTML(b)+' <span>'+E(msg(o.lang,'max'))+' '+E(fmt(b.max,o.lang))+'</span></div><div class="ys-ref-gauge-note"><strong>'+E(b.status)+'</strong><p>'+E(b.text)+'</p></div>'+link(b,o);
}
function periodNav(a,b,lang){return '<div class="ys-ref-segments" role="group" aria-label="'+E(msg(lang,'period'))+'"><button type="button" data-ref-period="0" aria-pressed="true">'+E(a)+'</button><button type="button" data-ref-period="1" aria-pressed="false">'+E(b)+'</button></div>';}
const tooltip=(lang)=>'<output class="ys-ref-tooltip" data-ref-tooltip hidden aria-live="polite"></output>';
const tipAttr=(txt)=>' data-ref-point data-ref-tip="'+E(txt)+'" tabindex="0" role="button" aria-label="'+E(txt)+'"';
function annualPlot(b,prior,o){
 const rs=b.rows||[],lang=o.lang,n=rs.length;if(!n)return empty(lang);
 const max=Math.max(1,...rs.map(r=>Math.max(r.value,r.prior))),left=54,right=612,top=18,bottom=202,step=(right-left)/n,barW=Math.min(35,step*.55),key=prior?'prior':'value',mean=rs.reduce((sum,r)=>sum+r[key],0)/n,yv=v=>bottom-v/max*(bottom-top),id=chartUID(b)+'-hatch-'+Number(prior),avg=yv(mean);
 const axis=Array.from({length:5},(_,i)=>{const v=max*i/4,y=yv(v);return '<path d="M'+left+' '+y+'H'+right+'" stroke="currentColor" opacity=".19" stroke-dasharray="3 4"/><text x="'+(left-8)+'" y="'+(y+3)+'" font-size="10" text-anchor="end" fill="currentColor" opacity=".67">'+E(compact(v,lang))+'</text>';}).join('');
 return '<div class="ys-ref-plot" data-ref-panel="'+Number(prior)+'"'+(prior?' hidden':'')+'>'+svgOpen('0 0 640 230',b.title)+'<defs><pattern id="'+id+'" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="var(--ys-ref-hatch-bg)"/><rect width="2" height="7" fill="var(--ys-ref-hatch)"/></pattern></defs>'+axis+'<path d="M'+left+' '+avg+'H'+right+'" stroke="currentColor" opacity=".5" stroke-dasharray="4 4"/>'+
 rs.map((r,i)=>{
  const x=left+step*(i+.5),y=yv(r[key]),h=Math.max(1,bottom-y),tip=r.label+' · '+fmt(r[key],lang)+(b.unit?' '+b.unit:'')+(prior?'':' · '+msg(lang,'orders')+' '+fmt(r.orders,lang)),selected=i===n-1;
  return '<g class="ys-ref-bar'+(selected?' is-selected':'')+'"'+tipAttr(tip)+'><title>'+E(tip)+'</title><rect class="ys-ref-grow" x="'+(x-barW/2)+'" y="'+y+'" width="'+barW+'" height="'+h+'" rx="'+Math.min(barW/2,h/2)+'" fill="url(#'+id+')"/><rect class="ys-ref-bar-active" x="'+(x-barW/2)+'" y="'+y+'" width="'+barW+'" height="'+h+'" rx="'+Math.min(barW/2,h/2)+'" fill="var(--ys-ref-accent)"/><text x="'+x+'" y="222" font-size="'+(n>12?8:10)+'" text-anchor="middle" fill="currentColor">'+E(Array.from(r.label).slice(0,n>12?4:8).join(''))+'</text></g>';
 }).join('')+'</svg>'+tooltip(lang)+'</div>';
}
function annual(b,o){
 const rs=b.rows||[];
 return '<div class="ys-ref-heading-row"><div>'+titleHTML(b)+(b.subtitle?'<p>'+E(b.subtitle)+'</p>':'')+'</div>'+periodNav(b.year,b.previousYear,o.lang)+'</div>'+annualPlot(b,false,o)+annualPlot(b,true,o)+dataTable([msg(o.lang,'label'),b.year,b.previousYear,msg(o.lang,'orders')],rs.map(r=>[r.label,r.value,r.prior,r.orders]),o.lang);
}
function heat(b,o){
 const rs=b.rows||[],lang=o.lang,max=Math.max(1,...rs.flatMap(r=>days.map(d=>r[d]))),colNames=days.map(d=>b[d+'Label']);
 if(!rs.length)return titleHTML(b)+empty(lang);
 const legends=Array.from({length:5},(_,i)=>'<span class="ys-ref-heat-'+i+'"></span>').join('');
 return '<div class="ys-ref-heading-row">'+titleHTML(b)+'<div class="ys-ref-heat-legend"><span>0</span>'+legends+'<span>'+E(compact(max,lang)+(b.unit?' '+b.unit:''))+'</span></div></div><div class="ys-ref-plot"><div class="ys-ref-table-scroll" tabindex="0" role="region" aria-label="'+E(b.title)+'"><table class="ys-ref-heatmap"><thead><tr><th scope="col"></th>'+colNames.map(v=>'<th scope="col">'+E(v)+'</th>').join('')+'</tr></thead><tbody>'+rs.map(r=>'<tr><th scope="row">'+E(r.label)+'</th>'+days.map((d,i)=>{const v=r[d],level=Math.min(4,Math.floor(v/max*5)),tip=r.label+' · '+colNames[i]+' · '+fmt(v,lang)+(b.unit?' '+b.unit:'');return '<td><button class="ys-ref-heat-cell ys-ref-heat-'+level+'" type="button" data-ref-point data-ref-tip="'+E(tip)+'" aria-label="'+E(tip)+'" title="'+E(tip)+'"><span class="ys-ref-sr">'+E(fmt(v,lang))+'</span></button></td>';}).join('')+'</tr>').join('')+'</tbody></table></div>'+tooltip(lang)+'</div>'+dataTable([msg(lang,'label'),...colNames],rs.map(r=>[r.label,...days.map(d=>r[d])]),lang);
}
function donut(b,o){
 const rs=b.rows||[],lang=o.lang,total=rs.reduce((s,r)=>s+r.value,0),selected=rs.reduce((best,r,i)=>r.value>(rs[best]?.value??-1)?i:best,0);let offset=0;
 if(!rs.length)return titleHTML(b)+empty(lang);
 const arcs=rs.map((r,i)=>{const share=total?100*r.value/total:0,gap=share>1?Math.min(1.2,share*.1):0,at=offset;offset+=share;
 return '<circle class="ys-ref-donut-slice'+(i===selected?' is-selected':'')+'" data-ref-donut-slice="'+i+'" cx="90" cy="90" r="68" pathLength="100" stroke="'+safeToken(r.color)+'" stroke-width="23" stroke-dasharray="'+Math.max(0,share-gap)+' 100" stroke-dashoffset="'+(-at)+'" transform="rotate(-90 90 90)" fill="none"><title>'+E(r.label+' · '+fmt(r.value,lang))+'</title></circle>';}).join('');
 const rowsHTML=rs.map((r,i)=>{const share=total?r.value/total*100:0;return '<button class="ys-ref-donut-row" type="button" data-ref-donut="'+i+'" data-ref-label="'+E(r.label)+'" data-ref-share="'+E(fmt(Math.round(share),lang))+'%" aria-pressed="'+(i===selected)+'"><svg viewBox="0 0 12 12" aria-hidden="true"><rect width="12" height="12" rx="3" fill="'+safeToken(r.color)+'"/></svg><span>'+E(r.label)+'</span><strong>'+E(fmt(r.value,lang))+'</strong></button>'}).join('');
 return titleHTML(b)+'<div class="ys-ref-donut-layout"><div><p class="ys-ref-value" data-ref-count>'+E(b.value||fmt(total,lang))+'</p><div class="ys-ref-change"><span>'+E(b.comparison)+'</span>'+deltaHTML(b)+'</div><div class="ys-ref-donut-list">'+rowsHTML+'</div></div>'+svgOpen('0 0 180 180',b.title,'ys-ref-donut-svg')+'<circle cx="90" cy="90" r="68" stroke="currentColor" stroke-opacity=".08" stroke-width="23" fill="none"/>'+arcs+'<text data-ref-donut-pct x="90" y="93" text-anchor="middle" font-size="26" font-weight="650" fill="currentColor">'+E(fmt(total?Math.round(rs[selected].value/total*100):0,lang))+'%</text><text data-ref-donut-name x="90" y="111" text-anchor="middle" font-size="10" fill="currentColor">'+E(Array.from(rs[selected].label).slice(0,14).join(''))+'</text></svg></div>'+dataTable([msg(lang,'source'),msg(lang,'value'),msg(lang,'share')],rs.map(r=>[r.label,r.value,(total?fmt(r.value/total*100,lang):'0')+'%']),lang);
}
function trendPlot(b,o,wave=false){
 const rs=b.rows||[],lang=o.lang;if(!rs.length)return empty(lang);
 const left=10,right=324,top=17,bottom=148,n=rs.length,max=Math.max(1,...rs.flatMap(r=>wave?[r.desktop,r.mobile,r.priorDesktop,r.priorMobile]:[r.value])),x=i=>left+i*(right-left)/Math.max(1,n-1),y=v=>bottom-v/max*(bottom-top),middle=80,waveY=(v,sign)=>middle+sign*v/max*67;
 let paths=[],coords=[];
 const uid=chartUID(b)+'-trend';
 if(wave){
  const defs='<defs><linearGradient id="'+uid+'-desktop"><stop stop-color="#20c8dc"/><stop offset="1" stop-color="#7850cb"/></linearGradient><linearGradient id="'+uid+'-mobile"><stop stop-color="#f0b547"/><stop offset="1" stop-color="#e879a2"/></linearGradient></defs>';
  paths.push(defs);
  const variants=[['priorDesktop',-1,'desktop',.28],['priorMobile',1,'mobile',.28],['desktop',-1,'desktop',1],['mobile',1,'mobile',1]];
  for(const [key,sgn,c,alpha] of variants){const pts=rs.map((r,i)=>[x(i),waveY(r[key],sgn)]);paths.push('<path class="ys-ref-trace" pathLength="1" d="'+smoothPath(pts)+'" stroke="url(#'+uid+'-'+c+')" stroke-width="'+(alpha===1?3:2)+'" stroke-opacity="'+alpha+'" fill="none" stroke-linecap="round"/>');}
  coords=rs.map((r,i)=>({x:x(i),y:waveY(r.desktop,-1),y2:waveY(r.mobile,1),tip:r.label+' · '+b.desktopLabel+' '+fmt(r.desktop,lang)+' · '+b.mobileLabel+' '+fmt(r.mobile,lang)+' · '+b.priorLabel+' '+fmt(r.priorDesktop,lang)+' / '+fmt(r.priorMobile,lang)}));
 }else{
  const pts=rs.map((r,i)=>[x(i),y(r.value)]),path=smoothPath(pts);
  paths.push('<defs><linearGradient id="'+uid+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--ys-ref-accent)" stop-opacity=".16"/><stop offset="1" stop-color="var(--ys-ref-accent)" stop-opacity="0"/></linearGradient></defs><path d="'+path+' V'+bottom+'H'+left+'Z" fill="url(#'+uid+')"/><path class="ys-ref-trace" pathLength="1" d="'+path+'" stroke="var(--ys-ref-accent)" stroke-width="3" stroke-linecap="round" fill="none"/>');
  coords=rs.map((r,i)=>({x:x(i),y:y(r.value),tip:r.label+' · '+fmt(r.value,lang)+(b.unit?' '+b.unit:'')}));
 }
 const last=coords.at(-1),grid=Array.from({length:5},(_,i)=>{const yy=top+i*(bottom-top)/4;return '<path d="M'+left+' '+yy+'H'+right+'" stroke="currentColor" opacity=".12"/>'+(!wave?'<text x="332" y="'+(yy+4)+'" font-size="9" fill="currentColor" opacity=".7">'+E(compact(max*(1-i/4),lang))+'</text>':'')}).join('');
 return '<div class="ys-ref-trend-plot" data-ref-scrub data-ref-data="'+E(JSON.stringify(coords))+'">'+(!wave?'<span class="ys-ref-period-caption">'+E(b.periodLabel)+'</span>':'')+svgOpen('0 0 368 165',b.title)+grid+paths.join('')+'<line class="ys-ref-scrub-guide" data-ref-guide x1="'+last.x+'" x2="'+last.x+'" y1="'+top+'" y2="'+bottom+'" stroke="currentColor" opacity=".30"/><circle data-ref-dot cx="'+last.x+'" cy="'+last.y+'" r="4.5" fill="var(--ys-ref-accent)" stroke="var(--ys-ref-surface)" stroke-width="2"/>'+(wave?'<circle data-ref-dot2 cx="'+last.x+'" cy="'+last.y2+'" r="4.5" fill="#e879a2" stroke="var(--ys-ref-surface)" stroke-width="2"/>':'')+'</svg><input class="ys-ref-scrub-range" data-ref-scrub-input type="range" min="0" max="'+(n-1)+'" step="1" value="'+(n-1)+'" aria-label="'+E(msg(lang,'trend'))+'" aria-valuetext="'+E(last.tip)+'">'+tooltip(lang)+'</div>';
}
function trend(b,o,wave=false){
 const legend=wave?'<div class="ys-ref-wave-legend"><span><i class="ys-ref-wave-desktop"></i>'+E(b.desktopLabel)+'</span><span><i class="ys-ref-wave-mobile"></i>'+E(b.mobileLabel)+'</span><span><i></i>'+E(b.priorLabel)+'</span></div>':'';
 const rs=b.rows||[];
 return '<div class="ys-ref-trend-layout"><div>'+titleHTML(b)+'<div class="ys-ref-change"><p class="ys-ref-value" data-ref-count>'+E(b.value)+'</p>'+deltaHTML(b)+'</div><p>'+E(b.text)+'</p>'+legend+'</div>'+trendPlot(b,o,wave)+'</div>'+dataTable(wave?[msg(o.lang,'label'),b.desktopLabel,b.mobileLabel,b.priorLabel+' '+b.desktopLabel,b.priorLabel+' '+b.mobileLabel]:[msg(o.lang,'label'),msg(o.lang,'value')],rs.map(r=>wave?[r.label,r.desktop,r.mobile,r.priorDesktop,r.priorMobile]:[r.label,r.value]),o.lang);
}
// Binary area partition (not borrowed from preview). Stable tile ids and
// coordinates for each period permit animated reflow with no layout JS library.
function treeLayout(rows,key){
 const out=Array.from({length:rows.length},()=>[0,0,0,0]),items=rows.map((r,i)=>({i,val:Math.max(0,r[key])})).filter(x=>x.val>0).sort((a,b)=>b.val-a.val||a.i-b.i);if(!items.length)return out;
 function split(list,x,y,w,h){
  if(list.length===1){out[list[0].i]=[x+2,y+2,Math.max(0,w-4),Math.max(0,h-4)];return;}
  const total=list.reduce((s,v)=>s+v.val,0),target=total/2;let sum=0,pivot=1;
  for(let i=0;i<list.length-1;i++){sum+=list[i].val;if(sum>=target){pivot=i+1;break;}pivot=i+1;}
  const a=list.slice(0,pivot),b=list.slice(pivot),weight=total?a.reduce((s,v)=>s+v.val,0)/total:a.length/list.length,r=weight;
  if(w>=h){split(a,x,y,w*r,h);split(b,x+w*r,y,w*(1-r),h);}else{split(a,x,y,w,h*r);split(b,x,y+h*r,w,h*(1-r));}
 }
 split(items,0,0,620,340);return out;
}
const luminance=c=>{const a=c.match(/[a-f0-9]{2}/gi).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return a[0]*.2126+a[1]*.7152+a[2]*.0722};
function treeMap(b,o){
 const rs=b.rows||[],lang=o.lang,keys=['weekly','monthly','yearly'];if(!rs.length)return titleHTML(b)+empty(lang);
 const layouts=keys.map(k=>treeLayout(rs,k)),totals=keys.map(k=>rs.reduce((s,r)=>s+r[k],0)),labels=[b.weeklyLabel,b.monthlyLabel,b.yearlyLabel],values=[b.weeklyValue,b.monthlyValue,b.yearlyValue];
 const selectors='<div class="ys-ref-tree-periods" role="group" aria-label="'+E(msg(lang,'period'))+'">'+keys.map((k,i)=>'<button type="button" data-ref-tree-period="'+i+'" aria-pressed="'+(i===0)+'"><span>'+E(labels[i])+'</span><strong>'+E(values[i]||fmt(totals[i],lang))+'</strong></button>').join('')+'</div>';
 const cats=[...new Map(rs.map(r=>[r.category,r.color])).entries()].filter(x=>x[0]);
 return '<div class="ys-ref-heading-row">'+titleHTML(b)+'<div class="ys-ref-tree-legend">'+cats.map(([label,col])=>'<span><svg viewBox="0 0 12 12" aria-hidden="true"><rect width="12" height="12" rx="2" fill="'+safeToken(col)+'"/></svg>'+E(label)+'</span>').join('')+'</div></div>'+selectors+svgOpen('0 0 620 340',b.title,'ys-ref-tree-svg')+rs.map((r,i)=>{
  const [x,y,w,h]=layouts[0][i],col=safeToken(r.color),fg=luminance(col)>.32?'#121821':'#fff',data=layouts.map((layout,j)=>({rect:layout[i],value:fmt(r[keys[j]],lang),share:totals[j]?fmt(r[keys[j]]/totals[j]*100,lang)+'%':'0%',tip:r.label+' · '+labels[j]+' · '+fmt(r[keys[j]],lang)}));
  return '<g class="ys-ref-tree-tile" transform="translate('+x+' '+y+')" data-ref-tree-tile data-ref-tree-name="'+E(r.label)+'" data-ref-tree-layout="'+E(JSON.stringify(data))+'" tabindex="0" role="img" aria-label="'+E(data[0].tip)+'"><title>'+E(data[0].tip)+'</title><rect width="'+w+'" height="'+h+'" rx="'+Math.min(12,w/4,h/4)+'" fill="'+col+'"/><text data-ref-tree-label x="10" y="23" font-size="12" font-weight="600" fill="'+fg+'"'+(w<72||h<36?' visibility="hidden"':'')+'>'+E(Array.from(r.label).slice(0,Math.max(3,Math.floor((w-14)/7))).join(''))+'</text><text data-ref-tree-value x="10" y="'+Math.max(26,h-12)+'" font-size="'+Math.min(26,Math.max(13,w/5))+'" font-weight="600" fill="'+fg+'"'+(w<55||h<54?' visibility="hidden"':'')+'>'+E(data[0].value)+'</text><text data-ref-tree-share x="'+Math.max(12,w-9)+'" y="'+Math.max(26,h-12)+'" text-anchor="end" font-size="10" fill="'+fg+'"'+(w<115||h<68?' visibility="hidden"':'')+'>'+E(data[0].share)+'</text></g>';
 }).join('')+'</svg>'+dataTable([msg(lang,'label'),...labels],rs.map(r=>[r.label,r.weekly,r.monthly,r.yearly]),lang);
}
function radarPlot(b,o,prior){
 const rs=b.rows||[],lang=o.lang,n=rs.length;if(!n)return empty(lang);
 const cx=180,cy=168,r=119,max=Math.max(1,...rs.flatMap(x=>[x.value,x.prior])),key=prior?'prior':'value',angle=i=>-90+i*360/n,pts=rs.map((x,i)=>arc(cx,cy,r*x[key]/max,angle(i)));
 const grid=Array.from({length:4},(_,i)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*(i+1)/4)+'" fill="none" stroke="currentColor" opacity=".16"/>').join('');
 const spokes=rs.map((p,i)=>{const a=angle(i),v=arc(cx,cy,r,a),t=arc(cx,cy,r+18,a);return '<path d="M'+cx+' '+cy+'L'+v.join(' ')+'" stroke="currentColor" opacity=".15"/><text x="'+t[0]+'" y="'+(t[1]+3)+'" text-anchor="middle" font-size="'+(n>12?8:10)+'" fill="currentColor" opacity=".74"><title>'+E(p.label)+'</title>'+E(Array.from(p.label).slice(0,n>12?4:10).join(''))+'</text>';}).join('');
 return '<div data-ref-panel="'+Number(prior)+'"'+(prior?' hidden':'')+'>'+svgOpen('0 0 360 336',b.title,'ys-ref-radar-svg')+grid+spokes+'<path data-ref-radar-path data-ref-radar-d="'+E(smoothPath(pts,true))+'" class="ys-ref-trace" pathLength="1" d="'+smoothPath(pts,true)+'" stroke="var(--ys-ref-accent)" stroke-width="3.2" stroke-linecap="round" fill="none"/>'+pts.map((p,i)=>mark(rs[i].label+' · '+fmt(rs[i][key],lang),'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="var(--ys-ref-accent)" opacity="0" class="ys-ref-radar-dot"/>')).join('')+'<circle cx="'+cx+'" cy="'+cy+'" r="22" fill="var(--ys-ref-surface)" stroke="currentColor" stroke-opacity=".15"/><path d="M170 168l10-6 10 6-10 6zM180 162v12M170 168l10 0 10 0" fill="none" stroke="currentColor" stroke-opacity=".65" stroke-width="1.5"/></svg><div class="ys-ref-radar-summary"><div><span>'+E(b.averageLabel)+'</span><strong data-ref-count>'+E(prior?b.priorAverage:b.average)+'</strong></div><div><span>'+E(b.totalLabel)+'</span><strong data-ref-count>'+E(prior?b.priorTotal:b.total)+'</strong></div></div></div>';
}
function radar(b,o){return '<div class="ys-ref-heading-row">'+titleHTML(b)+periodNav(b.year,b.previousYear,o.lang)+'</div>'+radarPlot(b,o,false)+radarPlot(b,o,true)+dataTable([msg(o.lang,'label'),b.year,b.previousYear],(b.rows||[]).map(r=>[r.label,r.value,r.prior]),o.lang);}
function media(b,o,cls=''){
 const url=b?.url?o.safeURL?.(b.url,o.origin,true,o.previewMediaOrigin):'';
 return url?'<img class="'+E(cls)+'" src="'+E(url)+'" alt="'+E(b.alt||'')+'" decoding="async" loading="lazy">':'';
}
function compare(b,o){
 const head=[b.featureHeading,b.headingA,b.headingB,b.meaningHeading],icons=[null,b.iconA,b.iconB,null],lang=o.lang;
 return '<div class="ys-ref-compare-intro">'+titleHTML(b)+(b.text?'<p>'+E(b.text)+'</p>':'')+'</div><div class="ys-ref-table-scroll" role="region" aria-label="'+E(b.title||msg(lang,'data'))+'" tabindex="0"><table class="ys-ref-compare-table"><thead><tr>'+head.map((h,i)=>'<th scope="col">'+(icons[i]?media(icons[i],o,'ys-ref-compare-icon'):'')+E(h)+'</th>').join('')+'</tr></thead><tbody>'+(b.rows||[]).map(r=>'<tr><th scope="row">'+E(r.feature)+'</th><td>'+E(r.a)+'</td><td>'+E(r.b)+'</td><td>'+E(r.meaning)+'</td></tr>').join('')+'</tbody></table></div>'+((b.rows||[]).length?'':empty(lang));
}
function reveal(b,o){
 const lang=o.lang,before=media(b.before,o,'ys-ref-reveal-before'),after=media(b.after,o,'ys-ref-reveal-after'),pos=b.position;
 const cards=(b.rows||[]).map(r=>'<div class="ys-ref-reveal-feature"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m4 10 4 4 8-8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><div><strong>'+E(r.title)+'</strong><p>'+E(r.text)+'</p></div></div>').join('');
 return '<div class="ys-ref-reveal-layout"><div>'+(b.badge?'<span class="ys-ref-badge">'+E(b.badge)+'</span>':'')+titleHTML(b)+'<p>'+E(b.text)+'</p><div class="ys-ref-reveal-features">'+cards+'</div></div><figure class="ys-ref-reveal-figure">'+(before&&after?'<div class="ys-ref-reveal-window" data-ref-reveal data-ref-position="'+pos+'">'+after+before+'<span class="ys-ref-reveal-before-label">'+E(b.beforeLabel)+'</span><span class="ys-ref-reveal-after-label">'+E(b.afterLabel)+'</span><div class="ys-ref-reveal-divider" aria-hidden="true"><span><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="6" r="1"/><circle cx="12" cy="6" r="1"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="10" r="1"/><circle cx="8" cy="14" r="1"/><circle cx="12" cy="14" r="1"/></svg></span></div><input data-ref-reveal-input class="ys-ref-reveal-input" type="range" min="0" max="100" step="1" value="'+pos+'" aria-label="'+E(msg(lang,'position'))+'" aria-valuetext="'+pos+'%"></div>':'<div class="ys-ref-reveal-placeholder">'+E(msg(lang,'media'))+'</div>')+((b.before?.caption||b.after?.caption)?'<figcaption>'+E([b.before?.caption,b.after?.caption].filter(Boolean).join(' · '))+'</figcaption>':'')+'</figure></div>';
}
export function renderDataReference(block,options={}){
 const b=normalizeDataReference(block,{id:block.id,type:block.type}),o={origin:'https://helloyasin.com',lang:'en',...options};
 const renderers={refKpiBars:metric,refKpiSpark:metric,refKpiRing:metric,refKpiConversion:metric,refScoreGauge:gauge,refAnnualBars:annual,refHeatmap:heat,refDonut:donut,refRevenueTrend:trend,refSessionWaves:(b,o)=>trend(b,o,true),refTreemap:treeMap,refSeasonality:radar,refCompare:compare,refReveal:reveal};
 const accent=E(b.accent||'blue');
 return '<section class="ys-ref-data-block ys-ref-'+E(b.type)+' ys-ref-accent-'+accent+'" data-ref-data-block data-ref-type="'+E(b.type)+'" aria-label="'+E(b.title||msg(o.lang,'data'))+'">'+renderers[b.type](b,o)+'</section>';
}
/**
 * DOM-only enhancement. Intentionally self-contained: public Worker serializes
 * this function, while Dashboard Studio imports the same implementation.
 * All geometry and authored strings are already validated during server render.
 */
export function mountDataReference(root,{staticPreview=false}={}){
 if(!root?.querySelectorAll)return;
 const blocks=[...(root.matches?.('[data-ref-data-block]')?[root]:[]),...root.querySelectorAll('[data-ref-data-block]')];
 const set=(el,key,val)=>el?.setAttribute(key,String(val));
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const parse=(v)=>{try{return JSON.parse(v)}catch{return null}};
 const qs=(el,s)=>el.querySelector(s),all=(el,s)=>[...el.querySelectorAll(s)];
 const motion=!staticPreview&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches&&typeof requestAnimationFrame==='function';
 const animateNumber=el=>{
  const final=el.textContent||'',m=/^([^\d-]*)(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)([^\d]*)$/.exec(final);
  if(!m)return;const value=Number(m[2].replace(/,/g,'')),digits=(m[2].split('.')[1]||'').length;
  if(!Number.isFinite(value)||Math.abs(value)>1e12||digits>6)return;
  const formatter=new Intl.NumberFormat('en-US',{useGrouping:m[2].includes(','),minimumFractionDigits:digits,maximumFractionDigits:digits});
  let start=null;set(el,'aria-label',final);
  const tick=time=>{if(start===null)start=time;const p=clamp((time-start)/850,0,1),e=1-(1-p)**3;
   el.textContent=p===1?final:m[1]+formatter.format(value*e)+m[3];
   if(p<1)requestAnimationFrame(tick);
  };requestAnimationFrame(tick);
 };
 const pathNumbers=s=>s.match(/-?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)?.map(Number)||[];
 const morph=(el,from,to,allowed)=>{
  const a=pathNumbers(from),b=pathNumbers(to);
  if(!allowed||!a.length||a.length!==b.length||a.some(x=>!Number.isFinite(x))||b.some(x=>!Number.isFinite(x))){set(el,'d',to);return;}
  let start=null;const job=(el._ysRadarJob||0)+1;el._ysRadarJob=job;
  const tick=time=>{if(el._ysRadarJob!==job)return;if(start===null)start=time;const p=clamp((time-start)/580,0,1),e=p*p*(3-2*p);let i=0;
   set(el,'d',p===1?to:to.replace(/-?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi,()=>String(a[i]+(b[i]-a[i++])*e)));
   if(p<1)requestAnimationFrame(tick);
  };set(el,'d',from);requestAnimationFrame(tick);
 };

 const select=(buttons,index)=>buttons.forEach((b,i)=>set(b,'aria-pressed',i===index));
 const activateKey=(e,callback)=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();callback();}
 };
 const showTip=(point,plot,txt,show=true)=>{
  const out=qs(plot,'[data-ref-tooltip]');if(!out)return;
  out.textContent=txt;out.hidden=!show;
  if(!show)return;
  const r=plot.getBoundingClientRect(),p=point.getBoundingClientRect();
  const x=clamp(p.left+p.width/2-r.left,10,r.width-10),y=clamp(p.top-r.top,24,r.height-8);
  out.style.setProperty('--ys-tip-x',x+'px');out.style.setProperty('--ys-tip-y',y+'px');
 };
 for(const block of blocks){
  if(block.dataset.refMounted==='1')continue;
  block.dataset.refMounted='1';
  const periods=all(block,'[data-ref-period]');
  const panels=all(block,'[data-ref-panel]');
  let activePeriod=0;
  const showPeriod=index=>{
   const from=qs(panels[activePeriod]||block,'[data-ref-radar-path]')?.getAttribute('d');
   select(periods,index);panels.forEach((p,i)=>{p.hidden=i!==index});
   const target=qs(panels[index]||block,'[data-ref-radar-path]');
   if(target){const to=target.dataset.refRadarD;if(to){if(index!==activePeriod&&from)morph(target,from,to,motion);else set(target,'d',to);}}
   activePeriod=index;
  };
  periods.forEach((btn,i)=>btn.addEventListener('click',()=>showPeriod(i)));
  if(periods.length)showPeriod(0);
  for(const plot of all(block,'.ys-ref-plot')){
   const points=all(plot,'[data-ref-point]');
   const choose=(p)=>{
    points.forEach(x=>x.classList.toggle('is-selected',x===p));
    showTip(p,plot,p.dataset.refTip||'');
   };
   points.forEach((point,i)=>{
    point.addEventListener('pointerenter',()=>choose(point));
    point.addEventListener('focus',()=>choose(point));
    point.addEventListener('click',()=>choose(point));
    point.addEventListener('keydown',e=>{
     activateKey(e,()=>choose(point));
     if(e.key==='ArrowRight'||e.key==='ArrowDown'||e.key==='ArrowLeft'||e.key==='ArrowUp'){
      e.preventDefault();points[clamp(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1),0,points.length-1)]?.focus();
     }
     if(e.key==='Escape'){const out=qs(plot,'[data-ref-tooltip]');if(out)out.hidden=true;}
    });
   });
   plot.addEventListener('pointerleave',()=>{const out=qs(plot,'[data-ref-tooltip]');if(out)out.hidden=true});
   plot.addEventListener('focusout',e=>{if(!plot.contains(e.relatedTarget)){const out=qs(plot,'[data-ref-tooltip]');if(out)out.hidden=true}});
  }
  const donutRows=all(block,'[data-ref-donut]'),slices=all(block,'[data-ref-donut-slice]');
  donutRows.forEach((button,index)=>{
   const choose=()=>{
    select(donutRows,index);slices.forEach((x,i)=>x.classList.toggle('is-selected',i===index));
    const pct=qs(block,'[data-ref-donut-pct]'),label=qs(block,'[data-ref-donut-name]');
    if(pct)pct.textContent=button.dataset.refShare||'';
    if(label)label.textContent=Array.from(button.dataset.refLabel||'').slice(0,14).join('');
   };
   button.addEventListener('pointerenter',choose);button.addEventListener('focus',choose);button.addEventListener('click',choose);
  });
  for(const scrub of all(block,'[data-ref-scrub]')){
   const data=parse(scrub.dataset.refData),input=qs(scrub,'[data-ref-scrub-input]'),svg=qs(scrub,'svg'),guide=qs(scrub,'[data-ref-guide]'),dot=qs(scrub,'[data-ref-dot]'),dot2=qs(scrub,'[data-ref-dot2]'),out=qs(scrub,'[data-ref-tooltip]');
   if(!Array.isArray(data)||!data.length||!input||!svg)continue;
   const update=(index,visible)=>{
    index=clamp(Math.round(index),0,data.length-1);const p=data[index];input.value=String(index);set(input,'aria-valuetext',p.tip);
    set(guide,'x1',p.x);set(guide,'x2',p.x);set(dot,'cx',p.x);set(dot,'cy',p.y);
    if(dot2){set(dot2,'cx',p.x);set(dot2,'cy',p.y2)}
    if(out){out.textContent=p.tip;out.hidden=!visible;
     const r=svg.getBoundingClientRect(),box=scrub.getBoundingClientRect();
     out.style.setProperty('--ys-tip-x',clamp(r.left-box.left+r.width*p.x/368,10,box.width-10)+'px');
     out.style.setProperty('--ys-tip-y',Math.max(30,r.top-box.top+r.height*p.y/165)+'px');
    }
   };
   input.addEventListener('input',()=>update(Number(input.value),true));input.addEventListener('focus',()=>update(Number(input.value),true));
   input.addEventListener('blur',()=>{if(out)out.hidden=true});input.addEventListener('keydown',e=>{if(e.key==='Escape'&&out)out.hidden=true});
   const pointer=e=>{const r=svg.getBoundingClientRect();const at=(e.clientX-r.left)/Math.max(1,r.width)*368;let index=0,dist=Infinity;data.forEach((p,i)=>{const d=Math.abs(p.x-at);if(d<dist){dist=d;index=i}});update(index,true);};
   svg.addEventListener('pointermove',pointer);svg.addEventListener('pointerdown',pointer);
   svg.addEventListener('pointerleave',()=>{if(out)out.hidden=true});svg.addEventListener('pointercancel',()=>{if(out)out.hidden=true});
  }
  const treeButtons=all(block,'[data-ref-tree-period]'),tiles=all(block,'[data-ref-tree-tile]');
  const treePeriod=(index)=>{
   select(treeButtons,index);
   for(const tile of tiles){
    const data=parse(tile.dataset.refTreeLayout),item=data?.[index];if(!item||!Array.isArray(item.rect))continue;
    const [x,y,w,h]=item.rect,rect=qs(tile,'rect'),label=qs(tile,'[data-ref-tree-label]'),value=qs(tile,'[data-ref-tree-value]'),share=qs(tile,'[data-ref-tree-share]'),title=qs(tile,'title');
    tile.style.setProperty('transform','translate('+x+'px,'+y+'px)');
    if(rect){rect.style.setProperty('width',w+'px');rect.style.setProperty('height',h+'px');rect.style.setProperty('rx',Math.min(12,w/4,h/4)+'px');}
    if(label){label.textContent=Array.from(tile.dataset.refTreeName||'').slice(0,Math.max(3,Math.floor((w-14)/7))).join('');set(label,'visibility',w<72||h<36?'hidden':'visible')}
    if(value){value.textContent=item.value;set(value,'y',Math.max(26,h-12));set(value,'font-size',Math.min(26,Math.max(13,w/5)));set(value,'visibility',w<55||h<54?'hidden':'visible')}
    if(share){share.textContent=item.share;set(share,'x',Math.max(12,w-9));set(share,'y',Math.max(26,h-12));set(share,'visibility',w<115||h<68?'hidden':'visible')}
    if(title)title.textContent=item.tip;set(tile,'aria-label',item.tip);
   }
  };
  treeButtons.forEach((b,i)=>b.addEventListener('click',()=>treePeriod(i)));
  for(const reveal of all(block,'[data-ref-reveal]')){
   const input=qs(reveal,'[data-ref-reveal-input]');if(!input)continue;
   let dragging=false,activePointer=null;
   const apply=v=>{v=clamp(Math.round(Number(v)||0),0,100);input.value=String(v);reveal.style.setProperty('--ys-ref-position',v+'%');set(input,'aria-valuetext',v+'%')};
   apply(reveal.dataset.refPosition??50);input.addEventListener('input',()=>apply(input.value));
   const pointer=e=>{const r=reveal.getBoundingClientRect();apply((e.clientX-r.left)/Math.max(1,r.width)*100)};
   reveal.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0)return;dragging=true;activePointer=e.pointerId;reveal.classList.add('is-dragging');try{reveal.setPointerCapture(e.pointerId)}catch{}pointer(e);});
   reveal.addEventListener('pointermove',e=>{if(dragging&&e.pointerId===activePointer)pointer(e)});
   const stop=e=>{if(e.pointerId===activePointer){dragging=false;activePointer=null;reveal.classList.remove('is-dragging')}};
   reveal.addEventListener('pointerup',stop);reveal.addEventListener('pointercancel',stop);reveal.addEventListener('lostpointercapture',stop);
  }
  // Native contents remain visible without JavaScript and in reduced motion.
  if(motion&&typeof IntersectionObserver!=='undefined'){
   block.classList.add('ys-ref-motion-ready');
   const obs=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('ys-ref-visible');for(const el of all(entry.target,'[data-ref-count]'))if(!el.closest('[hidden]'))animateNumber(el);obs.disconnect();}
   },{threshold:.12});
   obs.observe(block);
  }else if(motion){for(const el of all(block,'[data-ref-count]'))if(!el.closest('[hidden]'))animateNumber(el);}

 }
}
/** Conservative text fallback for indexing, export and non-JS readers. */
export function markdownDataReference(block){
 const b=normalizeDataReference(block,{id:block.id,type:block.type});
 const md=v=>String(v??'').replace(/([\\`*_[\]<>|])/g,'\\$1').replace(/\r?\n/g,' ');
 const desc=DATA_REFERENCE_TYPES[b.type],out=[];
 if(b.title)out.push('### '+md(b.title));
 for(const k of ['subtitle','value','delta','comparison','status','text','progress','max','average','total'])if(b[k]!==undefined&&b[k]!=='')out.push(md(b[k]));
 for(const k of ['iconA','iconB','before','after']){
  const img=b[k];if(img?.url){const url=validateURL(img.url,true);if(url)out.push('!['+md(img.alt)+']('+url.replace(/[()]/g,ch=>encodeURIComponent(ch))+')');}
  if(img?.caption)out.push(md(img.caption));
 }
 const rowDesc=desc.inspector.find(f=>f.kind==='rows');
 if(rowDesc&&b.rows?.length){
  const cols=rowDesc.fields.map(f=>f.key),headers=rowDesc.fields.map(f=>md(f.label));
  out.push('| '+headers.join(' | ')+' |\n| '+headers.map(()=> '---').join(' | ')+' |\n'+b.rows.map(r=>'| '+cols.map(k=>md(r[k])).join(' | ')+' |').join('\n'));
 }
 if(b.linkText&&b.linkUrl){const href=validateURL(b.linkUrl);if(href)out.push('['+md(b.linkText)+']('+href.replace(/[()]/g,ch=>encodeURIComponent(ch))+')')}
 return out.filter(Boolean).join('\n\n');
}
