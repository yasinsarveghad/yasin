import {homeFaq} from '../concept-02/home-faq-copy.mjs';
import {readFile} from 'node:fs/promises';
import {mailbox, services} from './catalog.mjs';
import {routeFor} from './markets.mjs';
import {copyAttributes} from './shared-copy-targets.mjs';
import {localizeOperationsMarkup} from './content/guide-copy-operations.mjs';
import {localizeApprovedHref} from './shared-locale-ui.mjs';
import {origin} from './seo.mjs';

const sourceRoot = new URL('../', import.meta.url);
const cache = new Map();
const head = /<head(?:\s[^>]*)?>[\s\S]*?<\/head>/i;
const headTokens = /<(script|style|title|noscript)\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1>|<(?:meta|link)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;
const body = /(<body\b(?:[^>"']|"[^"]*"|'[^']*')*>)([\s\S]*?)(<\/body>)/i;
const bodyTokens = /<!--[\s\S]*?-->|<(script|style|pre|code|svg)\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1>|<(?:option|time)\b[^>]*>[^<]*<\/(?:option|time)>|<\/?[a-z][\w:-]*\b(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+|</gi;
const blockTokens = /^(?:script|style|pre|code|svg)$/;
const voidElements = /^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/;
const translatableAttributes = new Set(copyAttributes);
const htmlToken = /<html\b(?:[^>"']|"[^"]*"|'[^']*')*>/i;
const main = /(<main\b(?:[^>"']|"[^"]*"|'[^']*')*>)([\s\S]*?)(<\/main>)/i;
const homeHero = /<section\b[^>]*\bid="tecreate-hero"[\s\S]*?<\/section>/i;
const guidesPath = /^guides\/[a-z0-9-]+$/;
const standalones = /^(?:work\/[a-z0-9-]+|journal(?:\/(?:topics\/)?[a-z0-9-]+)?|templates(?:\/[a-z0-9-]+(?:\/checkout)?)?)$/;
const spaPages = /^(?:work|about|contact|services(?:\/[a-z0-9-]+)?)$/;
const sharedScripts = new Set([
  'appearance.js', 'aspectly-checkout.js', 'companion.js', 'connect-card.mjs', 'design.js', 'language.js', 'market-store-page.js',
  'portfolio-nav.js', 'profile.js', 'service-request.mjs', 'services-page.js', 'shell-context.js',
  'site-footer.mjs', 'store.js', 'home-actions.mjs', 'home-audience.mjs', 'home-content.mjs',
  'home-studio.mjs', 'tecreate-hero.js', 'project.mjs', 'website-guide.mjs',
  'design-ui.mjs', 'ai-promptdiff-ui.mjs', 'ai-tinycrew-ui.mjs',
  'experience-ui.mjs', 'work-folders.js',
]);
const currentScripts = new Set([
  'companion.js', 'design.js', 'connect-card.mjs', 'services-page.js', 'aspectly-checkout.js', 'store.js', 'service-request.mjs',
  'home-actions.mjs',
]);
const cmsScripts = new Set(['aspectly-checkout.js', 'connect-card.mjs', 'market-store-page.js', 'services-page.js', 'store.js']);
const editorialScripts = new Set(['design.js', 'portfolio-nav.js', 'home-content.mjs', 'work-folders.js']);
const operationScripts = new Set(['connect-card.mjs', 'service-request.mjs', 'store.js', 'aspectly-checkout.js', 'market-store-page.js']);
const mediaAltScripts = new Set(['cms-public.js', 'cms-editorial.js', 'store.js', 'aspectly-checkout.js',
  'service-catalog.js', 'services-page.js', 'work-folders.js', 'design.js', 'companion.js']);
const homeAltScripts = new Set(['tecreate-hero.js','home-content.mjs']);
const routeScripts = new Set(['design.js', 'portfolio-nav.js', 'service-request.mjs', 'services-page.js', 'site-footer.mjs']);
const releaseScripts = new Set([
  'design.js', 'portfolio-nav.js', 'companion.js', 'service-request.mjs', 'aspectly-checkout.js', 'store.js',
  'language.js', 'home-content.mjs', 'home-actions.mjs', 'home-audience.mjs', 'home-studio.mjs', 'site-scroll.mjs', 'kit-polish.js',
]);
const responsiveScripts = new Set([
  'appearance.js', 'aspectly-checkout.js', 'companion.js', 'concept.js', 'design.js', 'home-content.mjs',
  'interactions.js', 'kit-polish.js', 'portfolio-nav.js', 'services-page.js', 'store.js', 'tecreate-hero.js', 'work-folders.js',
]);

const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
const json = value => JSON.stringify(value).replace(/[<\u2028\u2029]/g, char =>
  ({'<': '\\u003c', '\u2028': '\\u2028', '\u2029': '\\u2029'}[char]));
const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0'};

function decode(value) {
  return value.replace(/&(?:([a-z]+)|#(\d+)|#x([a-f\d]+));/gi, (entity, name, decimal, hex) => {
    if (name) return Object.hasOwn(entities, name.toLowerCase()) ? entities[name.toLowerCase()] : entity;
    const code = hex ? Number.parseInt(hex, 16) : Number(decimal);
    return code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });
}

function templateFor(path, language) {
  if (!path) return {file: 'concept-02/home.html', route: 'home'};
  if (path === 'services/request') return {file: 'services/request/index.html', route: 'contact', dynamic: true};
  if (spaPages.test(path)) return {file: 'concept-02/portfolio-shell.html', route: path, dynamic: true};
  if (guidesPath.test(path)) return {file: path + (language === 'fa' ? '/fa' : '') + '/index.html', route: 'services'};
  if (path === 'guides') return {file: 'journal/index.html', route: 'services'};
  if (path === 'markets') return {file: 'journal/index.html', route: 'markets'};
  if (!standalones.test(path)) throw new RangeError('No original template for ' + path);
  const [section, item] = path.split('/');
  const route = section === 'templates' ? (item ? 'store/' + item : 'store') : section === 'journal' ? 'blog' : section;
  return {file: path + '/index.html', route, dynamic: section === 'templates'};
}

function loadTemplate(file) {
  if (!cache.has(file)) cache.set(file, readFile(new URL(file, sourceRoot), 'utf8'));
  return cache.get(file);
}

function attribute(tag, name) {
  const pattern = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i');
  return pattern.exec(tag)?.slice(1).find(value => value !== undefined)?.toLowerCase();
}

function seoKey(tag) {
  if (/^<title\b/i.test(tag)) return 'title';
  if (/^<script\b/i.test(tag) && attribute(tag.split('>', 1)[0], 'type') === 'application/ld+json') return 'schema';
  if (/^<link\b/i.test(tag)) {
    const rel = attribute(tag, 'rel');
    if (rel === 'canonical' || (rel === 'alternate' && attribute(tag, 'hreflang'))) return rel;
  }
  if (/^<meta\b/i.test(tag)) {
    const property = attribute(tag, 'property');
    if (property?.startsWith('og:') || property?.startsWith('article:')) return property;
    const name = attribute(tag, 'name');
    if (name === 'description' || name === 'robots' || name?.startsWith('twitter:')) return name;
  }
  return '';
}

function sharedHead(original, seoDocument, context) {
  const generatedHead = seoDocument.match(head)?.[0];
  if (!generatedHead) throw new Error('Regional SEO document has no head for ' + context.path);
  const tags = [...generatedHead.matchAll(headTokens)].map(([tag]) => tag).filter(seoKey);
  const replaced = new Set(tags.map(seoKey));
  if (!replaced.has('title') || !replaced.has('canonical')) throw new Error('Regional SEO document has no title or canonical for ' + context.path);
  for (const key of ['alternate', 'schema', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) replaced.add(key);
  const storeReserve = context.path === 'templates' ? original.match(/<style id="store-initial-reserve">[\s\S]*?<\/style>/)?.[0] ?? '' : '';
  const originalHead = original.replace(headTokens, tag =>
    replaced.has(seoKey(tag)) || tag === storeReserve || (/^<meta\b/i.test(tag) && attribute(tag, 'charset')) ? '' : tag);
  const title = tags.find(tag => seoKey(tag) === 'title');
  context.title = decode(title.replace(/^<title\b[^>]*>|<\/title>$/gi, '').trim());
  const directoryAssets = context.path === 'markets' ? '\n<link rel="stylesheet" href="/locales/market-directory.css?v=1">\n<script type="module" src="/locales/market-directory.mjs?v=2"></script>' : '';
  const contextScripts = `
<meta charset="utf-8">${storeReserve ? '\n' + storeReserve : ''}
${tags.join('\n')}
<script>window.PortfolioRegional=${json(context)};</script>
${context.stringsAsset ? `<script src="${escape(context.stringsAsset)}"></script>` : ''}
<script src="/locales/shared-locale-bootstrap.js?v=2"></script>
`;
  return originalHead.replace(/^<head(?:\s[^>]*)?>/i, opening => opening + contextScripts)
    .replace(/<\/head>$/i, directoryAssets + '\n<script type="module" src="/locales/shared-locale-ui.mjs?v=5"></script>\n</head>');
}

function regionalRoot(tag, region) {
  const traits = tag.replace(/\s(?:lang|dir|data-market)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  return traits.replace(/^<html/i, `<html lang="${escape(region.code)}" dir="${region.dir}" data-market="${escape(region.code)}"`);
}

function guideDirectory(region, copy, description) {
  const [featured, ...others] = services;
  const label = escape(copy.ui.guides);
  const feature = copy.services[featured.id].guide;
  const material = (service, first = false) => {
    const entry = copy.services[service.id];
    const title = escape(entry.guide.title);
    const url = escape(routeFor(region, 'guides/' + service.guide));
    const cover = `<div class="journal-cover"><img src="${escape(service.guideImage)}" alt="" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
    const heading = first ? 'h2' : 'h3';
    const body = `<div class="journal-card-copy"><div class="journal-tags"><span data-cms-category-label>${escape(entry.name)}</span></div>
      <${heading}>${title}</${heading}><p>${escape(entry.guide.description)}</p></div>`;
    return `<article class="journal-card${first ? ' journal-featured' : ''}" data-cms-slug="${escape(service.guide)}" ${first ? 'data-enter style="--step:3"' : 'data-reveal'}>
      <a href="${url}">${first ? body + cover : cover + body}</a></article>`;
  };
  return `<main id="journal-main" class="journal-main" lang="${escape(region.code)}" dir="${region.dir}" data-cms-library="guides">
    <header class="journal-hero"><span class="journal-badge" data-enter><img src="/concept-02/favicon/favicon.svg" width="18" height="18" alt="">${label}</span>
      <h1><span data-enter style="--step:1">${label}</span></h1><p data-enter style="--step:2">${escape(description)}</p></header>
    ${material(featured, true)}
    <section class="journal-section"><div class="journal-section-heading" data-reveal><h2>${escape(copy.ui.related)}</h2></div>
      <div class="journal-grid" data-cms-grid>${others.map(service => material(service)).join('')}</div></section></main>`;
}

function fallbackContent(region, path, page, copy) {
  const [section, id] = path.split('/');
  const outcomes = section === 'services' && copy.services[id]?.outcomes;
  const contacts = path === 'contact' || path === 'services/request' ? ` <a href="mailto:${mailbox}">${escape(copy.ui.contact)}</a>` : '';
  return `<noscript><section class="av-intro"><h1>${escape(page.title)}</h1><p>${escape(page.description)}</p>
    ${outcomes?.length ? '<ul>' + outcomes.map(value => `<li>${escape(value)}</li>`).join('') + '</ul>' : ''}
    <a href="${escape(routeFor(region))}">${escape(copy.ui.home)}</a>${contacts}</section></noscript>`;
}

function localizeText(raw, strings) {
  const normalized = decode(raw).trim().replace(/\s+/gu, ' ');
  if (!normalized || !Object.hasOwn(strings, normalized) || typeof strings[normalized] !== 'string') return raw;
  const [, before, after] = /^(\s*)[\s\S]*?(\s*)$/.exec(raw);
  return before + escape(strings[normalized]) + after;
}

function localizeHomeLinks(content, region) {
  // Home's template links carry their original key for the Framer handoff.
  return content.replace(/<a\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi, tag => {
    if (!/\sdata-original-home-href=/.test(tag)) return tag;
    return tag.replace(/\shref="([^"]+)"/, (_, href) => {
      const {pathname, hash} = new URL(href, origin);
      const path = pathname === '/home/' || pathname === '/concept-02/home.html' ? '' : pathname;
      return ` href="${escape(routeFor(region, path + hash))}"`;
    });
  });
}

function localizeMarkup(content, strings, region, path, base, knownPaths) {
  const dates = new Intl.DateTimeFormat(region.code, {dateStyle: 'long', calendar: 'gregory', timeZone: 'UTC'});
  const untranslatedTags = [];
  const regional = {code: region.code, path, href(route, search, hash) {
    const params = new URLSearchParams(search);
    params.delete('lang');
    return routeFor(region, route + (params.size ? '?' + params : '') + hash);
  }};
  return content.replace(bodyTokens, token => {
    if (!token.startsWith('<')) return untranslatedTags.length ? token : localizeText(token, strings);
    const tag = /^<(\/?)([a-z][\w:-]*)\b/i.exec(token);
    if (!tag) return token;
    const name = tag[2].toLowerCase();
    if (blockTokens.test(name)) return token;
    if (tag[1]) {
      const depth = untranslatedTags.lastIndexOf(name);
      if (depth !== -1) untranslatedTags.length = depth;
      return token;
    }
    const option = /^(<option\b[^>]*>)([^<]*)(<\/option>)$/i.exec(token);
    const time = /^(<time\b[^>]*>)([^<]*)(<\/time>)$/i.exec(token);
    const untranslated = untranslatedTags.length > 0 || attribute(option?.[1] ?? time?.[1] ?? token, 'translate') === 'no';
    if (untranslated && (option || time)) return token;
    if (untranslated && !voidElements.test(name)) untranslatedTags.push(name);
    if (option) {
      const [, opener, label, closer] = option;
      const localized = localizeText(label, strings);
      const value = localized !== label && !/\svalue\s*=/i.test(opener) ? ` value="${escape(decode(label.trim()))}"` : '';
      return opener.slice(0, -1) + value + '>' + localized + closer;
    }
    if (time) {
      const instant = /\sdatetime=["'](\d{4}-\d{2}-\d{2})["']/i.exec(time[1]);
      if (instant) {
        const date = new Date(instant[1]);
        if (Number.isFinite(date.valueOf())) return time[1] + escape(dates.format(date)) + time[3];
      }
      return time[1] + localizeText(time[2], strings) + time[3];
    }
    const anchor = /^<a\b/i.test(token) && !/\sdata-locale-choice\b/i.test(token);
    return token.replace(/(\s+)([\w:-]+)(\s*=\s*)(["'])([\s\S]*?)\4/g,
      (attributeText, space, name, equals, quote, raw) => {
        if (anchor && name.toLowerCase() === 'href') {
          const href = decode(raw);
          const target = localizeApprovedHref(href, base, regional, knownPaths);
          if (target !== href) return space + name + equals + quote + escape(target) + quote;
        }
        return !untranslated && translatableAttributes.has(name.toLowerCase())
          ? space + name + equals + quote + localizeText(raw, strings) + quote : attributeText;
      });
  });
}

export async function renderSharedPage({region, path, page, seoDocument, copy, strings, stringsAsset, knownPaths, serviceSummary}) {
  const template = templateFor(path, region.language);
  const context = {code: region.code, language: region.language, dir: region.dir, path, route: template.route, template: '/' + template.file};
  if (serviceSummary) context.serviceSummary = serviceSummary;
  if (!path && strings) {
    const alternatives = Object.entries(strings).filter(([english]) => english.startsWith('Character illustrating '));
    if (alternatives.length) context.imageAlternatives = Object.fromEntries(alternatives);
  }
  if (stringsAsset) context.stringsAsset = stringsAsset;
  else if (strings) context.strings = strings;
  const original = await loadTemplate(template.file);
  if (!head.test(original)) throw new Error('Original template has no head: ' + template.file);
  let document = original.replace(/<script\b[^>]*>/gi, tag => tag.replace(/\bsrc=(["'])([^"'?#]+)(?:\?[^"']*)?\1/i,
    (source, quote, asset) => {
      const script = asset.split('/').at(-1);
      // Keep the approved standalone Store catalogue release cache keys from its source shell.
      if (path === 'templates' && ['store.js','market-store-page.js','site-scroll.mjs'].includes(script) && /[?]v=store-faq-nav-50[\"']$/.test(source)) return source;
      if (!sharedScripts.has(script) && !releaseScripts.has(script) && !responsiveScripts.has(script) && !mediaAltScripts.has(script) && !homeAltScripts.has(script)) return source;
      const version = script === 'services-page.js' ? 'regional-service-2' : homeAltScripts.has(script) ? 'home-alt-1' : mediaAltScripts.has(script) ? 'media-alt-1'
        : operationScripts.has(script) ? 'operations-4' : editorialScripts.has(script) ? 'editorial-cms-1' : cmsScripts.has(script) ? 'cms-public-1' : currentScripts.has(script) ? 'site-polish-223' : responsiveScripts.has(script) ? 'mobile-ready-222'
        : releaseScripts.has(script) ? 'mobile-locale-221' : routeScripts.has(script) ? 'portfolio-routes-219' : 'regional-copy-217';
      return `src=${quote}${asset}?v=${version}${quote}`;
    }))
    .replace(htmlToken, tag => regionalRoot(tag, region))
    .replace(head, source => sharedHead(source, seoDocument, context));
  if (template.file === 'concept-02/portfolio-shell.html') {
    // The base URL points at the shared assets directory, so a fragment-only
    // skip link would leave the current page without the JavaScript handler.
    document = document.replace('class="skip-link" href="#content"',
      `class="skip-link" href="${escape(routeFor(region, path))}#content"`);
  }
  if (path.startsWith('journal') || path.startsWith('work/')) {
    document = document.replace(/<main\b[^>]*>/i, tag => tag
      .replace(/\blang="[^"]*"/i, `lang="${escape(region.code)}"`)
      .replace(/\bdir="[^"]*"/i, `dir="${region.dir}"`));
  }
  if (path !== 'guides' && strings) {
    const originalBase = /<base\b[^>]+>/i.exec(original)?.[0];
    const base = new URL((originalBase && attribute(originalBase, 'href')) || '/' + template.file, origin);
    const localize = content => localizeMarkup(content, strings, region, path, base, knownPaths);
    if (path) {
      document = document.replace(body, (_, opening, content, closing) => opening + localize(content) + closing);
      document = localizeOperationsMarkup(document, {region, path, strings});
    } else {
      // The hero lives outside the React root, so its first paint can be localized before hydration.
      document = localizeHomeLinks(document, region).replace(homeHero, markup => localize(markup));
      document = document.replace(/(<img\b[^>]*?\salt=")(Character illustrating [^"]+)(")/gi,
        (_, before, label, after) => before + localizeText(label, context.imageAlternatives ?? {}) + after);
      const translate = ([english, persian]) => escape(strings[english] ?? (region.language === 'fa' ? persian : english));
      const answers = homeFaq.map(([question, answer]) =>
        `<details><summary>${translate(question)}</summary><p>${translate(answer)}</p></details>`).join('');
      document = document.replace('</body>', `<noscript><section aria-label="FAQ">${answers}</section></noscript></body>`);
    }
  }
  if (path === 'guides') document = document.replace(main, () => guideDirectory(region, copy, page.description));
  if (path === 'markets') document = document.replace(main, page.render);
  if (template.dynamic) {
    const fallback = fallbackContent(region, path, serviceSummary ? {...page, description:serviceSummary} : page, copy);
    document = document.replace(path === 'services/request' ? body : main, (_, opening, content, closing) =>
      opening + content.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, '') + fallback + closing);
  }
  return document;
}
