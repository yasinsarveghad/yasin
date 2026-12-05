const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const {runInNewContext} = require('node:vm');

const dist = path.join(__dirname, '..', 'dist');
const expectedMarkets = [
  'en-US', 'en-GB', 'en-CA', 'en-AU', 'en-AE',
  'es-ES', 'es-MX', 'es-CO', 'es-CL', 'es-AR',
  'de-DE', 'de-AT', 'de-CH',
  'zh-CN', 'zh-TW', 'fa-IR', 'ar-AE', 'ar-SA', 'ar-QA', 'ar-KW',
];
const expectedLocalizedPaths = expectedMarkets.map(code => '/' + code.toLowerCase() + '/');
const expectedRegionSet = new Set(expectedMarkets.map(code => code.split('-')[1]));
const contentLanguages = ['en', 'fa', 'es', 'de', 'ar', 'zh-cn', 'zh-tw'];
const folderFor = code => '/' + code.toLowerCase() + '/';
const marketDirectories = [['/markets/', 'en-US', 'ltr'], ['/markets/fa/', 'fa-IR', 'rtl'],
  ['/markets/es/', 'es-ES', 'ltr'], ['/markets/de/', 'de-DE', 'ltr'], ['/markets/ar/', 'ar-AE', 'rtl'],
  ['/markets/zh-cn/', 'zh-CN', 'ltr'], ['/markets/zh-tw/', 'zh-TW', 'ltr']];
