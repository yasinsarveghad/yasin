import {renderArticleBlocks} from './article-blocks.mjs';
import {journalCover, journalCoverVariants, journalCoverSizes} from './journal-cover-art.mjs';
import {DEFAULT_SITE_ORIGIN, getSiteOrigin, isSiteOrigin} from './site-origin.mjs';

const routes = {journal:'articles', work:'work', guides:'guides'};
const laneFor = {articles:'journal', work:'work', guides:'guides'};
const regions = {
  en:['en-us', 'en-gb', 'en-ca', 'en-au', 'en-ae'],
  fa:['fa-ir'],
  es:['es-es', 'es-mx', 'es-co', 'es-cl', 'es-ar'],
  de:['de-de', 'de-at', 'de-ch'],
  'zh-cn':['zh-cn'],
  'zh-tw':['zh-tw'],
  ar:['ar-ae', 'ar-sa', 'ar-qa', 'ar-kw'],
};
const languages = Object.fromEntries(Object.entries(regions).flatMap(([lang, codes]) => codes.map(code => [code, lang])));
const slugPattern = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const reserved = new Set(['all-posts', 'topics', 'assets', 'fonts', 'index', 'request', 'checkout', 'admin']);
const cacheControl = 'public, max-age=30';
const localUI = {
  en:['Home', 'Journal', 'Work', 'Guides', 'Services', 'Contact', 'Skip to content', 'Additional reading', 'Role', 'Client', 'Yasin Sarveghad', 'This page is unavailable.', 'Choose a language'],
  fa:['خانه', 'مجله', 'نمونه‌کارها', 'راهنماها', 'خدمات', 'تماس', 'رفتن به محتوا', 'برای مطالعهٔ بیشتر', 'نقش', 'کارفرما', 'یاسین سروقد', 'این صفحه در دسترس نیست.', 'انتخاب زبان'],
  es:['Inicio', 'Revista', 'Proyectos', 'Guías', 'Servicios', 'Contacto', 'Ir al contenido', 'Lectura adicional', 'Función', 'Cliente', 'Yasin Sarveghad', 'Esta página no está disponible.', 'Elegir idioma'],
  de:['Startseite', 'Journal', 'Projekte', 'Leitfäden', 'Leistungen', 'Kontakt', 'Zum Inhalt', 'Weiterführende Lektüre', 'Rolle', 'Kunde', 'Yasin Sarveghad', 'Diese Seite ist nicht verfügbar.', 'Sprache wählen'],
  ar:['الرئيسية', 'المجلة', 'الأعمال', 'الأدلة', 'الخدمات', 'التواصل', 'تخطَّ إلى المحتوى', 'قراءة إضافية', 'الدور', 'العميل', 'ياسين سروقد', 'هذه الصفحة غير متاحة.', 'اختر اللغة'],
  'zh-cn':['首页', '专栏', '作品', '指南', '服务', '联系', '跳至内容', '延伸阅读', '角色', '客户', 'Yasin Sarveghad', '此页面暂不可用。', '选择语言'],
  'zh-tw':['首頁', '專欄', '作品', '指南', '服務', '聯絡', '跳至內容', '延伸閱讀', '角色', '客戶', 'Yasin Sarveghad', '此頁面暫無法查看。', '選擇語言'],
};
const languageNames = {en:'English', fa:'فارسی', es:'Español', de:'Deutsch', ar:'العربية', 'zh-cn':'简体中文', 'zh-tw':'繁體中文'};
const navKeys = ['', 'journal', 'work', 'guides', 'services', 'contact'];
const textFields = ['title', 'summary', 'body', 'coverAlt', 'seoTitle', 'seoDescription', 'role', 'client', 'actionLabel'];

export const editorialWorkerPatterns = [
  '/journal/*', '/work/*', '/guides/*', '/*/journal/*', '/*/work/*', '/*/guides/*', '/sitemap.xml',
  '!/journal/topics/*', '!/*/journal/topics/*', '!/work/fonts/*', '!/guides/assets/*',
  '!/journal/*.css', '!/journal/*.mjs', '!/work/*.css', '!/work/*.mjs',
  '!/guides/*.css', '!/guides/*.mjs',
];

