import {journalCoverVariants} from '../journal/cover-art.mjs';
import {glassActionContent} from '../concept-02/glass-action.mjs';
import {renderRelatedGuides} from '../guides/layouts/related-guides-expandable.mjs';
import {relatedProductIds} from '../guides/layouts/website-related-services.mjs';
import {categories, image, logo, mailbox, portrait, posts, products, productFrames, services, work} from './catalog.mjs';
import {catalogueCopy} from './commerce.mjs';
import {listCopy} from './list-copy.mjs';
import {localeFlag, shortLanguage} from './locale-flags.mjs';
import {directoryLanguages, directoryPath, markets, routeFor} from './markets.mjs';
import {storeCollections} from './store-collections.mjs';
import {approvedRoute} from './approved-routes.mjs';
import {renderApprovedDock} from './approved-dock.mjs';
import {renderApprovedHome} from './approved-home.mjs';
import {regionalServiceIndexHead, renderRegionalServiceIndex} from './service-index.mjs';
import {renderSharedPage} from './shared-templates.mjs';
import {aboutTitle, directoryDescription, guidesDescription, productSEO, servicesDescription} from './seo-copy.mjs';

const author = 'Yasin Sarveghad';
const svg = path => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const arrow = svg('<path d="M4 12h15m-6-6 6 6-6 6"/>');
const moon = svg('<path d="M20.8 13.4a9 9 0 1 1-10.2-10.2 7 7 0 0 0 10.2 10.2Z"/>');
const bars = svg('<path d="M4 7h16M4 12h16M4 17h16"/>');
const storeIcon = svg('<rect x="4" y="7" width="16" height="14" rx="3"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>');
const close = svg('<path d="m6 6 12 12M18 6 6 18"/>');