const relativeFile = pathname => pathname.slice(1) + (pathname.endsWith('/') ? 'index.html' : '');
const tags = (html, tag) => [...html.matchAll(new RegExp('<' + tag + '(?=[\\s>/])[^>]*>', 'gi'))]
  .map(([markup]) => Object.fromEntries(
    [...markup.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
      .map(([, name, quote, apostrophe, bare]) => [name.toLowerCase(), quote ?? apostrophe ?? bare]),
  ));
const urls = (html, tag, attribute) => tags(html, tag).map(attrs => attrs[attribute]).filter(Boolean);
const allPages = new Map();
const wordSegmenters = new Map();
let catalog;
let siteOrigin;

function readPage(route) {
  if (!allPages.has(route)) allPages.set(route, fs.readFileSync(path.join(dist, relativeFile(route)), 'utf8'));
  return allPages.get(route);
}

function origin() {
  if (!siteOrigin) {
    const [canonical] = linksWithRel(readPage('/en-us/'), 'canonical');
    siteOrigin = new URL(canonical.href).origin;
  }
  return siteOrigin;
}

const regionalTails = services => ['', 'services/', 'templates/', 'contact/', ...services.map(({id}) => 'services/' + id + '/')];
const journalSections = ['all-posts', 'topics/ai-systems', 'topics/automation', 'topics/interface-design'];
const editorialTails = ({services, products, posts, work}) => [
  'guides/', 'journal/', 'work/', 'about/',
  ...journalSections.map(section => 'journal/' + section + '/'),
  ...services.map(({guide}) => 'guides/' + guide + '/'),
  ...products.map(({id}) => 'templates/' + id + '/'),
  ...posts.map(({slug}) => 'journal/' + slug + '/'),
  ...work.map(({slug}) => 'work/' + slug + '/'),
];
const checkoutTails = products => ['services/request/', ...products.map(({id}) => 'templates/' + id + '/checkout/')];

function pathsByPolicy(catalogue) {
  return {
    regional: regionalTails(catalogue.services),
    editorial: editorialTails(catalogue),
    checkout: checkoutTails(catalogue.products),
  };
}

function routeUrl(href, route) {
  return new URL(href.replaceAll('&amp;', '&'), new URL(route, origin()));
}

function linkedHere(html, route, destination) {
  return urls(html, 'a', 'href').some(href => {
    const url = routeUrl(href, route);
    return url.origin === origin() && url.pathname === destination;
  });
}

function linksWithRel(html, rel) {
  return tags(html, 'link').filter(link => link.rel?.split(/\s+/).includes(rel));
}

const alternatesFor = route => new Map(linksWithRel(readPage(route), 'alternate')
  .filter(link => link.hreflang)
  .map(link => [link.hreflang, link.href]));

function meta(html, name) {
  return tags(html, 'meta').find(entry => entry.name === name)?.content;
}

const sharedContext = html => JSON.parse(html.match(/window\.PortfolioRegional=(\{[^\r\n]*\});<\/script>/)[1]);
const approvedAssets = html => [
  ...tags(html, 'link').filter(link => link.rel === 'stylesheet').map(link => link.href),
  ...urls(html, 'script', 'src').filter(src => !src.includes('/shared-locale-')),
].map(url => url.split('?')[0]);

function assertMetadata(route, html, code, policy) {
  const htmlAttrs = tags(html, 'html')[0];
  assert.equal(htmlAttrs?.lang, code, `${route} lang`);
  assert.equal(htmlAttrs?.dir, /^(ar|fa)-/.test(code) ? 'rtl' : 'ltr', `${route} direction`);
  assert.equal(tags(html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, ''), 'h1').length, 1, `${route} has exactly one visible content heading`);
  assert.ok(html.match(/<title>\s*[^<]{2,}<\/title>/i), `${route} has a title`);
  if (!wordSegmenters.has(code)) wordSegmenters.set(code, new Intl.Segmenter(code, {granularity: 'word'}));
  const description = meta(html, 'description') ?? '';
  const words = Array.from(wordSegmenters.get(code).segment(description)).filter(word => word.isWordLike);
  assert.ok(words.length >= 5, `${route} has a meaningful meta description`);

  const declaredCanonicals = linksWithRel(html, 'canonical');
  assert.equal(declaredCanonicals.length, 1, `${route} has one canonical`);
  const canonical = new URL(declaredCanonicals[0].href);
  assert.equal(canonical.origin, origin(), `${route} canonical origin`);
  assert.equal(canonical.search + canonical.hash, '', `${route} canonical strips tracking and anchors`);
  assert.ok(fs.existsSync(path.join(dist, relativeFile(canonical.pathname))), `${route} canonical resolves`);
  if (policy === 'checkout') {
    assert.match(meta(html, 'robots') ?? '', /\bnoindex\b/, `${route} order preview stays out of search`);
    return;
  }

  assert.doesNotMatch(meta(html, 'robots') ?? '', /\bnoindex\b/, `${route} is a public content page`);
  const alternates = linksWithRel(html, 'alternate').filter(link => link.hreflang);
  const alternatePathsByCode = new Map();
  for (const {href, hreflang} of alternates) {
    const target = new URL(href);
    assert.equal(target.origin, origin(), `${route} alternate ${hreflang} origin`);
    assert.equal(target.search + target.hash, '', `${route} alternate ${hreflang} is a clean URL`);
    assert.ok(!alternatePathsByCode.has(hreflang), `${route} declares ${hreflang} once`);
    assert.ok(fs.existsSync(path.join(dist, relativeFile(target.pathname))), `${route} alternate ${hreflang} resolves`);
    alternatePathsByCode.set(hreflang, target.pathname);
  }
  assert.ok(alternatePathsByCode.has('x-default'), `${route} has a default-language alternate`);

  const tail = route.slice(folderFor(code).length);
  if (policy === 'regional') {
    assert.equal(canonical.pathname, route, `${route} has a self canonical`);
    for (const market of expectedMarkets) {
      assert.equal(alternatePathsByCode.get(market), folderFor(market) + tail, `${route} alternate ${market}`);
    }
    return;
  }

  // Same-language editorials may be grouped under a regional language master.
  const languageFamily = code.split('-')[0];
  const source = canonical.pathname.split('/')[1];
  assert.ok(source.startsWith(languageFamily + '-') || source === 'guides' || source === 'journal' || source === 'work' || source === 'templates', `${route} canonical uses its language group`);
  if (languageFamily === 'zh') {
    assert.equal(canonical.pathname, route, `${route} preserves a separate canonical for its writing system`);
    assert.notEqual(alternatePathsByCode.get('zh-CN'), alternatePathsByCode.get('zh-TW'), `${route} declares two Chinese writing systems`);
  }
  const translatedAlternates = [...alternatePathsByCode.keys()].filter(code => code !== 'x-default');
  assert.ok(translatedAlternates.length >= 6, `${route} covers the six editorial languages`);
  assert.deepEqual(new Set(translatedAlternates.map(lang => lang.split('-')[0])), new Set(['en', 'es', 'de', 'zh', 'fa', 'ar']), `${route} alternate language groups`);
  for (const hreflang of translatedAlternates) {
    const target = alternatePathsByCode.get(hreflang);
    const targetLanguage = tags(readPage(target), 'html')[0]?.lang;
    assert.equal(targetLanguage?.split('-')[0], hreflang.split('-')[0], `${route} alternate ${hreflang} targets that language`);
    if (hreflang.startsWith('zh-')) {
      assert.equal(targetLanguage, hreflang, `${route} alternate ${hreflang} targets the correct writing system`);
    }
  }
}

