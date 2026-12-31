import {journalCover, journalCoverVariants, journalCoverSizes} from '../journal/cover-art.mjs';
const slugPattern = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const reserved = new Set(['all-posts', 'topics', 'fa', 'assets', 'fonts', 'admin', 'index', 'product', 'request', 'checkout']);
const topicKey = value => String(value ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');

// Stable newest-first order for published cards. When no valid publication date
// exists, keep published CMS records discoverable before undated legacy cards.
// Preserve the API's order for undated CMS and the editorial order for legacy;
// neither an empty date nor a revision can establish publication chronology.
export function recentJournalEntries(staticNotes, published) {
  const bySlug = new Map(staticNotes.map((note,index)=>[note.slug,{...note,order:index,cmsOrder:null}]));
  let order=staticNotes.length;
  for (const [cmsOrder,entry] of published.entries()) {
    if (!entry || !slugPattern.test(entry.slug || '') || reserved.has(entry.slug)) continue;
    const existing=bySlug.get(entry.slug);
    if (entry.enabled===false) { bySlug.delete(entry.slug); continue; }
    if (!String(entry.title??'').trim() && !existing) continue;
    bySlug.set(entry.slug,{...existing,...entry,order:existing?.order??order++,cmsOrder:existing?.cmsOrder??cmsOrder});
  }
  const date = value => {
    if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return -Infinity;
    const timestamp=Date.parse(value+'T00:00:00Z');
    return Number.isFinite(timestamp)&&new Date(timestamp).toISOString().slice(0,10)===value?timestamp:-Infinity;
  };
  return [...bySlug.values()].sort((a,b)=>{
    const aDate=date(a.date),bDate=date(b.date);
    if(aDate!==bDate)return bDate-aDate;
    if(aDate===-Infinity){
      if(a.cmsOrder!==null&&b.cmsOrder!==null)return a.cmsOrder-b.cmsOrder;
      if(a.cmsOrder!==null)return -1;
      if(b.cmsOrder!==null)return 1;
    }
    return a.order-b.order;
  });
}

function language() {
  const code = window.PortfolioRegional?.language ?? document.documentElement.lang;
  if (/^zh-(tw|hk|hant)/i.test(code)) return 'zh-tw';
  return /^zh/i.test(code) ? 'zh-cn' : (code || 'en').toLowerCase().split('-')[0];
}

export function editorialText(record, field, allowBase = false) {
  if (!record) return '';
  const code = language();
  const value = code === 'en' || allowBase || record.localizations?.[code]?.[field] ? record[field] : '';
  return typeof value === 'string' ? value.trim() : '';
}

export function editorialImage(value) {
  if (typeof value !== 'string' || /[\s<>"'\\\u0000-\u001f]/u.test(value)) return '';
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  if (!/^https:\/\//i.test(value)) return '';
  try {
    const url = new URL(value);
    return url.username || url.password ? '' : url.href;
  } catch {
    return '';
  }
}

// CMS-published Journal entries share the exact public Journal card metadata.
const journalTopicAliases = new Map([
  ['ai-systems','ai-systems'], ['ai-assistants-&-systems','ai-systems'], ['ai-assistants-and-systems','ai-systems'],
  ['ai-assistants','ai-systems'], ['automation','automation'], ['workflow-automation','automation'],
  ['ai-&-automation','automation'], ['ai-and-automation','automation'], ['ai-automation','automation'],
  ['workflow-design','automation'], ['interface-design','interface-design'], ['ui/ux-design','interface-design'], ['ui-ux-design','interface-design'],
]);
const pilotMetadata = {
  'ai-workflow-automation-pilot': {topic:'automation', minutes:4},
  'ai-workflow-interactive-studio-demo': {topic:'automation', minutes:1},
};
const journalCardLabels = {
  en:['Written by','min read','AI assistants & systems','Workflow automation','UI/UX design','Journal','Yasin Sarveghad'],
  fa:['نویسنده','دقیقه مطالعه','ساخت دستیار و سیستم هوش مصنوعی','اتوماسیون گردش‌کار','طراحی رابط و تجربهٔ کاربری','مجله','یاسین سروقد'],
  es:['Por','min de lectura','Asistentes y sistemas de inteligencia artificial','Automatización de flujos de trabajo','Diseño de interfaz y experiencia de usuario','Revista','Yasin Sarveghad'],
  de:['Verfasst von','Min. Lesezeit','KI-Assistenten und KI-Systeme','Workflow-Automatisierung','UI/UX-Design','Journal','Yasin Sarveghad'],
  ar:['كتبها','دقيقة قراءة','تطوير المساعدات الذكية وأنظمة الذكاء الاصطناعي','أتمتة سير العمل','تصميم واجهة وتجربة المستخدم','المجلة','ياسين سروقد'],
  'zh-cn':['作者','分钟阅读','AI 助手与系统开发','工作流自动化','UI/UX 设计','专栏','Yasin Sarveghad'],
  'zh-tw':['作者','分鐘閱讀','AI 助理與系統開發','工作流程自動化','UI/UX 設計','專欄','Yasin Sarveghad'],
};
function journalTopic(record, original='') {
  const category = topicKey(record?.category);
  if (category) return journalTopicAliases.get(category) ?? category;
  return pilotMetadata[record?.slug]?.topic ||
    (record?.tags ?? []).map(tag=>journalTopicAliases.get(topicKey(tag))).find(Boolean) || original || '';
}
function journalMetadata(card, record, topicLabels) {
  const code=language();
  const labels=journalCardLabels[code] ?? journalCardLabels.en;
  const topic=journalTopic(record,card.dataset.cmsCategory);
  card.dataset.cmsCategory=topic;
  const index=['ai-systems','automation','interface-design'].indexOf(topic);
  const label=topicLabels.get(topic) || (index>=0 ? labels[2+index] : record.category?.trim() || labels[5]);
  const tags=card.querySelector('.journal-tags');
  let tag=tags.querySelector('[data-cms-category-label]');
  if (!tag) {tag=element('span');tag.dataset.cmsCategoryLabel='';tags.prepend(tag);}
  copyText(tag,label);
  // New worker payload supplies exact per-language read minutes. The two
  // existing articles have verified historical values until it is deployed.
  const value=record.readMinutes?.[code] ?? record.readMinutes?.en ?? pilotMetadata[record.slug]?.minutes;
  if (Number.isSafeInteger(value)&&value>0) {
    let time=tags.querySelector('small');
    if (!time) {time=element('small');tags.append(time);}
    const number=new Intl.NumberFormat(window.PortfolioRegional?.code ?? code).format(value);
    const reading=code==='ar' ? (value===1 ? 'قراءة دقيقة واحدة' : 'قراءة '+number+' دقائق') :
      code==='zh-cn' ? '阅读约 '+number+' 分钟' : code==='zh-tw' ? '閱讀約 '+number+' 分鐘' : number+' '+labels[1];
    copyText(time,reading);
  }
  const author=record.localizations?.[code]?.byline || (record.byline && record.byline!=='Yasin Sarveghad' ? record.byline : labels[6]);
  let byline=card.querySelector('.journal-byline');
  if (!byline) {
    byline=element('div','journal-byline');
    const identity=element('div');
    const avatar=element('img');avatar.src='/sidefolio/dist/assets/yasin-sarveghad.webp';avatar.alt='';
    avatar.width=38;avatar.height=38;avatar.loading='lazy';
    const name=element('span');const caption=element('small');name.append(caption,document.createTextNode(''));
    identity.append(avatar,name);
    const arrow=element('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';
    byline.append(identity,arrow);
    card.querySelector('.journal-card-copy').append(byline);
  }
  const name=byline.querySelector('div > span');
  copyText(name.querySelector('small'),labels[0]);
  const authorText=[...name.childNodes].find(node=>node.nodeType===3) ?? name.appendChild(document.createTextNode(''));
  if (authorText.nodeValue!==author) authorText.nodeValue=author;
  name.setAttribute('translate','no');
}

function copyText(node, value) {
  if (!node || !value) return;
  node.setAttribute('translate', 'no');
  node.setAttribute('dir', 'auto');
  if (node.textContent !== value) node.textContent = value;
}

function cardHref(section, slug) {
  const route = section + '/' + slug;
  if (window.PortfolioRegional?.href) return window.PortfolioRegional.href(route);
  const query = new URLSearchParams(location.search);
  const params = new URLSearchParams();
  if (query.get('theme') === 'light' || query.get('theme') === 'dark') params.set('theme', query.get('theme'));
  if (query.get('lang') === 'en' || language() === 'fa') params.set('lang', language());
  const persianGuide = section === 'guides' && language() === 'fa' ? 'fa/' : '';
  return '/' + route + '/' + persianGuide + (params.size ? '?' + params : '');
}

function addImage(wrapper, src, alt, width, height, responsive = null) {
  if (!wrapper || !src) return;
  const image = wrapper.querySelector('img') ?? document.createElement('img');
  if (responsive) {
    image.srcset = responsive.srcset;
    image.sizes = responsive.sizes;
    image.width = width;
    image.height = height;
  } else {
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
  }
  image.setAttribute('translate', 'no');
  image.alt = alt;
  if (image.getAttribute('src') !== src) image.src = src;
  if (!image.isConnected) {
    image.width = width;
    image.height = height;
    image.loading = 'lazy';
    image.decoding = 'async';
    wrapper.append(image);
  }
}

function element(tag, classes) {
  const node = document.createElement(tag);
  if (classes) node.className = classes;
  return node;
}

function cardImageAlt(record, visibleTitle) {
  const alt = editorialText(record, 'coverAlt', true);
  return record.coverDecorative || alt.toLocaleLowerCase() === visibleTitle?.trim().toLocaleLowerCase() ? '' : alt;
}

function articleCover(record, section) {
  return section === 'journal' && !editorialImage(record.cover) ? journalCover(record.slug, language()) : null;
}

function updateLibraryCard(card, record, topicLabels, section) {
  if (!record) return;
  const created = card.hasAttribute('data-cms-added');
  const title = editorialText(record, 'title', created);
  const summary = editorialText(record, 'summary', created);
  const category = typeof record.category === 'string' ? record.category.trim() : '';
  const heading = card.querySelector('h2, h3');
  copyText(heading, title);
  copyText(card.querySelector('.journal-card-copy > p'), summary);
  if (section === 'journal') journalMetadata(card,record,topicLabels);
  else if (category) {
    const label = topicLabels.get(topicKey(category)) ?? (created || language() === 'en' ? category : '');
    const tags = card.querySelector('.journal-tags');
    let categoryTag = tags.querySelector('[data-cms-category-label]');
    if (!categoryTag) {
      categoryTag = element('span');
      categoryTag.dataset.cmsCategoryLabel = '';
      tags.append(categoryTag);
    }
    copyText(categoryTag, label);
  }
  const fallback = articleCover(record, section);
  const cover = editorialImage(record.cover) || fallback?.src;
  let wrapper = card.querySelector('.journal-cover');
  if (!wrapper && cover) {
    wrapper = element('div', 'journal-cover');
    card.querySelector('a')?.prepend(wrapper);
  }
  const art = section === 'journal' && journalCoverVariants(cover);
  if (wrapper && art) wrapper.dataset.ysCover = '';
  const alt = fallback ? fallback.alt : cardImageAlt(record, heading?.textContent);
  addImage(wrapper, cover, alt, art ? art.width : 640, art ? art.height : 800,
    art ? {srcset:art.srcset, sizes:card.classList.contains('journal-featured') ? journalCoverSizes.featured : journalCoverSizes.card} : null);
  if (!art && wrapper) delete wrapper.dataset.ysCover;
}

function createLibraryCard(section, record) {
  const card = element('article', 'journal-card');
  card.dataset.cmsSlug = record.slug;
  card.dataset.cmsAdded = '';
  if(section==='journal') card.dataset.cmsCategory=journalTopic(record);
  const link = element('a');
  link.href = cardHref(section, record.slug);
  const copy = element('div', 'journal-card-copy');
  const tags = element('div', 'journal-tags');
  copy.append(tags, element('h3'));
  if (record.summary) copy.append(element('p'));
  if (editorialImage(record.cover) || articleCover(record, section)) link.append(element('div', 'journal-cover'));
  link.append(copy);
  card.append(link);
  return card;
}

function updateLibrary(library, entries, section) {
  const bySlug = new Map(entries.map(entry => [entry.slug, entry]));
  const topic = library.dataset.cmsTopic;
  const labels = new Map([...library.querySelectorAll('.journal-topics [data-cms-category]')]
    .map(link => [link.dataset.cmsCategory, (link.querySelector('.ys-topic-title') || link).textContent.trim()]));
  const shown = new Set();
  for (const card of library.querySelectorAll('[data-cms-slug]')) {
    const record = bySlug.get(card.dataset.cmsSlug);
    const category = section==='journal' ? journalTopic(record,card.dataset.cmsCategory) : topicKey(record?.category) || card.dataset.cmsCategory;
    card.hidden = record?.enabled === false || Boolean(topic && topic !== category);
    if (!card.hidden) updateLibraryCard(card, record, labels, section);
    shown.add(card.dataset.cmsSlug);
  }

  const grid = library.querySelector('[data-cms-grid]');
  for (const entry of entries) {
    const category = section==='journal' ? journalTopic(entry) : topicKey(entry.category);
    if (entry.enabled === false || shown.has(entry.slug) || !entry.title || (topic && topic !== category)) continue;
    const card = createLibraryCard(section, entry);
    updateLibraryCard(card, entry, labels, section);
    grid.append(card);
  }
  if (section === 'journal' && grid) {
    const cards = [...grid.querySelectorAll(':scope > [data-cms-slug]')];
    const bySlug = new Map();
    for (const card of cards) {
      if (bySlug.has(card.dataset.cmsSlug)) { card.remove(); continue; }
      bySlug.set(card.dataset.cmsSlug,card);
    }
    const ordered = recentJournalEntries(
      [...bySlug.values()].filter(card=>!card.hasAttribute('data-cms-added'))
        .map(card=>({slug:card.dataset.cmsSlug})),entries);
    // Move only if needed: retain actual card nodes, events and motion.
    let previous = null;
    let visibleCount=0;
    const latestOnly=document.body.classList.contains('journal-home');
    for (const note of ordered) {
      const card=bySlug.get(note.slug);
      if (!card || card.hidden) continue;
      if(latestOnly && visibleCount++>=3){card.hidden=true;continue;}
      const cursor=previous?previous.nextElementSibling:grid.firstElementChild;
      if (cursor!==card) grid.insertBefore(card,cursor);
      previous=card;
    }
  }
}

function updateWorkCard(card, record) {
  card.hidden = record.enabled === false;
  if (card.hidden) return;
  const created = card.hasAttribute('data-cms-added');
  const heading = card.querySelector('.folder-caption strong');
  copyText(heading, editorialText(record, 'title', created));
  copyText(card.querySelector('.folder-caption small'), editorialText(record, 'summary', created));
  const cover = editorialImage(record.cover);
  addImage(card.querySelector('.paper-b'), cover, cardImageAlt(record, heading?.textContent), 560, 560);
  for (const [index, layer] of ['.paper-a', '.paper-c'].entries()) {
    const wrapper = card.querySelector(layer);
    const image = editorialImage(record.gallery?.[index]);
    if (image) wrapper?.querySelector('.platform-name')?.remove();
    addImage(wrapper, image, '', 560, 560);
  }
}

function createWorkCard(prototype, entry, index) {
  const card = prototype.cloneNode(true);
  card.removeAttribute('data-folder');
  card.dataset.cmsAdded = '';
  card.dataset.cmsSlug = entry.slug;
  card.href = cardHref('work', entry.slug);
  card.querySelector('.folder-scene').className = 'folder-scene';
  for (const node of card.querySelectorAll('.folder-scene img, .platform-name, .avatar-stack')) node.remove();
  for (const node of card.querySelectorAll('.folder-scene [style], .folder-scene[style]')) node.removeAttribute('style');
  card.querySelector('.folder-caption small').textContent = '';
  card.querySelector('.folder-caption .index').textContent = new Intl.NumberFormat(window.PortfolioRegional?.code ?? document.documentElement.lang ?? 'en',
    {minimumIntegerDigits: 2}).format(index);
  return card;
}

function updateWork(grid, entries) {
  const cards = [...grid.querySelectorAll('.folder-item')];
  if (!cards.length) return;
  const bySlug = new Map(entries.map(entry => [entry.slug, entry]));
  const shown = new Set();
  for (const card of cards) {
    const slug = card.dataset.cmsSlug ?? new URL(card.href).pathname.split('/').filter(Boolean).at(-1);
    const record = bySlug.get(slug);
    if (record) updateWorkCard(card, record);
    shown.add(slug);
  }
  let index = cards.length;
  for (const entry of entries) {
    if (entry.enabled === false || shown.has(entry.slug) || !entry.title) continue;
    const card = createWorkCard(cards[0], entry, ++index);
    updateWorkCard(card, entry);
    grid.append(card);
  }
}

function refresh() {
  const library = document.querySelector('[data-cms-library]');
  const work = document.querySelector('.work-collection .folders');
  const cms = window.YasinCMS;
  if (!cms || (!library && !work)) return;
  const kind = work ? 'work' : library.dataset.cmsLibrary;
  const entries = cms.list(kind).filter(entry => typeof entry?.slug === 'string' &&
    slugPattern.test(entry.slug) && !reserved.has(entry.slug));
  if (!entries.length) return;
  if (work) updateWork(work, entries);
  else updateLibrary(library, entries, kind === 'articles' ? 'journal' : 'guides');
}

window.addEventListener('yasin-cms-ready', refresh);
window.addEventListener('portfolio-route-change', refresh);
if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', refresh, {once:true});
refresh();
