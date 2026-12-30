import {CARD_PRESETS,CARD_TINTS,chartPoints,renderArticleBlocks,cleanArticleBlocks,mountArticleInteractions,mountReferenceInteractions,REFERENCE_TYPES} from './article-blocks.js?v=reference-2';
import {referenceInspector} from './article-reference-editor.js?v=reference-2';
import {referenceExample,referenceExampleWidth} from './article-reference-examples.js?v=reference-2';
const fence = String.fromCharCode(96).repeat(3);
const securityCharacters = /[\s<>"'\\\u0000-\u001f]/u;
const uploadPath = /^\/(?:media|cms\/media)\/[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:webp|png|jpg|gif|avif)$/i;
const articleImagePath = /^\/(?:concept-02|guides|work|journal|sidefolio|assets|templates|design-system)\//;

function element(doc, tag, text, className) {
  const node = doc.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function publicURL(value, origin, kind = 'link') {
  const input = String(value ?? '').trim();
  if (!input || input.length > 2048 || input.startsWith('//') || securityCharacters.test(input)) return null;
  if (kind === 'link' && input.startsWith('#')) return input;
  if (!input.startsWith('/') && !/^https?:\/\//i.test(input)) return null;
  try {
    const url = new URL(input, origin);
    if (url.username || url.password) return null;
    if (kind === 'link') return url.href;
    if (url.protocol !== 'https:') return null;
    if (url.origin === origin && uploadPath.test(url.pathname)) {
      return origin + url.pathname.replace(/^\/media\//, '/cms/media/');
    }
    if (input.startsWith('/') && !articleImagePath.test(url.pathname)) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function articleImageMarkdown(path, origin) {
  return typeof path === 'string' && publicURL(path,origin,'image') ? '![](' + path + ')' : null;
}

const inlineTokens = /`(?<code>[^`\n]+)`|\[(?<label>[^\]\n]+)\]\((?<target>(?:[^\s()<>]|\([^()\s<>]*\))+)\)|\*\*(?<strong>[^*\n]+)\*\*|\*(?<emphasis>[^*\n]+)\*/g;
const markdownTarget = /^(?:[^\s()<>]|\([^()\s<>]*\))+$/;
const markdownImage = /^!\[([^\]\n]*)\]\((\S+)\)$/;

function inline(doc, parent, text, origin) {
  let position = 0;
  for (const match of text.matchAll(inlineTokens)) {
    const {code,label,target,strong,emphasis} = match.groups;
    parent.append(text.slice(position, match.index));
    if (label) {
      const href = publicURL(target, origin);
      if (!href) parent.append(label);
      else {
        const anchor = element(doc, 'a', label);
        anchor.href = href;
        if (!href.startsWith('#')) {
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
        }
        parent.append(anchor);
      }
    } else {
      parent.append(element(doc, code ? 'code' : strong ? 'strong' : 'em', code ?? strong ?? emphasis));
    }
    position = match.index + match[0].length;
  }
  parent.append(text.slice(position));
}

function cells(line) {
  if (!line.startsWith('|') || !line.endsWith('|') || line.length < 3) return [];
  const result = [];
  let cell = '';
  for (let index = 1; index < line.length - 1; index++) {
    const character = line[index];
    if (character === '\\' && line[index + 1] === '|' && index + 1 < line.length - 1) {
      cell += '|';
      index++;
    } else if (character === '|') {
      result.push(cell.trim());
      cell = '';
    } else {
      cell += character;
    }
  }
  result.push(cell.trim());
  return result;
}

export function renderArticleMarkdown(doc, source, origin) {
  const preview = element(doc, 'div', '', 'preview-article-body');
  const body = String(source ?? '').split(/\r?\n/);
  let paragraph = [];
  let list;
  const append = (parent, tag, text) => {
    const node = element(doc, tag);
    inline(doc, node, text, origin);
    parent.append(node);
    return node;
  };
  function flushParagraph() {
    if (paragraph.length) append(preview, 'p', paragraph.join(' '));
    paragraph = [];
  }

  for (let index = 0; index < body.length; index++) {
    const raw = body[index];
    const line = raw.trim();
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    const listItem = /^(?:(\d{1,9})[.)]|[-*])\s+(.+)$/.exec(line);
    if (!listItem) list = undefined;
    if (!line) {
      flushParagraph();
    } else if (/^```(?:[A-Za-z0-9_+-]{1,24})?$/.test(line)) {
      flushParagraph();
      const lines = [];
      while (index + 1 < body.length && body[index + 1].trim() !== fence) lines.push(body[++index]);
      index++;
      const code = element(doc, 'code', lines.join('\n'));
      const block = element(doc, 'pre');
      block.dir = 'ltr';
      block.tabIndex = 0;
      block.append(code);
      preview.append(block);
    } else if (heading) {
      flushParagraph();
      append(preview, heading[1].length === 2 ? 'h4' : 'h5', heading[2]);
    } else if (listItem) {
      flushParagraph();
      const name = listItem[1] ? 'ol' : 'ul';
      if (list?.localName !== name) {
        list = element(doc, name);
        if (listItem[1] && listItem[1] !== '1') list.start = Number(listItem[1]);
        preview.append(list);
      }
      append(list, 'li', listItem[2]);
    } else if (/^>(?:\s|$)/.test(line)) {
      flushParagraph();
      const quote = element(doc, 'blockquote');
      const lines = [line.slice(1).trim()];
      while (/^\s*>(?:\s|$)/.test(body[index + 1] ?? '')) {
        lines.push(body[++index].trim().slice(1).trim());
      }
      for (const text of lines.join('\n').split(/\n{2,}/).filter(Boolean)) append(quote,'p',text.replace(/\n/g,' '));
      preview.append(quote);
    } else if (/^-{3,}$/.test(line)) {
      flushParagraph();
      preview.append(doc.createElement('hr'));
    } else if (markdownImage.test(line)) {
      flushParagraph();
      const [, alt, value] = markdownImage.exec(line);
      const href = publicURL(value, origin, 'image');
      if (href) {
        const figure = element(doc, 'figure');
        const img = doc.createElement('img');
        img.src = value.startsWith('/media/') && uploadPath.test(new URL(value,origin).pathname)
          ? new URL(value,doc.location.origin).href
          : href;
        img.alt = alt;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        figure.append(img);
        preview.append(figure);
      } else if (alt) preview.append(element(doc,'p',alt));
    } else if (line.startsWith('|') && index + 1 < body.length) {
      const headings = cells(line);
      const separators = cells(body[index + 1].trim());
      if (headings.length && headings.length === separators.length && separators.every(cell => /^:?-{3,}:?$/.test(cell))) {
        flushParagraph();
        const scroll = element(doc, 'div', '', 'preview-article-table');
        scroll.setAttribute('role','region');
        scroll.setAttribute('aria-label','Table');
        scroll.tabIndex = 0;
        const table = doc.createElement('table');
        const header = table.createTHead().insertRow();
        for (const text of headings) append(header, 'th', text).scope = 'col';
        const rows = table.createTBody();
        index++;
        while (index + 1 < body.length) {
          const row = cells(body[index + 1].trim());
          if (row.length !== headings.length) break;
          const tr = rows.insertRow();
          for (const text of row) append(tr, 'td', text);
          index++;
        }
        scroll.append(table);
        preview.append(scroll);
      } else paragraph.push(line);
    } else paragraph.push(line);
  }
  flushParagraph();
  return preview;
}

function selection(input) {
  return [input.selectionStart, input.selectionEnd];
}

function replace(input, range, text, activeOffset = 0, activeLength = text.length) {
  if (input.matches(':disabled') || input.closest('[inert]')) return false;
  const [start, end] = range;
  if (input.maxLength >= 0 && input.value.length - (end - start) + text.length > input.maxLength) return false;
  input.setRangeText(text, start, end, 'end');
  input.focus({preventScroll:true});
  input.setSelectionRange(start + activeOffset, start + activeOffset + activeLength);
  input.dispatchEvent(new input.ownerDocument.defaultView.Event('input', {bubbles:true}));
  return true;
}

export function articleComposer(field, origin) {
  const doc = field.ownerDocument;
  const input = field.querySelector('textarea');
  const composer = element(doc,'div','','article-composer');
  const tools = element(doc,'div','','article-formatting');
  tools.setAttribute('role','group');
  tools.setAttribute('aria-label','Article formatting');
  const hint = element(doc,'small','Paste Markdown or format selected text. Only supported formatting appears on the Journal.','article-editor-hint');
  hint.id = 'article-formatting-hint';
  input.setAttribute('aria-describedby',hint.id);
  input.rows = 14;
  const count = element(doc,'small','','article-editor-count');
  const feedback = element(doc,'small','','article-editor-status');
  feedback.setAttribute('role','status');
  function updateCount() {
    count.textContent = input.value.length.toLocaleString() + ' / ' + input.maxLength.toLocaleString() + ' characters';
  }
  const change = (range, text, offset, length) => {
    if (!replace(input,range,text,offset,length)) feedback.textContent = 'This change exceeds the article length limit.';
    else feedback.textContent = '';
  };
  function tool(label, action, title = '') {
    const button = element(doc,'button',label,'article-format-control');
    button.type = 'button';
    button.disabled = input.disabled;
    if (title) button.title = title;
    button.addEventListener('click',action);
    return button;
  }
  function inlineStyle(marker, sample) {
    const range = selection(input);
    const selected = input.value.slice(...range).replace(/\r?\n/g, ' ') || sample;
    change(range,marker + selected + marker,marker.length,selected.length);
  }
  function block(marker, sample) {
    const [from, to] = selection(input);
    const start = from > 0 ? input.value.lastIndexOf('\n',from-1) + 1 : 0;
    const lineEnd = input.value.indexOf('\n',Math.max(from,to-1));
    const end = lineEnd < 0 ? input.value.length : lineEnd;
    const text = input.value.slice(start,end);
    const lines = (text || sample).split('\n').map((line,index) => {
      const prefix = marker === 'number' ? index + 1 + '. ' : marker;
      const clean = line.replace(/^(?:#{1,6}|[-*]|\d+[.)]|>)\s+/,'');
      return prefix + clean;
    }).join('\n');
    change([start,end],lines,text ? 0 : lines.length - sample.length,text ? lines.length : sample.length);
  }
  function separatedBlock(content) {
    const range = selection(input);
    const before = range[0] && !input.value.slice(0,range[0]).endsWith('\n\n') ? '\n\n' : '';
    const after = range[1] < input.value.length && !input.value.slice(range[1]).startsWith('\n\n') ? '\n\n' : '';
    change(range,before + content + after,before.length,content.length);
  }
  const insert = element(doc,'div','','article-link-dialog');
  insert.hidden = true;
  const linkCaption = doc.createElement('input');
  const linkAddress = doc.createElement('input');
  linkAddress.inputMode = 'url';
  linkAddress.dir = 'ltr';
  const captionLabel = element(doc,'label','','field');
  const captionTitle = element(doc,'span');
  const addressLabel = element(doc,'label','','field');
  addressLabel.append(element(doc,'span','Destination'),linkAddress);
  captionLabel.append(captionTitle,linkCaption);
  let linkMode;
  let linkRange;
  const insertButton = tool('Insert',() => {
    const href = linkAddress.value.trim();
    if (!publicURL(href,origin,linkMode) || linkMode === 'link' && !markdownTarget.test(href)) {
      feedback.textContent = 'Enter a safe website path or URL.';
      linkAddress.focus();
      return;
    }
    const label = linkCaption.value.trim().replace(/[\[\]\r\n]/g,' ');
    if (linkMode !== 'image' && !label) {
      feedback.textContent = 'Enter the link text.';
      linkCaption.focus();
      return;
    }
    const markdown = (linkMode === 'image' ? '!' : '') + '[' + label + '](' + href + ')';
    if (linkMode === 'image') {
      input.setSelectionRange(...linkRange);
      separatedBlock(markdown);
    } else change(linkRange,markdown,markdown.length,0);
    if (!feedback.textContent) insert.hidden = true;
  });
  const dismiss = tool('Cancel',() => {
    insert.hidden = true;
    feedback.textContent = '';
    input.focus();
  });
  const insertActions = element(doc,'div','','article-formatting');
  insertActions.append(insertButton,dismiss);
  insert.append(captionLabel,addressLabel,insertActions);

  function startInsertion(kind) {
    linkMode = kind;
    linkRange = selection(input);
    captionTitle.textContent = kind === 'image' ? 'Image description' : 'Link text';
    linkCaption.placeholder = kind === 'image' ? 'Describe what matters, or leave blank for a decorative image' : '';
    if (kind === 'image') linkCaption.maxLength = 240;
    else linkCaption.removeAttribute('maxlength');
    linkCaption.value = kind === 'image' ? '' : input.value.slice(...linkRange);
    linkAddress.value = '';
    linkAddress.placeholder = kind === 'image' ? '/media/… or https://…' : '/services/ or https://…';
    insert.hidden = false;
    feedback.textContent = '';
    linkCaption.focus();
  }
  insert.addEventListener('keydown',event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      dismiss.click();
    } else if (event.key === 'Enter' && event.target.matches('input')) {
      event.preventDefault();
      insertButton.click();
    }
  });
  tools.append(
    tool('Heading',() => block('## ','Heading')),
    tool('Subheading',() => block('### ','Subheading')),
    tool('Bold',() => inlineStyle('**','bold text'),'Ctrl or Command + B'),
    tool('Italic',() => inlineStyle('*','italic text'),'Ctrl or Command + I'),
    tool('Bullets',() => block('- ','List item')),
    tool('Numbered list',() => block('number','List item')),
    tool('Quote',() => block('> ','Quote')),
    tool('Link',() => startInsertion('link')),
    tool('Image',() => startInsertion('image')),
    tool('Code',() => separatedBlock(fence + '\n' + (input.value.slice(...selection(input)) || 'Code') + '\n' + fence)),
    tool('Table',() => separatedBlock('| Column | Detail |\n| --- | --- |\n| Item | Description |')),
    tool('Divider',() => separatedBlock('---')),
  );
  input.addEventListener('keydown',event => {
    if (event.altKey || !(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key !== 'b' && key !== 'i') return;
    event.preventDefault();
    if (key === 'b') inlineStyle('**','bold text');
    else inlineStyle('*','italic text');
  });
  input.addEventListener('input',updateCount);
  updateCount();
  composer.append(tools,insert,field,feedback,count,hint);
  return composer;
}

// Structured cards reuse the existing block schema and leave Markdown intact.
export function articleBlockEditor(doc,registry,initial,onChange,lang='en',options={}) {
 const fa=lang==='fa',tr=(en,faText)=>fa?faText:en;
 const wrapper=element(doc,'section','','article-block-editor');wrapper.lang=lang;wrapper.dir=['fa','ar'].includes(lang)?'rtl':'ltr';
 wrapper.setAttribute('aria-label',tr('Article cards','کارت‌های مقاله'));

 let data=initial?JSON.parse(JSON.stringify(initial)):{version:1,blocks:[]};
 let snapshot=JSON.stringify(data);
 const past=[],future=[];
 const undo=button(tr('Undo','واگرد'),()=>travel(past,future),true);
 const redo=button(tr('Redo','از نو'),()=>travel(future,past),true);
 function sync(){undo.disabled=!past.length;redo.disabled=!future.length;onChange(JSON.parse(snapshot))}
 function travel(from,to){if(!from.length)return;to.push(snapshot);snapshot=from.pop();data=JSON.parse(snapshot);sync();render()}
 const save=()=>{const next=JSON.stringify(data);if(next===snapshot)return;past.push(snapshot);if(past.length>30)past.shift();future.length=0;snapshot=next;sync();refresh()};
 const controls=element(doc,'div','','article-card-toolbar');
 const presets=doc.createElement('select');presets.setAttribute('aria-label',tr('Card layout','طرح کارت'));
 const presetNames={guide:tr('Guide','راهنما'),comparison:tr('Comparison','مقایسه'),caseStudy:tr('Case study','مطالعهٔ موردی')};
 for(const [key,def] of Object.entries(CARD_PRESETS)){const option=element(doc,'option',presetNames[key]||def.label);option.value=key;presets.append(option)}
 const addPreset=element(doc,'button',tr('Add card','افزودن کارت'),'button button--quiet');addPreset.type='button';
 const picker=doc.createElement('select');picker.setAttribute('aria-label',tr('Block type','نوع بلوک'));
 for(const [type,def] of Object.entries(registry)){const option=element(doc,'option',def.label);option.value=type;picker.append(option)}
 const add=element(doc,'button',tr('Add blank block','افزودن بلوک خالی'),'button button--quiet');add.type='button';controls.append(presets,addPreset,picker,add);
 const samplePanel=element(doc,'section','','studio-reference-example');samplePanel.hidden=true;
 const sampleHeading=element(doc,'strong',tr('Editable example · demo data','نمونهٔ قابل ویرایش · دادهٔ آزمایشی'));
 const samplePreview=element(doc,'div','','studio-reference-thumbnail');samplePreview.setAttribute('aria-hidden','true');samplePreview.setAttribute('inert','');
 const sampleStage=element(doc,'div','','studio-reference-thumbnail-stage');samplePreview.append(sampleStage);
 const previewExample=button(tr('Preview example','پیش‌نمایش نمونه'),()=>openExample());
 const insertExample=button(tr('Insert editable example','افزودن نمونهٔ قابل ویرایش'),()=>{
   const sample=referenceExample(picker.value,crypto.randomUUID(),true);if(sample&&data.blocks.length<100)addBlocks([sample]);
 });
 samplePanel.append(sampleHeading,samplePreview,previewExample,insertExample);controls.append(samplePanel);
 const exampleDialog=doc.createElement('dialog');exampleDialog.className='studio-reference-dialog';exampleDialog.setAttribute('aria-label',tr('Interactive example preview','پیش‌نمایش تعاملی نمونه'));
 const exampleDialogHead=element(doc,'header','','studio-reference-dialog-head');
 const exampleTitle=element(doc,'strong','');const closeExample=button(tr('Close preview','بستن پیش‌نمایش'),()=>{if(typeof exampleDialog.close==='function')exampleDialog.close();else exampleDialog.removeAttribute('open')});
 exampleDialogHead.append(exampleTitle,closeExample);
 const exampleBody=element(doc,'div','','studio-reference-dialog-body preview-article-body');exampleBody.addEventListener('click',e=>{if(e.target.closest?.('a'))e.preventDefault()});
 const exampleHint=element(doc,'p',tr('Demo content. Insert it to edit every field; publishing requires explicit confirmation.','محتوای نمونه؛ برای ویرایش همه فیلدها آن را اضافه کنید. انتشار نیاز به تأیید دارد.'),'studio-reference-example-hint');
 const insertFromDialog=button(tr('Insert editable example','افزودن نمونهٔ قابل ویرایش'),()=>{closeExample.click();insertExample.click()});
 exampleDialog.append(exampleDialogHead,exampleHint,exampleBody,insertFromDialog);
 function openExample(){const sample=referenceExample(picker.value,'reference-dialog',false);if(!sample)return;
  exampleTitle.textContent=registry[picker.value]?.label||'';exampleDialog.style.setProperty('--example-dialog-width',Math.max(480,Math.min(1280,referenceExampleWidth(picker.value)+48))+'px');exampleBody.innerHTML=renderArticleBlocks({version:1,blocks:[sample]},{...options,lang});
  if(typeof exampleDialog.showModal==='function')exampleDialog.showModal();else exampleDialog.setAttribute('open','');
  mountReferenceInteractions(exampleBody);
 }
 function updateExamplePreview(){const type=picker.value,sample=referenceExample(type,'reference-thumbnail',false);
  samplePanel.hidden=!sample;add.textContent=sample?tr('Add blank block','افزودن بلوک خالی'):tr('Add block','افزودن بلوک');
  if(!sample){sampleStage.replaceChildren();return;}
  const w=referenceExampleWidth(type),space=samplePreview.clientWidth||210,ratio=Math.min(.65,space/w);
  sampleStage.style.setProperty('--example-width',w+'px');sampleStage.style.setProperty('--example-scale',String(ratio));
  sampleStage.innerHTML=renderArticleBlocks({version:1,blocks:[sample]},{...options,lang});
  mountReferenceInteractions(sampleStage,{staticPreview:true});sampleStage.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(el=>el.tabIndex=-1);
  samplePreview.style.setProperty('--example-height',Math.min(170,Math.max(82,sampleStage.scrollHeight*ratio))+'px');
 }

 const list=element(doc,'ol','','article-card-outline');const rail=element(doc,'aside','','studio-rail'),canvas=element(doc,'div','','studio-canvas');
 const inspector=element(doc,'aside','','studio-inspector'),header=element(doc,'div','','studio-meta');
 const outline=element(doc,'div','','studio-index'),library=element(doc,'details','','studio-library');
 const search=element(doc,'input');search.type='search';search.placeholder=tr('Find a block','جستجوی بلوک');
 search.setAttribute('aria-label',search.placeholder);
 const catalog=[[tr('Story','روایت'),['text','image','quote','callout','toc','code','gallery','annotation']],[tr('Data','داده'),['chart','metric','diagram','table','beforeAfter','architecture','calculator']],[tr('Guide','راهنما'),['steps','faq','sources','cta','tabs']]];
 const referenceKinds=Object.keys(registry).filter(type=>registry[type]?.inspector&&Object.prototype.hasOwnProperty.call(REFERENCE_TYPES,type));
 if(referenceKinds.length)catalog.push([tr('Reference components','کامپوننت‌های مرجع'),referenceKinds]);
 const available=new Set(catalog.flatMap(([,types])=>types));
 for(const type of Object.keys(registry))if(!available.has(type))catalog[0][1].push(type);
 function filter(){
  const previous=picker.value;
  picker.replaceChildren();
  for(const [label,types] of catalog){
   const group=doc.createElement('optgroup');group.label=label;
   for(const type of types)if(registry[type]?.label.toLowerCase().includes(search.value.trim().toLowerCase())){
    const opt=element(doc,'option',registry[type].label);opt.value=type;group.append(opt);
   }
   if(group.children.length)picker.append(group);
  }
  if([...picker.querySelectorAll('option')].some(o=>o.value===previous))picker.value=previous;
  add.disabled=!picker.children.length;updateExamplePreview();
 }
 search.addEventListener('input',filter);picker.addEventListener('change',updateExamplePreview);search.value='';filter();picker.before(search);
 library.append(element(doc,'summary',tr('＋ Add section','＋ افزودن بخش')),controls);
 rail.append(element(doc,'h3',tr('Sections','بخش‌ها')),outline,library,undo,redo);
 inspector.append(header,list);wrapper.append(rail,canvas,inspector,exampleDialog);
 let selected=-1,drag=null,insertAt=null;
 const hero=element(doc,'div','','studio-hero');
 wrapper.attachFields=fields=>{header.append(element(doc,'h3',tr('Article header','مشخصات مقاله')),...fields);select(Math.min(options.selection??-1,groups().length-1),false)};
 wrapper.updateHero=nodes=>hero.replaceChildren(...nodes);
 function select(n,scroll=true){
  selected=n;options.remember?.(n);header.hidden=n!==-1;list.hidden=n===-1;
  [...list.children].forEach((node,i)=>node.hidden=i!==n);
  [...outline.children].forEach((node,i)=>node.setAttribute('aria-pressed',String(i===n+1)));
  const frames=[...canvas.querySelectorAll('.studio-frame')];
  frames.forEach((node,i)=>node.classList.toggle('is-selected',i===n+1));
  if(scroll)(doc.defaultView?.matchMedia?.('(max-width:740px)').matches?inspector:frames[n+1])?.scrollIntoView?.({block:'nearest'});
 }
 function refresh(){
  const bodies=canvas.querySelectorAll('.studio-body');
  groups().forEach(({start,end},i)=>{
   const blocks=data.blocks.slice(start,end),first=blocks[0],tile=outline.children[i+1];
   if(!tile)return;
   const body=bodies[i];
   body.innerHTML=renderArticleBlocks({version:1,blocks},{...options,lang});
   // Namespace canvas IDs before mounting: the full reading preview may coexist.
   const canvasIds=new Map();
   body.querySelectorAll('[id]').forEach(el=>{const before=el.id;const next='canvas-'+before;canvasIds.set(before,next);el.id=next});
   body.querySelectorAll('[aria-controls],[aria-labelledby],[aria-describedby],[marker-end],[marker-start],[marker-mid],[fill],[stroke],[clip-path],[mask],[filter],[href]').forEach(el=>{
    for(const attr of ['aria-controls','aria-labelledby','aria-describedby'])if(el.hasAttribute(attr))el.setAttribute(attr,el.getAttribute(attr).split(' ').map(id=>canvasIds.get(id)||id).join(' '));
    for(const attr of ['marker-end','marker-start','marker-mid','fill','stroke','clip-path','mask','filter'])if(el.hasAttribute(attr))el.setAttribute(attr,el.getAttribute(attr).replace(/url\(#([^)]*)\)/g,(_,id)=>'url(#'+(canvasIds.get(id)||id)+')'));
    const href=el.getAttribute('href');if(href?.startsWith('#')&&canvasIds.has(href.slice(1)))el.setAttribute('href','#'+canvasIds.get(href.slice(1)));
   });
   // Use the reader component initialization, without canvas scroll observers.
   if(typeof window!=='undefined'&&blocks.some(block=>['calculator','annotation','gallery','tabs','architecture'].includes(block.type)))mountArticleInteractions(body,{staticPreview:true});
   if(typeof window!=='undefined'&&blocks.some(block=>Object.prototype.hasOwnProperty.call(REFERENCE_TYPES,block.type)))mountReferenceInteractions(body,{staticPreview:true});
   // Keep the new cards' control silhouettes in the canvas, without interaction.
   body.querySelectorAll('input,button,select,textarea').forEach(el=>{
    const block=el.closest('.ys-article-block');
    const type=blocks[[...body.querySelectorAll('.ys-article-block')].indexOf(block)]?.type;
    if(['calculator','annotation','gallery','tabs','architecture'].includes(type)||Object.prototype.hasOwnProperty.call(REFERENCE_TYPES,type)){el.disabled=true;el.tabIndex=-1;}
    else el.remove();
   });
   body.querySelectorAll('a').forEach(el=>el.removeAttribute('href'));
   [...body.querySelectorAll('.ys-article-block')].forEach((el,j)=>{
    if(!el.textContent.trim()&&!el.querySelector('img'))el.textContent=registry[blocks[j].type].label;
   });
   if(!body.textContent.trim()&&!body.querySelector('img'))body.textContent=registry[first.type].label;
   tile.querySelector('strong').textContent=(first.title||first.text||registry[first.type].label).split('\n')[0].slice(0,45);
   const thumb=tile.querySelector('.studio-mini'),points=chartPoints(blocks.find(b=>b.type==='chart')||{});
   thumb.replaceChildren();
   if(points.length){
    const max=Math.max(1,...points.map(p=>p.value));
    for(const point of points){const bar=element(doc,'i');bar.style.height=Math.max(4,point.value*100/max)+'%';thumb.append(bar)}
   }else if(body.querySelector('img'))thumb.append(body.querySelector('img').cloneNode());
   else if(body.querySelector('.ys-flow-diagram'))thumb.append(body.querySelector('.ys-flow-diagram').cloneNode(true));
   else thumb.textContent=(Object.prototype.hasOwnProperty.call(REFERENCE_TYPES,first.type)?(body.innerText||body.textContent).replace(/\s+/g,' '):body.textContent).trim().slice(0,110);
  });
 }
 library.addEventListener('toggle',()=>{if(!library.open)insertAt=null;else updateExamplePreview()});
 function addBlocks(blocks){
  const pos=insertAt??data.blocks.length;
  selected=groups().filter(c=>c.start<pos).length;
  data.blocks.splice(pos,0,...blocks);insertAt=null;library.open=false;
  save();render();select(selected);
 }
 function frame(n,body){
  const box=element(doc,'section','','studio-frame');
  const edit=button(tr('Edit','ویرایش'),()=>{select(n,false);inspector.scrollIntoView?.({block:'nearest'})});
  edit.className='studio-edit';box.append(edit,body);
  box.addEventListener('click',e=>{
   if(e.target.closest('a'))e.preventDefault();
   if(e.target===edit)return;
   select(n,false);
   const block=e.target.closest('.ys-article-block');
   if(block&&n>=0){const index=[...body.querySelectorAll('.ys-article-block')].indexOf(block);
    list.children[n].querySelectorAll('details.article-block').forEach((d,i)=>d.open=i===index)}
   if(doc.defaultView?.matchMedia?.('(max-width:740px)').matches)inspector.scrollIntoView?.({block:'start'});
  });
  const plus=button('＋',()=>{
   insertAt=n<0?0:groups()[n].end;
   library.open=true;library.scrollIntoView?.({block:'nearest'});picker.focus?.();
  });
  plus.className='studio-plus';plus.setAttribute('aria-label',tr('Insert section after ','درج بخش بعد از ')+(n+2));
  canvas.append(box,plus);
 }
 function groups(){const out=[];for(let i=0;i<data.blocks.length;){const start=i,id=data.blocks[i].card?.id;if(id){while(i<data.blocks.length&&data.blocks[i].card?.id===id)i++}else i++;out.push({start,end:i,card:data.blocks[start].card})}return out;}
 function button(label,action,disabled=false){const b=element(doc,'button',label,'button button--quiet');b.type='button';b.disabled=disabled;b.addEventListener('click',action);return b;}
 function chartInspector(block,group){
  const holder=element(doc,'div','','article-chart-editor'),status=element(doc,'p','');status.setAttribute('role','status');
  for(const [key,label,choices] of [['plot','Chart',['bar','line','area','donut']],['palette','Color',['blue','teal','violet']],['unit','Unit'],['seriesName','Series'],['compareName','Comparison']]){
   const field=element(doc,'label','','field'),input=doc.createElement(choices?'select':'input');
   if(choices)for(const v of choices){const o=element(doc,'option',v);o.value=v;input.append(o)}
   input.value=block[key]||choices?.[0]||'';input.maxLength=48;
   input.addEventListener(choices?'change':'input',()=>{block[key]=input.value;save()});
   field.append(element(doc,'span',label),input);group.append(field);
  }
  let rows=chartPoints(block).map(point=>({label:point.label,value:String(point.value)}));if(!rows.length)rows=[{label:'',value:''}];
  rows.forEach((r,i)=>r.other=block.compare?.[i]??0);
  let compare=!!block.compare;
  const toggle=button(compare?'Remove comparison':'Add comparison',()=>{
   compare=!compare;
   toggle.textContent=compare?'Remove comparison':'Add comparison';
   if(!compare){delete block.compare;save()}
   draw();apply();
  });
  group.append(toggle);
  const listRows=element(doc,'div');const apply=()=>{if(rows.length&&(!compare||rows.every(r=>r.other!==''&&Number.isFinite(Number(r.other??0))&&Number(r.other??0)>=0&&Number(r.other??0)<=1e12))&&rows.every(r=>r.label.trim().length>0&&r.label.trim().length<=120&&r.value!==''&&Number.isFinite(Number(r.value))&&Number(r.value)>=0&&Number(r.value)<=1e12)){
    if(compare)block.compare=rows.map(r=>Number(r.other??0));
    block.points=rows.map(r=>({label:r.label.trim(),value:Number(r.value)}));block.text=block.points.map(p=>p.label+': '+p.value).join('\n');status.textContent='';const raw=group.querySelector('textarea');if(raw)raw.value=block.text;save();
   }else status.textContent=tr('Complete every label and use a non-negative number; incomplete edits are not saved.','برای ذخیره، همهٔ عنوان‌ها و عددهای نامنفی را کامل کنید.');};
  function draw(){listRows.replaceChildren();rows.forEach((row,index)=>{const line=element(doc,'div','','article-chart-row');const label=element(doc,'label','','field');label.append(element(doc,'span',tr('Label','عنوان')+' '+(index+1)));const a=doc.createElement('input');a.value=row.label;a.maxLength=120;a.addEventListener('input',()=>{row.label=a.value;apply()});label.append(a);
   const amount=element(doc,'label','','field');amount.append(element(doc,'span',tr('Value','مقدار')+' '+(index+1)));const n=doc.createElement('input');n.type='number';n.min='0';n.max='1000000000000';n.step='any';n.value=row.value;n.addEventListener('input',()=>{row.value=n.value;apply()});amount.append(n);
   line.append(label,amount,button(tr('Remove row','حذف ردیف'),()=>{rows.splice(index,1);if(!rows.length){delete block.points;delete block.compare;block.text='';group.querySelector('textarea').value='';save()}else apply();draw()}));if(compare){
    const other=element(doc,'label','','field'),v=doc.createElement('input');v.type='number';v.step='any';v.min='0';v.max='1000000000000';v.value=row.other??0;
    v.addEventListener('input',()=>{row.other=v.value;apply()});other.append(element(doc,'span','Comparison '+(index+1)),v);line.append(other);
   }
   listRows.append(line)});}
  draw();holder.append(element(doc,'p',tr('Chart values (up to 12). Readers may change a local copy.','مقادیر نمودار (حداکثر ۱۲ ردیف). تغییر خواننده فقط محلی است.')),listRows,button(tr('Add row','افزودن ردیف'),()=>{if(rows.length<12){rows.push({label:'',value:''});draw();apply()}}),status);group.append(holder);
 }
 function specializedInspector(block,group){
  const types=['calculator','annotation','gallery','tabs','architecture'];
  if(!types.includes(block.type))return;
  const holder=element(doc,'div','','article-nested-editor');
  const status=element(doc,'p','','article-nested-status');status.setAttribute('role','status');
  const error=()=>status.textContent=tr('Complete the fields and use valid values. Invalid edits are not saved.','فیلدها را با مقدار معتبر کامل کنید. تغییر نامعتبر ذخیره نمی‌شود.');
  function commit(changes){
   try {
    const candidate={...block,...changes};
    const clean=cleanArticleBlocks({version:1,blocks:[candidate]}).blocks[0];
    for(const key of Object.keys(changes)){if(clean[key]===undefined)delete block[key];else block[key]=clean[key]}
    status.textContent='';save();return true;
   }catch{error();return false}
  }
  function fieldRow(label,value,change,settings={}){
   const field=element(doc,'label','','field'),input=doc.createElement(settings.long?'textarea':'input');
   field.append(element(doc,'span',label),input);input.value=value??'';
   if(settings.min!==undefined){input.type='number';input.min=String(settings.min);input.max=String(settings.max);input.step='any'}
   else if(settings.max!==undefined)input.maxLength=settings.max;
   input.addEventListener('input',()=>{
    if(settings.min!==undefined){
     if(input.value===''&&settings.optional){change(undefined);return}
     const n=Number(input.value);
     if(input.value===''||!Number.isFinite(n)||n<settings.min||n>settings.max){error();return}
     change(n);return;
    }
    if(settings.image&&input.value.trim()&&!publicURL(input.value,options.origin||'https://helloyasin.com','image')){error();return}
    change(input.value);
   });
   if(settings.image){const box=element(doc,'div','','article-media-field');box.append(field);addMediaPicker(box,input,change);return box;}
   return field;
  }
  function addMediaPicker(field,input,change){
   if(!options.mediaItems)return;
   const pick=button(tr('Choose uploaded image','انتخاب تصویر بارگذاری‌شده'),async()=>{
    pick.disabled=true;status.textContent=tr('Loading media…','در حال بارگیری تصاویر…');
    try{
     const items=await options.mediaItems();
     const select=doc.createElement('select');select.setAttribute('aria-label',tr('Uploaded images','تصاویر بارگذاری‌شده'));
     const placeholder=element(doc,'option',tr('Select an image','یک تصویر انتخاب کنید'));placeholder.value='';select.append(placeholder);
     for(const item of items??[]){if(typeof item.url!=='string'||!publicURL(item.url,options.origin||'https://helloyasin.com','image'))continue;const option=element(doc,'option',item.name||item.url);option.value=item.url;select.append(option)}
     if(select.options.length===1){status.textContent=tr('No uploaded images yet. Upload them in Media.','تصویری بارگذاری نشده. از بخش رسانه آن را بارگذاری کنید.');return}
     select.addEventListener('change',()=>{if(!select.value)return;input.value=select.value;change(select.value)});
     field.append(select);status.textContent='';
     pick.remove();
    }catch{status.textContent=tr('Media could not be loaded. Paste an image URL instead.','تصاویر بارگیری نشدند. نشانی تصویر را وارد کنید.')}
    finally{pick.disabled=false}
   });
   field.append(pick);
  }
  // Existing generic annotation URL field remains the source of truth; extend it with the Media library.
  if(block.type==='annotation'){
   const label=[...group.querySelectorAll('label.field')].find(l=>l.querySelector('input')&&l.querySelector('span')?.textContent===tr('Image or link URL','نشانی تصویر یا پیوند'));
   if(label){const input=label.querySelector('input'),box=element(doc,'div','','article-media-field');label.after(box);addMediaPicker(box,input,value=>commit({url:value}));}
  }
  function rowsEditor(key,label,max,fields,defaults){
   let rows=JSON.parse(JSON.stringify(block[key]??[]));
   const section=element(doc,'div','','article-nested-section'),listRows=element(doc,'div','','article-nested-rows');
   const add=button(tr('Add item','افزودن مورد'),()=>{if(rows.length>=max)return;rows.push(defaults(rows.length));if(commit({[key]:rows}))draw();else rows.pop()});
   function draw(){
    listRows.replaceChildren();rows.forEach((row,i)=>{
     const card=element(doc,'div','','article-nested-row');card.append(element(doc,'strong',label+' '+(i+1)));
     for(const field of fields){const [name,text,settings]=field;card.append(fieldRow(text,row[name],value=>{const before=row[name];row[name]=value;if(!commit({[key]:rows}))row[name]=before;},settings))}
     card.append(button(tr('Remove item','حذف مورد'),()=>{const old=rows.splice(i,1);if(commit({[key]:rows}))draw();else rows.splice(i,0,...old)}));listRows.append(card);
    });add.disabled=rows.length>=max;
   }
   section.append(element(doc,'h4',label+' · '+tr('Up to ','حداکثر ')+max),listRows,add);holder.append(section);draw();
  }
  if(block.type==='calculator'){
   holder.append(element(doc,'p',tr('Estimated time savings = requests × minutes × adoption ÷ 100 ÷ 60.','صرفه‌جویی زمانی تخمینی = تعداد درخواست × دقیقه × درصد پذیرش ÷ ۱۰۰ ÷ ۶۰.')));
   for(const [key,label,max] of [['requests',tr('Requests per week','درخواست هفتگی'),1000000],['minutes',tr('Minutes per request','دقیقه در هر درخواست'),1440],['adoption',tr('Adoption (%)','پذیرش (٪)'),100]])holder.append(fieldRow(label,block[key],value=>commit({[key]:value}),{min:0,max,optional:true}));
  }else if(block.type==='annotation'){
   rowsEditor('hotspots',tr('Annotation','یادداشت روی تصویر'),12,[['x',tr('X position (%)','موقعیت افقی (٪)'),{min:0,max:100}],['y',tr('Y position (%)','موقعیت عمودی (٪)'),{min:0,max:100}],['text',tr('Note','یادداشت'),{max:500,long:true}]],()=>({x:50,y:50,text:''}));
  }else if(block.type==='gallery'){
   rowsEditor('images',tr('Gallery image','تصویر گالری'),12,[['url',tr('Image URL','نشانی تصویر'),{max:2048,image:true}],['alt',tr('Image description','توضیح تصویر'),{max:240}],['caption',tr('Caption','شرح تصویر'),{max:1000,long:true}]],()=>({url:'',alt:'',caption:''}));
  }else if(block.type==='tabs'){
   rowsEditor('tabs',tr('Tab','زبانه'),8,[['label',tr('Tab label','عنوان زبانه'),{max:100}],['text',tr('Tab content','متن زبانه'),{max:4000,long:true}]],i=>({label:tr('Tab ','زبانه ')+(i+1),text:''}));
  }else if(block.type==='architecture'){
   let nodes=JSON.parse(JSON.stringify(block.nodes??[])),edges=JSON.parse(JSON.stringify(block.edges??[]));
   const nodeList=element(doc,'div','','article-nested-rows'),edgeList=element(doc,'div','','article-nested-rows');
   const pair=()=>nodes.flatMap(a=>nodes.filter(b=>a.id!==b.id).map(b=>({from:a.id,to:b.id}))).find(p=>!edges.some(e=>e.from===p.from&&e.to===p.to));
   const addNode=button(tr('Add node','افزودن گره'),()=>{if(nodes.length>=16)return;const n=nodes.length;nodes.push({id:crypto.randomUUID(),label:tr('Node ','گره ')+(n+1),x:20+(n%4)*20,y:20+Math.floor(n/4)*20});if(commit({nodes,edges}))drawNodes();else nodes.pop()});
   const addEdge=button(tr('Add connection','افزودن اتصال'),()=>{const p=pair();if(!p||edges.length>=32)return;edges.push({...p,label:''});if(commit({nodes,edges}))drawEdges();else edges.pop()});
   function drawNodes(){
    nodeList.replaceChildren();
    nodes.forEach((node,i)=>{
     const card=element(doc,'div','','article-nested-row');card.append(element(doc,'strong',tr('Node ','گره ')+(i+1)));
     for(const [name,label,settings] of [['label',tr('Node label','عنوان گره'),{max:120}],['x',tr('X position (%)','موقعیت افقی (٪)'),{min:0,max:100}],['y',tr('Y position (%)','موقعیت عمودی (٪)'),{min:0,max:100}]])card.append(fieldRow(label,node[name],value=>{const old=node[name];node[name]=value;if(!commit({nodes,edges}))node[name]=old;else if(name==='label')drawEdges()},settings));
     card.append(button(tr('Remove node','حذف گره'),()=>{const oldNodes=nodes.slice(),oldEdges=edges.slice();nodes.splice(i,1);edges=edges.filter(e=>e.from!==node.id&&e.to!==node.id);if(commit({nodes,edges}))drawNodes();else{nodes=oldNodes;edges=oldEdges}}));nodeList.append(card);
    });addNode.disabled=nodes.length>=16;drawEdges();
   }
   function drawEdges(){
    edgeList.replaceChildren();
    edges.forEach((edge,i)=>{
     const card=element(doc,'div','','article-nested-row');card.append(element(doc,'strong',tr('Connection ','اتصال ')+(i+1)));
     for(const [key,label,other] of [['from',tr('From','از'),'to'],['to',tr('To','به'),'from']]){
      const field=element(doc,'label','','field'),select=doc.createElement('select');field.append(element(doc,'span',label),select);
      for(const node of nodes){const opt=element(doc,'option',node.label);opt.value=node.id;opt.disabled=node.id===edge[other];select.append(opt)}select.value=edge[key];
      select.addEventListener('change',()=>{const old=edge[key];edge[key]=select.value;if(!commit({nodes,edges})){edge[key]=old;select.value=old}else drawEdges()});card.append(field);
     }
     card.append(fieldRow(tr('Connection label','عنوان اتصال'),edge.label,value=>{const old=edge.label;edge.label=value;if(!commit({nodes,edges}))edge.label=old},{max:120}));
     card.append(button(tr('Remove connection','حذف اتصال'),()=>{const old=edges.splice(i,1);if(commit({nodes,edges}))drawEdges();else edges.splice(i,0,...old)}));edgeList.append(card);
    });addEdge.disabled=nodes.length<2||edges.length>=32||!pair();
   }
   holder.append(element(doc,'h4',tr('Architecture nodes','گره‌های معماری')),nodeList,addNode,element(doc,'h4',tr('Connections','اتصالات')),edgeList,addEdge);drawNodes();
  }
  holder.append(status);group.append(holder);
 }
 function render(){
  list.replaceChildren();canvas.replaceChildren();outline.replaceChildren();
  const cards=groups();selected=Math.min(selected,cards.length-1);
  const top=button(tr('01   Article header','۰۱   مشخصات مقاله'),()=>select(-1));top.className='studio-tile studio-top';outline.append(top);
  frame(-1,hero);
  cards.forEach((card,cardIndex)=>{
  const tile=button('',()=>select(cardIndex));tile.className='studio-tile';tile.draggable=true;
  tile.append(element(doc,'span','⠿  '+String(cardIndex+2).padStart(2,'0')),element(doc,'strong'),element(doc,'span','','studio-mini'));
  tile.addEventListener('dragstart',e=>{drag=cardIndex;e.dataTransfer.setData('text/plain',String(cardIndex))});
  tile.addEventListener('dragend',()=>drag=null);
  tile.addEventListener('dragover',e=>{if(drag!==null)e.preventDefault()});
  tile.addEventListener('drop',e=>{
   e.preventDefault();if(drag===null||drag===cardIndex)return;
   const pieces=cards.map(c=>data.blocks.slice(c.start,c.end));pieces.splice(cardIndex,0,...pieces.splice(drag,1));
   drag=null;selected=cardIndex;data.blocks=pieces.flat();save();render();select(selected);
  });
  outline.append(tile);frame(cardIndex,element(doc,'div','','studio-body'));
  const section=element(doc,'li','','article-card-outline-item');const title=card.card?(presetNames[card.card.preset]||card.card.preset):registry[data.blocks[card.start].type].label;
  const heading=element(doc,'div','','article-card-heading');heading.append(element(doc,'strong',`${cardIndex+1}. ${title}`));
  const actions=element(doc,'div','','article-card-actions');
  for(const [label,delta,disabled] of [[tr('Move card up','انتقال کارت به بالا'),-1,cardIndex===0],[tr('Move card down','انتقال کارت به پایین'),1,cardIndex===cards.length-1]])actions.append(button(label,()=>{const pieces=cards.map(c=>data.blocks.slice(c.start,c.end));[pieces[cardIndex],pieces[cardIndex+delta]]=[pieces[cardIndex+delta],pieces[cardIndex]];data.blocks=pieces.flat();selected=cardIndex+delta;save();render();select(selected)},disabled));
  actions.append(button(tr('Duplicate card','تکثیر کارت'),()=>{const copy=JSON.parse(JSON.stringify(data.blocks.slice(card.start,card.end)));const newCard=crypto.randomUUID();for(const b of copy){b.id=crypto.randomUUID();if(b.card)b.card.id=newCard}data.blocks.splice(card.end,0,...copy);save();render()},data.blocks.length+(card.end-card.start)>100));
  actions.append(button(tr('Remove card','حذف کارت'),()=>{data.blocks.splice(card.start,card.end-card.start);save();render()}));heading.append(actions);section.append(heading);
  if(card.card){const tone=element(doc,'label','','field');tone.append(element(doc,'span',tr('Card tone','رنگ کارت')));const select=doc.createElement('select');for(const [key,label] of Object.entries(CARD_TINTS)){const opt=element(doc,'option',fa?({plain:'بدون رنگ',paper:'کاغذی',soft:'ملایم'}[key]):label);opt.value=key;select.append(opt)}select.value=card.card.tint;select.addEventListener('change',()=>{for(let i=card.start;i<card.end;i++)data.blocks[i].card.tint=select.value;save()});tone.append(select);section.append(tone);}
  for(let index=card.start;index<card.end;index++){const block=data.blocks[index],details=doc.createElement('details');details.className='article-block';details.open=index===card.start;const summary=element(doc,'summary',registry[block.type]?.label||block.type);details.append(summary);
   if(Object.prototype.hasOwnProperty.call(REFERENCE_TYPES,block.type))details.append(referenceInspector(doc,block,registry[block.type],save,{...options,lang}));else
   for(const key of registry[block.type].fields){const label=element(doc,'label','','field');label.append(element(doc,'span',key==='url'?tr('Image or link URL','نشانی تصویر یا پیوند'):key==='text'&&block.type==='chart'?tr('Chart text (legacy)','متن قبلی نمودار'):key[0].toUpperCase()+key.slice(1)));const input=doc.createElement(key==='text'?'textarea':'input');input.value=(block.type==='chart'&&key==='text'&&block.points?.length)?block.points.map(p=>p.label+': '+p.value).join('\n'):(block[key]||'');input.maxLength=key==='text'?16000:2048;input.addEventListener('input',()=>{if(block.type==='annotation'&&key==='url'&&input.value.trim()&&!publicURL(input.value,options.origin||'https://helloyasin.com','image')){input.setCustomValidity?.(tr('Enter a valid HTTPS image URL.','نشانی معتبر تصویر وارد کنید.'));input.reportValidity?.();return}input.setCustomValidity?.('');block[key]=input.value;if(block.type==='chart'&&key==='text'){delete block.points;delete block.compare;}save()});if(block.type==='chart'&&key==='text')input.addEventListener('change',render);if(block.type==='diagram'&&key==='text')input.placeholder='Input → Review → Output';
   label.append(input);
   if(block.type==='chart'&&key==='text'){
    const legacy=element(doc,'details','','studio-legacy');legacy.append(element(doc,'summary',tr('Edit as text','ویرایش متنی')),label);details.append(legacy);
   }else details.append(label)}
   if(block.type==='chart')chartInspector(block,details);
   if(!Object.prototype.hasOwnProperty.call(REFERENCE_TYPES,block.type))specializedInspector(block,details);
   const blockActions=element(doc,'div','','article-card-actions');for(const [label,delta,disabled] of [[tr('Move block up','انتقال بلوک به بالا'),-1,index===card.start],[tr('Move block down','انتقال بلوک به پایین'),1,index===card.end-1]])blockActions.append(button(label,()=>{[data.blocks[index],data.blocks[index+delta]]=[data.blocks[index+delta],data.blocks[index]];save();render()},disabled));
   blockActions.append(button(tr('Duplicate block','تکثیر بلوک'),()=>{const clone=JSON.parse(JSON.stringify(block));clone.id=crypto.randomUUID();data.blocks.splice(index+1,0,clone);save();render()},data.blocks.length>=100));
   blockActions.append(button(tr('Remove block','حذف بلوک'),()=>{data.blocks.splice(index,1);save();render()}));if(card.card)details.append(blockActions);section.append(details);
  }list.append(section);
 });refresh();select(selected,false);}
 addPreset.addEventListener('click',()=>{const preset=CARD_PRESETS[presets.value];if(!preset||data.blocks.length+preset.blocks.length>100)return;const id=crypto.randomUUID();addBlocks(preset.blocks.map(type=>({id:crypto.randomUUID(),type,card:{id,preset:presets.value,tint:'paper'}})))});
 add.addEventListener('click',()=>{if(data.blocks.length>=100)return;addBlocks([{id:crypto.randomUUID(),type:picker.value}])});
 render();return wrapper;
}

