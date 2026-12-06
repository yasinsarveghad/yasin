import {readFile, readdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
import {cleanContent, validIdentity} from '../worker/content.mjs';

const source = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../../yasin-maintenance/', import.meta.url));
const output = new URL('../worker/base-content.json', import.meta.url);
const read = file => readFile(resolve(source, file), 'utf8');
const editions = {en: 'en-us', fa: 'fa-ir', es: 'es-es', de: 'de-de', ar: 'ar-ae', 'zh-cn': 'zh-cn', 'zh-tw': 'zh-tw'};
const site = 'https://yasin.titanaraino.chatgpt.site';
const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '};

function decode(value = '') {
  return value.replace(/&(?:([a-z]+)|#(\d+)|#x([\da-f]+));/gi, (whole, entity, decimal, hex) => {
    if (entity) return entities[entity.toLowerCase()] ?? whole;
    return String.fromCodePoint(hex ? Number.parseInt(hex, 16) : Number(decimal));
  });
}

function text(value = '') {
  return decode(value.replace(/<sup\b[^>]*>[^<]*<\/sup>/gi, '').replace(/<br\s*\/?\s*>/gi, ' ').replace(/<[^>]*>/g, ''))
    .replace(/\s+/gu, ' ').trim();
}

function attribute(markup, name) {
  return decode(new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(markup)?.[1]);
}

function hero(html, translate = value => value) {
  const heading = /<h1\b([^>]*)>([\s\S]*?)<\/h1>/i.exec(html);
  if (!heading) throw new Error('Public template has no heading.');
  const lead = /<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(html.slice(heading.index + heading[0].length));
  const original = attribute(heading[0].split('>', 1)[0], 'aria-label') || text(heading[2]);
  return {
    title: translate(original),
    ...(lead ? {summary: translate(text(lead[1]))} : {}),
  };
}

function images(html) {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => ({src: attribute(tag, 'src'), alt: attribute(tag, 'alt')}));
}

function imagePath(value) {
  if (!value) return '';
  const url = new URL(value, site);
  return url.origin === site && !url.pathname.startsWith('/kaviyan-concept/') ? url.pathname + url.search : url.href;
}

async function publicDocument(language, path) {
  const html = await read(`dist/${editions[language]}/${path ? path + '/' : ''}index.html`);
  const rawContext = /window\.PortfolioRegional=([\s\S]*?);<\/script>/.exec(html)?.[1];
  if (!rawContext) throw new Error(`Missing generated locale context for ${language}/${path}.`);
  const context = JSON.parse(rawContext);
  const dictionary = context.stringsAsset
    ? JSON.parse((await read('dist' + context.stringsAsset)).match(/^window\.PortfolioRegional\.strings=([\s\S]*);\s*$/)[1])
    : context.strings ?? {};
  const head = html.split('</head>', 1)[0];
  const title = text(/<title>([\s\S]*?)<\/title>/i.exec(head)?.[1]);
  const description = attribute(head.match(/<meta\b[^>]*\bname="description"[^>]*>/i)?.[0] ?? '', 'content');
  const cover = imagePath(attribute(head.match(/<meta\b[^>]*\bproperty="og:image"[^>]*>/i)?.[0] ?? '', 'content'));
  const seo = {...(title && title.length <= 160 ? {seoTitle: title} : {}),
    ...(description && description.length <= 320 ? {seoDescription: description} : {})};
  const translate = value => dictionary[value.replace(/\s+/gu, ' ').trim()] ?? value;
  return {html, seo, cover, translate};
}

const [serviceCode, storeCode, checkoutCode, profileCode, homeHtml] = await Promise.all([
  Promise.all(['service-catalog', 'service-guide-routes', 'next-steps', 'services-page'].map(name => read(`concept-02/${name}.js`)))
    .then(sources => sources.join('\n')),
  read('concept-02/store.js'), read('concept-02/aspectly-checkout.js'), read('concept-02/profile.js'), read('concept-02/home.html'),
]);

