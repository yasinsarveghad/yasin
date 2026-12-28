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
  return result;
 })};
}
export function blocksMarkdown(value) {
 if(!value?.blocks?.length)return '';
 return value.blocks.map(b=>{
  const title=b.title?'### '+b.title+'\n\n':'';
  if(b.type==='image')return b.url?'!['+(b.alt||'').replace(/[\]\n]/g,' ')+']('+b.url+')\n\n'+(b.caption||''):'';
  if(b.type==='code')return '```\n'+(b.text||'').replace(/```/g,'` ` `')+'\n```';
  if(b.type==='quote')return (b.text||'').split('\n').map(s=>'> '+s).join('\n');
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
export function renderArticleBlocks(value,{origin='https://helloyasin.com',previewMediaOrigin='',lang='en'}={}) {
 let model;try{model=cleanArticleBlocks(value)}catch{return ''}if(!model)return '';
 const rt=s=>richInline(s,origin);const heading=b=>b.title?'<h3>'+rt(b.title)+'</h3>':'';
 const ordered=(text,tag)=>'<'+tag+'>'+lines(text).map(line=>'<li>'+rt(line.replace(/^(?:[-*]|\d+[.)])\s*/,''))+'</li>').join('')+'</'+tag+'>';
 const rendered=model.blocks.map(b=>{let body='';switch(b.type){
  case 'text': body=lines(b.text).map(line=>{const h=/^(#{2,3})\s+(.+)$/.exec(line);return h?'<h'+h[1].length+'>'+rt(h[2])+'</h'+h[1].length+'>':'<p>'+rt(line)+'</p>'}).join('');break;
  case 'image': {const src=safeURL(b.url,origin,true,previewMediaOrigin);body=src?'<figure><img src="'+escapeHTML(src)+'" alt="'+escapeHTML(b.alt)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer">'+(b.caption?'<figcaption>'+rt(b.caption)+'</figcaption>':'')+'</figure>':paragraphs(b.alt||b.caption,origin);break;}
  case 'callout':body='<aside class="ys-block-callout">'+heading(b)+paragraphs(b.text,origin)+'</aside>';break;
  case 'quote':body='<blockquote>'+paragraphs(b.text,origin)+'</blockquote>'+(b.caption?'<p>'+rt(b.caption)+'</p>':'');break;
  case 'code':body='<pre dir="ltr" tabindex="0"><code>'+escapeHTML(b.text)+'</code></pre>';break;
  case 'table':body=table(b.text,origin,lang==='fa'?'جدول':'Table');break;
  case 'chart':body='<figure>'+heading(b)+(chartVisual(b,lang)||table(b.text,origin,lang==='fa'?'داده‌های نمودار':'Chart data'))+'</figure>';break;
  case 'diagram':body=heading(b)+diagramVisual(b.text);break;
  case 'metric':body='<div class="ys-block-metric">'+heading(b)+paragraphs(b.text,origin)+'</div>';break;
  case 'beforeAfter':body='<section>'+heading(b)+paragraphs(b.text,origin)+'</section>';break;
  case 'toc': {const items=model.blocks.filter(x=>x.id!==b.id&&x.title);body='<nav aria-label="'+escapeHTML(b.title||'Contents')+'">'+heading(b)+'<ol>'+items.map(x=>'<li><a href="#block-'+escapeHTML(x.id)+'">'+rt(x.title)+'</a></li>').join('')+'</ol></nav>';break;}
  case 'steps':body=heading(b)+ordered(b.text,'ol');break;
  case 'faq':body='<section>'+heading(b)+paragraphs(b.text,origin)+'</section>';break;
  case 'sources':body=heading(b)+ordered(b.text,'ul');break;
  case 'cta':{const href=safeURL(b.url,origin);body='<section>'+heading(b)+paragraphs(b.text,origin)+(href?'<a class="button button--primary" href="'+escapeHTML(href)+'">'+escapeHTML(b.title||'Continue')+'</a>':'')+'</section>';break;}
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