test('twenty market folders cover the approved locale and regional content matrix', async () => {
  const [{markets}, catalogue] = await Promise.all([
    import('../locales/markets.mjs'),
    catalog ??= import('../locales/catalog.mjs'),
  ]);
  const {services, products, posts, work} = catalogue;
  assert.deepEqual(new Set(markets.map(entry => entry.code)), new Set(expectedMarkets));
  assert.equal(markets.length, expectedMarkets.length);
  assert.equal(expectedRegionSet.size, 19);
  assert.deepEqual(new Set(markets.map(entry => entry.language.split('-')[0])), new Set(['en', 'es', 'de', 'zh', 'fa', 'ar']));
  assert.equal(new Set(markets.map(entry => entry.headline)).size, 20);
  assert.equal(new Set(markets.map(entry => entry.projectHint)).size, 20);
  assert.equal(services.length, 9);
  assert.equal(products.length, 12);
  assert.equal(posts.length, 3);
  assert.equal(work.length, 6);

  const assetsByTemplate = new Map();
  const loadedDictionaries = new Set();
  for (const code of expectedMarkets) {
    const folder = folderFor(code);
    for (const [policy, routes] of Object.entries(pathsByPolicy(catalogue))) {
      for (const tail of routes) {
        const route = folder + tail;
        const html = readPage(route);
        assertMetadata(route, html, code, policy);
        const context = sharedContext(html);
        assert.equal(context.code, code, route);
        assert.equal(context.path, tail.replace(/\/$/, ''), route);
        if (context.stringsAsset) {
          const asset = context.stringsAsset;
          assert.ok(html.indexOf(`src="${asset}"`) >= 0 && html.indexOf(asset, html.indexOf('</script>')) < html.indexOf('/shared-locale-bootstrap.js'), route);
          if (!loadedDictionaries.has(asset)) {
            const script = readPage(asset);
            const dictionary = script.match(/^window\.PortfolioRegional\.strings=(\{[^\n]+\});\n$/)?.[1];
            assert.ok(Object.keys(JSON.parse(dictionary)).length > 0, asset);
            const hash = createHash('sha256').update(dictionary).digest('hex').slice(0, 20);
            assert.equal(asset, `/locales/shared-locale-copy/${hash}.js`);
            loadedDictionaries.add(asset);
          }
        }
        assert.doesNotMatch(html, /data-opening-approved-ui|class="regional-main"/, route);
        if (!assetsByTemplate.has(context.template)) {
          assetsByTemplate.set(context.template, approvedAssets(readPage(context.template)));
        }
        assert.deepEqual(approvedAssets(html), assetsByTemplate.get(context.template), `${route} uses the exact approved assets`);
      }
    }

    const servicesPage = readPage(folder + 'services/');
    assert.equal(sharedContext(servicesPage).template, '/concept-02/portfolio-shell.html', folder + ' uses the original shell');
    assert.match(servicesPage, /services-page\.js\?/);
    assert.match(servicesPage, /data-dock/);
    const guidesPage = readPage(folder + 'guides/');
    for (const {id, guide} of services) {
      const guidePath = folder + 'guides/' + guide + '/';
      assert.ok(linkedHere(guidesPage, folder + 'guides/', guidePath), `${folder} lists ${guide}`);
      assert.equal(sharedContext(readPage(folder + 'services/' + id + '/')).route, 'services/' + id);
      assert.match(readPage(guidePath), /data-guide-service=/);
    }
    for (const {id} of products) {
      const productPath = folder + 'templates/' + id + '/';
      const checkoutPath = productPath + 'checkout/';
      assert.equal(sharedContext(readPage(productPath)).route, 'store/' + id);
      assert.equal(sharedContext(readPage(checkoutPath)).path, 'templates/' + id + '/checkout');
      assert.match(readPage(checkoutPath), /aspectly-checkout\.js\?/);
    }
  }
  for (const [route, lang, dir] of marketDirectories) {
    const directory = readPage(route);
    const [root] = tags(directory, 'html');
    assert.equal(root.lang, lang, `${route} uses the expected language`);
    assert.equal(root.dir, dir, `${route} uses the expected direction`);
    for (const href of expectedLocalizedPaths) {
      assert.ok(linkedHere(directory, route, href), `${route} links to ${href}`);
    }
  }
});

