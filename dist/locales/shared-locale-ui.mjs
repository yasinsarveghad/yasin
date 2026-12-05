import {localePaths} from './locale-paths.mjs?v=3';
import {copyAttributes} from './shared-copy-targets.mjs?v=1';
import {routeFor} from './markets.mjs?v=2';
import {isLegacyOrderPreview, portfolioLocation} from './portfolio-routes.mjs?v=2';

const context = globalThis.window?.PortfolioRegional;

export function localizeApprovedHref(href, base, regional = context, knownPaths = localePaths) {
  if (!regional || !href || (href.startsWith('#') && !href.startsWith('#/'))) return href;
  let url;
  try {url = new URL(href.startsWith('#/') ? '/' + href : href, base);} catch {return href;}
  if (url.origin !== new URL(base).origin) return href;
  if (href.startsWith('?')) return knownPaths.has(regional.path) ? regional.href(regional.path, url.searchParams, url.hash) : href;
  const target = portfolioLocation(url, knownPaths);
  if (!target || isLegacyOrderPreview(url, target)) return href;
  if (target.market && target.market.code !== regional.code) {
    return routeFor(target.market, target.path + url.search + target.anchor);
  }
  return regional.href(target.path, url.searchParams, target.anchor);
}

const excluded = 'script,style,textarea,code,pre,svg,math,[contenteditable="true"],[translate="no"]';
const copySelector = ['a[href]', ...copyAttributes.map(name => '[' + name + ']')].join(',');
const dollarPrice = /^\$\s?([\d,]+(?:\.\d{1,2})?)$/;
const priceFields = '[class*="price"],[class*="total"],[class*="offer"],[data-ap-price],[data-product-price]';

export function mountSharedLocale(doc = document, regional = context) {
  if (!regional || !doc.body) return;
  const view = doc.defaultView;
  const html = doc.documentElement;
  const language = regional.language === 'fa' ? 'fa' : regional.code;
  const watched = new Set();
  const changed = new Set();
  const translated = new WeakMap();
  let scheduled = false;

  function allowed(element) {
    return element && !element.closest(excluded);
  }

  function text(node) {
    const original = node.nodeValue;
    if (!original || translated.get(node) === original) return;
    const phrase = original.trim();
    if (!phrase) return;
    let value = regional.t(phrase);
    const price = value === phrase && phrase.match(dollarPrice);
    if (value === phrase && !price) return;
    const parent = node.parentElement;
    if (!allowed(parent)) return;
    if (price && parent.closest(priceFields)) {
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
    observer.observe(html, {attributes: true, attributeFilter: ['dir', 'lang']});
    for (const root of watched) {
      observer.observe(root, {childList: true, subtree: true, characterData: true, attributes: true,
        attributeFilter: ['href', ...copyAttributes]});
    }
  };

  function collectChanges(records) {
    for (const record of records) {
      if (record.type === 'childList') {
        for (const node of record.addedNodes) changed.add(node);
      } else if (record.target !== html) changed.add(record.target);
    }
  }

  function flush() {
    scheduled = false;
    collectChanges(observer.takeRecords());
    observer.disconnect();
    if (regional.dir && html.dir !== regional.dir) html.dir = regional.dir;
    if (language && html.lang !== language) html.lang = language;
    const dock = doc.getElementById('portfolio-navigation')?.shadowRoot;
    if (dock && !watched.has(dock)) {
      watched.add(dock);
      changed.add(dock);
    }
    for (const node of changed) {
      if (!node.isConnected) continue;
      let ancestor = node.parentNode;
      while (ancestor && !changed.has(ancestor)) ancestor = ancestor.parentNode;
      if (!ancestor) scan(node);
    }
    changed.clear();
    if (regional.title && doc.title !== regional.title) doc.title = regional.title;
    observe();
  }

  const observer = new view.MutationObserver(records => {
    collectChanges(records);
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
  view.addEventListener('load', flush, {once: true});
}

if (context?.route === 'home') {
  import('../concept-02/home-ready.mjs?v=1').then(({whenHomeReady}) => {
    whenHomeReady(mountSharedLocale);
  }, () => mountSharedLocale());
} else if (context) mountSharedLocale();