export const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const paragraphs = values => values.map(text => `<p>${escape(text)}</p>`).join('');
const action = (label, href, icon = arrow, className = '', attrs = '') => `<a class="regional-action entry-store market-glass-surface ${className}" href="${escape(href)}"${attrs}>${glassActionContent(escape(label), icon)}</a>`;
const button = (label, attributes = '') => `<button class="regional-action entry-store market-glass-surface" ${attributes}>${glassActionContent(escape(label), arrow)}</button>`;
const plain = (label, href, attrs = '') => `<a href="${escape(href)}"${attrs}>${escape(label)}</a>`;
const photo = (src, alt, eager = false, style = '') => `<img class="regional-photo ${style}" src="${escape(src)}" alt="${escape(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

const navigation = [
  ['home', ''], ['services', 'services'], ['guides', 'guides'], ['store', 'templates'],
  ['work', 'work'], ['journal', 'journal'], ['about', 'about'], ['contact', 'contact'],
];

const allRegions = {
  en: 'All regions',
  es: 'Todas las regiones',
  de: 'Alle Regionen',
  'zh-cn': '所有地区',
  'zh-tw': '所有地區',
  fa: 'همهٔ منطقه‌ها',
  ar: 'جميع المناطق',
};

const marketGroups = new Map(['en', 'es', 'de', 'zh', 'ar', 'fa'].map(language => [language, []]));
for (const market of markets) {
  const language = market.language.split('-')[0];
  if (!marketGroups.has(language)) marketGroups.set(language, []);
  marketGroups.get(language).push(market);
}

const languageName = (language, group) => language === 'zh' ? '中文' : group[0].languageName;

function localeLink(target, localPath, current, name, {quick = false, compact = false} = {}) {
  const code = quick ? shortLanguage(target.code) : target.code;
  return `<a href="${escape(routeFor(target, localPath))}" hreflang="${target.code}" lang="${target.code}"
    data-locale-choice="${target.code}"${quick ? ' data-quick-language' : ''}${current ? ' aria-current="true"' : ''}>
    ${localeFlag(target.code)}<bdi${compact ? ' class="regional-locale-label"' : ''}>${escape(name)}</bdi>
    <small dir="ltr" aria-hidden="true">${escape(code)}</small></a>`;
}

function quickLanguages(region, localPath, label, compact = false) {
  const links = Array.from(marketGroups, ([language, group]) => {
    const target = group.find(market => market.region === region?.region) ?? group[0];
    return `<li>${localeLink(target, localPath, target.code === region?.code, languageName(language, group), {quick: true, compact})}</li>`;
  });
  return `<ul class="${compact ? 'regional-language-choices' : 'regional-quick-languages'}" aria-label="${escape(label)}">${links.join('')}</ul>`;
}

function regionLinks(region, localPath) {
  return Array.from(marketGroups, ([language, group]) => `<section class="regional-language-group">
    <h3 lang="${language}"><bdi>${escape(languageName(language, group))}</bdi></h3>
    <ul>${group.map(item => `<li>${localeLink(item, localPath, item.code === region?.code, item.nativeName)}</li>`).join('')}</ul>
  </section>`).join('');
}

function header(region, copy, current, path, isDirectory) {
  const {ui} = copy;
  const href = key => routeFor(region, navigation.find(entry => entry[0] === key)[1]);
  const links = keys => keys.map(key => plain(ui[key], href(key), current === key ? ' aria-current="page"' : '')).join('');
  const marketDirectory = isDirectory ? '#regional-market-grid' : directoryLink(region, path);
  return `<a class="regional-skip" href="#content">${escape(ui.skip)}</a>
  <header class="regional-header">
    <nav class="regional-nav" aria-label="${escape(ui.menu)}">
      <div class="regional-identity">
        <a class="regional-mark" href="${href('home')}" aria-label="${escape(ui.home)}"><img src="${logo}" alt="" width="29" height="29"></a>
        <div class="regional-language" data-market-picker>
          <span class="regional-language-lens" aria-hidden="true"></span>
          <a class="regional-language-trigger" href="${escape(marketDirectory)}" data-market-trigger data-region-directory-link
            aria-label="${escape(ui.language)}" aria-expanded="false" aria-controls="regional-language-options">
            ${localeFlag(region.code)}<bdi class="regional-language-code" aria-hidden="true">${escape(shortLanguage(region.code))}</bdi><span class="regional-language-caret" aria-hidden="true"></span>
          </a>
          <div class="regional-language-options" id="regional-language-options" inert>
            ${quickLanguages(region, path, ui.language, true)}
          </div>
        </div>
      </div>
      <div class="regional-primary">${links(['services', 'guides', 'work', 'journal', 'about'])}</div>
      <div class="regional-nav-actions">
        ${action(ui.store, href('store'), storeIcon, 'regional-store-nav')}
        ${plain(ui.contact, href('contact'), ' class="regional-contact-nav"')}
        <button type="button" class="regional-icon-button" data-theme-toggle aria-label="${escape(ui.dark)}" data-light="${escape(ui.light)}" data-dark="${escape(ui.dark)}" hidden>${moon}</button>
        <button type="button" class="regional-icon-button regional-menu-button" data-menu-trigger aria-label="${escape(ui.menu)}" hidden>${bars}</button>
      </div>
    </nav>
  </header>
  <dialog class="regional-dialog regional-menu-dialog" data-menu-dialog aria-label="${escape(ui.menu)}">
    <div class="regional-dialog-head"><h2>${escape(ui.menu)}</h2><form method="dialog"><button class="regional-icon-button" aria-label="${escape(ui.close)}">${close}</button></form></div>
    <nav>${links(navigation.map(([key]) => key))}${plain(ui.marketSelect, marketDirectory, ' data-region-directory-link')}</nav>
  </dialog>`;
}

const directoryLink = (region, path = '') => directoryPath(region.language) + (path ? '?from=' + encodeURIComponent(path) : '');

function footer(region, copy, path) {
  const {ui} = copy;
  return `<footer class="regional-footer">
    <div><a class="regional-mark" href="${routeFor(region)}" aria-label="${escape(ui.home)}"><img src="${logo}" alt="" width="36" height="36"></a>
    <strong><bdi>${author}</bdi></strong><p>${escape(copy.home.title)}</p></div>
    <nav aria-label="${escape(ui.menu)}">${navigation.slice(1).map(([key, path]) => plain(ui[key], routeFor(region, path))).join('')}
    <a href="${escape(directoryLink(region, path))}" data-region-directory-link>${escape(ui.marketSelect)}</a></nav>
    <small>© ${new Date().getUTCFullYear()} <bdi>${author}</bdi> · <bdi>${escape(region.nativeName)}</bdi></small>
  </footer>`;
}

const intro = (label, title, lead, controls = '') => `<div class="regional-intro">${label ? `<span class="regional-tag">${escape(label)}</span>` : ''}
  <h1>${escape(title)}</h1><p>${escape(lead)}</p>${controls ? `<div class="regional-actions">${controls}</div>` : ''}</div>`;
const sectionHead = (label, title, lead = '') => `<header class="regional-section-head">${label ? `<span class="regional-tag">${escape(label)}</span>` : ''}<h2>${escape(title)}</h2>${lead ? `<p>${escape(lead)}</p>` : ''}</header>`;
const section = (label, title, body, lead = '') => `<section class="regional-section">${sectionHead(label, title, lead)}${body}</section>`;
const grid = cards => `<div class="regional-grid">${cards.join('')}</div>`;

function card({title, description = '', href, src, label = '', price = '', attributes = '', modifiers = ''}) {
  return `<article class="regional-card ${modifiers}" ${attributes}><a href="${escape(href)}">
    ${src ? `<div class="regional-card-media">${photo(src, '')}</div>` : ''}
    <div class="regional-card-body">${label ? `<span class="regional-card-label">${escape(label)}</span>` : ''}
    <h3><bdi>${escape(title)}</bdi></h3>${description ? `<p>${escape(description)}</p>` : ''}
    ${price ? `<strong class="regional-price"><bdi>${escape(price)}</bdi></strong>` : ''}
    <span class="regional-card-arrow">${arrow}</span></div></a></article>`;
}

function serviceCard(region, copy, service, guide = false) {
  const content = copy.services[service.id];
  return card({title: guide ? content.guide.title : content.name, description: guide ? content.guide.description : content.summary,
    href: routeFor(region, guide ? 'guides/' + service.guide : 'services/' + service.id), src: guide ? service.guideImage : service.image});
}

function marketPanel(region, copy, service) {
  const request = routeFor(region, 'contact' + (service ? '?service=' + service.id : ''));
  return `<aside class="regional-market-panel">${sectionHead(region.nativeName, region.headline, region.description)}
    <p>${escape(region.projectHint)}</p>${action(listCopy[region.language].entry, request)}</aside>`;
}

function home(region, copy) {
  const {home: text, ui} = copy;
  const actions = action(listCopy[region.language].entry, routeFor(region, 'contact')) + action(ui.services, routeFor(region, 'services'));
  return `${renderApprovedHome({region, copy, actions})}
  <section class="regional-section">${sectionHead(ui.services, text.heading, text.detail)}
    ${grid(services.map(service => serviceCard(region, copy, service)))}</section>
  ${section(ui.guides, ui.readGuide, grid([services[0], services[2], services[7]].map(item => serviceCard(region, copy, item, true))))}
  ${marketPanel(region, copy)}`;
}

function detail(region, copy, service) {
  const {ui} = copy;
  const content = copy.services[service.id];
  return `<section class="regional-hero regional-detail-hero">
    ${intro(ui.service, content.name, content.summary,
      action(ui.readGuide, routeFor(region, 'guides/' + service.guide)) + action(listCopy[region.language].entry, routeFor(region, 'contact?service=' + service.id)))}
    <figure class="regional-hero-art">${photo(service.image, '', true)}</figure>
  </section>
  ${content.intro ? `<div class="regional-reading regional-service-intro">${paragraphs([content.intro].flat())}</div>` : ''}
  ${section('', ui.project, `<ul class="regional-outcomes">${content.outcomes.map(value => `<li>${escape(value)}</li>`).join('')}</ul>${content.brief?.length ? `<div class="regional-reading">${paragraphs(content.brief)}</div>` : ''}`)}
  ${marketPanel(region, copy, service)}`;
}

function guide(region, copy, service) {
  const {ui} = copy;
  const text = copy.services[service.id].guide;
  const relatedCards = renderRelatedGuides({
    ids: service.related,
    e: escape,
    heading: ui.related,
    read: ui.readGuide,
    serviceLabel: id => copy.services[id].name,
    guidePath: id => routeFor(region, 'guides/' + services.find(candidate => candidate.id === id).guide),
    contentFor: id => ({title: copy.services[id].guide.title, detail: copy.services[id].guide.description}),
    showGuide: label => ui.view + ' · ' + label,
    readGuide: label => ui.readGuide + ' · ' + label,
    action: (label, href, attrs) => action(label, href, arrow, 'guide-action', attrs),
  });
  return `<article>
    <header class="regional-hero regional-detail-hero">
      ${intro(ui.guide, text.title, text.description, action(ui.service, routeFor(region, 'services/' + service.id)))}
      <figure class="regional-hero-art">${photo(service.guideImage, '', true)}</figure>
    </header>
    <div class="regional-article-grid"><div class="regional-reading">
      ${text.sections.map(([title, ps], index) => `<section id="section-${index + 1}"><h2>${escape(title)}</h2>${paragraphs(ps)}</section>`).join('')}
      <section class="regional-faq">${text.faq.map(([question, answer]) => `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('')}</section>
    </div>
    <nav class="regional-outline" aria-label="${escape(ui.guide)}"><ol>${text.sections.map(([title], index) => `<li>${plain(title, '#section-' + (index + 1))}</li>`).join('')}</ol></nav>
    </div>
  </article>
  ${relatedCards}
  ${section('', catalogue(region).relatedProducts, grid(relatedProductIds(service.id).map(id => productCard(region, copy, products.find(product => product.id === id)))))}
  ${marketPanel(region, copy, service)}`;
}

const catalogue = region => catalogueCopy[region.language];
const productDescription = (region, product) => catalogue(region).descriptions[categories.indexOf(product.category)];
function productPrice(region, product, studio = false) {
  const amount = product.price + (studio ? 40 : 0);
  return amount ? new Intl.NumberFormat(region.code, {style: 'currency', currency: 'USD', currencyDisplay: 'code', maximumFractionDigits: 0})
    .format(amount) : catalogue(region).free;
}

function productCard(region, copy, product, filter = false) {
  const categoryIndex = categories.indexOf(product.category);
  return card({title: product.name, description: productDescription(region, product),
    href: routeFor(region, 'templates/' + product.id), src: product.image,
    label: copy.store.groups[categoryIndex] + ' · ' + product.platform, price: productPrice(region, product),
    attributes: filter ? `data-catalog-item data-category="${categoryIndex}" data-platform="${escape(product.platform)}"` : '',
    modifiers: 'regional-product-card'});
}

function store(region, copy) {
  const text = listCopy[region.language];
  const collection = storeCollections[region.language];
  const platforms = [...new Set(products.map(product => product.platform))];
  return `${intro('', copy.store.title, copy.store.lead)}
    <section class="regional-section regional-catalog" id="catalog" data-catalog>
      <div class="regional-filter" hidden>
        <label>${escape(text.search)}<input type="search" data-search></label>
        <label>${escape(text.category)}<select data-category><option value="">${escape(copy.ui.all)}</option>
          ${copy.store.groups.map((group, index) => `<option value="${index}">${escape(group)}</option>`).join('')}</select></label>
        <label>${escape(text.platform)}<select data-platform><option value="">${escape(copy.ui.all)}</option>${platforms.map(item => `<option>${escape(item)}</option>`).join('')}</select></label>
      </div>
      <p data-catalog-status data-results="${escape(text.results)}" data-none="${escape(text.none)}" role="status"></p>
      ${grid(products.map(product => productCard(region, copy, product, true)))}
      <p>${escape(catalogue(region).genuine)}</p>
    </section>
    ${section('', collection.heading, grid(collection.collections.map((item, index) =>
      `<article class="regional-card regional-collection"><div class="regional-card-body"><h3>${escape(item.title)}</h3>
        <p>${escape(item.description)}</p>${action(collection.cta, routeFor(region, 'templates?category=' + index + '#catalog'), storeIcon)}
      </div></article>`)))}
    ${section('', collection.FAQHeading, `<div class="regional-reading regional-faq">${collection.collections.map(({faq: [question, answer]}) =>
      `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('')}</div>`)}
    ${marketPanel(region, copy)}`;
}

function productPage(region, copy, product) {
  const c = catalogue(region);
  const checkout = routeFor(region, 'templates/' + product.id + '/checkout');
  const frames = productFrames(product);
  return `<section class="regional-hero regional-detail-hero regional-product-hero">
    ${intro(product.platform, product.name, productDescription(region, product), action(c.preview, checkout, storeIcon))}
    <figure class="regional-hero-art">${photo(product.image, product.name, true)}</figure>
  </section>
  <section class="regional-section">
    <div class="regional-licenses">
      <div><h2>${escape(c.license)}</h2><p>${escape(c.personal)} · <bdi>${escape(productPrice(region, product))}</bdi></p><p>${escape(c.studio)} · <bdi>${escape(productPrice(region, product, true))}</bdi></p><small>${escape(c.genuine)}</small></div>
      <div><h2>${escape(c.setup)}</h2><p>${escape(c.template)}</p><p>${escape(c.branding)}</p></div>
    </div>
    ${frames.length > 1 ? `<div class="regional-gallery">${frames.slice(1, 4).map(({src}) => photo(src, '')).join('')}</div>` : ''}
    <div class="regional-actions">${action(c.preview, checkout, storeIcon)}${action(copy.ui.contact, routeFor(region, 'contact?product=' + product.id))}</div>
  </section>
  ${section('', c.relatedProducts, grid(products.filter(item => item.id !== product.id && item.category === product.category).slice(0, 3).map(item => productCard(region, copy, item))))}`;
}

function checkout(region, copy, product) {
  const {request: fields, ui} = copy;
  const c = catalogue(region);
  return `<section class="regional-section regional-form-section">
    ${intro(product.name, c.preview, c.disclosure)}
    <form class="regional-form" method="dialog" data-order data-product="${escape(product.id)}" data-saved="${escape(c.saved)}" data-save-failed="${escape(c.saveFailed)}">
      <fieldset><legend>${escape(c.license)}</legend>
        <label class="regional-choice"><input type="radio" name="license" value="personal" checked><span>${escape(c.personal)}</span><bdi>${escape(productPrice(region, product))}</bdi></label>
        <label class="regional-choice"><input type="radio" name="license" value="studio"><span>${escape(c.studio)}</span><bdi>${escape(productPrice(region, product, true))}</bdi></label>
        <small>${escape(c.genuine)}</small>
      </fieldset>
      <fieldset><legend>${escape(c.setup)}</legend>
        <label class="regional-choice"><input type="radio" name="setup" value="template" checked><span>${escape(c.template)}</span></label>
        <label class="regional-choice"><input type="radio" name="setup" value="branding"><span>${escape(c.branding)}</span></label>
      </fieldset>
      ${field(fields.name, 'name', 'text', 'name', 100)}${field(fields.email, 'email', 'email', 'email', 180)}
      <label>${escape(fields.details)} <small>${escape(fields.optional)}</small><textarea name="details" dir="auto" rows="4" maxlength="1200"></textarea></label>
      <div class="regional-actions">${button(c.save, 'type="submit" disabled data-action-button')}${plain(ui.back, routeFor(region, 'templates/' + product.id))}</div>
      <p role="status" data-order-status></p>
    </form></section>`;
}

const field = (label, name, type, autocomplete, limit) => `<label>${escape(label)}<input name="${name}" type="${type}" autocomplete="${autocomplete}" maxlength="${limit}" dir="${type === 'email' ? 'ltr' : 'auto'}" required></label>`;

function contact(region, copy) {
  const {ui, request: text} = copy;
  const extra = listCopy[region.language];
  return `<section class="regional-section regional-form-section">
    ${intro(ui.contact, text.title, text.lead)}
    <div class="regional-form-grid"><form class="regional-form" method="dialog" data-request data-mailbox="${mailbox}" data-title="${escape(text.title)}"
      data-region-label="${escape(ui.market)}" data-project-label="${escape(ui.project)}" data-service-label="${escape(text.service)}"
      data-name-label="${escape(text.name)}" data-email-label="${escape(text.email)}" data-details-label="${escape(text.details)}"
      data-status="${escape(text.status)}" data-copied="${escape(text.copied)}" data-products="${escape(JSON.stringify(Object.fromEntries(products.map(item => [item.id, item.name]))))}">
      ${field(text.name, 'name', 'text', 'name', 100)}${field(text.email, 'email', 'email', 'email', 180)}
      <label>${escape(text.service)} <small>${escape(text.optional)}</small><select name="service">
        <option value="">—</option>${services.map(s => `<option value="${s.id}">${escape(copy.services[s.id].name)}</option>`).join('')}
      </select></label>
      <p data-product-context dir="auto" hidden></p>
      <label>${escape(text.details)}<textarea name="details" dir="auto" rows="7" maxlength="2400" placeholder="${escape(region.projectHint)}" required></textarea></label>
      <div class="regional-actions">${button(text.prepare, 'type="submit" disabled data-action-button')}${plain(mailbox, 'mailto:' + mailbox, ' dir="ltr"')}</div>
      <p>${escape(extra.keepPrivate)}</p>
      <div class="regional-draft" data-draft hidden>
        <p role="status" data-draft-status></p><textarea dir="auto" aria-label="${escape(text.details)}" readonly rows="8" data-draft-text></textarea>
        <div class="regional-actions"><a class="regional-action" data-draft-link>${escape(extra.openEmail)}</a>${button(text.copy, 'type="button" data-copy-draft')}</div>
      </div>
    </form><aside class="regional-form-note">${sectionHead(region.nativeName, region.headline, region.description)}
      <p>${escape(region.projectHint)}</p></aside></div>
  </section>`;
}

function library(region, copy, data, key, type) {
  return `${intro('', data.title, data.lead)}
    ${section('', copy.ui[type], grid(key.map(item => {
      const [title, description] = item.text;
      return card({title, description, src: item.image, href: routeFor(region, type + '/' + item.slug)});
    })))}`;
}

function story(region, copy, item, type) {
  const [title, lead, ps] = item.text;
  return `<article>
    <header class="regional-hero regional-detail-hero">${intro(copy.ui[type], title, lead)}<figure class="regional-hero-art">${photo(item.image, '', true)}</figure></header>
    <div class="regional-reading">${paragraphs(ps)}</div>
    ${item.views?.length ? `<div class="regional-gallery">${item.views.map(src => photo(src, '')).join('')}</div>` : ''}
  </article>${marketPanel(region, copy)}`;
}

export function pagesFor(region, copy) {
  const {ui} = copy;
  const postItems = posts.map((post, index) => ({...post, text: copy.journal.entries[index]}));
  const workItems = work.map(item => ({...item, text: copy.work.entries[item.slug]}));
  const regional = (title, description, cover, render) => ({title, description, cover, render, regional: true});
  const editorial = (title, description, cover, render, legacyPath) => ({title, description, cover, render, legacyPath});
  const pages = new Map([
    ['', regional(copy.home.title, copy.home.lead, portrait, () => home(region, copy))],
    ['services', regional(ui.services, servicesDescription(region), services[0].image, () => renderRegionalServiceIndex(region, copy))],
    ['guides', editorial(ui.guides, guidesDescription(region), image('web-hero'), () => intro('', ui.guides, guidesDescription(region))
      + section('', ui.readGuide, grid(services.map(service => serviceCard(region, copy, service, true)))))],
    ['templates', regional(copy.store.title, copy.store.lead, products[0].image, () => store(region, copy))],
    ['about', {...editorial(copy.about.title, copy.about.lead, portrait, () => `<section class="regional-hero regional-detail-hero">${intro('', copy.about.title, copy.about.lead, action(ui.contact, routeFor(region, 'contact')))}<figure class="regional-hero-art regional-about-art">${photo(portrait, author, true)}</figure></section><div class="regional-reading">${paragraphs(copy.about.paragraphs)}</div>`), seoTitle:aboutTitle(region)}],
    ['contact', regional(copy.request.title, copy.request.lead, portrait, () => contact(region, copy))],
    ['journal', editorial(copy.journal.title, copy.journal.lead, postItems[0].image, () => library(region, copy, copy.journal, postItems, 'journal'), '/journal/')],
    ['work', editorial(copy.work.title, copy.work.lead, workItems[0].image, () => library(region, copy, copy.work, workItems, 'work'))],
  ]);
  for (const service of services) {
    const {name, summary, guide: article} = copy.services[service.id];
    pages.set('services/' + service.id, regional(name, summary, service.image, () => detail(region, copy, service)));
    pages.set('guides/' + service.guide, editorial(article.title, article.description, service.guideImage, () => guide(region, copy, service), '/guides/' + service.guide + '/'));
  }
  for (const product of products) {
    const route = 'templates/' + product.id;
    const seo = productSEO(region, product);
    pages.set(route, {...editorial(product.name, seo.description, product.image, () => productPage(region, copy, product)), seoTitle:seo.title});
    pages.set(route + '/checkout', {title: catalogue(region).preview + ' · ' + product.name, description: catalogue(region).disclosure,
      cover: product.image, render: () => checkout(region, copy, product), noindex: true});
  }
  pages.set('templates/product', {
    title: copy.store.itemLabel, description: copy.store.lead, cover: products[0].image, noindex: true,
  });
  for (const [type, items] of [['work', workItems], ['journal', postItems]]) {
    for (const item of items) {
      pages.set(type + '/' + item.slug, editorial(item.text[0], item.text[1], item.image, () => story(region, copy, item, type), '/' + type + '/' + item.slug + '/'));
    }
  }
  return pages;
}

export function directory(region, copy, origin, knownPaths, strings) {
  const text = listCopy[region.language];
  const otherDirectory = region.language === 'en'
    ? {path: '/markets/fa/', lang: 'fa', label: 'فارسی'}
    : {path: '/markets/', lang: 'en', label: 'English'};
  const content = `<main id="journal-main" class="journal-main market-directory" lang="${region.code}" dir="${region.dir}" tabindex="-1">
    <header class="journal-hero market-directory-hero">
      <h1 data-enter>${escape(text.fromLanguage)}</h1>
      <p data-enter style="--step:1">${escape(copy.ui.marketSelect)}</p>
    </header>
    <section class="journal-section market-directory-content" aria-labelledby="all-regions" data-market-directory>
      ${quickLanguages(null, '', copy.ui.language)}
      <h2 id="all-regions">${escape(allRegions[region.language])}</h2>
      <div class="regional-market-grid" id="regional-market-grid">${regionLinks(null, '')}</div>
      <a class="market-directory-language" href="${otherDirectory.path}" lang="${otherDirectory.lang}" hreflang="${otherDirectory.lang}" data-market-directory-crosslink>
        <bdi>${otherDirectory.label}</bdi>
      </a>
    </section>
  </main>`;
  const alternateLinks = Object.keys(directoryLanguages).map(language => [
    language.startsWith('zh-') ? language.replace(/-.+$/, suffix => suffix.toUpperCase()) : language,
    origin + directoryPath(language),
  ]);
  alternateLinks.push(['x-default', origin + '/markets/']);
  const path = 'markets';
  const page = {title: text.fromLanguage, description: directoryDescription(region), render: () => content};
  const seoDocument = pageDocument({region, copy, path, title: page.title, description: page.description, canonical: origin + directoryPath(region.language),
    origin, cover: portrait, isDirectory: true, alternateLinks});
  return renderSharedPage({region, path, page, seoDocument, copy, strings, knownPaths});
}

export function pageDocument({region, copy, path, title, description, canonical, origin, cover, content, alternateLinks, noindex, isDirectory}) {
  const nav = path.split('/')[0] || 'home';
  const socialAlt = nav === 'journal' ? journalCoverVariants(cover,region.language)?.alt : null;
  const original = !isDirectory && approvedRoute(region.code, path);
  const formatted = `${title} · ${author}`;
  const alternatives = alternateLinks.map(([lang, href]) => `<link rel="alternate" hreflang="${escape(lang)}" href="${escape(href)}">`).join('\n');
  const collection = path === 'journal/all-posts' || path.startsWith('journal/topics/');
  const relation = !collection && (nav === 'guides' || nav === 'journal') && path.includes('/');
  const service = nav === 'services' && path.includes('/');
  const schema = {
    '@context': 'https://schema.org', '@type': relation ? 'Article' : service ? 'Service' : collection ? 'CollectionPage' : 'WebPage',
    name: title, description, url: canonical, inLanguage: region.code,
    ...(relation ? {headline: title, author: {'@type': 'Person', name: author, url: origin + routeFor(region, 'about')}, image: origin + cover} : {}),
    ...(service ? {areaServed: region.region, provider: {'@type': 'Person', name: author, url: origin + routeFor(region, 'about')}} : {}),
  };
  return `<!doctype html>
<html lang="${escape(region.code)}" dir="${region.dir}" data-market="${escape(region.code)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escape(formatted)}</title>
<meta name="description" content="${escape(description)}">
${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
<link rel="canonical" href="${escape(canonical)}">
${alternatives}
<link rel="icon" href="${logo}" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/concept-02/favicon/favicon-light-180.png?v=yasin-4">
<meta property="og:title" content="${escape(formatted)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${escape(canonical)}">
<meta property="og:locale" content="${escape(region.code.replace('-', '_'))}">
<meta property="og:image" content="${escape(origin + cover)}">
${socialAlt ? `<meta property="og:image:alt" content="${escape(socialAlt)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(formatted)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${escape(origin + cover)}">
${socialAlt ? `<meta name="twitter:image:alt" content="${escape(socialAlt)}">` : ''}
<meta name="color-scheme" content="light dark">
<link rel="stylesheet" href="/locales/regional.css?v=5">
<link rel="stylesheet" href="/locales/approved-dock.css?v=1">
${path === 'services' ? regionalServiceIndexHead : ''}
${!path && !isDirectory ? '<link rel="stylesheet" href="/locales/approved-home.css?v=1"><script type="module" src="/locales/approved-home-ui.mjs?v=1"></script>' : ''}
${nav === 'guides' && path.includes('/') ? '<link rel="stylesheet" href="/guides/related-guides-expandable.css?v=1"><script type="module" src="/guides/related-guides-expandable.mjs?v=1"></script>' : ''}
<script>try{const t=new URLSearchParams(location.search).get('theme')||localStorage.getItem('yasin-portfolio-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}</script>
${original ? `<style>html[data-opening-approved-ui] body{visibility:hidden}</style>
<script>
  (() => {
    const root = document.documentElement;
    root.dataset.openingApprovedUi = '';
    const fallback = setTimeout(ready, 800);
    function ready() {
      clearTimeout(fallback);
      delete root.dataset.openingApprovedUi;
    }
    import('/locales/approved-routes.mjs?v=1').then(({approvedRoute}) => {
      const target = approvedRoute(${json(region.code)}, ${json(path)}, location.search, location.hash);
      if (target) location.replace(target);
      else ready();
    }).catch(ready);
  })();
</script>` : ''}
${noindex ? '' : `<script type="application/ld+json">${json(schema)}</script>`}
<script type="module" src="/locales/regional.mjs?v=6"></script>
<script type="module" src="/locales/approved-dock-client.mjs?v=1"></script>
${path.startsWith('guides/') ? '<script type="module" src="/concept-02/site-scroll.mjs?v=guide-mobile"></script>' : ''}
</head>
<body${path.startsWith('guides/') ? ' data-site-scroll-anchors' : ''}${path === 'services' ? ' class="services-active regional-services-index"' : ''}>
${header(region, copy, nav === 'templates' ? 'store' : nav, path, isDirectory)}
<main id="content" class="regional-main">${content}</main>
${footer(region, copy, path)}
${renderApprovedDock(region, copy.ui, path)}
</body>
</html>
`;
}