function context(language, path) {
  return {window: {addEventListener() {}}, document: {documentElement: {lang: language}, addEventListener() {}},
    location: new URL(path, site), URL, URLSearchParams, assets: '/sidefolio/dist/assets/', WorkFolders: {render: () => ''}};
}

function exposeIIFE(code, expression, runtime) {
  const ending = /\}\)\(\);\s*$/;
  if (!ending.test(code)) throw new Error('Public store module wrapper has changed.');
  runInNewContext(code.replace(ending, `\nwindow.seed = ${expression};\n})();`), runtime, {timeout: 2000});
  return runtime.window.seed;
}

function extractStore(language) {
  const runtime = context(language, '/templates/');
  const store = exposeIIFE(storeCode, '({catalog, productContent, productFrames, catalogMarkup})', runtime);
  const subtitle = exposeIIFE(checkoutCode, '(item => { product = item; return productSubtitle(); })', runtime);
  return {...store, subtitle};
}

function extractServices(language) {
  return runInNewContext(serviceCode + `\n({catalog: serviceCatalog, details: serviceDetails, artwork: serviceArtwork,
    render: renderServicePage})`, context(language, '/services/'), {timeout: 2000});
}

function extractProfile(language) {
  return runInNewContext(profileCode + '\n({about: profileAbout(), contact: profileContact(), work: profileWork()})',
    context(language, '/about/'), {timeout: 2000});
}

const stores = {en: extractStore('en'), fa: extractStore('fa')};
const services = {en: extractServices('en'), fa: extractServices('fa')};
const profiles = {en: extractProfile('en'), fa: extractProfile('fa')};
const pageSlugs = ['home', 'about', 'contact', 'work', 'templates', 'journal', 'services'];
const baseFields = ['title', 'summary', 'body', 'coverAlt', 'includes', 'seoTitle', 'seoDescription', 'planNotes', 'tags', 'role', 'client', 'actionLabel'];
const originalKinds = ['products', 'services', 'pages'];

function pageFields(slug, language, document) {
  const native = language === 'fa' ? 'fa' : 'en';
  const translate = document.translate;
  if (slug === 'home') {
    const markup = /<div class="te-copy">([\s\S]*?<\/h1>)/.exec(homeHtml)?.[1];
    const portrait = images(homeHtml.match(/<div id="concept-canvas">[\s\S]*?<div class="te-copy">/)?.[0] ?? '')[1];
    return {...hero(markup, translate), cover: imagePath(portrait?.src), coverAlt: translate(portrait?.alt ?? '')};
  }
  if (slug === 'journal') return {...hero(document.html.split('<body', 2)[1]), cover: document.cover};
  if (slug === 'templates') return {...hero(stores[native].catalogMarkup(), translate), cover: document.cover};
  if (slug === 'services') {
    const page = services[native].render('');
    return {...hero(page, translate), cover: imagePath(images(page)[0]?.src)};
  }
  const page = profiles[native][slug];
  const fields = hero(page, translate);
  if (slug === 'contact' && fields.title === text(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(page)?.[1])) {
    const parts = /<h1\b[^>]*>([^<]*)<br><span>([^<]*)<\/span><\/h1>/.exec(page);
    if (parts) fields.title = [translate(text(parts[1])), translate(text(parts[2]))].join(' ');
  }
  const photos = images(page);
  const cover = photos[0];
  if (slug !== 'about') return {...fields, cover: imagePath(cover?.src), coverAlt: translate(cover?.alt ?? '')};
  return {...fields, cover: imagePath(cover?.src), coverAlt: translate(cover?.alt ?? ''),
    body: translate(text(/<p class="ob-mission">([\s\S]*?)<\/p>/.exec(page)?.[1])),
    gallery: photos.slice(1).map(photo => imagePath(photo.src))};
}

