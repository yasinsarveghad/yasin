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
function chartVisual(block,lang) {
 const points=chartPoints(block);if(!points.length)return '';
 const max=Math.max(1,...points.map(p=>p.value));const fa=lang==='fa';
 const rows=points.map(p=>'<div class="ys-chart-row"><span>'+escapeHTML(p.label)+'</span><meter min="0" max="'+max+'" value="'+p.value+'"></meter><span data-chart-value>'+p.value+'</span></div>').join('');
 const inputs=points.map(p=>'<label><span>'+escapeHTML(p.label)+'</span> <input type="number" min="0" max="1000000000000" step="any" value="'+p.value+'"></label>').join('');
 const data=points.map(p=>'<tr><th scope="row">'+escapeHTML(p.label)+'</th><td data-chart-cell>'+p.value+'</td></tr>').join('');
 return '<div data-ys-chart><div class="ys-chart-visual" aria-hidden="true">'+rows+'</div><div class="cms-article-table" role="region" tabindex="0" aria-label="'+(fa?'داده‌های نمودار':'Chart data')+'"><table><thead><tr><th scope="col">'+(fa?'عنوان':'Label')+'</th><th scope="col">'+(fa?'مقدار':'Value')+'</th></tr></thead><tbody>'+data+'</tbody></table></div><div data-chart-controls hidden><p>'+(fa?'برای مقایسه، مقدارها را تغییر دهید؛ تغییرات فقط روی دستگاه شما هستند.':'Change values to compare; changes stay on your device.')+'</p>'+inputs+' <button type="button" data-chart-reset>'+(fa?'بازنشانی':'Reset')+'</button></div></div>';
}
// Self-contained so the same function runs in the dashboard and public page.
export function mountArticleCharts(root) {
 for(const chart of root.querySelectorAll('[data-ys-chart]')) {
  if(chart.dataset.chartMounted)continue;chart.dataset.chartMounted='1';
  const inputs=[...chart.querySelectorAll('input[type=number]')],meters=[...chart.querySelectorAll('meter')],values=[...chart.querySelectorAll('[data-chart-value]')],cells=[...chart.querySelectorAll('[data-chart-cell]')];
  const controls=chart.querySelector('[data-chart-controls]');if(!controls||!inputs.length)continue;
  const update=()=>{const nums=inputs.map(input=>input.value.trim()===''?NaN:Number(input.value));
   inputs.forEach((input,i)=>input.setAttribute('aria-invalid',String(!Number.isFinite(nums[i])||nums[i]<0||nums[i]>1e12)));
   if(nums.some(n=>!Number.isFinite(n)||n<0||n>1e12))return;
   const max=Math.max(1,...nums);nums.forEach((n,i)=>{meters[i].max=max;meters[i].value=n;values[i].textContent=String(n);cells[i].textContent=String(n)});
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