const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const safeJson = value => JSON.stringify(value).replace(/[<\u2028\u2029]/g, char =>
  ({'<':'\\u003c', '\u2028':'\\u2028', '\u2029':'\\u2029'}[char]));
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const languageTag = value => value.replace(/-([a-z]{2})$/, (_, country) => '-' + country.toUpperCase());
const direction = lang => lang === 'ar' || lang === 'fa' ? 'rtl' : 'ltr';
const rowKey = (kind, slug) => kind + '/' + slug;
const imageFileAlt = /^(?:[^\s<>"']+\.(?:avif|gif|heic|jpe?g|png|svg|tiff?|webp)(?:[?#][^\s]*)?|[a-f\d]{16,}|[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12})$/iu;
const genericImageAlt = /^(?:(?:alt text|image|img|photo|picture|screenshot|hero|cover|placeholder|image placeholder|cover image|hero image|screenshot image|photo image|عکس|تصویر|تصویر شاخص|تصویر جلد|صورة|صورة الغلاف|foto|imagen|bild|titelbild|图片|圖片|图像|圖像)(?:[ _-]?\d+)?)[.:]?$/iu;

function authoredImageAlt(value) {
  const alt = nonempty(value) ? value.trim() : '';
  return imageFileAlt.test(alt) || genericImageAlt.test(alt) ? '' : alt;
}

// Use the approved cover only when a matching article has no authored cover.
function approvedJournalCover(data, slug) {
  const art = journalCover(slug);
  if (!art || nonempty(data.cover)) return data;
  const localizations = {...data.localizations};
  for (const lang of Object.keys(localizations)) {
    if (!nonempty(localizations[lang]?.cover)) {
      localizations[lang] = {...localizations[lang],coverAlt:journalCover(slug,lang).alt};
    }
  }
  return {...data, localizations, cover:art.src, coverAlt:art.alt, coverDecorative:false};
}

function journalImageAttributes(src, mode = 'article') {
  const art = journalCoverVariants(src);
  return art ? ' srcset="' + escape(art.srcset) + '" sizes="' + escape(journalCoverSizes[mode]) +
    '" width="' + art.width + '" height="' + art.height + '"' : '';
}

function journalImageMarkup(src, alt, mode = 'article') {
  const art = journalCoverVariants(src);
  return '<div class="journal-cover"' + (art ? ' data-ys-cover' : '') + '><img src="' + escape(src) + '"' +
    journalImageAttributes(src, mode) + ' alt="' + escape(alt) + '" ' +
    (mode === 'article' ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async"></div>';
}

function coverDescription(copy, fallback) {
  if (copy.coverDecorative === true) return '';
  const authored = authoredImageAlt(copy.coverAlt);
  if (authored) return authored;
  if (copy.coverDecorative !== false && copy.coverAlt === '') return '';
  return fallback ? authoredImageAlt(copy.title) : '';
}

function galleryDescription(primary, fallback) {
  if (primary === '') return '';
  return authoredImageAlt(primary) || (fallback === '' ? '' : authoredImageAlt(fallback) || undefined);
}

export function matchEditorialPath(pathname) {
  const match = /^\/(?:([a-z]{2}-[a-z]{2})\/)?(journal|work|guides)\/([^/]+)(\/fa)?\/?$/.exec(pathname);
  if (!match) return null;
  const [, market, lane, slug, persian] = match;
  if ((market && !Object.hasOwn(languages, market)) || (persian && (market || lane !== 'guides'))
      || !slugPattern.test(slug) || reserved.has(slug)) return null;
  const lang = persian ? 'fa' : market ? languages[market] : 'en';
  return {kind:routes[lane], lane, slug, lang, market:market ?? (persian ? 'fa-ir' : ''), path:pathname};
}

function editorialPath(lane, slug, lang) {
  const path = '/' + lane + '/' + slug + '/';
  if (lang === 'en') return path;
  if (lang === 'fa' && lane === 'guides') return path + 'fa/';
  return '/' + regions[lang][0] + path;
}

function sectionPath(page, lane = page.lane) {
  const prefix = page.market ? '/' + page.market : '';
  return prefix + '/' + (lane ? lane + '/' : '');
}

function availableLanguages(data) {
  return ['en', ...Object.keys(regions).filter(lang => lang !== 'en' &&
    (['title', 'summary', 'body'].some(field => nonempty(data.localizations?.[lang]?.[field])) || Boolean(data.localizations?.[lang]?.structuredBody?.blocks?.length)))];
}

function copyFor(data, lang, withOriginal) {
  const localization = data.localizations?.[lang];
  const base = lang === 'en' || !withOriginal ? data : {};
  const text = Object.fromEntries(textFields.map(key =>
    [key, nonempty(localization?.[key]) ? localization[key] : base[key]]));
  const gallery = Array.isArray(data.gallery) ? data.gallery.map((source, index) => ({
    source, alt:galleryDescription(localization?.galleryAlt?.[index], data.galleryAlt?.[index]),
  })) : [];
  const structuredBody = localization?.structuredBody ?? base.structuredBody;
  return {...text, structuredBody, byline:localization?.byline || data.byline, cover:localization?.cover || data.cover, coverDecorative:data.coverDecorative, gallery, actionUrl:data.actionUrl,
    date:data.date, tags:localization?.tags ?? (lang === 'en' || !withOriginal ? data.tags : undefined)};
}

function safeLink(value, page) {
  if (!nonempty(value) || /[\u0000-\u001f\s<>"'\\]/u.test(value) || value.startsWith('//')) return '';
  if (value.startsWith('#')) return value;
  let url;
  const origin = page.origin ?? DEFAULT_SITE_ORIGIN;
  try {
    url = new URL(value, origin + page.path);
  } catch {
    return '';
  }
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return '';
  return isSiteOrigin(url.origin, origin) && !url.pathname.startsWith('//') ? url.pathname + url.search + url.hash : url.href;
}

function inline(value, page) {
  const links = /\[([^\]\n]+)\]\(([^)\s]+\S*?)\)/g;
  let output = '';
  let offset = 0;
  for (const match of value.matchAll(links)) {
    output += escape(value.slice(offset, match.index));
    const href = safeLink(match[2], page);
    output += href ? '<a href="' + escape(href) + '">' + escape(match[1]) + '</a>' : escape(match[1]);
    offset = match.index + match[0].length;
  }
  return output + escape(value.slice(offset));
}

const articleSpans = /`(?<code>[^`\n]+)`|\[(?<label>[^\]\n]+)\]\((?<target>(?:[^\s()<>]|\([^()\s<>]*\))+)\)|\*\*(?<strong>[^*\n]+)\*\*|\*(?<emphasis>[^*\n]+)\*/g;
const articleImage = /^!\[([^\]\n]*)\]\((\S+)\)$/;
const articleFence = /^```([a-z0-9_+-]{1,24})?$/i;
const mediaFile = '[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\\.(?:webp|png|jpg|gif|avif)';
const localImageFile = new RegExp('^/(?:cms/)?media/(' + mediaFile + ')$');
const approvedAsset = /^\/(?:concept-02|guides|work|journal|sidefolio|assets|templates|design-system|kaviyan-concept\/tecreate-assets)\//;
const tableLabel = {en:'Table', fa:'جدول', es:'Tabla', de:'Tabelle', ar:'جدول', 'zh-cn':'表格', 'zh-tw':'表格'};

function articleInline(value, page) {
  let output = '', offset = 0;
  for (const match of value.matchAll(articleSpans)) {
    const {code, label, target, strong, emphasis} = match.groups;
    output += escape(value.slice(offset, match.index));
    if (code) output += '<code>' + escape(code) + '</code>';
    else if (label) {
      const href = safeLink(target, page);
      output += href ? '<a href="' + escape(href) + '">' + escape(label) + '</a>' : escape(label);
    } else if (strong) output += '<strong>' + escape(strong) + '</strong>';
    else output += '<em>' + escape(emphasis) + '</em>';
    offset = match.index + match[0].length;
  }
  return output + escape(value.slice(offset));
}

function inlineImageSource(source, page) {
  const href = safeLink(source, page);
  if (!href || href.startsWith('#') || !source.startsWith('/') && !/^https:\/\//i.test(source)) return '';
  if (/^https:\/\//i.test(href)) return href;
  const path = new URL(href, page.origin ?? DEFAULT_SITE_ORIGIN).pathname;
  const file = localImageFile.exec(path)?.[1];
  if (file) return '/cms/media/' + file;
  return approvedAsset.test(path) ? href : '';
}

function tableCells(line = '') {
  if (!line.startsWith('|') || !line.endsWith('|') || line.length < 3) return [];
  return line.slice(1, -1).split(/(?<!\\)\|/).map(cell => cell.trim().replace(/\\\|/g, '|'));
}

function articleRichText(value, page) {
  const lines = value.split(/\r?\n/);
  const output = [];
  let paragraph = [];
  function flush() {
    if (paragraph.length) output.push('<p>' + articleInline(paragraph.join(' '), page) + '</p>');
    paragraph = [];
  }
  const wrap = (tag, content) => '<' + tag + '>' + articleInline(content, page) + '</' + tag + '>';
  const listItem = line => /^(?:([-*])|(\d{1,9})[.)])\s+(.+)$/.exec(line.trim());
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    const fence = articleFence.exec(line);
    const image = articleImage.exec(line);
    const list = listItem(line);
    const columns = tableCells(line);
    const divider = columns.length && tableCells(lines[i + 1]?.trim());
    if (!line) flush();
    else if (heading) {
      flush();
      output.push(wrap('h' + heading[1].length, heading[2]));
    } else if (fence) {
      flush();
      const code = [];
      while (++i < lines.length && lines[i].trim() !== '```') code.push(lines[i]);
      const locale = fence[1] ? ' class="language-' + escape(fence[1].toLowerCase()) + '"' : '';
      output.push('<pre dir="ltr" tabindex="0"><code' + locale + '>' + escape(code.join('\n')) + '</code></pre>');
    } else if (image) {
      flush();
      const src = inlineImageSource(image[2], page);
      const alt = authoredImageAlt(image[1]);
      if (src) output.push('<figure class="cms-editorial-image cms-article-inline-image"><img src="' + escape(src) +
        '" alt="' + escape(alt) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer"></figure>');
      else if (alt) output.push('<p>' + escape(alt) + '</p>');
    } else if (/^>(?:\s|$)/.test(line)) {
      flush();
      const quote = [line.slice(1).trim()];
      while (/^\s*>(?:\s|$)/.test(lines[i + 1] ?? '')) quote.push(lines[++i].trim().slice(1).trim());
      const paragraphs = quote.join('\n').split(/\n{2,}/).filter(nonempty).map(text => wrap('p', text.replaceAll('\n', ' ')));
      output.push('<blockquote>' + paragraphs.join('') + '</blockquote>');
    } else if (list) {
      flush();
      const ordered = Boolean(list[2]), tag = ordered ? 'ol' : 'ul';
      const start = ordered && Number(list[2]) !== 1 ? ' start="' + Number(list[2]) + '"' : '';
      const items = [list[3]];
      for (let next = listItem(lines[i + 1] ?? ''); next && Boolean(next[2]) === ordered; next = listItem(lines[i + 1] ?? '')) {
        items.push(next[3]);
        i++;
      }
      output.push('<' + tag + start + '>' + items.map(item => wrap('li', item)).join('') + '</' + tag + '>');
    } else if (divider && divider.length === columns.length && divider.every(cell => /^:?-{3,}:?$/.test(cell))) {
      flush();
      i++;
      const rows = [];
      for (let cells = tableCells(lines[i + 1]?.trim()); cells.length === columns.length; cells = tableCells(lines[i + 1]?.trim())) {
        rows.push('<tr>' + cells.map(cell => wrap('td', cell)).join('') + '</tr>');
        i++;
      }
      const header = columns.map(column => '<th scope="col">' + articleInline(column, page) + '</th>').join('');
      output.push('<div class="cms-article-table" role="region" aria-label="' + (tableLabel[page.lang] || tableLabel.en) +
        '" tabindex="0"><table><thead><tr>' + header + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>');
    } else if (/^---+$/.test(line)) {
      flush();
      output.push('<hr>');
    } else paragraph.push(line);
  }
  flush();
  return output.join('\n');
}

export function editorialRichText(value, page, heading = 'h2') {
  if (!nonempty(value)) return '';
  if (page.kind === 'articles') return articleRichText(value, page);
  const output = [];
  let paragraph = [];
  let items = [];
  function flush() {
    if (paragraph.length) output.push('<p>' + inline(paragraph.join(' '), page) + '</p>');
    if (items.length) output.push('<ul>' + items.map(item => '<li>' + inline(item, page) + '</li>').join('') + '</ul>');
    paragraph = [];
    items = [];
  }
  for (const raw of value.split(/\r?\n/)) {
    const line = raw.trim();
    const title = /^##\s+(.+)$/.exec(line);
    const item = /^[-*]\s+(.+)$/.exec(line);
    if (!line || title) {
      flush();
      if (title) output.push('<' + heading + '>' + inline(title[1], page) + '</' + heading + '>');
    } else if (item) {
      if (paragraph.length) flush();
      items.push(item[1]);
    } else {
      if (items.length) flush();
      paragraph.push(line);
    }
  }
  flush();
  return output.join('\n');
}

function dateDisplay(date, page) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) return '';
  const instant = new Date(date + 'T12:00:00Z');
  if (Number.isNaN(instant.getTime()) || instant.toISOString().slice(0, 10) !== date) return '';
  return new Intl.DateTimeFormat(languageTag(page.market || regions[page.lang][0]), {
    dateStyle:'long', timeZone:'UTC', calendar:'gregory',
  }).format(instant);
}

function timeMarkup(date, page) {
  const label = dateDisplay(date, page);
  return label ? '<time datetime="' + escape(date) + '">' + escape(label) + '</time>' : '';
}

function tagsMarkup(tags) {
  const list = Array.isArray(tags) ? tags.filter(nonempty) : [];
  return list.length ? '<ul class="cms-editorial-tags">' + list.map(tag => '<li>' + escape(tag) + '</li>').join('') + '</ul>' : '';
}

function picture(src, alt, page, main = false) {
  const href = safeLink(src, page);
  if (!href || href.startsWith('#')) return '';
  return '<figure class="cms-editorial-image' + (main ? ' cms-editorial-cover' : '') + '"><img src="' + escape(href) +
    '"' + (main && page.kind === 'articles' ? journalImageAttributes(href) : '') + ' alt="' + escape(alt) + '" ' + (main ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async"></figure>';
}

function galleryMarkup(gallery, page) {
  const images = gallery.map(({source, alt}) => picture(source, alt, page)).filter(Boolean);
  return images.length ? '<div class="cms-editorial-gallery">' + images.join('') + '</div>' : '';
}

function actionMarkup(data, page) {
  if (!nonempty(data.actionLabel)) return '';
  const href = safeLink(data.actionUrl, page);
  const attributes = page.kind === 'articles' ? ' journal-action" data-journal-glass-action' : '"';
  return href ? '<p class="cms-editorial-action"><a class="entry-store market-glass-surface' + attributes + ' href="' + escape(href) + '">' + escape(data.actionLabel) + '</a></p>' : '';
}

function factsMarkup(data, page) {
  const ui = localUI[page.lang];
  const facts = [[ui[8], data.role], [ui[9], data.client]].filter(([, value]) => nonempty(value));
  return facts.length ? '<dl class="cms-editorial-facts">' + facts.map(([key, value]) =>
    '<div><dt>' + escape(key) + '</dt><dd>' + escape(value) + '</dd></div>').join('') + '</dl>' : '';
}

const extraStyles = '.cms-editorial-extra{max-inline-size:min(100%,75rem);margin:clamp(2rem,7vw,5.5rem) auto;padding-inline:clamp(1rem,3vw,2rem)}' +
  '.cms-editorial-copy{max-inline-size:44rem;margin-inline:auto;overflow-wrap:anywhere;font-size:clamp(1.05rem,2vw,1.2rem);line-height:1.75}' +
  '.cms-editorial-copy>*+*{margin-block-start:1.05em}.cms-editorial-copy h2,.cms-editorial-copy h3{line-height:1.17;margin-block-start:1.65em;font-weight:650;letter-spacing:-.025em}' +
  '.cms-editorial-copy h2{font-size:clamp(1.6rem,3.8vw,2.4rem)}.cms-editorial-copy h3{font-size:clamp(1.35rem,3vw,1.9rem)}' +
  '.cms-editorial-copy ul{padding-inline-start:1.45em}.cms-editorial-copy a{text-underline-offset:.18em}' +
  '.cms-editorial-image{margin:0;border-radius:clamp(1rem,3vw,2rem);overflow:hidden;background:var(--cms-surface,#e9e9ee)}' +
  '.cms-editorial-image img{display:block;inline-size:100%;aspect-ratio:4/3;object-fit:cover}.cms-editorial-cover img{aspect-ratio:16/9}' +
  '.cms-editorial-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:clamp(.65rem,2vw,1.3rem);margin-block-start:clamp(1.8rem,5vw,4rem)}' +
  '.cms-editorial-tags{display:flex;flex-wrap:wrap;gap:.45rem;list-style:none;padding:0;margin-block:1.1rem 0}.cms-editorial-tags li{border-radius:100px;padding:.4rem .8rem;' +
  'background:color-mix(in srgb,currentColor 8%,transparent);font-size:.875rem;line-height:1.35}' +
  '.cms-editorial-facts{display:flex;flex-wrap:wrap;gap:1rem 2rem;margin-block:1.2rem 0}.cms-editorial-facts dt{font-size:.875rem;opacity:.72}.cms-editorial-facts dd{margin:0;font-weight:550}' +
  '.cms-editorial-action{margin-block-start:2rem}.cms-editorial-action a{display:inline-flex;align-items:center;min-block-size:44px;border-radius:100px;padding:.65rem 1.15rem;font-weight:600}' +
  '.cms-editorial-date{font-size:.9rem;opacity:.75}.cms-editorial-extra:has(>.cms-editorial-cover)>.cms-editorial-copy{margin-block-start:2rem}';

const articleStyles = ".ys-gallery{display:block!important;min-width:0;margin-block:2rem;max-width:100%;font:inherit}\n.ys-gallery .ys-frame{display:grid;place-items:center;aspect-ratio:16/10;background:color-mix(in srgb,currentColor 5%,transparent);border-radius:18px;overflow:hidden;grid-template:100%/100%}\n.ys-gallery .ys-frame img,.ys-gallery dialog img,.ys-gallery .ys-thumbs img{display:block;width:100%;height:100%;max-height:100%;object-fit:contain;aspect-ratio:auto;margin:0}\n.ys-gallery .ys-pager,.ys-gallery .ys-thumbs{display:flex;align-items:center;gap:6px;margin-block:10px;flex-wrap:wrap}\n.ys-gallery button{cursor:pointer;display:inline-grid;place-items:center;min-width:44px;min-height:44px;border-radius:12px;background:transparent;border:1px solid color-mix(in srgb,currentColor 18%,transparent);color:inherit;font:inherit;transition:background .18s}\n.ys-gallery button:hover,.ys-gallery button[aria-pressed=true]{background:color-mix(in srgb,#4185ff 12%,transparent);border-color:#4185ff}\n.ys-gallery button:focus-visible{outline:3px solid #4185ff;outline-offset:2px}\n.ys-gallery bdi{margin-inline-end:auto;font-weight:500;font-size:14px;font-variant-numeric:tabular-nums}\n.ys-gallery .ys-thumbs button{width:64px;height:46px;padding:3px;overflow:hidden}\n.ys-gallery dialog{margin:auto;padding:12px;width:min(96vw,1400px);max-width:96vw;text-align:center;color:white;background:#13161c;border:0;border-radius:18px}\n.ys-gallery dialog::backdrop{background:#070b13de}\n.ys-gallery dialog img{height:calc(100dvh - 160px)}\n.ys-gallery figcaption{font-size:.85em;line-height:1.55;overflow-wrap:anywhere}\n@media(prefers-reduced-motion:reduce){.ys-gallery button{transition:none}}.journal-post .cms-editorial-gallery img{object-fit:contain}.journal-post .cms-editorial-copy{overflow-wrap:anywhere}.journal-post .cms-editorial-copy :is(h2,h3){scroll-margin-block-start:110px;text-wrap:balance}.journal-post .cms-editorial-copy p{max-inline-size:70ch}.ys-depth{appearance:none;position:fixed;inset:0 0 auto;inline-size:100%;height:3px;z-index:99;border:none;background:transparent;accent-color:#4185ff}.ys-depth::-webkit-progress-bar{background:transparent}.ys-depth::-webkit-progress-value{background:#4185ff}.ys-index{margin-block:0 2rem;padding:1rem 1.3rem;border-radius:18px;background:color-mix(in srgb,currentColor 5%,transparent);font-size:.92em}.ys-index summary{font-weight:600;cursor:pointer}.ys-index li a{display:block;padding-block:.3rem}" + '.ys-plot{display:block;width:100%;height:auto;overflow:visible}.ys-plot g:focus-visible{outline:2px solid currentColor}.ys-key{display:flex;flex-wrap:wrap;gap:1rem;font-size:.92em;margin:1rem 0}.ys-key [data-series]:before{content:"";display:inline-block;width:.75em;height:.75em;background:var(--series,#1768ec);border-radius:50%;margin-inline-end:.4em}[data-series="1"]{--series:#e37825}[data-palette=teal] [data-series="0"]{--series:#008776}[data-palette=teal] [data-series="1"]{--series:#8754de}[data-palette=violet] [data-series="0"]{--series:#784dea}[data-palette=violet] [data-series="1"]{--series:#00968b}.ys-block-chart figure{margin-inline:0}.ys-block-chart table{width:100%;font-variant-numeric:tabular-nums}.ys-block-chart td,.ys-block-chart th{text-align:start;padding:.5em;border-bottom:1px solid color-mix(in srgb,currentColor 14%,transparent)}.ys-block-chart [data-chart-controls]:not([hidden]){display:flex;flex-wrap:wrap;gap:.65rem;align-items:end}.ys-block-chart [data-chart-controls] p{flex:1 0 100%}.ys-block-chart [data-chart-controls] input{color:inherit;background:transparent;border:1px solid color-mix(in srgb,currentColor 28%,transparent);border-radius:.65rem;font:inherit;padding:.5rem}.ys-block-chart [data-chart-reset]{border:0;background:#1768ec;color:white;padding:.65rem 1.2rem;border-radius:2rem;cursor:pointer}.ys-block-chart [aria-invalid=true]{outline:2px solid #c53b32}@media(prefers-reduced-motion:no-preference){.ys-plot g{transition:opacity .18s}.ys-plot g:hover,.ys-plot g:focus{opacity:.72}@supports(animation-timeline:view()){.ys-article-block{animation:ys-enter linear both;animation-timeline:view();animation-range:entry 0% entry 30%}@keyframes ys-enter{from{transform:translateY(12px);opacity:.6}to{transform:none;opacity:1}}}}'+ '.cms-editorial-copy .ys-layout-card{margin-block:clamp(1.5rem,4vw,3rem);padding:clamp(1.2rem,3vw,2rem);border:1px solid var(--journal-line,#e8ebed);border-radius:1.25rem;background:var(--journal-card,Canvas);color:var(--journal-ink,CanvasText)}.cms-editorial-copy .ys-tone-soft{background:var(--journal-soft,Canvas)}.cms-editorial-copy .ys-tone-plain{background:transparent}.cms-editorial-copy .ys-layout-card>.ys-article-block{margin-block:1rem;padding:0;border:0;border-radius:0;background:transparent}.cms-editorial-copy .ys-layout-card>.ys-article-block:first-child{margin-block-start:0}.cms-editorial-copy .ys-layout-card>.ys-article-block:last-child{margin-block-end:0}.cms-editorial-copy .ys-article-block{margin-block:clamp(1.5rem,4vw,3rem)}.cms-editorial-copy :is(.ys-block-callout,.ys-block-metric,.ys-block-beforeAfter,.ys-block-steps,.ys-block-chart){padding:clamp(1rem,3vw,1.8rem);border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:1.25rem;background:color-mix(in srgb,currentColor 4%,transparent)}.cms-editorial-copy .ys-block-metric h3{font-size:clamp(1.6rem,4vw,2.3rem)}[data-chart-controls] label{display:inline-grid;gap:.25rem;margin:.4rem;max-width:100%}[data-chart-controls] input{width:9rem;max-width:100%;padding:.45rem}[data-chart-controls] button{padding:.5rem .9rem}.ys-chart-row{display:grid;grid-template-columns:minmax(4rem,1fr) 3fr auto;gap:.6rem;align-items:center}.ys-chart-row meter{inline-size:100%;min-inline-size:0}@media(max-width:480px){.ys-chart-row{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) auto;gap:.45rem}}.ys-flow-diagram{display:flex;flex-wrap:wrap;gap:1rem;list-style:decimal;padding:1rem 2rem}.ys-flow-diagram li{padding:.5rem;border:1px solid currentColor;border-radius:.5rem}' +
  '.cms-editorial-copy ol{padding-inline-start:1.45em}.cms-editorial-copy li+li{margin-block-start:.3em}' +
  '.cms-editorial-copy blockquote{margin-inline:0;padding-inline:1.2em;border-inline-start:.18em solid currentColor}' +
  '.cms-editorial-copy blockquote p{margin-block:.65em}.cms-editorial-copy code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:.88em}' +
  '.cms-editorial-copy :not(pre)>code{border-radius:.35rem;padding:.1em .28em;background:color-mix(in srgb,currentColor 8%,transparent)}' +
  '.cms-editorial-copy pre,.cms-article-table{max-inline-size:100%;overflow-x:auto;border-radius:.85rem;background:color-mix(in srgb,currentColor 6%,transparent)}' +
  '.cms-editorial-copy pre{padding:1em;white-space:pre;overflow-wrap:normal;line-height:1.55}' +
  '.cms-editorial-copy pre:focus-visible,.cms-article-table:focus-visible{outline:2px solid #3478f6;outline-offset:3px}' +
  '.cms-article-table table{inline-size:100%;border-collapse:collapse;line-height:1.45}' +
  '.cms-article-table :is(th,td){padding:.65em .85em;text-align:start;vertical-align:top;min-inline-size:7em}' +
  '.cms-article-table :is(th,tr+tr>td){border-block-end:1px solid color-mix(in srgb,currentColor 14%,transparent)}' +
  '.cms-editorial-copy .cms-article-inline-image{margin-block:1.35em}.cms-article-inline-image img{aspect-ratio:auto;object-fit:contain}' +
  '.cms-editorial-copy hr{border:0;border-block-start:1px solid color-mix(in srgb,currentColor 20%,transparent)}';

const fullStyles = '.cms-editorial-page{--cms-ink:#1d1d1f;--cms-muted:#515158;--cms-paper:#f6f6f8;--cms-surface:#e9e9ee;margin:0;background:var(--cms-paper);color:var(--cms-ink);font:400 1rem/1.5 "Site SF",system-ui,sans-serif}' +
  'html[data-theme=dark] .cms-editorial-page{--cms-ink:#f4f4f5;--cms-muted:#aeafb7;--cms-paper:#1c1c1e;--cms-surface:#303034}' +
  '@media(prefers-color-scheme:dark){html:not([data-theme=light]) .cms-editorial-page{--cms-ink:#f4f4f5;--cms-muted:#aeafb7;--cms-paper:#1c1c1e;--cms-surface:#303034}}' +
  '.cms-editorial-page:lang(fa),.cms-editorial-page:lang(ar){font-family:Vazirmatn,"Site SF",system-ui,sans-serif}' +
  '.cms-editorial-page a{color:inherit}.cms-editorial-page a:focus-visible{outline:2px solid #3478f6;outline-offset:4px}' +
  '.cms-editorial-bar,.cms-editorial-main,.cms-editorial-bottom{width:min(74rem,calc(100% - clamp(2rem,8vw,7rem)));margin-inline:auto}' +
  '.cms-editorial-bar{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding-block:1.2rem;flex-wrap:wrap}.cms-editorial-bar nav,.cms-editorial-bottom nav{display:flex;flex-wrap:wrap;gap:.4rem 1rem}' +
  '.cms-editorial-bar nav a,.cms-editorial-bottom nav a{text-decoration:none;min-height:44px;display:inline-flex;align-items:center}.cms-editorial-bar a:hover,.cms-editorial-bottom a:hover{opacity:.64}' +
  '.cms-editorial-brand{display:inline-flex;align-items:center;gap:.7rem;text-decoration:none;font-weight:650}.cms-editorial-brand img{inline-size:30px;block-size:30px;border-radius:8px;background:#fff;padding:3px}' +
  '.cms-editorial-hero{max-width:49rem;margin:clamp(3rem,9vw,8rem) auto clamp(1.5rem,5vw,3.6rem)}' +
  '.cms-editorial-hero>a{text-decoration:none;color:var(--cms-muted);font-weight:550}.cms-editorial-hero h1{font-size:clamp(2.6rem,7vw,5.8rem);line-height:1.02;letter-spacing:-.05em;margin:.27em 0;overflow-wrap:anywhere;font-weight:650}' +
  '.cms-editorial-hero h1:lang(fa),.cms-editorial-hero h1:lang(ar){letter-spacing:normal;line-height:1.25}' +
  '.cms-editorial-lead{font-size:clamp(1.12rem,2.5vw,1.5rem);line-height:1.5;color:var(--cms-muted);margin:.7rem 0;overflow-wrap:anywhere}' +
  '.cms-editorial-byline{display:flex;flex-wrap:wrap;gap:.45rem .8rem;align-items:center;color:var(--cms-muted);margin-block-start:1.5rem;font-size:.95rem}' +
  '.cms-editorial-byline a,.cms-editorial-byline img{display:inline-flex;align-items:center;gap:.4rem;border-radius:50%;text-decoration:none}' +
  '.cms-editorial-content{margin-block:clamp(1.8rem,6vw,4.6rem)}.cms-editorial-bottom{margin-block:4rem 6rem;padding-block:1.2rem;border-top:1px solid color-mix(in srgb,currentColor 18%,transparent)}' +
  '.cms-editorial-skip{position:fixed;inset-block-start:1rem;inset-inline-start:1rem;z-index:20;padding:.65rem 1rem;background:var(--cms-paper);transform:translateY(-200%)}.cms-editorial-skip:focus{transform:none}' +
  '.cms-editorial-page .cms-editorial-action a{background:var(--cms-surface);text-decoration:none}';

function cmsHeaders(response) {
  const headers = new Headers(response?.headers);
  for (const name of ['etag', 'last-modified', 'content-length', 'content-range', 'accept-ranges']) headers.delete(name);
  headers.set('cache-control', cacheControl);
  return headers;
}

function assetRequest(request, url = request.url) {
  const headers = new Headers(request.headers);
  for (const name of ['if-none-match', 'if-modified-since', 'if-match', 'if-unmodified-since', 'range', 'if-range']) headers.delete(name);
  return new Request(url, {method:request.method, headers});
}

function htmlResponse(markup, head, status = 200) {
  const headers = {'content-type':'text/html; charset=utf-8', 'cache-control':cacheControl, 'x-content-type-options':'nosniff'};
  if (status === 404) headers['x-robots-tag'] = 'noindex';
  return new Response(head ? null : markup, {status, headers});
}

function headingForGuide(title, page) {
  const words = title.trim().split(/\s+/u);
  const pivot = Math.ceil(words.length / 2);
  const lines = [words.slice(0, pivot).join(' '), words.slice(pivot).join(' ')].filter(Boolean);
  if (page.slug === 'functional-interface-motion') {
    return lines.map((line, i) => '<span class="motion-janeb-title-line" data-janeb-line="' + i + '" aria-hidden="true">' +
      line.split(/ +/u).map(word => '<span class="motion-janeb-word">' + (direction(page.lang) === 'rtl' ? [word] : Array.from(word))
        .map(char => '<span data-janeb-glyph>' + escape(char) + '</span>').join('') + '</span>').join(' ') + '</span>').join(' ');
  }
  if (page.slug === 'website-troubleshooting-guide') {
    return lines.map(line => '<span class="zenvix-title-line">' + escape(line) + '</span>').join(' ');
  }
  if (lines.length === 2 && ['ai-assistants-for-business', 'modern-business-websites',
    'operational-dashboard-design', 'workflow-automation-guide', 'ui-ux-design-before-development'].includes(page.slug)) {
    const breakLine = page.slug === 'ui-ux-design-before-development' ? '' : '<br>';
    return escape(lines[0]) + ' ' + breakLine + '<span>' + escape(lines[1]) + '</span>';
  }
  return escape(title);
}

function optionalExtra(data, page) {
  const guide = page.kind === 'guides';
  const pictureMarkup = guide ? picture(data.cover, coverDescription(data, true), page, true) : '';
  const gallery = galleryMarkup(data.gallery, page);
  const action = actionMarkup(data, page);
  const reading = guide ? editorialRichText(data.body, page, 'h3') : '';
  if (!pictureMarkup && !gallery && !action && !reading) return '';
  const label = localUI[page.lang][7];
  const body = reading ? '<div class="cms-editorial-copy"><h2>' + escape(label) + '</h2>' + reading + '</div>' : '';
  return '<section class="cms-editorial-extra" aria-label="' + escape(label) + '">' + pictureMarkup + body + gallery + action + '</section>';
}

function setMeta(rewriter, selectors, value) {
  if (!nonempty(value)) return;
  for (const selector of selectors) rewriter.on(selector, {element(element) {element.setAttribute('content', value);}});
}

function adjustSchema(rewriter, {title, description, cover}, page) {
  if (!title && !description && !cover) return;
  let source = '';
  rewriter.on('script[type="application/ld+json"]', {
    element() {source = '';},
    text(chunk) {
      source += chunk.text;
      if (!chunk.lastInTextNode) {
        chunk.remove();
        return;
      }
      let output = source;
      try {
        const schema = JSON.parse(source);
        const entries = Array.isArray(schema) ? schema : Array.isArray(schema?.['@graph']) ? schema['@graph'] : [schema];
        for (const item of entries) {
          if (!['Article', 'BlogPosting', 'TechArticle', 'CreativeWork', 'WebPage'].includes(item?.['@type'])) continue;
          if (title && item.headline) item.headline = title;
          if (title && item.name) item.name = title;
          if (description && item.description) item.description = description;
          if (cover && item.image) item.image = new URL(cover, page.origin + page.path).href;
        }
        output = safeJson(schema);
      } catch {
        // Keep original structured data if its representation is not a JSON object.
      }
      chunk.replace(output, {html:true});
    },
  });
}

function rewriteExisting(asset, data, page, head) {
  if (head) return new Response(null, {status:asset.status, headers:cmsHeaders(asset)});
  if (typeof HTMLRewriter !== 'function') return asset;
  const rewriter = new HTMLRewriter();
  const ui = localUI[page.lang];
  const journal = page.kind === 'articles';
  const work = page.kind === 'work';
  const guide = page.kind === 'guides';
  const copy = copyFor(data, page.lang, true);
  const title = copy.seoTitle || (copy.title ? copy.title + ' · ' + ui[10] : '');
  const description = copy.seoDescription || copy.summary;
  const cover = safeLink(copy.cover, page);
  const coverAbsolute = cover && !cover.startsWith('#') ? new URL(cover, page.origin + page.path).href : '';
  const authoredCover = coverDescription(copy, false);
  const managedCover = coverAbsolute || authoredCover || copy.coverDecorative === true;
  const pendingGallery = new Map(copy.gallery.map(item => [safeLink(item.source, page), item]));
  const hasExtras = pendingGallery.size > 0 || Boolean(actionMarkup(copy, page)) || journal && Boolean(copy.structuredBody?.blocks?.length) ||
    guide && Boolean(coverAbsolute || nonempty(copy.body));
  const date = timeMarkup(copy.date, page);
  const tags = tagsMarkup(copy.tags);
  const publicHead = {html:true};
  let originalCover = '';
  let originalCoverRendered = false;
  if (title) {
    rewriter.on('title', {element(element) {element.setInnerContent(title);}});
    setMeta(rewriter, ['meta[property="og:title"]', 'meta[name="twitter:title"]'], title);
  }
  setMeta(rewriter, ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]'], description);
  for (const [attribute, property] of [['property', 'og:image'], ['name', 'twitter:image']]) {
    rewriter.on(`meta[${attribute}="${property}"]`, {element(element) {
      if (!originalCover) originalCover = safeLink(element.getAttribute('content'), page);
      if (coverAbsolute) element.setAttribute('content', coverAbsolute);
      if (authoredCover) element.after(`<meta ${attribute}="${property}:alt" content="${escape(authoredCover)}">`, publicHead);
    }});
    rewriter.on(`meta[${attribute}="${property}:alt"]`, {element(element) {
      if (managedCover || !authoredImageAlt(element.getAttribute('content'))) element.remove();
    }});
  }
  adjustSchema(rewriter, {title:copy.title || copy.seoTitle, description, cover:coverAbsolute}, page);

  if (title || hasExtras || copy.body && !guide || date || tags) {
    rewriter.on('head', {element(element) {
      if (title) element.append('<script>if(window.PortfolioRegional)window.PortfolioRegional.title=' + safeJson(title) + ';</script>', publicHead);
      if (hasExtras || copy.body && !guide || date || tags) element.append('<style>' + extraStyles + (journal && (copy.body || copy.structuredBody?.blocks?.length) ? articleStyles : '') + '</style>', publicHead);
    }});
  }
  if (nonempty(copy.title)) {
    const selector = journal ? '.journal-post-intro h1' : work ? '#wk-title' : '#guide-title';
    rewriter.on(selector, {element(element) {
      if (guide) {
        if (element.hasAttribute('aria-label')) element.setAttribute('aria-label', copy.title);
        element.setInnerContent(headingForGuide(copy.title, page), publicHead);
      } else {
        element.setInnerContent(copy.title);
      }
    }});
  }
  if (nonempty(copy.summary)) {
    const selectors = journal ? ['.journal-post-intro > p']
      : work ? ['.wk-lead']
      : ['.guide-lead', '.flowlink-hero-lead', '.arvio-hero-lead', '.aoutive-hero-lead', '.motion-janeb-lead',
        '.glow-hero-copy > p', '.gd-specline-intro > p', '.zenvix-hero-copy > p'];
    for (const selector of selectors) rewriter.on(selector, {element(element) {element.setInnerContent(copy.summary);}});
  }
  const updateImageAlt = (element, replacement = false) => {
    const originalAlt = element.getAttribute('alt');
    const described = authoredImageAlt(originalAlt);
    if (authoredCover || copy.coverDecorative === true) element.setAttribute('alt', escape(authoredCover));
    else if (replacement || !described && (copy.coverDecorative === false || originalAlt !== '')) {
      element.setAttribute('alt', escape(coverDescription(copy, true)));
    }
  };
  if (guide) {
    // The authored guide layout keeps its original artwork even when a new cover is published.
    rewriter.on('#guide-main img', {element(element) {
      if (!originalCover || safeLink(element.getAttribute('src'), page) !== originalCover) return;
      originalCoverRendered = true;
      if (!coverAbsolute || cover === originalCover) updateImageAlt(element);
    }});
  } else {
    rewriter.on(journal ? '.journal-post-image img' : '.wk-cover img', {element(element) {
      const replaced = Boolean(coverAbsolute && safeLink(element.getAttribute('src'), page) !== cover);
      if (replaced) {
        element.setAttribute('src', cover);
        for (const name of ['srcset', 'sizes', 'width', 'height']) element.removeAttribute(name);
      }
      updateImageAlt(element, replaced);
    }});
    if (work && coverDescription(copy, Boolean(coverAbsolute) || copy.coverDecorative === false)) rewriter.on('.wk-cover', {
      element(element) {element.removeAttribute('aria-hidden');},
    });
  }
  if (pendingGallery.size && (!journal || !nonempty(copy.body))) {
    const galleryImages = journal ? '.journal-prose img' : work ? '.wk-gallery img' : '#guide-main img';
    rewriter.on(galleryImages, {element(element) {
      const source = safeLink(element.getAttribute('src'), page);
      const item = pendingGallery.get(source);
      if (!item) return;
      if (item.alt !== undefined) element.setAttribute('alt', escape(item.alt));
      pendingGallery.delete(source);
    }});
  }
  if (journal) rewriter.on('link[rel=stylesheet]', {element(el) {
    if (el.getAttribute('href')?.startsWith('/journal/journal.css')) el.setAttribute('href','/journal/journal.css?v=journal-visual-20');
  }});
  if (journal && (copy.gallery.length || copy.structuredBody?.blocks?.length || copy.body?.length>4000)) rewriter.on('head',{element(element){element.append('<script defer src="/cms/article-interactions.js?v=5"></script>',publicHead);}});
  if (!guide && (nonempty(copy.body) || journal && copy.structuredBody?.blocks?.length)) {
    const body = editorialRichText(copy.body, page, work ? 'h3' : 'h2') + (journal ? renderArticleBlocks(copy.structuredBody,{origin:page.origin,lang:page.lang}) : '');
    rewriter.on(journal ? '.journal-prose' : '.wk-chapters', {
      element(element) {element.setInnerContent('<div class="cms-editorial-copy">' + body + '</div>', publicHead);},
    });
  }
  if (journal && (tags || date)) rewriter.on('.journal-post-intro', {
    element(element) {element.append(tags + (date ? '<p class="cms-editorial-date">' + date + '</p>' : ''), publicHead);},
  });
  if (work && tags) rewriter.on('.wk-intro', {element(element) {element.append(tags, publicHead);}});
  if (work && nonempty(copy.role)) {
    for (const [selector, index] of [['.wk-facts > div > dd', 0], ['.wk-story-side dl > div > dd', 1]]) {
      let counter = 0;
      rewriter.on(selector, {element(element) {
        if (counter++ === index) element.setInnerContent(copy.role);
      }});
    }
  }
  if (work && nonempty(copy.client)) rewriter.on('.wk-facts', {element(element) {
    element.append('<div><dt>' + escape(ui[9]) + '</dt><dd>' + escape(copy.client) + '</dd></div>', publicHead);
  }});
  if (work && date) rewriter.on('.wk-intro', {element(element) {
    element.append('<p class="cms-editorial-date">' + date + '</p>', publicHead);
  }});
  if (guide && date) rewriter.on('.guide-byline time', {element(element) {
    element.setAttribute('datetime', copy.date);
    element.setInnerContent(dateDisplay(copy.date, page));
  }});
  if (guide && tags) rewriter.on('#guide-title', {element(element) {element.after(tags, publicHead);}});
  if (hasExtras) rewriter.on(journal ? 'article.journal-post' : work ? '#project-story' : '#guide-main > article', {
    element(element) {
      const extras = () => optionalExtra({...copy, cover:guide && originalCoverRendered && cover === originalCover ? '' : copy.cover,
        gallery:[...pendingGallery.values()]}, page);
      if (work) {
        const content = extras();
        if (content) element.after(content, publicHead);
      } else element.onEndTag(tag => {
        const content = extras();
        if (content) tag.before(content, publicHead);
      });
    },
  });
  const result = rewriter.transform(asset);
  return new Response(result.body, {status:result.status, headers:cmsHeaders(result)});
}

function languageAlternates(page, data) {
  return availableLanguages(data).map(lang => [
    languageTag(regions[lang][0]), page.origin + editorialPath(page.lane, page.slug, lang), lang,
  ]);
}

function newDocument(data, page, disabled = false) {
  const ui = localUI[page.lang];
  const journal = page.kind === 'articles';
  const copies = copyFor(data, page.lang, false);
  const links = languageAlternates(page, data);
  const bodyLanguage = links.some(([, , lang]) => lang === page.lang) ? page.lang : 'en';
  const visibleTitle = disabled ? ui[11] : copies.title;
  const title = disabled ? ui[11] : (copies.seoTitle || visibleTitle + ' · ' + ui[10]);
  const description = disabled ? '' : (copies.seoDescription || copies.summary || '');
  const canonical = page.origin + editorialPath(page.lane, page.slug, bodyLanguage);
  const cover = disabled ? '' : safeLink(copies.cover, page);
  const imageURL = cover && !cover.startsWith('#') ? new URL(cover, page.origin + page.path).href : '';
  const socialAlt = coverDescription(copies, false);
  const alternate = links.map(([tag, url]) => '<link rel="alternate" hreflang="' + tag + '" href="' + escape(url) + '">').join('') +
    '<link rel="alternate" hreflang="x-default" href="' + escape(links[0][1]) + '">';
  const category = ui[navKeys.indexOf(page.lane)];
  const author = '<a href="' + escape(sectionPath(page, 'about')) + '"><img src="/sidefolio/dist/assets/yasin-sarveghad.webp" width="32" height="32" alt="" loading="lazy">' + escape(copies.byline || ui[10]) + '</a>';
  const content = disabled ? '' : '<div class="cms-editorial-byline">' + author + timeMarkup(copies.date, page) + '</div>' +
    tagsMarkup(copies.tags) + factsMarkup(copies, page);
  const schema = {'@context':'https://schema.org', '@type':page.kind === 'work' ? 'CreativeWork' : 'Article',
    name:visibleTitle, headline:visibleTitle, description, url:canonical, inLanguage:languageTag(regions[bodyLanguage][0]),
    author:{'@type':'Person', name:copies.byline || 'Yasin Sarveghad', url:page.origin + '/about/'}};
  if (imageURL) schema.image = imageURL;
  if (dateDisplay(copies.date, page)) schema.datePublished = copies.date;
  const nav = navKeys.slice(1).map((lane, i) => '<a href="' + escape(sectionPath(page, lane)) + '"' +
    (lane === page.lane ? ' aria-current="true"' : '') + '>' + escape(ui[i + 1]) + '</a>').join('');
  const languageNav = links.length > 1 ? '<nav aria-label="' + escape(ui[12]) + '">' + links.map(([tag, href, lang]) =>
    '<a href="' + escape(href) + '" lang="' + tag + '" hreflang="' + tag + '"' +
      (lang === bodyLanguage ? ' aria-current="page"' : '') + '>' + escape(languageNames[lang]) + '</a>').join('') + '</nav>' : '';
  return '<!doctype html><html lang="' + languageTag(page.market || regions[page.lang][0]) + '" dir="' + direction(page.lang) + '"><head>' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + escape(title) + '</title>' +
    (disabled ? '<meta name="robots" content="noindex">' :
      '<link rel="canonical" href="' + escape(canonical) + '">' + alternate +
      '<meta name="description" content="' + escape(description) + '"><meta property="og:type" content="article">' +
      '<meta property="og:title" content="' + escape(title) + '"><meta property="og:description" content="' + escape(description) + '">' +
      '<meta property="og:url" content="' + escape(canonical) + '">' +
      (imageURL ? '<meta property="og:image" content="' + escape(imageURL) + '">' +
        (socialAlt ? '<meta property="og:image:alt" content="' + escape(socialAlt) + '">' : '') : '') +
      '<script type="application/ld+json">' + safeJson(schema) + '</script>') +
    '<link rel="icon" type="image/svg+xml" href="/concept-02/favicon/favicon.svg?v=yasin-4">' +
    '<link rel="apple-touch-icon" href="/concept-02/favicon/favicon-light-180.png?v=yasin-4">' +
    '<link rel="stylesheet" href="/locales/regional.css"><link rel="stylesheet" href="/concept-02/entry-navigation.css?v=' + (journal ? '21' : '16') + '">' +
    (journal ? '<link rel="stylesheet" href="/journal/journal.css?v=journal-visual-20"><script type="module" src="/journal/journal.mjs?v=journal-actions-1"></script>' : '') +
    '<style>' + extraStyles + fullStyles + (journal ? articleStyles : '') + '</style>' + (journal && (copies.gallery.length || copies.structuredBody?.blocks?.length || copies.body?.length>4000) ? '<script defer src="/cms/article-interactions.js?v=5"></script>' : '') + '<script defer src="/kaviyan-concept/appearance.js?v=mobile-ready-222"></script>' +
    '</head><body class="cms-editorial-page"><a class="cms-editorial-skip" href="#cms-editorial-main">' + escape(ui[6]) + '</a>' +
    '<header class="cms-editorial-bar"><a class="cms-editorial-brand" href="' + escape(sectionPath(page, '')) + '">' +
    '<img src="/concept-02/favicon/favicon.svg?v=yasin-4" alt="" width="30" height="30">' + escape(ui[10]) +
    '</a><nav aria-label="' + escape(ui[0]) + '">' + nav + '</nav></header>' +
    '<main class="cms-editorial-main" id="cms-editorial-main"><article lang="' + languageTag(regions[bodyLanguage][0]) + '" dir="' + direction(bodyLanguage) + '">' +
    '<header class="cms-editorial-hero"><a' + (journal ? ' class="entry-contact entry-contact--standalone journal-action"' : '') +
    ' href="' + escape(sectionPath(page)) + '">' + escape(category) + '</a><h1>' + escape(visibleTitle) + '</h1>' +
    (!disabled && nonempty(copies.summary) ? '<p class="cms-editorial-lead">' + escape(copies.summary) + '</p>' : '') + content + '</header>' +
    (!disabled ? picture(copies.cover, coverDescription(copies, true), page, true) +
      '<div class="cms-editorial-content"><div class="cms-editorial-copy">' + editorialRichText(copies.body, {...page, lang:bodyLanguage}) + (journal ? renderArticleBlocks(copies.structuredBody,{origin:page.origin,lang:bodyLanguage}) : '') + actionMarkup(copies, page) + '</div>' +
      galleryMarkup(copies.gallery, page) + '</div>' : '') + '</article></main>' +
    '<footer class="cms-editorial-bottom">' + languageNav + '</footer></body></html>';
}

const readingLabels = {
 en:['Written by','Read time','min read'],fa:['نویسنده','زمان مطالعه','دقیقه مطالعه'],
 es:['Escrito por','Tiempo de lectura','min de lectura'],de:['Geschrieben von','Lesezeit','Min. Lesezeit'],
 ar:['بقلم','وقت القراءة','دقيقة قراءة'],'zh-cn':['作者','阅读时间','分钟阅读'],'zh-tw':['作者','閱讀時間','分鐘閱讀'],
};
function journalReadMinutes(copy) {
 const source=[copy.title,copy.summary,copy.body,...(copy.structuredBody?.blocks||[]).flatMap(block=>[block.title,block.text,block.caption,block.alt])].filter(nonempty).join(' ');
 const cjk=(source.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu)||[]).length;
 const words=(source.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu,' ').match(/[\p{L}\p{N}]+/gu)||[]).length;
 return Math.max(1,Math.ceil(words/200+cjk/400));
}
export function journalReadMinutesByLanguage(data) {
 return Object.fromEntries(Object.keys(regions).map(lang=>[lang,journalReadMinutes(copyFor(data,lang,false))]));
}
const cardTopics = {
 en:['AI assistants & systems','Workflow automation','UI/UX design','Journal'],
 fa:['ساخت دستیار و سیستم هوش مصنوعی','اتوماسیون گردش‌کار','طراحی رابط و تجربهٔ کاربری','مجله'],
 es:['Asistentes y sistemas de inteligencia artificial','Automatización de flujos de trabajo','Diseño de interfaz y experiencia de usuario','Revista'],
 de:['KI-Assistenten und KI-Systeme','Workflow-Automatisierung','UI/UX-Design','Journal'],
 ar:['تطوير المساعدات الذكية وأنظمة الذكاء الاصطناعي','أتمتة سير العمل','تصميم واجهة وتجربة المستخدم','المجلة'],
 'zh-cn':['AI 助手与系统开发','工作流自动化','UI/UX 设计','专栏'],
 'zh-tw':['AI 助理與系統開發','工作流程自動化','UI/UX 設計','專欄'],
};
function journalCardCategory(data,slug,lang) {
 const key=value=>String(value??'').trim().toLowerCase().replace(/[\s_]+/g,'-');
 const aliases=new Map([['ai-systems',0],['ai-assistants-&-systems',0],['ai-assistants-and-systems',0],['ai-assistants',0],
  ['automation',1],['workflow-automation',1],['ai-&-automation',1],['ai-and-automation',1],['ai-automation',1],['workflow-design',1],
  ['interface-design',2],['ui/ux-design',2],['ui-ux-design',2]]);
 const category=key(data.category);
 let topic=aliases.get(category);
 if (!category) {
  if (['ai-workflow-automation-pilot','ai-workflow-interactive-studio-demo'].includes(slug)) topic=1;
  else topic=(data.tags??[]).map(tag=>aliases.get(key(tag))).find(Number.isInteger);
 }
 return Number.isInteger(topic)?(cardTopics[lang]??cardTopics.en)[topic]:data.category?.trim()||(cardTopics[lang]??cardTopics.en)[3];
}
function journalArticle(data,page) {
 const copy=copyFor(data,page.lang,false), bodyLanguage=availableLanguages(data).includes(page.lang)?page.lang:'en';
 const labels=readingLabels[page.lang]||readingLabels.en;
 const minutes=journalReadMinutes(copy);
 const breadcrumb='<nav class="journal-breadcrumb" aria-label="Breadcrumb"><a href="'+escape(sectionPath(page))+'">'+escape(localUI[page.lang][1])+'</a>'+(Array.isArray(copy.tags)&&nonempty(copy.tags[0])?' <span aria-hidden="true">/</span> <span>'+escape(copy.tags[0])+'</span>':'')+'</nav>';
 const byline='<div><div class="journal-byline"><div><img src="/sidefolio/dist/assets/yasin-sarveghad.webp" alt="" width="38" height="38" loading="lazy"><span><small>'+escape(labels[0])+'</small>'+escape(copy.byline || 'Yasin Sarveghad')+'</span></div><span><small>'+escape(labels[1])+'</small>'+minutes+' '+escape(labels[2])+'</span></div></div>';
 const src=inlineImageSource(copy.cover,page);
 const cover=src?'<figure class="journal-post-image">'+journalImageMarkup(src,coverDescription(copy,true))+'</figure>':'';
 const prose=editorialRichText(copy.body,{...page,lang:bodyLanguage})+renderArticleBlocks(copy.structuredBody,{origin:page.origin,lang:bodyLanguage})+actionMarkup(copy,page);
 return '<article class="journal-post" lang="'+escape(languageTag(regions[bodyLanguage][0]))+'" dir="'+direction(bodyLanguage)+'"><header class="journal-post-intro">'+breadcrumb+'<h1>'+escape(copy.title||'')+'</h1>'+(nonempty(copy.summary)?'<p>'+escape(copy.summary)+'</p>':'')+byline+'</header>'+cover+'<div class="journal-prose"><div class="cms-editorial-copy">'+prose+galleryMarkup(copy.gallery,page)+'</div></div></article>';
}

