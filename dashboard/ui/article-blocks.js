import {DATA_REFERENCE_TYPES,normalizeDataReference,renderDataReference,mountDataReference,markdownDataReference} from './article-reference-data.js';
import {EDITORIAL_REFERENCE_TYPES,normalizeEditorialReference,renderEditorialReference,mountEditorialReference,markdownEditorialReference} from './article-reference-editorial.js';
import {PROCESS_REFERENCE_TYPES,normalizeProcessReference,renderProcessReference,mountProcessReference,markdownProcessReference} from './article-reference-process.js';
export {mountDataReference,mountEditorialReference,mountProcessReference};
export const REFERENCE_TYPES=Object.freeze({...DATA_REFERENCE_TYPES,...EDITORIAL_REFERENCE_TYPES,...PROCESS_REFERENCE_TYPES});
const owns=(defs,type)=>Object.prototype.hasOwnProperty.call(defs,type);
// Use descriptors as the single source of truth for nested image validation/release.
// Return the actual image objects, not a shallow list of strings.
export function referenceBlockImages(block){
 const def=REFERENCE_TYPES[block?.type];if(!def)return [];
 const images=[];
 function visit(value,fields){if(!value||typeof value!=='object')return;
  for(const field of fields??[]){
   const item=value[field.key];
   if(field.kind==='image'&&item&&typeof item==='object'&&!Array.isArray(item))images.push(item);
   if(field.kind==='rows'&&Array.isArray(item))for(const row of item)visit(row,field.fields);
  }
 }
 visit(block,def.inspector);return images;
}
export function referenceHasContent(block){const def=Object.prototype.hasOwnProperty.call(REFERENCE_TYPES,block?.type)&&REFERENCE_TYPES[block.type];if(!def)return false;return def.fields.some(key=>typeof block[key]==='string'&&block[key].trim())||def.inspector.some(field=>field.kind==='rows'&&Array.isArray(block[field.key])&&block[field.key].length||field.kind==='number'&&Number.isFinite(block[field.key]))||referenceBlockImages(block).some(image=>image.url);}
export function mountReferenceInteractions(root,options={}){mountDataReference(root,options);mountEditorialReference(root,options);mountProcessReference(root,options);}
// Draft-only v1 registry shared by the dashboard and CMS validator.
export const BLOCK_TYPES = Object.freeze({
 text:{label:'Text and headings',fields:['text']}, image:{label:'Image',fields:['url','alt','caption']},
 callout:{label:'Callout',fields:['title','text']}, quote:{label:'Quote',fields:['text','caption']},
 code:{label:'Code',fields:['text']}, table:{label:'Table',fields:['text']},
 chart:{label:'Chart',fields:['title','text']}, diagram:{label:'Diagram',fields:['title','text']},
 metric:{label:'Key number',fields:['title','text']}, beforeAfter:{label:'Before and after',fields:['title','text']},
 toc:{label:'Table of contents',fields:['title']}, steps:{label:'Steps',fields:['title','text']},
 faq:{label:'Questions and answers',fields:['title','text']}, sources:{label:'Sources',fields:['title','text']},
 cta:{label:'Call to action',fields:['title','text','url']},
 calculator:{label:'Calculator',fields:['title','text']},
 annotation:{label:'Annotated image',fields:['title','url','alt','caption']},
 gallery:{label:'Inline image gallery',fields:['title']},
 tabs:{label:'Content tabs',fields:['title']},
 architecture:{label:'Specialist diagram',fields:['title']},
 ...REFERENCE_TYPES,
});
// Presets compose existing block types; named tones use the existing Journal palette.
export const CARD_PRESETS=Object.freeze({
 guide:{label:'Guide',blocks:['text','steps','callout']},
 comparison:{label:'Comparison',blocks:['text','chart','table']},
 caseStudy:{label:'Case study',blocks:['text','beforeAfter','metric']},
});
export const CARD_TINTS=Object.freeze({plain:'Plain',paper:'Paper',soft:'Soft'});
export function cleanArticleBlocks(value) {
 if(value == null) return undefined;
 if(!value || value.version!==1 || !Array.isArray(value.blocks) || value.blocks.length>100) throw new Error('Invalid article blocks.');
 const ids=new Set(),closedCards=new Set(),cards=new Map();let lastCard="";
 return {version:1,blocks:value.blocks.map(block=>{
  if(!block || typeof block!=='object' || !Object.prototype.hasOwnProperty.call(BLOCK_TYPES,block.type) || typeof block.id!=='string' || !/^[a-zA-Z0-9-]{1,80}$/.test(block.id) || ids.has(block.id)) throw new Error('Invalid article block.');
  ids.add(block.id);const result={id:block.id,type:block.type};
  if(block.example!==undefined){if(!owns(REFERENCE_TYPES,block.type)||typeof block.example!=='boolean')throw new Error('Invalid example flag.');if(block.example)result.example=true;}
  for(const key of BLOCK_TYPES[block.type].fields) { const v=block[key]??'';if(typeof v!=='string'||v.length>(key==='text'?16000:2048)) throw new Error('Invalid article block field.');result[key]=v; }
  const card=block.card;
  if(card!==undefined){
   if(!card||typeof card.id!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(card.id)||!Object.hasOwn(CARD_PRESETS,card.preset)||!Object.hasOwn(CARD_TINTS,card.tint))throw new Error('Invalid article card.');
   if(card.id!==lastCard){if(lastCard)closedCards.add(lastCard);if(closedCards.has(card.id))throw new Error('Article card blocks must be adjacent.');lastCard=card.id;}
   const signature=card.preset+':'+card.tint;if(cards.has(card.id)&&cards.get(card.id)!==signature)throw new Error('Inconsistent article card.');cards.set(card.id,signature);
   result.card={id:card.id,preset:card.preset,tint:card.tint};
  }else if(lastCard){closedCards.add(lastCard);lastCard='';}
  if(block.type==='chart' && block.points!==undefined) {
   if(!Array.isArray(block.points)||block.points.length<1||block.points.length>12||block.points.some(p=>!p||typeof p.label!=='string'||!p.label.trim()||p.label.length>120||typeof p.value!=='number'||!Number.isFinite(p.value)||p.value<0||p.value>1e12)) throw new Error('Invalid chart points.');
   result.points=block.points.map(p=>({label:p.label.trim(),value:p.value}));
  }
  if(block.type==='chart'){
   for(const [key,allowed] of Object.entries({plot:['bar','line','area','donut'],palette:['blue','teal','violet']})){
    if(block[key]!==undefined){if(!allowed.includes(block[key]))throw Error('Invalid chart style');result[key]=block[key]}
   }
   for(const key of ['unit','seriesName','compareName']){
    if(block[key]!==undefined){if(typeof block[key]!=='string'||block[key].length>48)throw Error('Invalid chart label');result[key]=block[key]}
   }
   if(block.compare!==undefined){
    if(!result.points||!Array.isArray(block.compare)||block.compare.length!==result.points.length||block.compare.some(n=>!Number.isFinite(n)||n<0||n>1e12))throw Error('Invalid comparison values');
    result.compare=block.compare.slice();
   }
  }
  // Structured additions remain optional for drafts, but all provided values are
  // validated and normalized before public rendering. Never interpret author code.
  const bounded=(v,max,allowEmpty=true)=>{if(typeof v!=='string'||v.length>max||(!allowEmpty&&!v.trim()))throw Error('Invalid article component text');return v;};
  const numeric=(v,min,max)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw Error('Invalid article component number');return v;};
  const list=(key,max,clean)=>{if(block[key]!==undefined){if(!Array.isArray(block[key])||block[key].length>max)throw Error('Invalid article component list');result[key]=block[key].map(item=>{if(!item||typeof item!=='object'||Array.isArray(item))throw Error('Invalid article component row');return clean(item);});}};
  const imageURL=v=>{v=bounded(v,2048);if(v&&!safeURL(v,'https://helloyasin.com',true))throw Error('Invalid article image URL');return v;};
  if(block.type==='calculator'){
   if(block.formula!==undefined&&block.formula!=='timeSavings')throw Error('Invalid calculation formula');
   for(const [key,max] of Object.entries({requests:1000000,minutes:1440,adoption:100}))if(block[key]!==undefined)result[key]=numeric(block[key],0,max);
  }
  if(block.type==='annotation'){
   if(result.url)imageURL(result.url);
   list('hotspots',12,h=>({x:numeric(h.x,0,100),y:numeric(h.y,0,100),text:bounded(h.text,500)}));
  }
  if(block.type==='gallery')list('images',12,i=>({url:imageURL(i.url??''),alt:bounded(i.alt??'',240),caption:bounded(i.caption??'',1000)}));
  if(block.type==='tabs')list('tabs',8,t=>({label:bounded(t.label??'',100),text:bounded(t.text??'',4000)}));
  if(block.type==='architecture'){
   const nodeIds=new Set();
   list('nodes',16,n=>{if(typeof n.id!=='string'||!/^[a-zA-Z0-9-]{1,60}$/.test(n.id)||nodeIds.has(n.id))throw Error('Invalid architecture node');nodeIds.add(n.id);return {id:n.id,label:bounded(n.label??'',120),x:numeric(n.x,0,100),y:numeric(n.y,0,100)};});
   list('edges',32,e=>{if(!nodeIds.has(e.from)||!nodeIds.has(e.to)||e.from===e.to)throw Error('Invalid architecture edge');return {from:e.from,to:e.to,...(e.label===undefined?{}:{label:bounded(e.label,120)})};});
  }
  if(owns(DATA_REFERENCE_TYPES,block.type))return normalizeDataReference(block,result);
  if(owns(EDITORIAL_REFERENCE_TYPES,block.type))return normalizeEditorialReference(block,result);
  if(owns(PROCESS_REFERENCE_TYPES,block.type))return normalizeProcessReference(block,result);
  return result;
 })};
}
export function blocksMarkdown(value) {
 if(!value?.blocks?.length)return '';
 return value.blocks.map(b=>{
  if(owns(DATA_REFERENCE_TYPES,b.type))return markdownDataReference(b);
  if(owns(EDITORIAL_REFERENCE_TYPES,b.type))return markdownEditorialReference(b);
  if(owns(PROCESS_REFERENCE_TYPES,b.type))return markdownProcessReference(b);
  const title=b.title?'### '+b.title+'\n\n':'';
  if(b.type==='image')return b.url?'!['+(b.alt||'').replace(/[\]\n]/g,' ')+']('+b.url+')\n\n'+(b.caption||''):'';
  if(b.type==='code')return '```\n'+(b.text||'').replace(/```/g,'` ` `')+'\n```';
  if(b.type==='quote')return (b.text||'').split('\n').map(s=>'> '+s).join('\n');
  if(b.type==='annotation')return title+((b.url?'!['+(b.alt||'').replace(/[\]\n]/g,' ')+']('+b.url+')\n\n':'')+(b.caption||'')+'\n\n'+(b.hotspots||[]).map((h,i)=>(i+1)+'. '+h.text).join('\n'));
  if(b.type==='gallery')return title+(b.images||[]).filter(i=>i.url).map(i=>'!['+i.alt.replace(/[\]\n]/g,' ')+']('+i.url+')\n\n'+i.caption).join('\n\n');
  if(b.type==='tabs')return title+(b.tabs||[]).map(t=>'#### '+t.label+'\n\n'+t.text).join('\n\n');
  if(b.type==='architecture')return title+(b.nodes||[]).map(n=>n.label).join(' · ')+'\n\n'+(b.edges||[]).map(e=>(b.nodes||[]).find(n=>n.id===e.from)?.label+' → '+(b.nodes||[]).find(n=>n.id===e.to)?.label+(e.label?' ('+e.label+')':'')).join('\n');

  return title+(b.text||'');
 }).filter(Boolean).join('\n\n');
}

// Pure HTML renderer shared by private preview and the public Worker. It never
// interprets authored HTML or executes diagrams/code. URLs are checked here even
// when a caller has already validated the stored data.
const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const approvedImage = /^\/(?:concept-02|guides|work|journal|sidefolio|assets|templates|design-system|kaviyan-concept\/tecreate-assets)\//;
const mediaPath = /^\/(?:cms\/)?media\/[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:webp|png|jpg|gif|avif)$/i;
function safeURL(value,origin,image=false,previewMediaOrigin='') {
 if(typeof value!=='string'||!value||/[\s<>"'\\\u0000-\u001f]/u.test(value)||value.startsWith('//'))return '';
 if(!image&&value.startsWith('#'))return value;
 if(!value.startsWith('/')&&!/^https:\/\//i.test(value))return '';
 try {const u=new URL(value,origin);if(u.protocol!=='https:'||u.username||u.password)return '';
  if(image&&value.startsWith('/')){
   if(mediaPath.test(u.pathname))return (previewMediaOrigin||origin)+(previewMediaOrigin?u.pathname.replace(/^\/cms\/media\//,'/media/'):u.pathname.replace(/^\/media\//,'/cms/media/'));
   if(!approvedImage.test(u.pathname))return '';
   // Private Studio is hosted separately; approved site assets resolve against
   // the configured public origin, while uploaded media retain the preview route.
   if(previewMediaOrigin)return u.href;
  }
  return value.startsWith('/')?u.pathname+u.search+u.hash:u.href;
 }catch{return ''}
}
function richInline(value,origin) {
 const text=String(value||'');const pattern=/\[([^\]\n]+)\]\(([^\s()]+)\)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`/g;let out='',pos=0;
 for(const m of text.matchAll(pattern)){out+=escapeHTML(text.slice(pos,m.index));
  if(m[1]){const href=safeURL(m[2],origin);out+=href?'<a href="'+escapeHTML(href)+'">'+escapeHTML(m[1])+'</a>':escapeHTML(m[1]);}
  else if(m[3])out+='<strong>'+escapeHTML(m[3])+'</strong>';else if(m[4])out+='<em>'+escapeHTML(m[4])+'</em>';else out+='<code>'+escapeHTML(m[5])+'</code>';
  pos=m.index+m[0].length;
 }return out+escapeHTML(text.slice(pos));
}
function paragraphs(text,origin){return String(text||'').split(/\n\s*\n/).filter(x=>x.trim()).map(p=>'<p>'+richInline(p.replace(/\n/g,' '),origin)+'</p>').join('')}
function lines(text){return String(text||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean)}
function table(text,origin,label){const rows=lines(text).map(line=>line.replace(/^\||\|$/g,'').split('|').map(x=>x.trim()));if(!rows.length)return '';
 const cols=Math.max(...rows.map(x=>x.length));if(cols<2)return paragraphs(text,origin);
 const cells=(r,tag)=>Array.from({length:cols},(_,i)=>'<'+tag+(tag==='th'?' scope="col"':'')+'>'+richInline(r[i]||'',origin)+'</'+tag+'>').join('');
 return '<div class="cms-article-table" role="region" aria-label="'+escapeHTML(label)+'" tabindex="0"><table><thead><tr>'+cells(rows[0],'th')+'</tr></thead><tbody>'+rows.slice(1).filter(r=>!r.every(x=>/^:?-{3,}:?$/.test(x))).map(r=>'<tr>'+cells(r,'td')+'</tr>').join('')+'</tbody></table></div>';
}
// Accept older colon and table charts without changing the stored article.
export function chartPoints(block) {
 if(block.points?.length)return block.points;
 const source=lines(block.text);let rows;
 if(source.some(line=>line.includes('|'))) rows=source.slice(1).map(line=>line.replace(/^\||\|$/g,'').split('|').map(x=>x.trim())).filter(row=>!row.every(x=>/^:?-{3,}:?$/.test(x)));
 else rows=source.map(line=>{const m=/^(.+?):\s*(\d+(?:\.\d+)?)\s*$/.exec(line);return m?[m[1].trim(),m[2]]:[]});
 if(!rows.length||rows.length>12||rows.some(r=>r.length!==2||!r[0]||r[0].length>120||!/^\d+(?:\.\d+)?$/.test(r[1])||Number(r[1])>1e12))return [];
 return rows.map(([label,value])=>({label,value:Number(value)}));
}
// Pure SVG shared by the canvas, server HTML and the optional reader script.
// No authored data is discarded: full labels, series and values also exist in the
// accessible data disclosure below the plot.
export function plotSVG(kind,palette,series,labels,unit,names){
 const colors={blue:['#3176e8','#df884e'],teal:['#008b82','#855de3'],violet:['#7652df','#008f84']}[palette]||['#3176e8','#df884e'];
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const n=labels.length,max=Math.max(1,...series.flat()),left=56,right=612,top=32,bottom=222,span=right-left,step=span/n;
 const format=v=>Number.isInteger(v)?String(v):String(Number(v.toPrecision(5)));
 const abbreviated=v=>v>=1e9?format(v/1e9)+'B':v>=1e6?format(v/1e6)+'M':v>=1e3?format(v/1e3)+'k':format(v);
 const displayLabels=label=>{
  const budget=Math.max(4,Math.floor(step/6.5));const parts=Array.from(label);
  if(parts.length<=budget)return [label];
  // Two lines for long labels where there is space, not abrupt clipping.
  if(n<=4){const cut=parts.slice(0,budget+1).lastIndexOf(' ');const at=cut>2?cut:budget;const tail=parts.slice(at).join('').trim();return [parts.slice(0,at).join(''),Array.from(tail).length>budget?Array.from(tail).slice(0,budget-1).join('')+'…':tail];}
  return [parts.slice(0,budget-1).join('')+'…'];
 };
 let out='<svg class="ys-plot" viewBox="0 0 640 278" width="100%" role="img" aria-label="'+safe(names.join(' / ')+' '+unit)+'" direction="ltr">';
 if(kind!=='donut'){
  for(let i=0;i<5;i++){const value=max*i/4,y=bottom-(bottom-top)*i/4;
   out+='<path class="ys-gridline" d="M'+left+' '+y+'H'+right+'" stroke="currentColor" opacity="'+(i===0?'.20':'.09')+'" stroke-dasharray="'+(i===0?'none':'3 5')+'"/><text class="ys-axis-value" x="'+(left-11)+'" y="'+(y+4)+'" font-size="11" fill="currentColor" opacity=".65" text-anchor="end">'+safe(abbreviated(value))+'</text>';
  }
 }
 // labels are rendered once, regardless of comparison count.
 if(kind!=='donut')labels.forEach((label,i)=>{
  const x=left+step*(i+.5);out+='<text class="ys-axis-label" x="'+x+'" y="245" font-size="'+(n>7?'11':'12')+'" fill="currentColor" opacity=".82" text-anchor="middle"><title>'+safe(label)+'</title>'+displayLabels(label).map((line,j)=>'<tspan x="'+x+'" dy="'+(j?'14':'0')+'">'+safe(line)+'</tspan>').join('')+'</text>';
 });
 series.forEach((values,s)=>{
  const color=colors[s],total=values.reduce((a,b)=>a+b,0),center=series.length===1?320:165+310*s,cy=130,r=95;
  let offset=0;
  const coords=values.map((v,i)=>[left+step*(i+.5),bottom-v/max*(bottom-top)]);
  if(kind==='line'||kind==='area'){
   const line='M'+coords.map(pair=>pair.join(',')).join(' L');
   if(kind==='area')out+='<path fill="'+color+'" opacity=".10" d="'+line+' V'+bottom+' H'+coords[0][0]+' Z"/>';
   out+='<path d="'+line+'" fill="none" stroke="'+color+'" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  if(kind==='donut')out+='<circle cx="'+center+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="currentColor" stroke-opacity=".07" stroke-width="26"/><text x="'+center+'" y="'+(cy+5)+'" text-anchor="middle" font-size="24" font-weight="650" fill="currentColor">'+safe(abbreviated(total))+'</text><text x="'+center+'" y="'+(cy+25)+'" text-anchor="middle" font-size="11" fill="currentColor" opacity=".66">'+safe(unit)+'</text>';
  coords.forEach(([x,y],i)=>{
   const v=values[i],tip=safe(names[s]+' · '+labels[i]+' · '+v+(unit?' '+unit:''));
   const w=Math.min(76,step*.70/series.length),barX=x+w*(s-series.length/2)+(w*.08);
   const share=total?v/total*100:0;
   out+='<g tabindex="0" role="img" aria-label="'+tip+'"><title>'+tip+'</title>';
   if(kind==='donut'){
    const gap=share>=100?0:Math.min(.8,share*.14);
    out+='<circle cx="'+center+'" cy="'+cy+'" r="'+r+'" pathLength="100" fill="none" stroke="'+color+'" stroke-width="26" stroke-opacity="'+(1-.68*i/Math.max(n-1,1))+'" stroke-dasharray="'+Math.max(0,share-gap)+' '+(100-Math.max(0,share-gap))+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 '+center+' '+cy+')"/>';offset+=share;
   }else if(kind==='bar'){
    out+='<rect x="'+barX+'" y="'+y+'" width="'+Math.max(1,w*.84)+'" height="'+Math.max(0,bottom-y)+'" rx="'+Math.min(7,Math.max(1,w*.18),Math.max(1,(bottom-y)*.5))+'" fill="'+color+'" fill-opacity="'+(values[i]===Math.max(...values)?'1':'.80')+'"/>';
    if(n<=6&&w>=24)out+='<text x="'+(barX+w*.42)+'" y="'+Math.max(14,y-9)+'" text-anchor="middle" font-size="12" font-weight="650" fill="currentColor">'+safe(abbreviated(v))+'</text>';
   }else{
    out+='<circle cx="'+x+'" cy="'+y+'" r="4.8" fill="'+color+'" stroke="white" stroke-width="1.8"/>';
    if(n<=5&&series.length===1)out+='<text x="'+x+'" y="'+Math.max(14,y-13)+'" text-anchor="middle" font-size="12" font-weight="650" fill="currentColor">'+safe(abbreviated(v))+'</text>';
   }
   out+='</g>';
  });
  if(kind==='donut')out+='<text x="'+center+'" y="264" font-size="14" font-weight="600" text-anchor="middle" fill="'+color+'">'+safe(Array.from(names[s]).slice(0,24).join(''))+'</text>';
 });
 return out+'</svg>';
}
const chartLabels={
 en:['Value','Comparison','Label','Chart data','Explore values','Change the values to compare scenarios. Changes stay on your device.','Reset','Bar chart','Line chart','Area chart','Donut chart','Data points','Updated'],
 fa:['مقدار','مقایسه','عنوان','داده‌های نمودار','بررسی مقادیر','برای مقایسهٔ سناریوها، اعداد را تغییر دهید. تغییرات فقط روی دستگاه شما هستند.','بازنشانی','نمودار ستونی','نمودار خطی','نمودار سطحی','نمودار حلقه‌ای','نقاط داده','به‌روزرسانی شد'],
 es:['Valor','Comparación','Etiqueta','Datos del gráfico','Explorar valores','Cambia los valores para comparar escenarios. Los cambios permanecen en tu dispositivo.','Restablecer','Gráfico de barras','Gráfico de líneas','Gráfico de áreas','Gráfico de anillo','Puntos de datos','Actualizado'],
 de:['Wert','Vergleich','Bezeichnung','Diagrammdaten','Werte erkunden','Ändern Sie Werte, um Szenarien zu vergleichen. Änderungen bleiben auf Ihrem Gerät.','Zurücksetzen','Balkendiagramm','Liniendiagramm','Flächendiagramm','Ringdiagramm','Datenpunkte','Aktualisiert'],
 ar:['القيمة','المقارنة','التسمية','بيانات المخطط','استكشاف القيم','غيّر القيم لمقارنة السيناريوهات. تبقى التغييرات على جهازك.','إعادة تعيين','مخطط الأعمدة','مخطط خطي','مخطط مساحي','مخطط حلقي','نقاط البيانات','تم التحديث'],
 'zh-cn':['数值','比较','标签','图表数据','探索数值','更改数值以比较情景。更改仅保留在您的设备上。','重置','柱状图','折线图','面积图','环形图','数据点','已更新'],
 'zh-tw':['數值','比較','標籤','圖表資料','探索數值','更改數值以比較情境。更改僅保留在您的裝置上。','重設','柱狀圖','折線圖','面積圖','環形圖','資料點','已更新']
};
function chartVisual(block,lang) {
 const points=chartPoints(block);if(!points.length)return '';
 const language=String(lang).toLowerCase(),copy=chartLabels[language]||chartLabels[language.split('-')[0]]||chartLabels.en;
 const kind=block.plot||'bar',palette=block.palette||'blue',unit=block.unit||'';
 const series=[points.map(p=>p.value)];if(block.compare)series.push(block.compare);
 const names=[block.seriesName||copy[0],block.compareName||copy[1]].slice(0,series.length);
 const labels=points.map(p=>p.label);
 const rows=plotSVG(kind,palette,series,labels,unit,names);
 const legend=names.map((name,i)=>'<span data-series="'+i+'">'+escapeHTML(name)+'</span>').join(' ');
 const inputs=series.map((vs,k)=>vs.map((v,i)=>'<label><span>'+escapeHTML(names[k]+' · '+labels[i])+'</span><input type="number" min="0" max="1000000000000" step="any" value="'+v+'"></label>').join('')).join('');
 const data=points.map((p,i)=>'<tr><th scope="row" data-category>'+escapeHTML(p.label)+'</th>'+series.map((vs,k)=>'<td data-chart-cell="'+(k*points.length+i)+'">'+vs[i]+'</td>').join('')+'</tr>').join('');
 const chartName=copy[7+['bar','line','area','donut'].indexOf(kind)];
 return '<div data-ys-chart data-kind="'+kind+'" data-points="'+points.length+'" data-palette="'+palette+'"><div class="ys-chart-top"><span class="ys-chart-type">'+chartName+'</span><span class="ys-chart-count">'+points.length+' '+copy[11]+'</span></div><div class="ys-key">'+legend+' <span data-unit>'+escapeHTML(unit)+'</span></div><div class="ys-chart-visual">'+rows+'</div><details class="ys-chart-data"><summary>'+copy[3]+'</summary><div class="cms-article-table" role="region" tabindex="0" aria-label="'+copy[3]+'"><table><thead><tr><th scope="col">'+copy[2]+'</th>'+names.map(name=>'<th scope="col">'+escapeHTML(name)+'</th>').join('')+'</tr></thead><tbody>'+data+'</tbody></table></div></details><div data-chart-controls hidden><header class="ys-chart-control-head"><strong>'+copy[4]+'</strong><button type="button" data-chart-reset>'+copy[6]+'</button><p>'+copy[5]+'</p></header><div class="ys-chart-fields">'+inputs+'</div></div></div>';
}
// Self-contained so the same function runs in the dashboard and public page.
export function mountArticleCharts(root,draw=plotSVG) {
 for(const chart of root.querySelectorAll('[data-ys-chart]')) {
  if(chart.dataset.chartMounted)continue;chart.dataset.chartMounted='1';
  const inputs=[...chart.querySelectorAll('input[type=number]')],meters=[...chart.querySelectorAll('meter')],values=[...chart.querySelectorAll('[data-chart-value]')],cells=[...chart.querySelectorAll('[data-chart-cell]')];
  const controls=chart.querySelector('[data-chart-controls]');if(!controls||!inputs.length)continue;
  const update=()=>{const nums=inputs.map(input=>input.value.trim()===''?NaN:Number(input.value));
   inputs.forEach((input,i)=>input.setAttribute('aria-invalid',String(!Number.isFinite(nums[i])||nums[i]<0||nums[i]>1e12)));
   if(nums.some(n=>!Number.isFinite(n)||n<0||n>1e12))return;
   const labels=Array.from(chart.querySelectorAll('[data-category]'),node=>node.textContent);
   if(!labels.length)return;
   const names=Array.from(chart.querySelectorAll('[data-series]'),node=>node.textContent);
   const series=names.map((_,k)=>nums.slice(k*labels.length,(k+1)*labels.length));
   const visual=chart.querySelector('.ys-chart-visual');
   visual.innerHTML=draw(chart.dataset.kind,chart.dataset.palette,series,labels,chart.querySelector('[data-unit]').textContent,names);
   for(const cell of cells)cell.textContent=String(nums[Number(cell.dataset.chartCell)]);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)visual.animate?.([{opacity:.72,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'});

  };
  for(const input of inputs)input.addEventListener('input',update);
  chart.querySelector('[data-chart-reset]').addEventListener('click',()=>{for(const input of inputs)input.value=input.defaultValue;update()});
  controls.hidden=false;
 }
}
function diagramVisual(text) {
 const raw=String(text||'').trim();
 if(!raw||raw.includes('\n'))return '<pre tabindex="0">'+escapeHTML(raw)+'</pre>';
 const steps=raw.split(/\s*(?:→|->)\s*/);
 if(steps.length<2||steps.length>8||steps.some(step=>!step.trim()))return '<pre tabindex="0">'+escapeHTML(raw)+'</pre>';
 return '<ol class="ys-flow-diagram">'+steps.map(step=>'<li>'+escapeHTML(step.trim())+'</li>').join('')+'</ol>';
}

const articleCopy={
 en:['Copy','Copied','Copy failed','Contents','Continue','Requests per week','Minutes saved per request','Adoption rate','Potential weekly savings','hours','Enter a valid number','Previous image','Next image','Gallery','Details','Relationships','Image unavailable','Code','Reset'],
 fa:['کپی','کپی شد','کپی انجام نشد','فهرست مطالب','ادامه','درخواست در هفته','دقیقه صرفه‌جویی در هر درخواست','نرخ استفاده','صرفه‌جویی احتمالی هفتگی','ساعت','عدد معتبر وارد کنید','تصویر قبلی','تصویر بعدی','گالری','جزئیات','ارتباط‌ها','تصویر در دسترس نیست','کد','بازنشانی'],
 ar:['نسخ','تم النسخ','تعذر النسخ','المحتويات','متابعة','الطلبات في الأسبوع','الدقائق الموفرة لكل طلب','معدل الاستخدام','التوفير الأسبوعي المحتمل','ساعات','أدخل رقماً صالحاً','الصورة السابقة','الصورة التالية','معرض الصور','التفاصيل','العلاقات','الصورة غير متاحة','الرمز','إعادة ضبط'],
 de:['Kopieren','Kopiert','Kopieren fehlgeschlagen','Inhalt','Weiter','Anfragen pro Woche','Gesparte Minuten pro Anfrage','Nutzungsrate','Mögliche Zeitersparnis pro Woche','Stunden','Gültige Zahl eingeben','Vorheriges Bild','Nächstes Bild','Galerie','Details','Beziehungen','Bild nicht verfügbar','Code','Zurücksetzen'],
 es:['Copiar','Copiado','No se pudo copiar','Contenido','Continuar','Solicitudes semanales','Minutos ahorrados por solicitud','Tasa de adopción','Ahorro semanal potencial','horas','Introduce un número válido','Imagen anterior','Imagen siguiente','Galería','Detalles','Relaciones','Imagen no disponible','Código','Restablecer'],
 'zh-cn':['复制','已复制','复制失败','目录','继续','每周请求','每个请求节省的分钟','采用率','每周潜在节省','小时','请输入有效数字','上一张图片','下一张图片','图库','详情','关系','图片不可用','代码','重置'],
 'zh-tw':['複製','已複製','複製失敗','目錄','繼續','每週請求','每個請求節省的分鐘','採用率','每週潛在節省','小時','請輸入有效數字','上一張圖片','下一張圖片','圖片集','詳情','關係','圖片無法顯示','程式碼','重設']
};
function copyFor(lang){lang=String(lang).toLowerCase();return articleCopy[lang]||articleCopy[lang.split('-')[0]]||articleCopy[lang.startsWith('zh')?(lang.includes('tw')||lang.includes('hant')?'zh-tw':'zh-cn'):'en'];}
function articleImage(data,origin,previewMediaOrigin,opts=''){
 const src=safeURL(data.url,origin,true,previewMediaOrigin);
 if(!src)return '';
 return '<img src="'+escapeHTML(src)+'" alt="'+escapeHTML(data.alt)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer" '+opts+'>';
}
function beforeAfterVisual(b,origin){
 const text=String(b.text||'');
 // Explicit, labelled English pairs get comparison treatment. Existing freeform
 // prose and translated articles retain every line without guessed segmentation.
 const m=/^\s*(?:\*\*)?Before(?:\*\*)?\s*:(?:\*\*)?\s*([\s\S]*?)\n+\s*(?:\*\*)?After(?:\*\*)?\s*:(?:\*\*)?\s*([\s\S]*)$/i.exec(text);
 if(!m)return paragraphs(text,origin);
 return '<div class="ys-comparison-pair"><section><strong>Before</strong>'+paragraphs(m[1],origin)+'</section><section><strong>After</strong>'+paragraphs(m[2],origin)+'</section></div>';
}
function faqVisual(b,origin){
 // A standalone Markdown-bold line or a standalone question introduces an answer.
 // If not recognizable, preserve legacy paragraphs verbatim rather than discard them.
 const parts=String(b.text||'').split(/\n\s*\n/).filter(x=>x.trim()),groups=[];
 for(const raw of parts){const value=raw.trim();const strong=/^\*\*([^\n]+)\*\*(?:\n([\s\S]+))?$/.exec(value);
  let title='',answer='';if(strong){title=strong[1];answer=strong[2]||'';}else{const question=/^([^\n]+[?？؟])(?:\n([\s\S]+))?$/.exec(value);if(question){title=question[1];answer=question[2]||'';}}
  if(title)groups.push({title,answer});else if(groups.length)groups[groups.length-1].answer+=(groups[groups.length-1].answer?'\n\n':'')+raw;else return paragraphs(b.text,origin);
 }
 if(!groups.length||groups.some(g=>!g.answer.trim()))return paragraphs(b.text,origin);
 return '<div class="ys-faq-list">'+groups.map((g,i)=>'<details class="ys-faq-row"'+(i===0?' open':'')+'><summary>'+richInline(g.title,origin)+'</summary><div class="ys-faq-answer">'+paragraphs(g.answer,origin)+'</div></details>').join('')+'</div>';
}
function calculatorVisual(b,origin,copy){
 const requests=b.requests??0,minutes=b.minutes??0,adoption=b.adoption??100;
 const input=(key,label,value,max,step='any')=>'<label class="ys-calc-field"><span>'+escapeHTML(label)+'</span><input aria-label="'+escapeHTML(label)+'" type="number" min="0" max="'+max+'" step="'+step+'" value="'+value+'" data-calc-input="'+key+'"></label>';
 const hours=requests*minutes*adoption/6000;
 return paragraphs(b.text,origin)+'<div class="ys-calculator" data-ys-calculator data-error="'+escapeHTML(copy[10])+'"><div class="ys-calc-fields">'+input('requests',copy[5],requests,1000000)+input('minutes',copy[6],minutes,1440)+'</div><label class="ys-calc-range"><span>'+escapeHTML(copy[7])+' <b data-adoption-label>'+adoption+'%</b></span><input type="range" min="0" max="100" step="any" value="'+adoption+'" data-calc-input="adoption"></label><div class="ys-calc-result"><div><span>'+escapeHTML(copy[8])+'</span><strong><output aria-live="polite" data-calc-output>'+Number(hours.toFixed(2))+'</output> <small>'+escapeHTML(copy[9])+'</small></strong></div><button hidden class="ys-article-pill" type="button" data-calc-reset>'+escapeHTML(copy[18])+'</button></div><p class="ys-calc-error" role="status" hidden></p></div>';
}
function annotationVisual(b,origin,previewMediaOrigin,copy){
 const image=articleImage(b,origin,previewMediaOrigin),hotspots=b.hotspots||[];
 return (image?'<figure data-ys-annotation><div class="ys-annotation-image">'+image+hotspots.map((h,i)=>'<button hidden class="ys-hotspot" type="button" data-hotspot="'+i+'" data-x="'+h.x+'" data-y="'+h.y+'" aria-label="'+escapeHTML(copy[14]+' '+(i+1)+': '+h.text)+'" aria-describedby="ys-annotation-'+escapeHTML(b.id)+'-'+i+'">'+(i+1)+'</button>').join('')+'</div>'+(b.caption?'<figcaption>'+richInline(b.caption,origin)+'</figcaption>':'')+'</figure>':paragraphs(b.alt||b.caption,origin))+(hotspots.length?'<ol class="ys-annotation-list">'+hotspots.map((h,i)=>'<li id="ys-annotation-'+escapeHTML(b.id)+'-'+i+'"><span>'+ (i+1)+'</span>'+richInline(h.text,origin)+'</li>').join('')+'</ol>':'');
}
function galleryVisual(b,origin,previewMediaOrigin,copy){
 const images=(b.images||[]).filter(i=>safeURL(i.url,origin,true,previewMediaOrigin));
 if(!images.length)return '';
 // Keep all figures in the HTML for no-JS readers, SEO, and accessibility.
 return '<section class="ys-inline-gallery" data-ys-inline-gallery aria-label="'+escapeHTML(b.title||copy[13])+'"><div class="ys-inline-gallery-frame">'+images.map((i,j)=>'<figure class="ys-inline-slide" data-gallery-slide="'+j+'">'+articleImage(i,origin,previewMediaOrigin)+(i.caption?'<figcaption>'+richInline(i.caption,origin)+'</figcaption>':'')+'</figure>').join('')+(images.length>1?'<button hidden class="ys-gallery-prev ys-article-pill" type="button" data-gallery-prev aria-label="'+escapeHTML(copy[11])+'"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><button hidden class="ys-gallery-next ys-article-pill" type="button" data-gallery-next aria-label="'+escapeHTML(copy[12])+'"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>':'')+'</div><div hidden class="ys-inline-thumbs" data-gallery-thumbs>'+images.map((i,j)=>'<button type="button" data-gallery-index="'+j+'" aria-label="'+escapeHTML(copy[13]+' '+(j+1)+(i.alt?': '+i.alt:''))+'">'+articleImage({url:i.url,alt:''},origin,previewMediaOrigin)+'</button>').join('')+'</div><div hidden data-gallery-count class="ys-gallery-count" aria-live="polite"></div></section>';
}
function tabsVisual(b,origin){
 const tabs=(b.tabs||[]).filter(t=>t.label.trim()||t.text.trim());
 return '<div class="ys-content-tabs" data-ys-tabs><div hidden data-tablist class="ys-tablist">'+tabs.map((t,i)=>'<button type="button" data-tab-index="'+i+'" id="ys-tab-'+escapeHTML(b.id)+'-'+i+'">'+escapeHTML(t.label)+'</button>').join('')+'</div>'+tabs.map((t,i)=>'<section data-tab-panel="'+i+'" id="ys-panel-'+escapeHTML(b.id)+'-'+i+'" class="ys-tab-panel">'+(t.label?'<h4>'+richInline(t.label,origin)+'</h4>':'')+paragraphs(t.text,origin)+'</section>').join('')+'</div>';
}
function architectureVisual(b,origin,copy){
 const nodes=(b.nodes||[]),edges=b.edges||[],map=new Map(nodes.map(n=>[n.id,n]));
 if(!nodes.length)return '';
 const pos=n=>[12+n.x*.76,12+n.y*.76];
 const edgeSVG=edges.map(e=>{const a=map.get(e.from),z=map.get(e.to);if(!a||!z)return '';const [x,y]=pos(a),[tx,ty]=pos(z),dx=tx-x,dy=ty-y,dist=Math.hypot(dx,dy),trim=dist?Math.min(.25,8/dist):0,x2=tx-dx*trim,y2=ty-dy*trim;return '<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" vector-effect="non-scaling-stroke" marker-end="url(#ys-arrow-'+escapeHTML(b.id)+')"><title>'+escapeHTML(e.label||a.label+' → '+z.label)+'</title></line>';}).join('');
 return '<div hidden data-ys-architecture class="ys-architecture-scroll" role="region" aria-label="'+escapeHTML(b.title||copy[15])+'" tabindex="0"><div class="ys-architecture-map"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><marker id="ys-arrow-'+escapeHTML(b.id)+'" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>'+edgeSVG+'</svg>'+nodes.map(n=>{const [x,y]=pos(n);return '<div class="ys-architecture-node" data-x="'+x+'" data-y="'+y+'">'+escapeHTML(n.label)+'</div>';}).join('')+'</div></div><ol class="ys-architecture-relations" aria-label="'+escapeHTML(copy[15])+'">'+(edges.length?edges.map(e=>'<li>'+escapeHTML(map.get(e.from).label)+' → '+escapeHTML(map.get(e.to).label)+(e.label?' · '+escapeHTML(e.label):'')+'</li>').join(''):nodes.map(n=>'<li>'+escapeHTML(n.label)+'</li>').join(''))+'</ol>';
}

export function renderArticleBlocks(value,{origin='https://helloyasin.com',previewMediaOrigin='',lang='en'}={}) {
 let model;try{model=cleanArticleBlocks(value)}catch{return ''}if(!model)return '';
 const copy=copyFor(lang);const rt=s=>richInline(s,origin);
 const arrow='<svg class="ys-link-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M7 7h10v10"/></svg>';
 const forward='<svg class="ys-link-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
 const heading=b=>b.title?'<h3>'+rt(b.title)+'</h3>':'';
 const ordered=(text,tag)=>'<'+tag+'>'+lines(text).map(line=>'<li>'+rt(line.replace(/^(?:[-*]|\d+[.)])\s*/,''))+'</li>').join('')+'</'+tag+'>';
 const rendered=model.blocks.map(b=>{let body='';switch(b.type){
  case 'text': body=lines(b.text).map(line=>{const h=/^(#{2,3})\s+(.+)$/.exec(line);return h?'<h'+h[1].length+'>'+rt(h[2])+'</h'+h[1].length+'>':'<p>'+rt(line)+'</p>'}).join('');break;
  case 'image': {const src=safeURL(b.url,origin,true,previewMediaOrigin);body=src?'<figure><img src="'+escapeHTML(src)+'" alt="'+escapeHTML(b.alt)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer">'+(b.caption?'<figcaption>'+rt(b.caption)+'</figcaption>':'')+'</figure>':paragraphs(b.alt||b.caption,origin);break;}
  case 'callout':body='<aside class="ys-callout"><span class="ys-callout-icon" aria-hidden="true">i</span><div>'+heading(b)+paragraphs(b.text,origin)+'</div></aside>';break;
  case 'quote':body='<figure class="ys-quotation"><span class="ys-quote-mark" aria-hidden="true">“</span><blockquote>'+paragraphs(b.text,origin)+'</blockquote>'+(b.caption?'<figcaption>'+rt(b.caption)+'</figcaption>':'')+'</figure>';break;
  case 'code':body='<div class="ys-code-panel" data-ys-code><div class="ys-code-head"><span>'+copy[17]+'</span><button hidden type="button" data-copy-code class="ys-article-pill" data-copied="'+escapeHTML(copy[1])+'" data-failed="'+escapeHTML(copy[2])+'">'+copy[0]+'</button></div><pre dir="ltr" tabindex="0"><code>'+escapeHTML(b.text)+'</code></pre><span class="ys-component-sr" role="status" data-copy-status></span></div>';break;
  case 'table':body=table(b.text,origin,lang==='fa'?'جدول':'Table');break;
  case 'chart':body='<figure>'+heading(b)+(chartVisual(b,lang)||table(b.text,origin,lang==='fa'?'داده‌های نمودار':'Chart data'))+'</figure>';break;
  case 'diagram':body=heading(b)+diagramVisual(b.text);break;
  case 'metric':body='<section class="ys-metric">'+heading(b)+'<div>'+paragraphs(b.text,origin)+'</div></section>';break;
  case 'beforeAfter':body='<section>'+heading(b)+beforeAfterVisual(b,origin)+'</section>';break;
  case 'toc': {const items=model.blocks.filter(x=>x.id!==b.id&&x.title);body='<nav aria-label="'+escapeHTML(b.title||copy[3])+'">'+heading(b)+'<ol>'+items.map(x=>'<li><a href="#block-'+escapeHTML(x.id)+'">'+escapeHTML(x.title)+arrow+'</a></li>').join('')+'</ol></nav>';break;}
  case 'steps':body=heading(b)+ordered(b.text,'ol');break;
  case 'faq':body='<section>'+heading(b)+faqVisual(b,origin)+'</section>';break;
  case 'sources':body=heading(b)+ordered(b.text,'ul').replaceAll('</a>',arrow+'</a>');break;
  case 'cta':{const href=safeURL(b.url,origin);body='<section class="ys-cta"><div>'+heading(b)+paragraphs(b.text,origin)+'</div>'+(href?'<a class="ys-article-pill ys-cta-action" href="'+escapeHTML(href)+'">'+escapeHTML(b.title||copy[4])+' '+forward+'</a>':'')+'</section>';break;}
  case 'calculator':body=heading(b)+calculatorVisual(b,origin,copy);break;
  case 'annotation':body=heading(b)+annotationVisual(b,origin,previewMediaOrigin,copy);break;
  case 'gallery':body=heading(b)+galleryVisual(b,origin,previewMediaOrigin,copy);break;
  case 'tabs':body=heading(b)+tabsVisual(b,origin);break;
  case 'architecture':body=heading(b)+architectureVisual(b,origin,copy);break;
  default:{
   const helpers={origin,previewMediaOrigin,lang,escapeHTML,safeURL,richInline,paragraphs};
   if(owns(DATA_REFERENCE_TYPES,b.type))body=renderDataReference(b,helpers);
   else if(owns(EDITORIAL_REFERENCE_TYPES,b.type))body=renderEditorialReference(b,helpers);
   else if(owns(PROCESS_REFERENCE_TYPES,b.type))body=renderProcessReference(b,helpers);
  }
 }
 return '<div class="ys-article-block ys-block-'+escapeHTML(b.type)+'" id="block-'+escapeHTML(b.id)+'">'+body+'</div>';
 });
 let output='',active='';
 for(let i=0;i<rendered.length;i++){const card=model.blocks[i].card;const id=card?.id||'';if(id!==active){if(active)output+='</section>';if(card)output+='<section class="ys-layout-card ys-layout-'+escapeHTML(card.preset)+' ys-tone-'+escapeHTML(card.tint)+'">';active=id;}output+=rendered[i]+'\n';}
 if(active)output+='</section>';return output;
}

export function journalGallery(host, report=()=>{}) {
 const images=Array.from(host.querySelectorAll('img'));
 if(!images.length||host.dataset.ready)return;
 const lang=host.closest('[lang]')?.lang.toLowerCase()||'en';
 const [name,back,next,zoom,close,broken]=({
  en:'Gallery|Previous|Next|Zoom|Close|Image unavailable',fa:'گالری|قبلی|بعدی|بزرگ‌نمایی|بستن|تصویر در دسترس نیست',
  ar:'الصور|السابق|التالي|تكبير|إغلاق|الصورة غير متاحة',es:'Galería|Anterior|Siguiente|Ampliar|Cerrar|Imagen no disponible',
  de:'Galerie|Zurück|Weiter|Vergrößern|Schließen|Bild nicht verfügbar',
  zh:lang.includes('tw')||lang.includes('hant')?'圖片集|上一張|下一張|放大|關閉|圖片無法顯示':'图库|上一张|下一张|放大|关闭|图片无法显示'
 }[lang.split('-')[0]]||'Gallery|Previous|Next|Zoom|Close|Image unavailable').split('|');
 const rtl=getComputedStyle(host).direction==='rtl',dir=rtl?-1:1;
 const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n};
 const btn=(label,text,fn)=>{const b=el('button',text);b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;return b};
 const dialog=el('dialog'), view=el('div'),caption=el('figcaption'),row=el('div'),thumbs=el('div'),index=el('bdi');
 host.classList.add('ys-gallery');host.setAttribute('role','group');host.setAttribute('aria-label',name);
 dialog.setAttribute('aria-label',name);index.setAttribute('aria-live','polite');
 view.className='ys-frame';row.className='ys-pager';thumbs.className='ys-thumbs';
 let i=0;
 const open=btn(zoom,'⤢',()=>{dialog.showModal();dialog.scrollTop=0;report('zoom')});
 const exit=btn(close,'×',()=>dialog.close());
 const controls=()=>[btn(back,rtl?'→':'←',()=>show(i-1)),btn(next,rtl?'←':'→',()=>show(i+1))];
 if(images.length>1)row.append(...controls());
 row.append(index,open);dialog.append(exit);
 const large=el('img');dialog.append(large);if(images.length>1)dialog.append(...controls());
 const tiles=images.map((img,j)=>{
  const t=btn(name+' '+(j+1), '',()=>show(j)),mini=img.cloneNode();
  mini.alt='';mini.loading='lazy';t.append(mini);thumbs.append(t);
  img.addEventListener('error',()=>{img.dataset.failed='1';if(i===j)show(i,false)});
  if(img.complete&&!img.naturalWidth)img.dataset.failed='1';
  return t;
 });
 function show(j,notify=true){
  i=(j+images.length)%images.length;
  const image=images[i],failed=!!image.dataset.failed;
  tiles.forEach((t,k)=>t.setAttribute('aria-pressed',String(i===k)));
  view.replaceChildren(failed?el('span',broken):image);
  caption.textContent=image.alt;caption.hidden=!image.alt;
  index.textContent=(i+1)+' / '+images.length;open.disabled=failed;
  if(!failed){large.alt=image.alt;large.src=image.src}
  else if(dialog.open)dialog.close();
  if(notify)report('select');
 }
 host.replaceChildren(view,row,caption,dialog);if(images.length>1)host.append(thumbs);
 host.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(i+(e.key==='ArrowRight'?dir:-dir))}};
 for(const surface of [view,large]){
  let start;
  surface.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  surface.addEventListener('touchend',e=>{if(!start)return;const end=e.changedTouches[0],x=start.clientX-end.clientX;
   if(Math.abs(x)>45&&Math.abs(x)>1.5*Math.abs(start.clientY-end.clientY))show(i+Math.sign(x)*dir);start=null},{passive:true});
 }
 host.dataset.ready='1';show(0,false);
}
// Self-contained: safe to serialize into the public Worker and reuse in Studio.
export function mountArticleInteractions(root,{staticPreview=false}={}) {
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const first=(host,selector)=>host.querySelector(selector);
 const all=(host,selector)=>Array.from(host.querySelectorAll(selector));
 const setup=(selector,fn)=>all(root,selector).forEach(host=>{
  if(host.dataset.ysInteractionMounted)return;
  host.dataset.ysInteractionMounted='1';fn(host);
 });
 setup('[data-ys-code]',host=>{
  const button=first(host,'[data-copy-code]'),code=first(host,'code'),status=first(host,'[data-copy-status]');
  if(!button||!code||!navigator.clipboard?.writeText)return;
  const label=button.textContent;let timer;
  button.hidden=false;
  button.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(code.textContent);button.textContent=button.dataset.copied;status.textContent=button.dataset.copied;}
   catch{button.textContent=button.dataset.failed;status.textContent=button.dataset.failed;}
   clearTimeout(timer);timer=setTimeout(()=>{button.textContent=label;status.textContent=''},1800);
  });
 });
 setup('[data-ys-calculator]',host=>{
  const inputs=all(host,'[data-calc-input]'),output=first(host,'[data-calc-output]'),adoptionLabel=first(host,'[data-adoption-label]'),error=first(host,'.ys-calc-error'),reset=first(host,'[data-calc-reset]');
  if(inputs.length!==3||!output)return;
  const update=()=>{
   const vals=Object.fromEntries(inputs.map(input=>[input.dataset.calcInput,input.value.trim()===''?NaN:Number(input.value)]));
   const valid=inputs.map(input=>{const value=vals[input.dataset.calcInput],ok=Number.isFinite(value)&&value>=Number(input.min)&&value<=Number(input.max);input.setAttribute('aria-invalid',String(!ok));return ok;}).every(Boolean);
   adoptionLabel.textContent=vals.adoption+'%';
   if(!valid){output.textContent='—';error.textContent=host.dataset.error;error.hidden=false;return;}
   error.hidden=true;error.textContent='';
   output.textContent=String(Number((vals.requests*vals.minutes*vals.adoption/6000).toFixed(2)));
  };
  inputs.forEach(input=>input.addEventListener('input',update));
  reset.hidden=false;reset.addEventListener('click',()=>{inputs.forEach(input=>{input.value=input.defaultValue});update()});update();
 });
 setup('[data-ys-annotation]',host=>{
  const image=first(host,'img'),buttons=all(host,'button[data-hotspot]'),block=host.closest('.ys-article-block'),items=block?all(block,'.ys-annotation-list li'):[];
  let selected=-1;
  const select=i=>{selected=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));items.forEach((item,j)=>item.classList.toggle('ys-selected',j===i));};
  buttons.forEach((button,index)=>{
   button.removeAttribute('aria-describedby'); // label already announces full text and index; duplicate Studio previews don't share ARIA ids.
   button.style.setProperty('--ys-x',button.dataset.x+'%');button.style.setProperty('--ys-y',button.dataset.y+'%');
   button.hidden=false;button.setAttribute('aria-pressed','false');
   button.addEventListener('click',()=>select(index));
   button.addEventListener('focus',()=>select(index));
   button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')select(index)});
   button.addEventListener('keydown',e=>{if(e.key==='Escape'){select(-1);e.stopPropagation()}});
  });
  const hide=()=>buttons.forEach(button=>button.hidden=true);
  image?.addEventListener('error',hide);if(image?.complete&&!image.naturalWidth)hide();
 });
 setup('[data-ys-architecture]',host=>{
  for(const node of all(host,'.ys-architecture-node')){node.style.setProperty('--ys-x',node.dataset.x+'%');node.style.setProperty('--ys-y',node.dataset.y+'%');}
  host.hidden=false;
 });
 setup('[data-ys-inline-gallery]',host=>{
  const slides=all(host,'[data-gallery-slide]'),thumbs=all(host,'[data-gallery-index]'),thumbContainer=first(host,'[data-gallery-thumbs]'),count=first(host,'[data-gallery-count]'),prev=first(host,'[data-gallery-prev]'),next=first(host,'[data-gallery-next]'),frame=first(host,'.ys-inline-gallery-frame');
  if(!slides.length)return;
  let index=0,animation=null;
  const direction=()=>getComputedStyle(host).direction==='rtl'?-1:1;
  const show=(nextIndex,motion=true)=>{
   const old=index;index=(nextIndex+slides.length)%slides.length;
   animation?.cancel();slides.forEach((slide,j)=>slide.hidden=j!==index);
   thumbs.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===index)));
   count.textContent=(index+1)+' / '+slides.length;
   if(motion&&old!==index&&!reduce()){
    const step=nextIndex>old?1:-1;animation=slides[index].animate?.([{opacity:.55,transform:'translateX('+(step*direction()*12)+'px)'},{opacity:1,transform:'none'}],{duration:250,easing:'cubic-bezier(.22,1,.36,1)'});
   }
  };
  host.dataset.galleryReady='1';count.hidden=false;
  if(slides.length>1){
   thumbContainer.hidden=false;prev.hidden=false;next.hidden=false;
   prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));thumbs.forEach((button,i)=>button.addEventListener('click',()=>show(i)));
   host.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowRight'?direction():-direction()))}});
   let start=null;
   frame.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
   frame.addEventListener('touchend',e=>{if(!start||!e.changedTouches.length)return;const end=e.changedTouches[0],x=start.x-end.clientX,y=start.y-end.clientY;start=null;if(Math.abs(x)>45&&Math.abs(x)>1.5*Math.abs(y))show(index+Math.sign(x)*direction());},{passive:true});
   frame.addEventListener('touchcancel',()=>start=null,{passive:true});
  }
  show(0,false);
 });
 setup('[data-ys-tabs]',host=>{
  const tabs=all(host,'[data-tab-index]'),panels=all(host,'[data-tab-panel]'),list=first(host,'[data-tablist]');
  if(!tabs.length||tabs.length!==panels.length)return;
  const uid=()=>{const doc=host.ownerDocument;let i=1;while(doc.getElementById('ys-article-tab-instance-'+i))i++;return 'ys-article-tab-instance-'+i;};
  let index=0,animation=null;
  list.id=uid();list.hidden=false;list.setAttribute('role','tablist');
  tabs.forEach((tab,i)=>{tab.id=list.id+'-tab-'+i;panels[i].id=list.id+'-panel-'+i;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panels[i].id);panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',tab.id);panels[i].tabIndex=0;});
  const show=(next,motion=true)=>{const old=index;index=(next+tabs.length)%tabs.length;animation?.cancel();tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(index===i));tab.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});if(old!==index&&motion&&!reduce())animation=panels[index].animate?.([{opacity:.55},{opacity:1}],{duration:160,easing:'ease-out'});};
  tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>show(i));tab.addEventListener('keydown',e=>{const rtl=getComputedStyle(host).direction==='rtl';let next;if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else if(e.key==='ArrowLeft')next=index+(rtl?1:-1);else if(e.key==='ArrowRight')next=index+(rtl?-1:1);else return;e.preventDefault();show(next);tabs[index].focus()});});show(0,false);
 });
 setup('.ys-block-toc',host=>{
  const links=all(host,'a[href^="#block-"]'),targets=links.map(link=>Array.from((host.closest('.cms-editorial-copy,.studio-body,#editor-preview')||root).querySelectorAll('.ys-article-block')).find(block=>'#'+block.id===link.getAttribute('href')));
  if(!links.length||!targets.some(Boolean))return;
  const select=index=>links.forEach((link,i)=>{if(i===index)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  links.forEach((link,i)=>link.addEventListener('click',()=>select(i)));
  if(!staticPreview&&'IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);if(visible.length)select(targets.indexOf(visible[0].target));},{rootMargin:'-10% 0px -65% 0px'});targets.filter(Boolean).forEach(t=>obs.observe(t));}
 });
 // Tooltip is visible to pointer and keyboard; original chart title and table
 // remain available in the no-JavaScript version.
 setup('[data-ys-chart]',host=>{
  const visual=first(host,'.ys-chart-visual');if(!visual)return;
  const tip=host.ownerDocument.createElement('div');tip.className='ys-plot-tooltip';tip.hidden=true;visual.after(tip);
  const show=e=>{const item=e.target.closest?.('g[aria-label]');if(!item||!visual.contains(item))return;tip.textContent=item.getAttribute('aria-label');tip.hidden=false;};
  const hide=e=>{if(!visual.contains(e.relatedTarget)){tip.hidden=true;tip.textContent='';}};
  visual.addEventListener('pointerover',show);visual.addEventListener('focusin',show);
  visual.addEventListener('pointerout',hide);visual.addEventListener('focusout',hide);
  host.addEventListener('input',()=>{tip.hidden=true});host.addEventListener('click',e=>{if(e.target.closest('[data-chart-reset]'))tip.hidden=true});
 });
 // Optional section appearance; never hide content pending JavaScript.
 if(!staticPreview&&!reduce()&&'IntersectionObserver' in window){
  const blocks=all(root,'.ys-article-block').filter(block=>!block.dataset.ysAppearanceMounted&&!block.matches(':focus-within'));
  if(blocks.length){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);if(!reduce()&&!entry.target.matches(':focus-within'))entry.target.animate?.([{opacity:.65,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});}},{threshold:.08});blocks.forEach(block=>{block.dataset.ysAppearanceMounted='1';observer.observe(block);});}
 }
}