test('the directory uses the approved navigation and keeps its six quick language links', () => {
  const languageCodes = ['en', 'es', 'de', 'zh', 'ar', 'fa'];
  for (const [route] of marketDirectories) {
    const html = readPage(route);
    assert.equal(sharedContext(html).template, '/journal/index.html', route);
    assert.match(html, /\/kaviyan-concept\/portfolio-nav\.js\?/);
    assert.match(html, /\/concept-02\/site-footer\.mjs\?/);
    assert.doesNotMatch(html, /class="regional-header"|\/locales\/approved-dock/);
    const picker = html.slice(html.indexOf('class="regional-quick-languages"'), html.indexOf('id="all-regions"'));
    const choices = [...picker.matchAll(/<a\b[^>]*\bdata-quick-language\b[^>]*>/g)]
      .map(([markup]) => tags(markup, 'a')[0]);
    assert.equal(choices.length, 6, route);
    assert.deepEqual(choices.map(choice => choice['data-locale-choice'].split('-')[0]), languageCodes, route);
    assert.doesNotMatch(picker, /data-region-directory-link/, route);
    for (const choice of choices) {
      const locale = choice['data-locale-choice'];
      assert.equal(choice.href, folderFor(locale), route);
      assert.equal(choice.hreflang, locale, route);
    }
  }
});

test('all published locale flags use local artwork and readable Latin abbreviations', async () => {
  const [{markets}, {localeFlag, shortLanguage, marketFlagFiles}] = await Promise.all([
    import('../locales/markets.mjs'),
    import('../locales/locale-flags.mjs'),
  ]);
  for (const {code, language} of markets) {
    const flag = localeFlag(code);
    assert.match(flag, /class="locale-flag" width="30" height="22" aria-hidden="true"/, code);
    assert.equal(shortLanguage(code), language.split('-')[0].toUpperCase(), code);
    const [src] = urls(flag, 'img', 'src');
    if (src) {
      assert.match(src, /^\/locales\/flags\/[a-z]{2}\.svg$/);
      assert.ok(fs.existsSync(path.join(dist, relativeFile(src))), code);
    } else assert.match(flag, /^<svg\b/, code);
  }
  assert.equal(marketFlagFiles.length, 17);
  assert.equal(localeFlag('unknown'), '');
  assert.match(readPage('/markets/fa/'), /data-quick-language[\s\S]*?class="locale-flag"/);
});

test('English US and Persian use the established UI at their own URLs', () => {
  for (const [code, folder] of [['en-US', '/en-us/'], ['fa-IR', '/fa-ir/']]) {
    for (const route of ['services', 'about', 'contact', 'templates', 'guides/modern-business-websites']) {
      const html = readPage(folder + route + '/');
      assert.equal(sharedContext(html).code, code, folder + route);
      assert.doesNotMatch(html, /data-opening-approved-ui/);
    }
  }
  for (const route of ['/es-mx/services/', '/ar-ae/services/', '/markets/', '/markets/fa/']) {
    assert.doesNotMatch(readPage(route), /data-opening-approved-ui/);
  }
});

test('every localized copy pack has substantive guides and the approved public content', async () => {
  const {services, posts, work} = await (catalog ??= import('../locales/catalog.mjs'));
  const packs = await Promise.all(contentLanguages.map(lang => import(`../locales/content/${lang}.mjs`)));
  const uiKeys = Object.keys(packs[0].default.ui).sort();
  for (const [index, {default: pack}] of packs.entries()) {
    const lang = contentLanguages[index];
    assert.deepEqual(Object.keys(pack.ui).sort(), uiKeys, `${lang} navigation is complete`);
    assert.ok(Object.values(pack.ui).every(label => label.trim()), `${lang} navigation has no empty labels`);
    assert.equal(pack.journal.entries.length, posts.length, `${lang} includes all Journal posts`);
    assert.deepEqual(Object.keys(pack.work.entries).sort(), work.map(({slug}) => slug).sort(), `${lang} includes all work studies`);
    assert.deepEqual(Object.keys(pack.services).sort(), Array.from(services, ({id}) => id).sort(), `${lang} includes all services`);
    for (const {id} of services) {
      const {name, summary, guide, outcomes} = pack.services[id];
      assert.ok(name.trim() && summary.trim() && outcomes.length >= 3, `${lang} service ${id} explains its scope`);
      const hasGuideText = guide.sections.length >= 4 && guide.sections.every(([title, paragraphs]) =>
        title.trim() && paragraphs.length >= 1 && paragraphs.every(paragraph => paragraph.trim()));
      assert.ok(hasGuideText && guide.faq.length >= 2, `${lang} guide ${id} contains instructional sections and FAQs`);
    }
  }
});