// Reuse the region dictionary from the approved localized static shell, but
// never inherit its article identity, SEO title or navigation destination.
function journalRegionalHead(template, data, page) {
 const source=/<script>window\.PortfolioRegional=(\{[\s\S]*?\});<\/script>/.exec(template)?.[1];
 if(!source)return '';
 try {
  const original=JSON.parse(source), market=page.market||regions[page.lang][0], copy=copyFor(data,page.lang,false);
  if(original.code?.toLowerCase()!==market||original.language!==page.lang)return '';
  const context={code:languageTag(market),language:page.lang,dir:direction(page.lang),path:'journal/'+page.slug,route:'blog',title:copy.seoTitle||copy.title+' · '+localUI[page.lang][10]};
  const asset=typeof original.stringsAsset==='string'&&/^\/locales\/shared-locale-copy\/[a-f0-9]+\.js$/.test(original.stringsAsset)?original.stringsAsset:'';
  if(asset)context.stringsAsset=asset;
  else if(original.strings&&typeof original.strings==='object'&&!Array.isArray(original.strings))context.strings=original.strings;
  return '<script>window.PortfolioRegional='+safeJson(context)+';</script>'+(asset?'<script src="'+escape(asset)+'"></script>':'')+
   '<script src="/locales/shared-locale-bootstrap.js?v=2"></script><script type="module" src="/locales/shared-locale-ui.mjs?v=5"></script>';
 }catch{return '';}
}

