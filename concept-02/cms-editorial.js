import {journalCover, journalCoverVariants, journalCoverSizes} from '../journal/cover-art.mjs';
const slugPattern = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const reserved = new Set(['all-posts', 'topics', 'fa', 'assets', 'fonts', 'admin', 'index', 'product', 'request', 'checkout']);
const topicKey = value => String(value ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');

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
  return section === 'journal' && !editorialImage(record.cover) ? journalCover(record.slug) : null;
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
  if (category) {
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
    .map(link => [link.dataset.cmsCategory, link.textContent.trim()]));
  const shown = new Set();
  for (const card of library.querySelectorAll('[data-cms-slug]')) {
    const record = bySlug.get(card.dataset.cmsSlug);
    const category = topicKey(record?.category) || card.dataset.cmsCategory;
    card.hidden = record?.enabled === false || Boolean(topic && topic !== category);
    if (!card.hidden) updateLibraryCard(card, record, labels, section);
    shown.add(card.dataset.cmsSlug);
  }

  const grid = library.querySelector('[data-cms-grid]');
  for (const entry of entries) {
    if (entry.enabled === false || shown.has(entry.slug) || !entry.title || (topic && topic !== topicKey(entry.category))) continue;
    const card = createLibraryCard(section, entry);
    updateLibraryCard(card, entry, labels, section);
    grid.append(card);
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
