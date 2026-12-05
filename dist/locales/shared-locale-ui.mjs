import {localePaths} from './locale-paths.mjs?v=3';
import {copyAttributes} from './shared-copy-targets.mjs?v=1';

const context = globalThis.window?.PortfolioRegional;
const homeSections = {
  home: '', contact: 'contact', services: 'services', pricing: 'services',
  about: 'about', projects: 'work', gallery: 'work', blog: 'journal',
};

function destination(url) {
  const path = url.pathname.replace(/^\/+|\/+$/g, '').replace(/\/index\.html$/i, '');
  const [section, slug, extra] = path.split('/');
  if (!section || section === 'index.html' || section === 'concept-02' || section === 'kaviyan-concept') {
    if (section && slug && slug !== 'index.html') {
      if (section === 'kaviyan-concept' && Object.hasOwn(homeSections, slug)) return [homeSections[slug], ''];
      return;
    }
    const hash = url.hash;
    if (hash && !hash.startsWith('#/')) return ['', hash];
    const route = hash.slice(2);
    if (route === 'home' || route === '') return ['', ''];
    if (route === 'blog') return ['journal', ''];
    if (/^store(?:\/[a-z0-9-]+)?$/.test(route)) return [route.replace(/^store/, 'templates'), ''];
    return [route, ''];
  }
  if (section === 'guides' && slug && extra === 'fa') return ['guides/' + slug, url.hash];
  if (section === 'services' && slug === 'mobile-apps' && extra === 'fa') return ['services/mobile-apps', url.hash];
  if (['templates', 'guides', 'work', 'journal', 'services'].includes(section)) return [path, url.hash];
}

export function localizeApprovedHref(href, base, regional = context, knownPaths = localePaths) {
  if (!regional || !href || (href.startsWith('#') && !href.startsWith('#/')) || href.startsWith('?')) return href;
  let url;
  try {url = new URL(href.startsWith('#/') ? '/concept-02/' + href : href, base);} catch {return href;}
  if (url.origin !== new URL(base).origin) return href;
  const prefix = '/' + regional.code.toLowerCase() + '/';
  const known = url.pathname.startsWith(prefix)
    ? [url.pathname.slice(prefix.length).replace(/\/$/, ''), url.hash] : destination(url);
  if (!known || !knownPaths.has(known[0])) return href;
  return regional.href(known[0], url.searchParams, known[1]);
}

const excluded = 'script,style,textarea,code,pre,svg,math,[contenteditable="true"],[translate="no"]';
const copySelector = ['a[href]', ...copyAttributes.map(name => '[' + name + ']')].join(',');
const dollarPrice = /^\$\s?([\d,]+(?:\.\d{1,2})?)$/;
const priceFields = '[class*="price"],[class*="total"],[class*="offer"],[data-ap-price],[data-product-price]';

export function mountSharedLocale(doc = document, regional = context) {
  if (!regional || !doc.body) return;
  const view = doc.defaultView;
  const watched = new Set();
  const changed = new Set();
  const translated = new WeakMap();
  let scheduled = false;

  function allowed(element) {
    return element && !element.closest(excluded);
  }

  function text(node) {
    const parent = node.parentElement;
    if (!allowed(parent)) return;
    const original = node.nodeValue;
    if (!original || translated.get(node) === original) return;
    const phrase = original.trim();
    if (!phrase) return;
    let value = regional.t(phrase);
    const price = phrase.match(dollarPrice);
    if (value === phrase && price && parent.closest(priceFields)) {
      value = regional.price(Number(price[1].replace(/,/g, '')));
    }
    if (value === phrase) return;
    if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.value = parent.textContent;
    const output = original.replace(phrase, () => value);
    translated.set(node, output);
    node.nodeValue = output;
  }

  function attributes(element) {
    if (element.matches('a[href]:not([data-locale-choice])')) {
      const href = element.getAttribute('href');
      const localized = localizeApprovedHref(href, doc.baseURI, regional);
      if (localized !== href) element.setAttribute('href', localized);
    }
    if (!allowed(element)) return;
    for (const name of copyAttributes) {
      const source = element.getAttribute(name);
      if (!source) continue;
      const localized = regional.t(source);
      if (localized !== source) element.setAttribute(name, localized);
    }
  }

  function scan(root) {
    if (root.nodeType === view.Node.TEXT_NODE) {
      text(root);
      return;
    }
    if (root.nodeType === view.Node.ELEMENT_NODE) attributes(root);
    if (!root.querySelectorAll) return;
    for (const element of root.querySelectorAll(copySelector)) attributes(element);
    const nodes = doc.createTreeWalker(root, view.NodeFilter.SHOW_TEXT);
    while (nodes.nextNode()) text(nodes.currentNode);
  }

  const observe = () => {
    for (const root of watched) {
      observer.observe(root, {childList: true, subtree: true, characterData: true, attributes: true,
        attributeFilter: ['href', ...copyAttributes]});
    }
  };

  function flush() {
    scheduled = false;
    observer.disconnect();
    const dock = doc.getElementById('portfolio-navigation')?.shadowRoot;
    if (dock && !watched.has(dock)) {
      watched.add(dock);
      changed.add(dock);
    }
    for (const node of changed) {
      if (node.isConnected) scan(node);
    }
    changed.clear();
    if (regional.title && doc.title !== regional.title) doc.title = regional.title;
    observe();
  }

  const observer = new view.MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'childList') {
        for (const node of record.addedNodes) changed.add(node);
      } else changed.add(record.target);
    }
    if (!scheduled) {
      scheduled = true;
      queueMicrotask(flush);
    }
  });
  watched.add(doc.body);
  const title = doc.querySelector('title');
  if (title) watched.add(title);
  changed.add(doc.body);
  flush();
  doc.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href^="#"]:not([href^="#/"])');
    if (!link || link.target || link.hasAttribute('download')) return;
    const target = doc.getElementById(link.hash.slice(1));
    if (!target || new URL(link.href).pathname === view.location.pathname) return;
    event.preventDefault();
    view.history.pushState(null, '', view.location.pathname + view.location.search + link.hash);
    target.scrollIntoView();
    if (link.classList.contains('skip-link') || link.id === 'skip-to-content') target.focus({preventScroll: true});
  });
  view.addEventListener('load', () => {
    changed.add(doc.body);
    flush();
  }, {once: true});
}

if (context) mountSharedLocale();