// Compose CMS-created articles into the same trusted static shell used by the Journal.
// Metadata and article content come exclusively from the new record, never the template.
export function journalShell(template, data, page, related=[]) {
 data=approvedJournalCover(data,page.slug);
 const fresh=newDocument(data,page);
 const head=/<head>([\s\S]*?)<\/head>/.exec(fresh)?.[1];
 const article=journalArticle(data,page);
 if(!head||!/<article class="journal-post">/.test(template)||!/<footer class="ys-footer"/.test(template))return '';
 const extras=[...template.matchAll(/<(?:link\s+rel="stylesheet"[^>]*|script\s+[^>]*src="[^"]+"[^>]*><\/script)>/g)].map(m=>m[0]).filter(x=>/\/(?:sidefolio\/dist\/fonts|concept-02\/(?:route-wave|shell-context|site-footer|cms-public)|kaviyan-concept\/portfolio-nav)/.test(x)).join('');
 const tags=(Array.isArray(data.tags)?data.tags:[]).map(t=>String(t).trim().toLocaleLowerCase()).filter(Boolean);
 const cards=related.filter(r=>r.kind==='articles'&&r.slug!==page.slug&&slugPattern.test(r.slug)&&r.data&&r.data.enabled!==false)
  .map(r=>{const copy=copyFor(approvedJournalCover(r.data,r.slug),page.lang,true);if(page.lang!=='en'&&!nonempty(r.data.localizations?.[page.lang]?.title))return null;
   const other=(Array.isArray(r.data.tags)?r.data.tags:[]).map(t=>String(t).trim().toLocaleLowerCase());
   const score=tags.filter(t=>other.includes(t)).length;return score&&nonempty(copy.title)?{slug:r.slug,copy,source:r.data,score}:null;})
  .filter(Boolean).sort((a,b)=>b.score-a.score||a.slug.localeCompare(b.slug)).slice(0,3);
 const more=cards.length?'<section class="journal-section"><div class="journal-section-heading"><h2>'+escape(localUI[page.lang][7])+'</h2></div><div class="journal-grid">'+cards.map(({slug,copy,source})=>{
   const image=inlineImageSource(copy.cover,page);
   const labels=readingLabels[page.lang]||readingLabels.en;
   const caption={en:'Written by',fa:'نویسنده',es:'Por',de:'Verfasst von',ar:'كتبها','zh-cn':'作者','zh-tw':'作者'}[page.lang]||labels[0];
   const author=source.localizations?.[page.lang]?.byline||(copy.byline&&copy.byline!=='Yasin Sarveghad'?copy.byline:localUI[page.lang][10]);
   const category=journalCardCategory(source,slug,page.lang);
   const count=journalReadMinutes(copyFor(source,page.lang,false));
   const minutes=new Intl.NumberFormat(regions[page.lang][0]).format(count);
   const reading=page.lang==='ar'?(count===1?'قراءة دقيقة واحدة':'قراءة '+minutes+' دقائق'):page.lang==='zh-cn'?'阅读约 '+minutes+' 分钟':page.lang==='zh-tw'?'閱讀約 '+minutes+' 分鐘':minutes+' '+labels[2];
   const byline='<div class="journal-byline"><div><img src="/sidefolio/dist/assets/yasin-sarveghad.webp" alt="" width="38" height="38" loading="lazy"><span><small>'+escape(caption)+'</small>'+escape(author)+'</span></div><span aria-hidden="true">↗</span></div>';
   return '<article class="journal-card" data-cms-slug="'+escape(slug)+'"><a href="'+escape(sectionPath(page)+slug+'/')+'">'+
    (image?journalImageMarkup(image,coverDescription(copy,true),'card'):'')+'<div class="journal-card-copy"><div class="journal-tags"><span data-cms-category-label>'+escape(category)+'</span><small>'+escape(reading)+'</small></div><h3>'+escape(copy.title)+'</h3>'+
    (nonempty(copy.summary)?'<p>'+escape(copy.summary)+'</p>':'')+byline+'</div></a></article>';
  }).join('')+'</div></section>':'';
 let result=template.replace(/<head>[\s\S]*?<\/head>/,()=>'<head>'+head+journalRegionalHead(template,data,page)+extras+'<style>.journal-prose .cms-editorial-copy{font:inherit;max-inline-size:none}.journal-prose .cms-editorial-copy a{text-decoration:underline;text-underline-offset:.18em}</style></head>');
 result=result.replace(/<html\b[^>]*>/,'<html lang="'+escape(languageTag(page.market||regions[page.lang][0]))+'" dir="'+direction(page.lang)+'">');
 result=result.replace(/<main id="journal-main"[^>]*>/,'<main id="journal-main" class="journal-main" lang="'+escape(languageTag(page.market||regions[page.lang][0]))+'" dir="'+direction(page.lang)+'">');
 const bodyPattern=/<article class="journal-post">[\s\S]*?<\/article>[\s\S]*?<\/main>/;
 if(!bodyPattern.test(result))return '';
 result=result.replace(bodyPattern,()=>article+more+'</main>');
 return result;
}

async function journalRelated(env,page) {
 try {const {results}=await env.DB.prepare("SELECT kind, slug, data FROM cms_editorial_published WHERE kind = 'articles' AND data IS NOT NULL").all();
  return results.flatMap(row=>{try{return [{...row,data:JSON.parse(row.data)}]}catch{return []}});
 } catch {return []}
}

async function sitemapResponse(request, env, origin) {
  const {results} = await env.DB.prepare('SELECT kind, slug, data FROM cms_editorial_published WHERE data IS NOT NULL').all();
  if (!results.length) return null;
  const asset = await env.ASSETS.fetch(new Request(request.url, {method:'GET'}));
  if (!asset.ok) return null;
  const xml = await asset.clone().text();
  const byKey = new Map(results.map(row => [rowKey(row.kind, row.slug), {row, data:JSON.parse(row.data)}]));
  const indexed = new Set();
  let output = xml.replace(/<url>[\s\S]*?<\/url>/g, entry => {
    const href = /<loc>([^<]+)<\/loc>/.exec(entry)?.[1];
    if (!href?.startsWith(origin + '/')) return entry;
    const match = matchEditorialPath(href.slice(origin.length));
    if (!match) return entry;
    const key = rowKey(match.kind, match.slug);
    indexed.add(key);
    return byKey.get(key)?.data.enabled === false ? '' : entry;
  });
  const additions = [];
  for (const [key, {data, row}] of byKey) {
    const lane = laneFor[row.kind];
    if (!lane || indexed.has(key) || data.enabled === false || !slugPattern.test(row.slug) || reserved.has(row.slug)) continue;
    const variants = languageAlternates({lane, slug:row.slug, origin}, data);
    const alternates = variants.map(([tag, href]) => '<xhtml:link rel="alternate" hreflang="' + tag + '" href="' + escape(href) + '"/>').join('') +
      '<xhtml:link rel="alternate" hreflang="x-default" href="' + escape(variants[0][1]) + '"/>';
    for (const [, href] of variants) additions.push('  <url><loc>' + escape(href) + '</loc>' + alternates + '</url>');
  }
  if (additions.length && !xml.includes('xmlns:xhtml=')) output = output.replace('<urlset ', '<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml" ');
  if (additions.length) output = output.replace('</urlset>', additions.join('\n') + '\n</urlset>');
  if (output === xml) return null;
  return new Response(request.method === 'HEAD' ? null : output, {status:200, headers:cmsHeaders(asset)});
}

export async function editorialResponse(request, env, url = new URL(request.url)) {
  if (!['GET', 'HEAD'].includes(request.method)) return null;
  const head = request.method === 'HEAD';
  const origin = getSiteOrigin(env.SITE_ORIGIN);
  if (url.pathname === '/sitemap.xml') {
    try {
      return await sitemapResponse(request, env, origin);
    } catch {
      return null;
    }
  }
  let page = matchEditorialPath(url.pathname);
  if (!page) return null;
  page.origin = origin;
  try {
    const row = await env.DB.prepare('SELECT data FROM cms_editorial_published WHERE kind = ? AND slug = ?').bind(page.kind, page.slug).first();
    if (!row?.data) return null;
    const rawData = JSON.parse(row.data);
    const data = page.kind === 'articles' ? approvedJournalCover(rawData, page.slug) : rawData;
    if (!url.pathname.endsWith('/')) {
      const canonical = new URL(url);
      canonical.pathname += '/';
      return Response.redirect(canonical, 307);
    }
    if (data.enabled === false) return htmlResponse(newDocument(data, page, true), head, 404);
    let lookup = request.url;
    if (!page.market && url.searchParams.get('lang') === 'fa') {
      const localized = editorialPath(page.lane, page.slug, 'fa');
      page = {...matchEditorialPath(localized), origin};
      lookup = new URL(localized, url).href;
    }
    const asset = await env.ASSETS.fetch(assetRequest(request, lookup));
    if (asset.ok && asset.headers.get('content-type')?.includes('text/html')) return rewriteExisting(asset, data, page, head);
    if (asset.status !== 404) return asset;
    if (page.kind==='articles') {
      const market=page.market||regions[page.lang][0];
      for(const path of ['/'+market+'/journal/start-with-the-process/','/journal/start-with-the-process/']) {
        const shellURL=new URL(path,url);
        const shell=await env.ASSETS.fetch(assetRequest(request,shellURL.href));
        if (shell.ok && shell.headers.get('content-type')?.includes('text/html')) {
          const template=await shell.text();
          const markup=journalShell(template,data,page,await journalRelated(env,page));
          if(markup)return htmlResponse(markup,head);
        }
      }
    }
    return htmlResponse(newDocument(data, page), head);
  } catch {
    // Serve the approved static route if an editorial binding is warming or unavailable.
    return null;
  }
}
