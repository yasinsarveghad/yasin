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
const auxRows=(key,label,fields,initial=[],limit=24)=>({...rows(fields,initial,limit),key,label});
const title=t('title','Title',160),value=t('value','Display value',80),delta=t('delta','Change label',80),comparison=t('comparison','Comparison label',160),caption=t('text','Description',1200),unit=t('unit','Unit',24),linkText=t('linkText','Link label',100),linkUrl=t('linkUrl','Link URL',2048);
const accent=s('accent','Chart accent',['blue','teal','violet','mono'],'blue');
const neutralAccent={...accent,defaults:'mono'},tealAccent={...accent,defaults:'teal'};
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
 refAnnualBars:define('Chart · annual columns',[title,t('subtitle','Subtitle',160),year,priorYear,unit,t('valueLabel','Value label',100,'Revenue'),t('ordersLabel','Orders label',100,'Orders'),t('changeLabel','Change label',100,'vs previous'),neutralAccent,rows([label,n('value','Current period value'),n('prior','Previous period value'),n('orders','Orders'),s('status','Bar state',['actual','forecast'],'actual')],chartRows,24)]),
 refHeatmap:define('Chart · time heatmap',[title,unit,neutralAccent,...days.map((k,i)=>t(k+'Label','Column '+(i+1),32,['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i])),rows([label,...days.map(d=>n(d,d.toUpperCase()))],defaultHeat,12)]),
 refDonut:define('Chart · segmented donut',[title,value,delta,comparison,direction,unit,rows([label,n('value','Value'),c('color','Segment color')],[{label:'Website',value:162400,color:'#126de0'},{label:'In store',value:41440,color:'#91baf3'},{label:'Click & collect',value:11020,color:'#7850cb'}],12)]),
 refRevenueTrend:define('Chart · scrubbable revenue trend',[title,value,delta,caption,direction,unit,t('periodLabel','Period label',80,'Last 30 days'),tealAccent,points]),
 refSessionWaves:define('Chart · session waves',[title,value,delta,caption,direction,unit,t('desktopLabel','First series',80,'Desktop'),t('mobileLabel','Second series',80,'Mobile'),t('priorLabel','Historical series',80,'Prior period'),accent,rows([label,n('desktop','Desktop'),n('mobile','Mobile'),n('priorDesktop','Prior desktop'),n('priorMobile','Prior mobile'),n('priorDesktop2','Earlier desktop'),n('priorMobile2','Earlier mobile')],Array.from({length:10},(_,i)=>({label:String(i+1),desktop:40+Math.round(35*Math.sin(i/9*Math.PI)),mobile:28+Math.round(14*Math.sin(i/9*Math.PI*2)),priorDesktop:35+Math.round(28*Math.sin(i/9*Math.PI)),priorMobile:23+Math.round(10*Math.sin(i/9*Math.PI*2))})),32)]),
 refTreemap:define('Chart · reflow treemap',[title,t('weeklyLabel','Weekly label',80,'Weekly'),t('monthlyLabel','Monthly label',80,'Monthly'),t('yearlyLabel','Yearly label',80,'Yearly'),t('weeklyValue','Weekly display value',80),t('monthlyValue','Monthly display value',80),t('yearlyValue','Yearly display value',80),t('weeklyDelta','Weekly change',80),t('monthlyDelta','Monthly change',80),t('yearlyDelta','Yearly change',80),t('weeklyComparison','Weekly comparison',160),t('monthlyComparison','Monthly comparison',160),t('yearlyComparison','Yearly comparison',160),t('tableLabel','Breakdown heading',80,'City'),t('tableUnit','Breakdown unit',24),unit,rows([label,t('category','Category',80),n('weekly','Weekly'),n('monthly','Monthly'),n('yearly','Yearly'),c('color','Category color')],defaultTreemap,24),auxRows('tableRows','Period breakdown table',[label,n('weekly','Weekly'),n('monthly','Monthly'),n('yearly','Yearly')],[],20)]),
 refSeasonality:define('Chart · seasonality radar',[title,year,priorYear,unit,tealAccent,t('averageLabel','Average label',80,'Monthly average'),t('average','Average display value',80),t('totalLabel','Total label',80,'Year total'),t('total','Total display value',80),t('priorAverage','Previous average',80),t('priorTotal','Previous total',80),t('averageDelta','Average change',80),t('totalDelta','Total change',80),t('averageContext','Average context',160),t('totalContext','Total context',160),t('priorAverageDelta','Previous average change',80),t('priorTotalDelta','Previous total change',80),t('priorAverageContext','Previous average context',160),t('priorTotalContext','Previous total context',160),auxRows('tableRows','Period city breakdown',[label,n('value','Current'),n('prior','Previous')],[],20),rows([label,n('value','Current value'),n('prior','Previous value')],chartRows.map(p=>({label:p.label,value:p.value,prior:p.prior})),24)]),
 refCompare:define('Comparison · feature table',[title,caption,t('featureHeading','Feature heading',100,'Features'),t('headingA','First column heading',100),t('headingB','Second column heading',100),t('meaningHeading','Meaning heading',100,'What this means for you'),image('iconA','First column icon'),image('iconB','Second column icon'),rows([t('feature','Feature',240),t('a','First value',600),t('b','Second value',600),t('meaning','Meaning',600)],[],24)]),
 refReveal:define('Comparison · draggable image reveal',[title,caption,t('badge','Badge',80,'Compare'),t('beforeLabel','Before label',80,'Before'),t('afterLabel','After label',80,'After'),image('before','Before image'),image('after','After image'),n('position','Initial split (%)',0,100,50),accent,rows([t('title','Feature title',140),t('text','Feature description',500),s('icon','Feature icon',['check','sparkle','bolt'],'check')],[],8)])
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
  return v.map(row=>{if(!row||typeof row!=='object'||Array.isArray(row))throw Error('Invalid reference row');const r={};for(const field of f.fields){const val=row[field.key]??(field.kind==='number'?field.defaults??0:field.kind==='color'?field.defaults??'#126de0':field.kind==='select'?field.defaults:'');r[field.key]=cleanField(field,val)}return r;});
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
const withUnit=(value,unit)=>unit&&/^[\$€£¥]$/u.test(unit)?unit+value:unit?value+' '+unit:value;
const compact=(v,lang)=>{try{return new Intl.NumberFormat(lang,{notation:'compact',maximumFractionDigits:1}).format(number(v))}catch{return fmt(v,lang)}};
const msg=(lang,key)=>({en:{data:'View data',empty:'Add data to display this component.',media:'Add before and after images.',position:'Reveal position',period:'Select period',reset:'Reset',value:'Value',previous:'Previous',label:'Label',orders:'Orders',source:'Source',share:'Share',score:'Score',max:'Maximum',image:'Image',trend:'Trend'},fa:{data:'مشاهده داده‌ها',empty:'برای نمایش این کامپوننت داده اضافه کنید.',media:'تصاویر قبل و بعد را اضافه کنید.',position:'موقعیت نمایش',period:'انتخاب دوره',reset:'بازنشانی',value:'مقدار',previous:'قبلی',label:'عنوان',orders:'سفارش‌ها',source:'منبع',share:'سهم',score:'امتیاز',max:'حداکثر',image:'تصویر',trend:'روند'},ar:{data:'عرض البيانات',empty:'أضف بيانات لعرض هذا المكوّن.',media:'أضف صور قبل وبعد.',position:'موضع الكشف',period:'اختر الفترة',reset:'إعادة ضبط',value:'القيمة',previous:'السابق',label:'العنوان',orders:'الطلبات',source:'المصدر',share:'الحصة',score:'النتيجة',max:'الحد الأقصى',image:'صورة',trend:'الاتجاه'}}[String(lang).split('-')[0]]||{data:'View data',empty:'Add data to display this component.',media:'Add before and after images.',position:'Reveal position',period:'Select period',reset:'Reset',value:'Value',previous:'Previous',label:'Label',orders:'Orders',source:'Source',share:'Share',score:'Score',max:'Maximum',image:'Image',trend:'Trend'})[key];
const safeToken=(c)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#126de0';
const chartColor=accent=>({blue:'#126de0',teal:'#108571',violet:'#7850cb',mono:'#7c8493'}[accent]||'#126de0');
const chartUID=b=>'ys-ref-'+String(b.id||'chart').replace(/[^a-zA-Z0-9-]/g,'');
const empty=(lang)=>'<p class="ys-ref-empty">'+E(msg(lang,'empty'))+'</p>';
const td=(v,lang)=>typeof v==='number'?E(fmt(v,lang)):E(v);
function dataTable(head,rows,lang){
 if(!rows.length)return '';
 return '<details class="ys-ref-data"><summary title="'+E(msg(lang,'data'))+'"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 7.3v3.8M8 4.7v.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg><span class="ys-ref-data-summary-label">'+E(msg(lang,'data'))+'</span></summary><div class="ys-ref-table-scroll" tabindex="0" role="region" aria-label="'+E(msg(lang,'data'))+'"><table><thead><tr>'+head.map(h=>'<th scope="col">'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+td(v,lang)+'</th>':'<td>'+td(v,lang)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';
}
function link(b,o){const url=o.safeURL?.(b.linkUrl,o.origin);return url&&b.linkText?'<a class="ys-ref-link" href="'+E(url)+'">'+E(b.linkText)+' <span aria-hidden="true">→</span></a>':'';}
function titleHTML(b,lang='en'){const info=/^refKpi|^refScoreGauge$|^refAnnualBars$|^refHeatmap$|^refDonut$/.test(b.type);return b.title?'<h3 class="ys-ref-title">'+E(b.title)+(info?'<button type="button" class="ys-ref-info-button" data-ref-info aria-expanded="false" aria-label="'+E(msg(lang,'data'))+'"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 7.3v3.8M8 4.7v.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg></button>':'')+'</h3>':'';}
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
 const data=b.rows||[],max=Math.max(1,...data.map(r=>r.value)),small=b.type==='refKpiConversion',w=small?100:64,h=58,step=w/Math.max(1,data.length),bw=Math.min(small?6:14,step*.72);
 return svgOpen('0 0 '+w+' '+h,b.title,'ys-ref-mini')+data.map((r,i)=>{
  const y=8+(h-16)*(1-r.value/max),height=Math.max(1,h-8-y),x=step*(i+.5)-bw/2,col=i===data.length-1?'var(--ys-ref-accent)':'var(--ys-ref-accent-soft)';
  return mark(r.label+' · '+fmt(r.value,lang),'<rect x="'+x+'" y="8" width="'+bw+'" height="'+(h-16)+'" rx="'+Math.min(8,bw/2)+'" fill="currentColor" opacity=".10"/><rect class="ys-ref-grow" x="'+x+'" y="'+y+'" width="'+bw+'" height="'+height+'" rx="'+Math.min(8,bw/2)+'" fill="'+col+'"/>');
 }).join('')+'</svg>';
}
function miniSpark(b,lang){
 const data=b.rows||[],max=Math.max(1,...data.map(r=>r.value)),min=Math.max(0,Math.min(...data.map(r=>r.value))*0.9),span=Math.max(1,max-min),points=data.map((r,i)=>[6+i*108/Math.max(1,data.length-1),57-46*(r.value-min)/span]),path=points.length?'M'+points.map(p=>p.join(' ')).join(' L'):'',last=points.at(-1),id=chartUID(b)+'-spark';
 return svgOpen('0 0 120 68',b.title,'ys-ref-mini')+'<defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--ys-ref-accent)" stop-opacity=".24"/><stop offset="1" stop-color="var(--ys-ref-accent)" stop-opacity="0"/></linearGradient></defs>'+(last?'<path d="'+path+' V63 H'+points[0][0]+'Z" fill="url(#'+id+')"/><path class="ys-ref-trace" pathLength="1" d="'+path+'" stroke="var(--ys-ref-accent)" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="4" fill="var(--ys-ref-accent)" stroke="var(--ys-ref-surface)" stroke-width="2"/>':'')+'</svg>';
}
function miniRing(b,lang){return svgOpen('0 0 80 80',b.title,'ys-ref-mini ys-ref-ring')+'<circle cx="40" cy="40" r="31" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="8"/><circle class="ys-ref-ring-trace" cx="40" cy="40" r="31" fill="none" stroke="var(--ys-ref-accent)" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="'+b.progress+' 100" transform="rotate(-90 40 40)"/><text x="40" y="45" text-anchor="middle" fill="currentColor" font-size="15" font-weight="650">'+E(fmt(b.progress,lang))+'%</text></svg>';}
function metric(b,o){const visual=b.type==='refKpiRing'?miniRing(b,o.lang):!(b.rows||[]).length?empty(o.lang):b.type==='refKpiSpark'?miniSpark(b,o.lang):miniBar(b,o.lang);
 return titleHTML(b,o.lang)+'<div class="ys-ref-kpi"><div><p class="ys-ref-value" data-ref-count>'+E(b.value)+'</p><div class="ys-ref-change">'+deltaHTML(b)+' <span>'+E(b.comparison)+'</span></div></div><div class="ys-ref-mini-wrap">'+visual+'</div></div>'+link(b,o)+(b.type==='refKpiRing'?dataTable([msg(o.lang,'label'),msg(o.lang,'value')],[[b.title,fmt(b.progress,o.lang)+'%']],o.lang):dataTable([msg(o.lang,'label'),msg(o.lang,'value')],(b.rows||[]).map(r=>[r.label,r.value]),o.lang));
}
function gauge(b,o){
 const x=160,y=157,r=118,ratio=pct(b.value,b.max),end=180+ratio*1.8,p=arc(x,y,r,end),id=chartUID(b)+'-gauge';
 const ticks=Array.from({length:31},(_,i)=>{let a=180+i*6,q=arc(x,y,137,a),z=arc(x,y,i%5===0?148:143,a);return '<path data-ref-gauge-tick="'+i+'" d="M'+q.join(' ')+'L'+z.join(' ')+'" stroke="currentColor" stroke-opacity="'+(i/30*100<=ratio?'.75':'.17')+'" stroke-width="2.7" stroke-linecap="round"/>';}).join('');
 return titleHTML(b,o.lang)+'<div class="ys-ref-dial" data-ref-gauge data-ref-gauge-value="'+b.value+'" data-ref-gauge-max="'+b.max+'">'+svgOpen('0 0 320 178',b.title,'ys-ref-gauge-svg')+'<defs><linearGradient id="'+id+'" x1="0" x2="1"><stop stop-color="var(--ys-ref-accent-soft)"/><stop offset="1" stop-color="var(--ys-ref-gauge-end,var(--ys-ref-accent))"/></linearGradient></defs>'+ticks+'<path d="'+arcPath(x,y,r,180,360)+'" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="22" stroke-linecap="round"/>'+(ratio?'<path data-ref-gauge-arc pathLength="100" stroke-dasharray="'+ratio+' 100" d="'+arcPath(x,y,r,180,360)+'" fill="none" stroke="url(#'+id+')" stroke-width="22" stroke-linecap="round"/>':'')+'<circle data-ref-gauge-knob cx="'+p[0]+'" cy="'+p[1]+'" r="13" fill="var(--ys-ref-surface)" stroke="currentColor" stroke-width="4"/><circle data-ref-gauge-knob cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="currentColor"/></svg><div class="ys-ref-gauge-center"><div><strong data-ref-gauge-number>'+E(fmt(b.value,o.lang))+'</strong>'+deltaHTML(b)+'</div><span>'+E(o.lang?.startsWith('fa')?'از':o.lang?.startsWith('ar')?'من':'of')+' '+E(fmt(b.max,o.lang))+' '+E(o.lang?.startsWith('fa')?'امتیاز':o.lang?.startsWith('ar')?'نقطة':'points')+'</span></div></div><div class="ys-ref-gauge-note"><strong>'+E(b.status)+'</strong><p>'+E(b.text)+'</p></div>'+link(b,o)+dataTable([msg(o.lang,'score'),msg(o.lang,'max')],[[b.value,b.max]],o.lang);
}
function periodNav(a,b,lang,reverse=false){const buttons='<button type="button" data-ref-period="0" aria-pressed="true">'+E(a)+'</button><button type="button" data-ref-period="1" aria-pressed="false">'+E(b)+'</button>';const reverseButtons='<button type="button" data-ref-period="1" aria-pressed="false">'+E(b)+'</button><button type="button" data-ref-period="0" aria-pressed="true">'+E(a)+'</button>';return '<div class="ys-ref-segments" role="group" aria-label="'+E(msg(lang,'period'))+'">'+(reverse?reverseButtons:buttons)+'</div>';}
const tooltip=(lang)=>'<output class="ys-ref-tooltip" data-ref-tooltip hidden aria-live="polite"></output>';
const tipAttr=(txt)=>' data-ref-point data-ref-tip="'+E(txt)+'" tabindex="0" role="button" aria-label="'+E(txt)+'"';
function annualPlot(b,prior,o){
 const rs=b.rows||[],lang=o.lang,n=rs.length;if(!n)return empty(lang);
 const rawMax=Math.max(1,...rs.map(r=>Math.max(r.value,r.prior))),scale=10**Math.floor(Math.log10(rawMax)),max=Math.ceil(rawMax*1.08/scale)*scale,left=46,right=830,top=18,bottom=217,step=(right-left)/n,barW=Math.min(32,step*.52),key=prior?'prior':'value',actual=prior?rs:rs.filter(r=>r.status!=='forecast'),mean=actual.length?actual.reduce((sum,r)=>sum+r[key],0)/actual.length:0,yv=v=>bottom-v/max*(bottom-top),id=chartUID(b)+'-hatch-'+Number(prior),avg=yv(mean),lastActual=Math.max(0,rs.findLastIndex(r=>r.status!=='forecast'));
 const axis=Array.from({length:5},(_,i)=>{const v=max*i/4,y=yv(v);return '<path d="M'+left+' '+y+'H'+right+'" stroke="currentColor" opacity=".19" stroke-dasharray="3 4"/><text x="'+(left-8)+'" y="'+(y+3)+'" font-size="11" text-anchor="end" fill="currentColor" opacity=".67">'+E(withUnit(compact(v,lang),b.unit))+'</text>';}).join('');
 return '<div class="ys-ref-plot ys-ref-annual-plot" data-ref-panel="'+Number(prior)+'"'+(prior?' hidden':'')+'>'+svgOpen('0 0 850 246',b.title)+'<defs><pattern id="'+id+'" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="var(--ys-ref-hatch-bg)"/><rect width="2" height="7" fill="var(--ys-ref-hatch)"/></pattern><linearGradient id="'+id+'-active" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--ys-ref-bar-top)"/><stop offset=".58" stop-color="var(--ys-ref-bar-active)"/><stop offset="1" stop-color="var(--ys-ref-bar-active)"/></linearGradient></defs>'+axis+'<path d="M'+left+' '+avg+'H'+right+'" stroke="currentColor" opacity=".48" stroke-dasharray="4 4"/><rect x="754" y="'+Math.max(0,avg-19)+'" width="79" height="19" rx="8" fill="var(--ys-ref-soft)"/><text x="794" y="'+Math.max(13,avg-6)+'" text-anchor="middle" font-size="10" font-weight="600" fill="currentColor">'+E((o.lang?.startsWith('fa')?'میانگین':o.lang?.startsWith('ar')?'متوسط':'avg')+' '+withUnit(compact(mean,lang),b.unit))+'</text>'+
 rs.map((r,i)=>{
  const x=left+step*(i+.5),y=yv(r[key]),h=Math.max(1,bottom-y),val=withUnit(fmt(r[key],lang),b.unit),tip=r.label+' · '+val+(prior?'':' · '+msg(lang,'orders')+' '+fmt(r.orders,lang)),selected=i===lastActual,forecast=!prior&&r.status==='forecast',change=r.prior?((r.value-r.prior)/r.prior*100):null;
  return '<g class="ys-ref-bar'+(selected?' is-selected':'')+(forecast?' ys-ref-forecast-bar':'')+'"'+tipAttr(tip)+' data-ref-tip-title="'+E(r.label+' '+(prior?b.previousYear:b.year))+'" data-ref-tip-value="'+E(val)+'" data-ref-tip-orders="'+E(prior?'':fmt(r.orders,lang))+'" data-ref-tip-change="'+E(prior||change===null?'':(change>=0?'+':'')+fmt(change,lang)+'%')+'"><title>'+E(tip)+'</title><rect class="ys-ref-grow" x="'+(x-barW/2)+'" y="'+y+'" width="'+barW+'" height="'+h+'" rx="'+Math.min(barW/2,h/2)+'" fill="url(#'+id+')"'+(forecast?' stroke="currentColor" stroke-opacity=".55" stroke-dasharray="3 3"':'')+'/><rect class="ys-ref-bar-active" x="'+(x-barW/2)+'" y="'+y+'" width="'+barW+'" height="'+h+'" rx="'+Math.min(barW/2,h/2)+'" fill="url(#'+id+'-active)"/><circle class="ys-ref-bar-point" cx="'+x+'" cy="'+(y+9)+'" r="5.6" fill="var(--ys-ref-surface)" stroke="currentColor" stroke-width="3"/><text x="'+x+'" y="236" font-size="'+(n>12?9:11)+'" text-anchor="middle" fill="currentColor">'+E(Array.from(r.label).slice(0,n>12?4:8).join(''))+'</text></g>';
 }).join('')+(()=>{const r=rs[lastActual],xx=left+step*(lastActual+.5),yy=yv(r[key]),hh=Math.max(1,bottom-yy);return '<g class="ys-ref-annual-lens" data-ref-lens pointer-events="none"><rect data-ref-lens-bar x="'+(xx-barW/2)+'" y="'+yy+'" width="'+barW+'" height="'+hh+'" rx="'+Math.min(barW/2,hh/2)+'" fill="url(#'+id+'-active)"/><circle data-ref-lens-dot cx="'+xx+'" cy="'+(yy+9)+'" r="5.6" fill="var(--ys-ref-surface)" stroke="currentColor" stroke-width="3"/></g>'})()+'</svg><output class="ys-ref-tooltip ys-ref-rich-tooltip" data-ref-tooltip hidden aria-live="polite"><strong data-ref-tooltip-title></strong><span><span>'+E(b.valueLabel||msg(lang,'value'))+'</span><b data-ref-tooltip-value></b></span><span data-ref-tooltip-orders-row><span>'+E(b.ordersLabel||msg(lang,'orders'))+'</span><b data-ref-tooltip-orders></b></span><span data-ref-tooltip-change-row><span>'+E(b.changeLabel||(o.lang?.startsWith('fa')?'تغییر':o.lang?.startsWith('ar')?'التغيير':'vs previous'))+'</span><b data-ref-tooltip-change></b></span></output></div>';
}
function annual(b,o){
 const rs=b.rows||[];
 return '<div class="ys-ref-heading-row"><div>'+titleHTML(b,o.lang)+(b.subtitle?'<p>'+E(b.subtitle)+'</p>':'')+'</div>'+periodNav(b.year,b.previousYear,o.lang,true)+'</div>'+annualPlot(b,false,o)+annualPlot(b,true,o)+dataTable([msg(o.lang,'label'),b.year,b.previousYear,msg(o.lang,'orders')],rs.map(r=>[r.label,r.value,r.prior,r.orders]),o.lang);
}
function heat(b,o){
 const rs=b.rows||[],lang=o.lang,max=Math.max(1,...rs.flatMap(r=>days.map(d=>r[d]))),colNames=days.map(d=>b[d+'Label']);
 if(!rs.length)return titleHTML(b,o.lang)+empty(lang);
 const legends=Array.from({length:5},(_,i)=>'<span class="ys-ref-heat-'+i+'"></span>').join('');
 return '<div class="ys-ref-heading-row">'+titleHTML(b,o.lang)+'<div class="ys-ref-heat-legend"><span>0</span>'+legends+'<span>'+E(compact(max,lang)+(b.unit?' '+b.unit:''))+'</span></div></div><div class="ys-ref-plot"><div class="ys-ref-table-scroll" tabindex="0" role="region" aria-label="'+E(b.title)+'"><table class="ys-ref-heatmap"><thead><tr><th scope="col"></th>'+colNames.map(v=>'<th scope="col">'+E(v)+'</th>').join('')+'</tr></thead><tbody>'+rs.map(r=>'<tr><th scope="row">'+E(r.label)+'</th>'+days.map((d,i)=>{const v=r[d],level=Math.min(4,Math.floor(v/max*5)),tip=r.label+' · '+colNames[i]+' · '+fmt(v,lang)+(b.unit?' '+b.unit:'');return '<td><button class="ys-ref-heat-cell ys-ref-heat-'+level+'" type="button" data-ref-point data-ref-tip="'+E(tip)+'" aria-label="'+E(tip)+'" title="'+E(tip)+'"><span class="ys-ref-sr">'+E(fmt(v,lang))+'</span></button></td>';}).join('')+'</tr>').join('')+'</tbody></table></div>'+tooltip(lang)+'</div>'+dataTable([msg(lang,'label'),...colNames],rs.map(r=>[r.label,...days.map(d=>r[d])]),lang);
}
function donut(b,o){
 const rs=b.rows||[],lang=o.lang,total=rs.reduce((s,r)=>s+r.value,0),selected=rs.reduce((best,r,i)=>r.value>(rs[best]?.value??-1)?i:best,0);let offset=0;
 if(!rs.length)return titleHTML(b,o.lang)+empty(lang);
 const arcs=rs.map((r,i)=>{const share=total?100*r.value/total:0,gap=share>1?Math.min(1.2,share*.1):0,at=offset;offset+=share;
 return '<circle class="ys-ref-donut-slice'+(i===selected?' is-selected':'')+'" data-ref-donut-slice="'+i+'" cx="90" cy="90" r="68" pathLength="100" stroke="'+safeToken(r.color)+'" stroke-width="23" stroke-dasharray="'+Math.max(0,share-gap)+' 100" stroke-dashoffset="'+(-at)+'" transform="rotate(-90 90 90)" fill="none"><title>'+E(r.label+' · '+fmt(r.value,lang))+'</title></circle>';}).join('');
 const rowsHTML=rs.map((r,i)=>{const share=total?r.value/total*100:0;return '<button class="ys-ref-donut-row" type="button" data-ref-donut="'+i+'" data-ref-label="'+E(r.label)+'" data-ref-share="'+E(fmt(Math.round(share),lang))+'%" aria-pressed="'+(i===selected)+'"><svg viewBox="0 0 12 12" aria-hidden="true"><rect width="12" height="12" rx="3" fill="'+safeToken(r.color)+'"/></svg><span>'+E(r.label)+'</span><strong>'+E(fmt(r.value,lang))+'</strong></button>'}).join('');
 return titleHTML(b,o.lang)+'<div class="ys-ref-donut-layout"><div><p class="ys-ref-value" data-ref-count>'+E(b.value||fmt(total,lang))+'</p><div class="ys-ref-change"><span>'+E(b.comparison)+'</span>'+deltaHTML(b)+'</div><div class="ys-ref-donut-list">'+rowsHTML+'</div></div>'+svgOpen('0 0 180 180',b.title,'ys-ref-donut-svg')+'<circle cx="90" cy="90" r="68" stroke="currentColor" stroke-opacity=".08" stroke-width="23" fill="none"/>'+arcs+'<text data-ref-donut-pct x="90" y="93" text-anchor="middle" font-size="26" font-weight="650" fill="currentColor">'+E(fmt(total?Math.round(rs[selected].value/total*100):0,lang))+'%</text><text data-ref-donut-name x="90" y="111" text-anchor="middle" font-size="10" fill="currentColor">'+E(Array.from(rs[selected].label).slice(0,14).join(''))+'</text></svg></div>'+dataTable([msg(lang,'source'),msg(lang,'value'),msg(lang,'share')],rs.map(r=>[r.label,r.value,(total?fmt(r.value/total*100,lang):'0')+'%']),lang);
}
function trendPlot(b,o,wave=false){
 const rs=b.rows||[],lang=o.lang;if(!rs.length)return empty(lang);
 const left=10,right=324,top=17,bottom=148,n=rs.length,rawMax=Math.max(1,...rs.flatMap(r=>wave?[r.desktop,r.mobile,r.priorDesktop,r.priorMobile,r.priorDesktop2,r.priorMobile2]:[r.value])),rawMin=wave?0:Math.min(...rs.map(r=>r.value)),domainMin=wave?0:Math.max(0,rawMin-(rawMax-rawMin)*.12),max=wave?rawMax:Math.max(domainMin+1,rawMax+(rawMax-domainMin)*.08),x=i=>left+i*(right-left)/Math.max(1,n-1),y=v=>bottom-(v-domainMin)/(max-domainMin)*(bottom-top),middle=80,waveY=(v,sign)=>middle+sign*v/max*67;
 let paths=[],coords=[];
 const uid=chartUID(b)+'-trend';
 if(wave){
  const defs='<defs><linearGradient id="'+uid+'-desktop"><stop stop-color="#20c8dc"/><stop offset="1" stop-color="#7850cb"/></linearGradient><linearGradient id="'+uid+'-mobile"><stop stop-color="#f0b547"/><stop offset="1" stop-color="#e879a2"/></linearGradient></defs>';
  paths.push(defs);
  const variants=[...(rs.some(r=>r.priorDesktop2)?[['priorDesktop2',-1,'desktop',.25]]:[]),...(rs.some(r=>r.priorMobile2)?[['priorMobile2',1,'mobile',.25]]:[]),['priorDesktop',-1,'desktop',.48],['priorMobile',1,'mobile',.48],['desktop',-1,'desktop',1],['mobile',1,'mobile',1]];
  for(const [key,sgn,c,alpha] of variants){const pts=rs.map((r,i)=>[x(i),waveY(r[key],sgn)]);paths.push('<path class="ys-ref-trace" pathLength="1" d="'+smoothPath(pts)+'" stroke="url(#'+uid+'-'+c+')" stroke-width="'+(alpha===1?3:2)+'" stroke-opacity="'+alpha+'" fill="none" stroke-linecap="round"/>');}
  coords=rs.map((r,i)=>({x:x(i),y:waveY(r.desktop,-1),y2:waveY(r.mobile,1),tip:r.label+' · '+b.desktopLabel+' '+fmt(r.desktop,lang)+' · '+b.mobileLabel+' '+fmt(r.mobile,lang)+' · '+b.priorLabel+' '+fmt(r.priorDesktop,lang)+' / '+fmt(r.priorMobile,lang)}));
 }else{
  const pts=rs.map((r,i)=>[x(i),y(r.value)]),path=smoothPath(pts);
  paths.push('<defs><linearGradient id="'+uid+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--ys-ref-accent)" stop-opacity=".16"/><stop offset="1" stop-color="var(--ys-ref-accent)" stop-opacity="0"/></linearGradient></defs><path d="'+path+' V'+bottom+'H'+left+'Z" fill="url(#'+uid+')"/><path class="ys-ref-trace" pathLength="1" d="'+path+'" stroke="var(--ys-ref-accent)" stroke-width="3" stroke-linecap="round" fill="none"/>');
  coords=rs.map((r,i)=>({x:x(i),y:y(r.value),tip:r.label+' · '+fmt(r.value,lang)+(b.unit?' '+b.unit:'')}));
 }
 const last=coords.at(-1),tickRaw=(max-domainMin)/4,tickScale=10**Math.floor(Math.log10(Math.max(tickRaw,1e-9))),tickStep=([1,2,5,10].find(v=>v*tickScale>=tickRaw*.85)||10)*tickScale,ticks=[];for(let v=Math.floor(max/tickStep)*tickStep;v>=domainMin&&ticks.length<9;v-=tickStep)ticks.push(v);const grid=wave?'<path d="M'+left+' '+middle+'H'+right+'" stroke="currentColor" opacity=".16"/>'+Array.from({length:9},(_,i)=>{const yy=top+i*(bottom-top)/8;return '<path d="M2 '+yy+'h5 M'+(right+6)+' '+yy+'h5" stroke="currentColor" opacity=".36"/>';}).join(''):ticks.map(v=>{const yy=y(v);return '<path d="M'+left+' '+yy+'H'+right+'" stroke="currentColor" opacity=".12"/><text x="332" y="'+(yy+4)+'" font-size="9" fill="currentColor" opacity=".7">'+E(compact(v,lang))+'</text>'}).join('');
 return '<div class="ys-ref-trend-plot" data-ref-scrub data-ref-data="'+E(JSON.stringify(coords))+'">'+(!wave?'<span class="ys-ref-period-caption">'+E(b.periodLabel)+'</span>':'')+(wave?svgOpen('0 0 368 165',b.title).replace(' direction="ltr"',' preserveAspectRatio="none" direction="ltr"'):svgOpen('0 0 368 165',b.title))+grid+paths.join('')+'<line class="ys-ref-scrub-guide" data-ref-guide x1="'+last.x+'" x2="'+last.x+'" y1="'+top+'" y2="'+bottom+'" stroke="currentColor" opacity=".30"/><circle data-ref-dot cx="'+last.x+'" cy="'+last.y+'" r="4.5" fill="var(--ys-ref-accent)" stroke="var(--ys-ref-surface)" stroke-width="2"/>'+(wave?'<circle data-ref-dot2 cx="'+last.x+'" cy="'+last.y2+'" r="4.5" fill="#e879a2" stroke="var(--ys-ref-surface)" stroke-width="2"/>':'')+'</svg><input class="ys-ref-scrub-range" data-ref-scrub-input type="range" min="0" max="'+(n-1)+'" step="1" value="'+(n-1)+'" aria-label="'+E(msg(lang,'trend'))+'" aria-valuetext="'+E(last.tip)+'">'+tooltip(lang)+'</div>';
}
function trend(b,o,wave=false){
 const legend=wave?'<div class="ys-ref-wave-legend"><span><i class="ys-ref-wave-desktop"></i>'+E(b.desktopLabel)+'</span><span><i class="ys-ref-wave-mobile"></i>'+E(b.mobileLabel)+'</span><span><i></i>'+E(b.priorLabel)+'</span></div>':'';
 const rs=b.rows||[];
 return '<div class="ys-ref-trend-layout"><div>'+titleHTML(b,o.lang)+'<div class="ys-ref-change"><p class="ys-ref-value" data-ref-count>'+E(b.value)+'</p>'+deltaHTML(b)+'</div><p>'+E(b.text)+'</p>'+legend+'</div>'+trendPlot(b,o,wave)+'</div>'+dataTable(wave?[msg(o.lang,'label'),b.desktopLabel,b.mobileLabel,b.priorLabel+' '+b.desktopLabel,b.priorLabel+' '+b.mobileLabel]:[msg(o.lang,'label'),msg(o.lang,'value')],rs.map(r=>wave?[r.label,r.desktop,r.mobile,r.priorDesktop,r.priorMobile]:[r.label,r.value]),o.lang);
}
// Original clean-room squarified treemap. Rows are ordered by value, packed
// against the shorter side using a worst-aspect-ratio score. Stable tile ids
// permit actual geometry transitions when the editor changes periods.
function treeLayout(rows,key){
 const W=670,H=340,out=Array.from({length:rows.length},()=>[0,0,0,0]),items=rows.map((r,i)=>({i,val:Math.max(0,r[key])})).filter(x=>x.val>0).sort((a,b)=>b.val-a.val||a.i-b.i);
 const total=items.reduce((sum,x)=>sum+x.val,0);if(!total)return out;
 items.forEach(x=>x.area=x.val/total*W*H);
 let x=0,y=0,w=W,h=H,group=[];
 const score=(r,side)=>{const sum=r.reduce((a,b)=>a+b.area,0),min=Math.min(...r.map(x=>x.area)),max=Math.max(...r.map(x=>x.area));return !sum||!side||!min?Infinity:Math.max(side*side*max/(sum*sum),sum*sum/(side*side*min));};
 function place(r){
  const area=r.reduce((a,b)=>a+b.area,0),vertical=w>=h,span=vertical?h:w,thick=area/span;
  let cursor=vertical?y:x;
  for(const item of r){const len=item.area/thick,xx=vertical?x:cursor,yy=vertical?cursor:y,ww=vertical?thick:len,hh=vertical?len:thick;out[item.i]=[xx+3,yy+3,Math.max(0,ww-6),Math.max(0,hh-6)];cursor+=len;}
  if(vertical){x+=thick;w=Math.max(0,w-thick)}else{y+=thick;h=Math.max(0,h-thick)}
 }
 while(items.length){const item=items[0],side=Math.min(w,h);if(!group.length||score([...group,item],side)<=score(group,side)){group.push(items.shift());}else{place(group);group=[];}}
 if(group.length)place(group);return out;
}
const luminance=c=>{const a=c.match(/[a-f0-9]{2}/gi).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return a[0]*.2126+a[1]*.7152+a[2]*.0722};
function visibleSummaryTable(head,rows,lang,hideHead=false){
 if(!rows.length)return '';
 return '<div class="ys-ref-reference-summary'+(hideHead?' ys-ref-summary-no-head':'')+'" role="region" aria-label="'+E(msg(lang,'data'))+'" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+td(v,lang)+'</th>':'<td>'+td(v,lang)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function treeMap(b,o){
 const rs=b.rows||[],lang=o.lang,keys=['weekly','monthly','yearly'];if(!rs.length)return titleHTML(b,o.lang)+empty(lang);
 const layouts=keys.map(k=>treeLayout(rs,k)),totals=keys.map(k=>rs.reduce((s,r)=>s+r[k],0)),labels=[b.weeklyLabel,b.monthlyLabel,b.yearlyLabel],values=[b.weeklyValue,b.monthlyValue,b.yearlyValue],changes=[b.weeklyDelta,b.monthlyDelta,b.yearlyDelta],context=[b.weeklyComparison,b.monthlyComparison,b.yearlyComparison];
 const selectors='<div class="ys-ref-tree-periods" role="group" aria-label="'+E(msg(lang,'period'))+'">'+keys.map((k,i)=>'<button type="button" data-ref-tree-period="'+i+'" aria-pressed="'+(i===0)+'"><span>'+E(labels[i])+'</span><div><strong data-ref-count>'+E(values[i]||fmt(totals[i],lang))+'</strong>'+(changes[i]?'<b class="ys-ref-delta ys-ref-delta-up">'+E(changes[i])+'</b>':'')+'</div>'+(context[i]?'<small>'+E(context[i])+'</small>':'')+'</button>').join('')+'</div>';
 const cats=[...new Map(rs.map(r=>[r.category,r.color])).entries()].filter(x=>x[0]);
 return '<div class="ys-ref-heading-row">'+titleHTML(b,o.lang)+'<div class="ys-ref-tree-legend">'+cats.map(([label,col])=>'<span><svg viewBox="0 0 12 12" aria-hidden="true"><rect width="12" height="12" rx="2" fill="'+safeToken(col)+'"/></svg>'+E(label)+'</span>').join('')+'</div></div>'+selectors+svgOpen('0 0 670 340',b.title,'ys-ref-tree-svg')+rs.map((r,i)=>{
  const [x,y,w,h]=layouts[0][i],col=safeToken(r.color),fg=luminance(col)>.32?'#121821':'#fff',data=layouts.map((layout,j)=>({rect:layout[i],value:fmt(r[keys[j]],lang),share:totals[j]?fmt(r[keys[j]]/totals[j]*100,lang)+'%':'0%',tip:r.label+' · '+labels[j]+' · '+fmt(r[keys[j]],lang)})),size=Math.min(28,Math.max(14,w/4.7)),pillW=Math.min(52,Math.max(34,data[0].share.length*6+10)),pillX=w-pillW-9,py=Math.max(14,h-30),labelVisible=w>=80&&h>=38,shareVisible=w>=110&&h>=68;
  return '<g class="ys-ref-tree-tile" transform="translate('+x+' '+y+')" data-ref-tree-tile data-ref-tree-name="'+E(r.label)+'" data-ref-tree-layout="'+E(JSON.stringify(data))+'" tabindex="0" role="img" aria-label="'+E(data[0].tip)+'"><title>'+E(data[0].tip)+'</title><rect data-ref-tree-rect width="'+w+'" height="'+h+'" rx="'+Math.min(14,w/4,h/4)+'" fill="'+col+'"/><g data-ref-tree-icon'+(labelVisible?'':' visibility="hidden"')+'><rect x="11" y="12" width="12" height="12" rx="4" fill="'+fg+'" opacity=".88"/><path d="M17 14.3l1.2 2.4 2.5 1.3-2.5 1.3-1.2 2.4-1.3-2.4-2.4-1.3 2.4-1.3z" fill="'+col+'"/></g><text data-ref-tree-label x="29" y="22" font-size="10" font-weight="650" fill="'+fg+'"'+(labelVisible?'':' visibility="hidden"')+'>'+E(Array.from(r.label.toUpperCase()).slice(0,Math.max(3,Math.floor((w-35)/6))).join(''))+'</text><text data-ref-tree-value x="12" y="'+Math.max(26,h-13)+'" font-size="'+size+'" font-weight="550" fill="'+fg+'"'+(w<55||h<54?' visibility="hidden"':'')+'>'+E(data[0].value)+'</text><rect data-ref-tree-pill x="'+Math.max(0,pillX)+'" y="'+py+'" width="'+pillW+'" height="21" rx="9" fill="#141820" opacity=".86"'+(shareVisible?'':' visibility="hidden"')+'/><text data-ref-tree-share x="'+Math.max(12,pillX+pillW/2)+'" y="'+(py+14)+'" text-anchor="middle" font-size="10" fill="#fff"'+(shareVisible?'':' visibility="hidden"')+'>'+E(data[0].share)+'</text></g>';
 }).join('')+'</svg>'+visibleSummaryTable([b.tableLabel,...labels],(b.tableRows||[]).map(r=>[r.label,...[r.weekly,r.monthly,r.yearly].map(v=>withUnit(fmt(v,lang),b.tableUnit))]),lang)+dataTable([msg(lang,'label'),...labels],rs.map(r=>[r.label,r.weekly,r.monthly,r.yearly]),lang);
}
function radarPlot(b,o,prior){
 const rs=b.rows||[],lang=o.lang,n=rs.length;if(!n)return empty(lang);
 const cx=180,cy=168,r=119,max=Math.max(1,...rs.flatMap(x=>[x.value,x.prior])),key=prior?'prior':'value',angle=i=>-90+i*360/n,pts=rs.map((x,i)=>arc(cx,cy,r*x[key]/max,angle(i)));
 const grid=Array.from({length:4},(_,i)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*(i+1)/4)+'" fill="none" stroke="currentColor" opacity=".16"/>').join('');
 const spokes=rs.map((p,i)=>{const a=angle(i),v=arc(cx,cy,r,a),t=arc(cx,cy,r+18,a);return '<path d="M'+cx+' '+cy+'L'+v.join(' ')+'" stroke="currentColor" opacity=".15"/><text x="'+t[0]+'" y="'+(t[1]+3)+'" text-anchor="middle" font-size="'+(n>12?8:10)+'" fill="currentColor" opacity=".74"><title>'+E(p.label)+'</title>'+E(Array.from(p.label).slice(0,n>12?4:10).join(''))+'</text>';}).join('');
 return '<div data-ref-panel="'+Number(prior)+'"'+(prior?' hidden':'')+'>'+svgOpen('0 0 360 336',b.title,'ys-ref-radar-svg')+grid+spokes+'<path data-ref-radar-path data-ref-radar-d="'+E(smoothPath(pts,true))+'" class="ys-ref-trace" pathLength="1" d="'+smoothPath(pts,true)+'" stroke="var(--ys-ref-accent)" stroke-width="3.2" stroke-linecap="round" fill="none"/>'+pts.map((p,i)=>mark(rs[i].label+' · '+fmt(rs[i][key],lang),'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="var(--ys-ref-accent)" opacity="0" class="ys-ref-radar-dot"/>')).join('')+'<circle cx="'+cx+'" cy="'+cy+'" r="22" fill="var(--ys-ref-surface)" stroke="currentColor" stroke-opacity=".15"/><path d="M170 168l10-6 10 6-10 6zM180 162v12M170 168l10 0 10 0" fill="none" stroke="currentColor" stroke-opacity=".65" stroke-width="1.5"/></svg><div class="ys-ref-radar-summary"><div><span>'+E(b.averageLabel)+'</span><strong data-ref-count>'+E(prior?b.priorAverage:b.average)+'</strong><small><b class="ys-ref-delta ys-ref-delta-up">'+E(prior?b.priorAverageDelta:b.averageDelta)+'</b> '+E(prior?b.priorAverageContext:b.averageContext)+'</small></div><div><span>'+E(b.totalLabel)+'</span><strong data-ref-count>'+E(prior?b.priorTotal:b.total)+'</strong><small><b class="ys-ref-delta ys-ref-delta-up">'+E(prior?b.priorTotalDelta:b.totalDelta)+'</b> '+E(prior?b.priorTotalContext:b.totalContext)+'</small></div></div>'+visibleSummaryTable(['',prior?b.previousYear:b.year],(b.tableRows||[]).map(r=>[r.label,prior?r.prior:r.value]),lang,true)+'</div>';
}
function radar(b,o){return '<div class="ys-ref-heading-row">'+titleHTML(b,o.lang)+periodNav(b.year,b.previousYear,o.lang)+'</div>'+radarPlot(b,o,false)+radarPlot(b,o,true)+dataTable([msg(o.lang,'label'),b.year,b.previousYear],(b.rows||[]).map(r=>[r.label,r.value,r.prior]),o.lang);}
function media(b,o,cls=''){
 const url=b?.url?o.safeURL?.(b.url,o.origin,true,o.previewMediaOrigin):'';
 return url?'<img class="'+E(cls)+'" src="'+E(url)+'" alt="'+E(b.alt||'')+'" decoding="async" loading="lazy">':'';
}
function compare(b,o){
 const head=[b.featureHeading,b.headingA,b.headingB,b.meaningHeading],icons=[null,b.iconA,b.iconB,null],lang=o.lang;
 return '<div class="ys-ref-compare-intro">'+titleHTML(b,o.lang)+(b.text?'<p>'+E(b.text)+'</p>':'')+'</div><div class="ys-ref-table-scroll" role="region" aria-label="'+E(b.title||msg(lang,'data'))+'" tabindex="0"><table class="ys-ref-compare-table"><thead><tr>'+head.map((h,i)=>'<th scope="col">'+(icons[i]?(media(icons[i],o,'ys-ref-compare-icon')||'<span class="ys-ref-compare-neutral-icon" aria-hidden="true">'+(i===1?'A':'B')+'</span>'):'')+E(h)+'</th>').join('')+'</tr></thead><tbody>'+(b.rows||[]).map(r=>'<tr><th scope="row">'+E(r.feature)+'</th><td>'+E(r.a)+'</td><td>'+E(r.b)+'</td><td>'+E(r.meaning)+'</td></tr>').join('')+'</tbody></table></div>'+((b.rows||[]).length?'':empty(lang));
}
function reveal(b,o){
 const lang=o.lang,before=media(b.before,o,'ys-ref-reveal-before'),after=media(b.after,o,'ys-ref-reveal-after'),pos=b.position;
 const icons={check:'M4 10l4 4 8-8',sparkle:'M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6zM17 2v4M15 4h4',bolt:'M11 2L4 11h5l-1 7 8-10h-5z'};const cards=(b.rows||[]).map(r=>'<div class="ys-ref-reveal-feature"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="'+icons[r.icon||'check']+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><div><strong>'+E(r.title)+'</strong><p>'+E(r.text)+'</p></div></div>').join('');
 return '<div class="ys-ref-reveal-layout"><div>'+(b.badge?'<span class="ys-ref-badge">'+E(b.badge)+'</span>':'')+titleHTML(b,o.lang)+'<p>'+E(b.text)+'</p><div class="ys-ref-reveal-features">'+cards+'</div></div><figure class="ys-ref-reveal-figure">'+(before&&after?'<div class="ys-ref-reveal-window" data-ref-reveal data-ref-position="'+pos+'">'+after+before+'<span class="ys-ref-reveal-before-label">'+E(b.beforeLabel)+'</span><span class="ys-ref-reveal-after-label">'+E(b.afterLabel)+'</span><div class="ys-ref-reveal-divider" aria-hidden="true"><span><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="6" r="1"/><circle cx="12" cy="6" r="1"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="10" r="1"/><circle cx="8" cy="14" r="1"/><circle cx="12" cy="14" r="1"/></svg></span></div><input data-ref-reveal-input class="ys-ref-reveal-input" type="range" min="0" max="100" step="1" value="'+pos+'" aria-label="'+E(msg(lang,'position'))+'" aria-valuetext="'+pos+'%"></div>':'<div class="ys-ref-reveal-placeholder">'+E(msg(lang,'media'))+'</div>')+((b.before?.caption||b.after?.caption)?'<figcaption>'+E([b.before?.caption,b.after?.caption].filter(Boolean).join(' · '))+'</figcaption>':'')+'</figure></div>';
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
 const animateNumber=(el,fromText='',duration=1100,delay=0)=>{
  const final=el.textContent||'',m=/^([^\d-]*)(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)([^\d]*)$/.exec(final);
  if(!m)return;const value=Number(m[2].replace(/,/g,'')),digits=(m[2].split('.')[1]||'').length;
  if(!Number.isFinite(value)||Math.abs(value)>1e12||digits>6)return;
  const formatter=new Intl.NumberFormat('en-US',{useGrouping:m[2].includes(','),minimumFractionDigits:digits,maximumFractionDigits:digits});
  const prior=/^([^\d-]*)(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)([^\d]*)$/.exec(fromText),from=prior?Number(prior[2].replace(/,/g,'')):0;let start=null;const job=(el._ysCountJob||0)+1;el._ysCountJob=job;set(el,'aria-label',final);
  const tick=time=>{if(el._ysCountJob!==job)return;if(start===null)start=time+delay;const p=clamp((time-start)/duration,0,1),e=1-(1-p)**3;
   el.textContent=p===1?final:m[1]+formatter.format(from+(value-from)*e)+m[3];
   if(p<1)requestAnimationFrame(tick);
  };requestAnimationFrame(tick);
 };
 const animateGauge=block=>{
  const dial=qs(block,'[data-ref-gauge]');if(!dial)return;const score=Number(dial.dataset.refGaugeValue),max=Number(dial.dataset.refGaugeMax),arc=qs(dial,'[data-ref-gauge-arc]'),knobs=all(dial,'[data-ref-gauge-knob]'),ticks=all(dial,'[data-ref-gauge-tick]'),label=qs(dial,'[data-ref-gauge-number]');
  if(!Number.isFinite(score)||!Number.isFinite(max)||max<=0||!label)return;const final=label.textContent,ratio=clamp(score/max,0,1);
  let start=null;set(label,'aria-label',final);let locale=label.closest('[lang]')?.lang||'en';const formatter=new Intl.NumberFormat(locale,{maximumFractionDigits:0});
  const tick=time=>{if(start===null)start=time+450;const p=clamp((time-start)/1700,0,1),ease=p<.5?4*p*p*p:1-(-2*p+2)**3/2,v=ratio*ease,a=Math.PI+v*Math.PI;set(arc,'stroke-dasharray',(v*100)+' 100');for(const knob of knobs){set(knob,'cx',160+118*Math.cos(a));set(knob,'cy',157+118*Math.sin(a))}ticks.forEach((t,i)=>set(t,'stroke-opacity',v>.005&&i/Math.max(1,ticks.length-1)<=v?'.75':'.17'));label.textContent=p===1?final:formatter.format(Math.round(score*ease));if(p<1)requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
 };
 const pathNumbers=s=>s.match(/-?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)?.map(Number)||[];
 const morph=(el,from,to,allowed)=>{
  const a=pathNumbers(from),b=pathNumbers(to);
  if(!allowed||!a.length||a.length!==b.length||a.some(x=>!Number.isFinite(x))||b.some(x=>!Number.isFinite(x))){set(el,'d',to);return;}
  let start=null;const job=(el._ysRadarJob||0)+1;el._ysRadarJob=job;
  const tick=time=>{if(el._ysRadarJob!==job)return;if(start===null)start=time;const p=clamp((time-start)/900,0,1),e=p*p*(3-2*p);let i=0;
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
  const rich=qs(out,'[data-ref-tooltip-title]');if(rich){rich.textContent=point.dataset.refTipTitle||txt;const val=qs(out,'[data-ref-tooltip-value]'),orders=qs(out,'[data-ref-tooltip-orders]'),change=qs(out,'[data-ref-tooltip-change]');if(val)val.textContent=point.dataset.refTipValue||'';if(orders)orders.textContent=point.dataset.refTipOrders||'';if(change)change.textContent=point.dataset.refTipChange||'';const or=qs(out,'[data-ref-tooltip-orders-row]'),cr=qs(out,'[data-ref-tooltip-change-row]');if(or)or.hidden=!point.dataset.refTipOrders;if(cr)cr.hidden=!point.dataset.refTipChange;}else out.textContent=txt;out.hidden=!show;
  if(!show)return;
  const r=plot.getBoundingClientRect(),p=point.getBoundingClientRect();
  const x=clamp(p.left+p.width/2-r.left,10,r.width-10),y=clamp(p.top-r.top,24,r.height-8);
  out.style.setProperty('--ys-tip-x',x+'px');out.style.setProperty('--ys-tip-y',y+'px');
 };
 for(const block of blocks){
  if(block.dataset.refMounted==='1')continue;
  block.dataset.refMounted='1';
  const info=qs(block,'[data-ref-info]'),detail=qs(block,'.ys-ref-data');if(info){if(!detail){info.disabled=true;set(info,'aria-disabled','true')}else{info.addEventListener('click',()=>{detail.open=!detail.open;set(info,'aria-expanded',detail.open)});detail.addEventListener('toggle',()=>set(info,'aria-expanded',detail.open));}}

  const periods=all(block,'[data-ref-period]');
  const panels=all(block,'[data-ref-panel]');
  let activePeriod=0;
  const showPeriod=index=>{
   const from=qs(panels[activePeriod]||block,'[data-ref-radar-path]')?.getAttribute('d');
   periods.forEach(btn=>set(btn,'aria-pressed',Number(btn.dataset.refPeriod)===index));panels.forEach((p,i)=>{p.hidden=i!==index});
   const target=qs(panels[index]||block,'[data-ref-radar-path]');
   if(target){const to=target.dataset.refRadarD;if(to){if(index!==activePeriod&&from)morph(target,from,to,motion);else set(target,'d',to);}}
   activePeriod=index;
  };
  periods.forEach(btn=>btn.addEventListener('click',()=>showPeriod(Number(btn.dataset.refPeriod))));
  if(periods.length)showPeriod(0);
  for(const plot of all(block,'.ys-ref-plot')){
   const points=all(plot,'[data-ref-point]'),initial=plot.classList.contains('ys-ref-annual-plot')?points.find(p=>p.classList.contains('is-selected')):null;
   let pinned=initial;
   const lens=qs(plot,'[data-ref-lens-bar]'),lensDot=qs(plot,'[data-ref-lens-dot]');
   const choose=(p)=>{
    points.forEach(x=>{x.classList.toggle('is-selected',x===p);if(initial)set(x,'aria-pressed',x===p)});
    const geom=qs(p,'.ys-ref-bar-active');
    if(lens&&geom){for(const k of ['x','y','width','height','rx'])lens.style.setProperty(k,Number(geom.getAttribute(k))+'px');if(lensDot){lensDot.style.setProperty('cx',(Number(geom.getAttribute('x'))+Number(geom.getAttribute('width'))/2)+'px');lensDot.style.setProperty('cy',(Number(geom.getAttribute('y'))+9)+'px')}}
    showTip(p,plot,p.dataset.refTip||'');
   };
   points.forEach((point,i)=>{
    point.addEventListener('pointerenter',()=>choose(point));
    point.addEventListener('focus',()=>choose(point));
    point.addEventListener('click',()=>{if(initial)pinned=point;choose(point)});
    point.addEventListener('keydown',e=>{
     activateKey(e,()=>{if(initial)pinned=point;choose(point)});
     if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(e.key)){
      e.preventDefault();const ix=e.key==='Home'?0:e.key==='End'?points.length-1:clamp(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1),0,points.length-1);if(initial)pinned=points[ix];points[ix]?.focus();
     }
     if(e.key==='Escape'){const out=qs(plot,'[data-ref-tooltip]');if(out)out.hidden=true;}
    });
   });
   if(initial)plot.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;let nearest=null,dist=Infinity;for(const point of points){const r=point.getBoundingClientRect(),d=Math.abs(e.clientX-r.left-r.width/2);if(d<dist){dist=d;nearest=point}}if(nearest&&!nearest.classList.contains('is-selected'))choose(nearest);});
   plot.addEventListener('pointerleave',()=>{if(pinned&&!plot.hidden&&plot.getBoundingClientRect().width>480)choose(pinned);else{const out=qs(plot,'[data-ref-tooltip]');if(out)out.hidden=true}});
   plot.addEventListener('focusout',e=>{if(!plot.contains(e.relatedTarget)){if(pinned&&!plot.hidden&&plot.getBoundingClientRect().width>480)choose(pinned);else{const out=qs(plot,'[data-ref-tooltip]');if(out)out.hidden=true}}});
   if(pinned&&!plot.hidden&&plot.getBoundingClientRect().width>480)choose(pinned);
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
    const [x,y,w,h]=item.rect,rect=qs(tile,'[data-ref-tree-rect]'),label=qs(tile,'[data-ref-tree-label]'),value=qs(tile,'[data-ref-tree-value]'),share=qs(tile,'[data-ref-tree-share]'),title=qs(tile,'title'),icon=qs(tile,'[data-ref-tree-icon]'),pill=qs(tile,'[data-ref-tree-pill]'),pw=Math.min(52,Math.max(34,item.share.length*6+10)),px=Math.max(0,w-pw-9),py=Math.max(14,h-30),labelVisible=w>=80&&h>=38,shareVisible=w>=110&&h>=68;
    tile.style.setProperty('transform','translate('+x+'px,'+y+'px)');
    if(rect){rect.style.setProperty('width',w+'px');rect.style.setProperty('height',h+'px');rect.style.setProperty('rx',Math.min(14,w/4,h/4)+'px');}
    if(label){label.textContent=Array.from((tile.dataset.refTreeName||'').toUpperCase()).slice(0,Math.max(3,Math.floor((w-35)/6))).join('');set(label,'visibility',labelVisible?'visible':'hidden')}
    if(value){const prior=value.textContent;value.textContent=item.value;if(motion&&prior!==item.value&&w>=55&&h>=54)animateNumber(value,prior,900,0);set(value,'y',Math.max(26,h-13));set(value,'font-size',Math.min(28,Math.max(14,w/4.7)));set(value,'visibility',w<55||h<54?'hidden':'visible')}
    if(icon)set(icon,'visibility',labelVisible?'visible':'hidden');if(pill){set(pill,'x',px);set(pill,'y',py);set(pill,'width',pw);set(pill,'visibility',shareVisible?'visible':'hidden')}if(share){share.textContent=item.share;set(share,'x',Math.max(12,px+pw/2));set(share,'y',py+14);set(share,'visibility',shareVisible?'visible':'hidden')}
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
    for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('ys-ref-visible');for(const el of all(entry.target,'[data-ref-count]'))if(!el.closest('[hidden]'))animateNumber(el,'',entry.target.dataset.refType?.startsWith('refKpi')?1300:1100,entry.target.dataset.refType?.startsWith('refKpi')?450:0);animateGauge(entry.target);obs.disconnect();}
   },{threshold:.12});
   obs.observe(block);
  }else if(motion){for(const el of all(block,'[data-ref-count]'))if(!el.closest('[hidden]'))animateNumber(el,'',block.dataset.refType?.startsWith('refKpi')?1300:1100,block.dataset.refType?.startsWith('refKpi')?450:0);animateGauge(block);}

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
 for(const rowDesc of desc.inspector.filter(f=>f.kind==='rows')){
 if(b[rowDesc.key]?.length){
  const cols=rowDesc.fields.map(f=>f.key),headers=rowDesc.fields.map(f=>md(f.label));
  out.push('| '+headers.join(' | ')+' |\n| '+headers.map(()=> '---').join(' | ')+' |\n'+b[rowDesc.key].map(r=>'| '+cols.map(k=>md(r[k])).join(' | ')+' |').join('\n'));
 }}
 if(b.linkText&&b.linkUrl){const href=validateURL(b.linkUrl);if(href)out.push('['+md(b.linkText)+']('+href.replace(/[()]/g,ch=>encodeURIComponent(ch))+')')}
 return out.filter(Boolean).join('\n\n');
}