async function record(kind, slug, path, collect) {
  if (!validIdentity(kind, slug)) throw new Error(`Invalid stock identity ${kind}/${slug}.`);
  const rendered = await Promise.all(Object.keys(editions).map(async language => {
    const document = await publicDocument(language, path);
    return [language, {...collect(language, document), ...document.seo}];
  }));
  const [[, original], ...translations] = rendered;
  const localizations = Object.fromEntries(translations.map(([language, localized]) => [language,
    Object.fromEntries(baseFields.filter(key => localized[key] && JSON.stringify(localized[key]) !== JSON.stringify(original[key]))
      .map(key => [key, localized[key]])),
  ]));
  return {kind, slug, data: cleanContent({...original, localizations}, kind)};
}

const productRecords = stores.en.catalog.map(item => record('products', item.id, 'templates/' + item.id, (language, document) => {
  const copy = stores.en.productContent[item.category];
  const stock = language === 'fa' ? stores.fa : stores.en;
  const column = language === 'fa' ? 1 : 0;
  const phrase = 'A {platform} website template.';
  const localized = document.translate(phrase);
  const summary = localized === phrase ? stock.subtitle(item) : localized.replace('{platform}', item.platform);
  return {title: item.name, category: item.category, platform: item.platform, price: item.price,
    summary, body: document.translate(copy.intro[column]), includes: copy.pages.map(pair => document.translate(pair[column])),
    cover: imagePath(item.image), coverAlt: item.name, gallery: stock.productFrames(item).slice(1).map(frame => imagePath(frame.src))};
}));

const serviceRecords = services.en.catalog.map(item => record('services', item[0], 'services/' + item[0], (language, document) => {
  const details = services.en.details[item[0]];
  const column = language === 'fa' ? 1 : 0;
  const mobile = item[0] === 'mobile-apps';
  const cover = services.en.artwork(item, mobile ? 'hero' : details.visual ?? 'hero');
  const gallery = services.en.artwork(item, mobile ? 'platform' : details.detail ?? 'platform');
  return {title: document.translate(item[1 + column]), summary: document.translate(item[3 + column]),
    body: document.translate(details.intro[column]), includes: details.outputs.map(pair => document.translate(pair[column])),
    category: details.group, platform: item[5], cover: imagePath(cover), gallery: cover === gallery ? [] : [imagePath(gallery)]};
}));

const pageRecords = pageSlugs.map(slug => record('pages', slug, slug === 'home' ? '' : slug,
  (language, document) => pageFields(slug, language, document)));