test('localized pages have valid in-page targets, assets and public links', async () => {
  const catalogue = await (catalog ??= import('../locales/catalog.mjs'));
  const {localizeApprovedHref} = await import('../locales/shared-locale-ui.mjs');
  const tails = Object.values(pathsByPolicy(catalogue)).flat();
  const localizedRoutes = expectedLocalizedPaths.flatMap(folder => tails.map(tail => folder + tail));
  const checkedPaths = new Map();
  for (const route of localizedRoutes) {
    const html = readPage(route);
    const base = tags(html, 'base')[0]?.href;
    const resolvedBase = new URL(base || route, origin());
    const {code} = sharedContext(html);
    const region = {code, href: (target, search, hash) => folderFor(code) + (target ? target + '/' : '') + (search.size ? '?' + search : '') + hash};
    const navigation = urls(html, 'a', 'href').map(href => localizeApprovedHref(href, resolvedBase, region));
    const links = [...navigation, ...urls(html, 'link', 'href'), ...urls(html, 'img', 'src'), ...urls(html, 'script', 'src'), ...urls(html, 'source', 'src')];
    for (const href of links) {
      const url = new URL(href.replaceAll('&amp;', '&'), resolvedBase);
      if (url.origin !== origin()) continue;
      const pathname = decodeURIComponent(url.pathname);
      // The original Framer Home includes hidden template legal links. The
      // published portfolio footer is its actual navigation and contact surface.
      if (pathname.startsWith('/kaviyan-concept/legal/')) continue;
      if (!checkedPaths.has(pathname)) checkedPaths.set(pathname,
        fs.existsSync(path.join(dist, relativeFile(pathname))));
      assert.ok(checkedPaths.get(pathname), `${route} resolves ${href}`);
    }
  }
});

test('the public sitemap lists regional canonicals and skips order previews', async () => {
  const catalogue = await (catalog ??= import('../locales/catalog.mjs'));
  const listed = new Set();
  const visited = new Set();
  function visitSitemap(route) {
    if (visited.has(route)) return;
    visited.add(route);
    const xml = readPage(route);
    const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, location]) => new URL(location));
    if (/<sitemapindex\b/.test(xml)) {
      for (const location of locations) {
        assert.equal(location.origin, origin(), `${route} points to same-site sitemap files`);
        visitSitemap(location.pathname);
      }
      return;
    }
    for (const location of locations) {
      assert.ok(!listed.has(location.href), `${location.href} is indexed once`);
      listed.add(location.href);
    }
  }
  visitSitemap('/sitemap.xml');
  assert.ok(listed.has(origin() + '/markets/'), 'The region selector has a discoverable URL');
  const tails = pathsByPolicy(catalogue);
  for (const folder of expectedLocalizedPaths) {
    for (const tail of tails.regional) {
      assert.ok(listed.has(origin() + folder + tail), `${folder + tail} is listed`);
    }
    for (const tail of tails.editorial) {
      const route = folder + tail;
      const [{href}] = linksWithRel(readPage(route), 'canonical');
      assert.ok(listed.has(href), `${route} has an indexed canonical target`);
      if (new URL(href).pathname !== route) assert.ok(!listed.has(origin() + route), `${route} is an alternate, not a second index entry`);
    }
    for (const tail of tails.checkout) {
      assert.ok(!listed.has(origin() + folder + tail), `${folder + tail} is excluded`);
    }
  }
});

test('legacy canonicals and translated editions publish reciprocal language clusters', async () => {
  const {services, posts, work} = await (catalog ??= import('../locales/catalog.mjs'));
  const defaultHome = alternatesFor('/');
  assert.equal(defaultHome.get('x-default'), origin() + '/');
  for (const market of expectedMarkets) {
    const regionalHome = folderFor(market);
    assert.equal(defaultHome.get(market), origin() + regionalHome, `the default home points to ${market}`);
    assert.equal(alternatesFor(regionalHome).get('x-default'), origin() + '/', `${market} points back to the default home`);
  }

  const guidePaths = Array.from(services, ({guide}) => '/guides/' + guide + '/');
  const legacy = [
    ...guidePaths,
    '/journal/',
    ...journalSections.map(section => '/journal/' + section + '/'),
    ...posts.map(({slug}) => '/journal/' + slug + '/'),
    ...work.map(({slug}) => '/work/' + slug + '/'),
  ];
  for (const path of legacy) {
    const localePath = folderFor('en-US') + path.slice(1);
    const cluster = alternatesFor(localePath);
    assert.equal(cluster.get('en-US'), origin() + path, `${localePath} recognizes its English canonical`);
    if (path.startsWith('/guides/')) {
      assert.equal(cluster.get('fa-IR'), origin() + path + 'fa/', `${localePath} recognizes its Persian canonical`);
    }
    const targets = new Set(cluster.values());
    for (const href of targets) {
      const target = new URL(href).pathname;
      assert.deepEqual(alternatesFor(target), cluster, `${target} returns the complete ${path} language cluster`);
    }
  }
});

