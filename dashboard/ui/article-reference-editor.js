// Generic granular editor for safe descriptor-driven reference components.
import {cleanArticleBlocks} from './article-blocks.js?v=reference-2';
const clone=v=>JSON.parse(JSON.stringify(v));
const has=(obj,key)=>Object.prototype.hasOwnProperty.call(obj??{},key);
const asText=v=>Array.isArray(v)?v.join(', '):v??'';
export function referenceInspector(doc,block,definition,onChange,{mediaItems,origin='https://helloyasin.com',lang='en'}={}){
 const fa=lang==='fa',tr=(en,persian)=>fa?persian:en;
 const make=(tag,label='',className='')=>{const el=doc.createElement(tag);if(label)el.textContent=label;if(className)el.className=className;return el;};
 const root=make('div','','article-nested-editor ys-reference-inspector'),status=make('p','','article-nested-status');status.setAttribute('role','status');
 const button=(label,action)=>{const b=make('button',label,'button button--quiet');b.type='button';b.addEventListener('click',action);return b;};
 const invalid=()=>{status.textContent=tr('Invalid or incomplete value. The last valid version is still saved.','مقدار نامعتبر یا ناقص است؛ آخرین نسخهٔ معتبر حفظ می‌شود.');return false;};
 function apply(changes){
  try{
   const next=cleanArticleBlocks({version:1,blocks:[{...block,...changes}]}).blocks[0];
   for(const key of Object.keys(block))if(!has(next,key))delete block[key];
   Object.assign(block,next);status.textContent='';onChange();return true;
  }catch{return invalid();}
 }
 if(block.example===true){
  const demo=make('div','','ys-reference-demo-notice');
  demo.append(make('strong',tr('Example data — not ready to publish','دادهٔ نمونه؛ هنوز آماده انتشار نیست')),make('p',tr('Edit the sample text, values and media. Confirm only when the content is accurate.','متن، اعداد و تصاویر نمونه را تغییر دهید؛ فقط بعد از بررسی صحت، تأیید کنید.')));
  demo.append(button(tr('Confirm as article content','تأیید به‌عنوان محتوای مقاله'),()=>{if(apply({example:false}))demo.remove()}));root.append(demo);
 }
 const displayName=key=>key.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^\w/,m=>m.toUpperCase());
 const textFields=new Map((definition.fields??[]).map(key=>[key,{key,label:displayName(key),kind:'text',maxLength:key==='text'?16000:/^(?:title|filename|language|unit|.*Title|.*Label)$/.test(key)?240:2048}]));
 for(const desc of definition.inspector??[])textFields.set(desc.key,{...textFields.get(desc.key),...desc});
 function inputField(desc,value,change){
  const field=make('label','','field');field.append(make('span',desc.label??displayName(desc.key)));
  const kind=desc.kind||'text';
  if(kind==='select'){
   const el=make('select');let opts=desc.options??[];
   for(const opt of opts){const v=typeof opt==='object'?opt.value:opt, label=typeof opt==='object'?opt.label:opt;const option=make('option',String(label));option.value=String(v);el.append(option);}
   el.value=String(value??(typeof opts[0]==='object'?opts[0].value:opts[0])??'');
   el.addEventListener('change',()=>{if(change(el.value)===false)el.value=String(value??el.value)});
   field.append(el);return field;
  }
  const long=kind==='text'&&((desc.maxLength??0)>300||desc.key==='text'||desc.key==='description');
  const el=make(long?'textarea':'input');el.value=asText(value);
  if(kind==='number'){el.type='number';el.step=String(desc.step??'any');if(desc.min!==undefined)el.min=String(desc.min);if(desc.max!==undefined)el.max=String(desc.max);}
  else if(kind==='color'){el.type='color';el.value=/^#[0-9a-f]{6}$/i.test(String(value||''))?value:'#0877ed';}
  else el.maxLength=desc.maxLength??2048;
  el.addEventListener('input',()=>{
   if(kind==='number'){
    if(el.value.trim()===''){change(undefined);return;}
    const v=Number(el.value);
    if(!Number.isFinite(v)||(desc.min!==undefined&&v<desc.min)||(desc.max!==undefined&&v>desc.max)){invalid();return;}change(v);
   }else if(kind==='color'){if(/^#[0-9a-f]{6}$/i.test(el.value))change(el.value);else invalid();}
   else change(el.value);
  });field.append(el);return field;
 }
 function imageField(desc,value,change){
  let image={url:'',alt:'',caption:'',...(value&&typeof value==='object'?value:{})};
  const box=make('fieldset','','article-nested-row article-media-field');box.append(make('legend',desc.label||'Image'));
  const update=(key,v)=>{const next={...image,[key]:v};if(change(next)!==false)image=next;};
  const urlField=inputField({key:'url',label:tr('Image URL','نشانی تصویر'),kind:'text',maxLength:2048},image.url,v=>update('url',v));box.append(urlField);
  if(mediaItems){const selectButton=button(tr('Choose uploaded image','انتخاب تصویر بارگذاری‌شده'),async()=>{
    selectButton.disabled=true;status.textContent=tr('Loading media…','در حال بارگیری تصاویر…');
    try{const items=await mediaItems(),select=make('select'),none=make('option',tr('Select an image','یک تصویر انتخاب کنید'));none.value='';select.append(none);select.setAttribute('aria-label',(desc.label||'Image')+' · '+tr('Uploaded images','تصاویر بارگذاری‌شده'));
     for(const item of items??[]){if(typeof item.url!=='string')continue;const option=make('option',item.name||item.url);option.value=item.url;select.append(option);}
     if(select.options.length===1){status.textContent=tr('No uploaded images yet. Upload them in Media.','تصویری بارگذاری نشده. از بخش رسانه آن را بارگذاری کنید.');return;}
     select.addEventListener('change',()=>{if(!select.value)return;update('url',select.value);urlField.querySelector('input,textarea').value=image.url;});box.append(select);status.textContent='';selectButton.remove();
    }catch{status.textContent=tr('Media could not be loaded. Paste an image URL instead.','تصاویر بارگیری نشدند. نشانی تصویر را وارد کنید.');}finally{selectButton.disabled=false;}
   });box.append(selectButton);}
  box.append(inputField({key:'alt',label:tr('Image description','توضیح تصویر'),kind:'text',maxLength:240},image.alt,v=>update('alt',v)),inputField({key:'caption',label:tr('Caption','شرح تصویر'),kind:'text',maxLength:1000},image.caption,v=>update('caption',v)));return box;
 }
 function field(desc,value,change){return desc.kind==='image'?imageField(desc,value,change):inputField(desc,value,change);}
 function rowGroup(desc){
  let rows=clone(block[desc.key]??[]);
  const section=make('section','','article-nested-section'),list=make('div','','article-nested-rows'),limit=desc.limit??12;
  const heading=make('h4',(desc.label||displayName(desc.key))+' · '+tr('Up to ','حداکثر ')+limit);
  const add=button(tr('Add item','افزودن مورد'),()=>{
   if(rows.length>=limit)return;
   const defaults=desc.defaults&&typeof desc.defaults==='object'&&!Array.isArray(desc.defaults)?clone(desc.defaults):{};
   // IDs are deterministic per newly-created row and editable by the author.
   if(desc.fields?.some(f=>f.key==='id')&&!defaults.id)defaults.id='item-'+(globalThis.crypto?.randomUUID?.()??String(Date.now()));
   const next=[...rows,defaults];if(commitRows(next))draw();else{rows=next;draw();}
  });
  function commitRows(next){if(!apply({[desc.key]:next}))return false;rows=clone(block[desc.key]??next);return true;}
  function change(index,key,value){const next=clone(rows);next[index][key]=value;if(!commitRows(next)){rows=next;return false;}return true;}
  function move(index,delta){const next=clone(rows);[next[index],next[index+delta]]=[next[index+delta],next[index]];if(commitRows(next))draw();}
  function draw(){
   list.replaceChildren();rows.forEach((row,index)=>{
    const card=make('div','','article-nested-row');card.append(make('strong',(desc.label||displayName(desc.key))+' '+(index+1)));
    for(const f of desc.fields??[])card.append(field(f,row[f.key],value=>change(index,f.key,value)));
    const actions=make('div','','article-card-actions');const up=button(tr('Move item up','انتقال مورد به بالا'),()=>move(index,-1)),down=button(tr('Move item down','انتقال مورد به پایین'),()=>move(index,1));
    up.disabled=index===0;down.disabled=index===rows.length-1;
    const duplicate=button(tr('Duplicate item','تکثیر مورد'),()=>{const next=clone(rows),item=clone(rows[index]);if(has(item,'id'))item.id='item-'+(globalThis.crypto?.randomUUID?.()??String(Date.now()));next.splice(index+1,0,item);if(commitRows(next))draw();});duplicate.disabled=rows.length>=limit;
    actions.append(up,down,duplicate,button(tr('Remove item','حذف مورد'),()=>{const next=clone(rows);next.splice(index,1);if(commitRows(next))draw();else{rows=next;draw();}}));card.append(actions);list.append(card);
   });add.disabled=rows.length>=limit;
  }
  section.append(heading,list,add);draw();return section;
 }
 for(const desc of textFields.values())root.append(desc.kind==='rows'?rowGroup(desc):field(desc,block[desc.key],value=>apply({[desc.key]:value})));
 root.append(status);return root;
}

