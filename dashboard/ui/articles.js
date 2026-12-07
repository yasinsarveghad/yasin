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