test('all translated guides have a distinct translation for the original advice and FAQs', async () => {
  const [{services}, {websiteGuide}, {guideSetA}, {guideSetB}] = await Promise.all([
    import('../locales/catalog.mjs'), import('../guides/website-guide-content.mjs'),
    import('../guides/service-guides-a.mjs'), import('../guides/service-guides-b.mjs'),
  ]);
  const source = {websites: websiteGuide, ...guideSetA, ...guideSetB};
  const dictionaries = new Map();
  const phrase = text => text.replace(/\s+/g, ' ').trim();
  for (const code of expectedMarkets.filter(code => !/^(en|fa)-/.test(code))) {
    for (const {id, guide} of services) {
      const path = folderFor(code) + 'guides/' + guide + '/';
      const {strings, stringsAsset} = sharedContext(readPage(path));
      if (stringsAsset && !dictionaries.has(stringsAsset)) {
        const context = {window: {PortfolioRegional: {}}};
        runInNewContext(readPage(stringsAsset), context);
        dictionaries.set(stringsAsset, context.window.PortfolioRegional.strings);
      }
      const copy = stringsAsset ? dictionaries.get(stringsAsset) : strings;
      const en = source[id].en;
      const expected = [en.summary, en.cta, en.ctaLead,
        ...en.essentials.flatMap(([, heading, details]) => [heading, details]), ...en.faq.flat()];
      for (const text of expected) {
        assert.ok(copy[phrase(text)] && copy[phrase(text)] !== text, `${path} is missing “${text}”`);
      }
      if (code === 'es-MX' && id === 'dashboards') {
        assert.match(copy['Do I need real-time data?'], /tiempo real/i);
      }
    }
  }
});

test('Journal section links stay in the selected region before scripts run', () => {
  for (const code of ['en-US', 'es-MX', 'ar-AE', 'fa-IR', 'zh-TW']) {
    const folder = folderFor(code);
    const index = readPage(folder + 'journal/');
    for (const section of journalSections) {
      const route = folder + 'journal/' + section + '/';
      assert.ok(linkedHere(index, folder + 'journal/', route), route);
      assert.ok(linkedHere(readPage(route), route, folder + 'journal/'), route);
    }
  }
});

test('catalogue preserves USD pricing in every locale', async () => {
  const {products} = await (catalog ??= import('../locales/catalog.mjs'));
  const {catalogueCopy} = await import('../locales/commerce.mjs');
  for (const code of expectedMarkets) {
    const dictionary = catalogueCopy[code.toLowerCase()] ?? catalogueCopy[code.split('-')[0]];
    assert.ok(dictionary, `${code} commerce copy exists`);
    const folder = folderFor(code);
    const shared = {code, language: code.split('-')[0], strings: {}};
    const window = {PortfolioRegional: shared};
    runInNewContext(fs.readFileSync(path.join(dist, 'locales/shared-locale-bootstrap.js'), 'utf8'), {
      window, document: {documentElement: {dataset: {}}}, location: {search: ''}, URLSearchParams,
    });
    const formatUSD = new Intl.NumberFormat(code, {style:'currency', currency:'USD', currencyDisplay:'code', minimumFractionDigits:0});
    for (const {id, price} of products) {
      const productPath = folder + 'templates/' + id + '/';
      const details = readPage(productPath);
      const preview = readPage(productPath + 'checkout/');
      assert.equal(sharedContext(details).template, '/templates/' + id + '/index.html');
      assert.equal(sharedContext(preview).template, '/templates/' + id + '/checkout/index.html');
      assert.equal(shared.price(price), formatUSD.format(price), `${code} formats the actual USD price`);
      assert.equal(shared.price(price + 40), formatUSD.format(price + 40));
    }
  }
});