const htmlTokens = /<!--[\s\S]*?-->|<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/?[a-z][\w:-]*\b(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/gi;
const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const editorialTags = new Set(['h2', 'h3', 'h4', 'h5', 'summary', 'p', 'li', 'figcaption']);
const decorativeTags = new Set(['aside', 'button', 'dialog', 'footer', 'form', 'input', 'nav', 'select', 'style', 'script', 'svg', 'template', 'time']);
const supplementalClasses = ['guide-byline', 'guide-related', 'website-related-services', 'guide-cta', 'journal-byline'];

function htmlTree(html) {
  const root = {tag: 'root', opening: '', children: []};
  const stack = [root];
  for (const [token] of html.matchAll(htmlTokens)) {
    const tag = /^<(\/?)([a-z][\w:-]*)\b/i.exec(token);
    if (!tag) {
      if (!token.startsWith('<!--')) stack.at(-1).children.push(token);
      continue;
    }
    const name = tag[2].toLowerCase();
    if (['script', 'style', 'svg'].includes(name)) continue;
    if (tag[1]) {
      const depth = stack.findLastIndex(node => node.tag === name);
      if (depth > 0) stack.length = depth;
      continue;
    }
    const node = {tag: name, opening: token, children: []};
    stack.at(-1).children.push(node);
    if (!voidTags.has(name)) stack.push(node);
  }
  return root;
}

const valueOf = (node, field) => attribute(node?.opening ?? '', field);
const hasClass = (node, name) => valueOf(node, 'class').split(/\s+/).includes(name);

function nodes(root, predicate, skip = () => false) {
  if (!root || typeof root === 'string' || skip(root)) return [];
  const out = predicate(root) ? [root] : [];
  for (const child of root.children) if (typeof child !== 'string') out.push(...nodes(child, predicate, skip));
  return out;
}

function innerText(node, separator = '') {
  function collect(part) {
    if (typeof part === 'string') return part;
    if (valueOf(part, 'aria-hidden') === 'true' || decorativeTags.has(part.tag)) return '';
    if (part.tag === 'br') return ' ';
    return part.children.map(collect).join(separator);
  }
  return decode(node ? collect(node) : '').replace(/\s+/gu, ' ').trim();
}

function prose(root, summary = '') {
  const blocks = [];
  const walk = node => {
    if (typeof node === 'string' || valueOf(node, 'aria-hidden') === 'true' || valueOf(node, 'translate') === 'no' || decorativeTags.has(node.tag)) return;
    if (supplementalClasses.some(name => hasClass(node, name))) return;
    if (editorialTags.has(node.tag)) {
      const heading = node.tag === 'summary' || node.tag[0] === 'h';
      const value = innerText(node, heading ? ' ' : '');
      if (value && value !== summary) blocks.push({kind: heading ? 'heading' : node.tag === 'li' ? 'list' : 'paragraph', value});
      return;
    }
    for (const child of node.children) walk(child);
  };
  walk(root);
  let body = '';
  let previous;
  for (const {kind, value} of blocks) {
    const line = kind === 'heading' ? `## ${value}` : kind === 'list' ? `- ${value}` : value;
    const gap = previous === 'list' && kind === 'list' ? '\n' : body ? '\n\n' : '';
    if (body.length + gap.length + line.length > 16_000) break;
    body += gap + line;
    previous = kind;
  }
  return body;
}

function imageData(node) {
  if (!node) return {};
  const source = valueOf(node, 'src');
  return {src: source ? imagePath(source) : '', alt: valueOf(node, 'alt')};
}

function uniqueMedia(elements, cover) {
  const candidates = elements.map(element => imageData(element).src).filter(src => src && src !== cover
    && /\.(?:webp|avif|png|jpe?g|gif|svg)(?:\?|$)/i.test(src));
  return [...new Set(candidates)].slice(0, 8);
}

function guideGallery(main, cover) {
  const illustrations = nodes(main, node => node.tag === 'img' && (
    Boolean(valueOf(node, 'alt')) || Math.min(Number(valueOf(node, 'width')), Number(valueOf(node, 'height'))) >= 200
  ), node => supplementalClasses.some(name => hasClass(node, name)) || ['aside', 'footer', 'nav'].includes(node.tag));
  return uniqueMedia(illustrations, cover);
}

function publishedDate(node) {
  return nodes(node, child => child.tag === 'time').map(child => valueOf(child, 'datetime'))
    .find(date => /^\d{4}-\d{2}-\d{2}$/.test(date)) ?? '';
}

function editorialFields(kind, language, document) {
  const persianWork = kind === 'work' && language === 'fa';
  const markup = persianWork ? /<template id="wk-persian">([\s\S]*?)<\/template>/i.exec(document.html)?.[1] : document.html;
  const mainHtml = /<main\b[^>]*>[\s\S]*?<\/main>/i.exec(markup ?? '')?.[0];
  if (!mainHtml) throw new Error(`Missing ${kind} content for ${language}.`);
  const main = htmlTree(mainHtml);
  const [title] = nodes(main, node => node.tag === 'h1');
  const allCopy = nodes(main, node => ['h1', 'p'].includes(node.tag));
  const lead = allCopy.slice(allCopy.indexOf(title) + 1).find(node => node.tag === 'p');
  const summary = innerText(lead);
  const base = {title: valueOf(title, 'aria-label') || innerText(title, ' '), summary, cover: document.cover};

  if (kind === 'articles') {
    const [article] = nodes(main, node => hasClass(node, 'journal-post'));
    const [content] = nodes(article, node => hasClass(node, 'journal-prose'));
    const [figure] = nodes(article, node => hasClass(node, 'journal-post-image'));
    const [image] = nodes(figure, node => node.tag === 'img');
    const [topic] = nodes(article, node => node.tag === 'a' && /\/journal\/topics\//.test(valueOf(node, 'href')));
    const cover = imageData(image);
    return {...base, cover: cover.src || base.cover, coverAlt: cover.alt, tags: [innerText(topic)].filter(Boolean),
      date: publishedDate(article), body: prose(content, summary), gallery: uniqueMedia(nodes(content, node => node.tag === 'img'), cover.src)};
  }

  if (kind === 'work') {
    const [facts] = nodes(main, node => hasClass(node, 'wk-facts'));
    const [role, focus] = nodes(facts, node => node.tag === 'dd').map(node => innerText(node));
    const [coverContainer] = nodes(main, node => hasClass(node, 'wk-cover'));
    const [coverImage] = nodes(coverContainer, node => node.tag === 'img');
    const [gallery] = nodes(main, node => hasClass(node, 'wk-gallery'));
    const tags = [innerText(nodes(main, node => hasClass(node, 'wk-pill'))[0]), ...focus.split(/\s*·\s*/)].filter(Boolean);
    const cover = imageData(coverImage);
    return {...base, cover: cover.src || base.cover, coverAlt: cover.alt, date: publishedDate(main), role, tags,
      body: prose(main, summary), gallery: uniqueMedia(nodes(gallery, node => node.tag === 'img'), cover.src)};
  }

  const [go] = nodes(main, node => node.tag === 'a' && /^\/(?:[a-z]{2}-[a-z]{2}\/)?contact\//i.test(valueOf(node, 'href'))
    && hasClass(node, 'guide-action') && !hasClass(node, 'guide-back')).slice(-1);
  const coverImage = nodes(main, node => node.tag === 'img').find(image => imageData(image).src === base.cover);
  return {...base, coverAlt: imageData(coverImage).alt, date: publishedDate(main), body: prose(main, summary),
    actionLabel: innerText(go), actionUrl: valueOf(go, 'href'), gallery: guideGallery(main, base.cover)};
}

async function detailPaths(directory, exclude = []) {
  const entries = await readdir(resolve(source, 'dist/en-us', directory), {withFileTypes: true});
  return entries.filter(entry => entry.isDirectory() && !exclude.includes(entry.name)).map(entry => entry.name).sort();
}

const editorialKinds = {articles: 'journal', work: 'work', guides: 'guides'};
const editorialRecords = (await Promise.all(Object.entries(editorialKinds).map(async ([kind, directory]) => {
  const slugs = await detailPaths(directory, kind === 'articles' ? ['all-posts', 'topics'] : []);
  return Promise.all(slugs.map(slug => record(kind, slug, `${directory}/${slug}`,
    (language, document) => editorialFields(kind, language, document))));
}))).flat();
const records = [...await Promise.all([...productRecords, ...serviceRecords, ...pageRecords]), ...editorialRecords];
const counts = Object.fromEntries([...originalKinds, ...Object.keys(editorialKinds)]
  .map(kind => [kind, records.filter(item => item.kind === kind).length]));
if (records.length !== new Set(records.map(item => `${item.kind}/${item.slug}`)).size) throw new Error('Duplicate stock identity.');
await writeFile(output, JSON.stringify(records, null, 2) + '\n');
console.log(`Embedded ${Object.entries(counts).map(([kind, count]) => `${count} ${kind}`).join(', ')}.`);
