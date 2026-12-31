const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const test = require('node:test');
const paths = import('../locales/shared-templates.mjs');
const markets = import('../locales/markets.mjs');

const origin = 'https://yasin.titanaraino.chatgpt.site';
const page = {title: 'Projekt & Team', description: 'Entwickeln Sie eine passende Lösung.'};
const retiredHomeCopy = /\bNorthfold\b|\bMaison Vire\b|Lena Hartmann|The next chapter of video is yours|Five AI agents that cut, grade|Try Kaviyan free|Which video editing software does Kaviyan|>\s*Kaviyan\s*<|>12M\+<|>40k<|>60fps</i;

const retiredHomeSections = /<section\b[^>]*(?:data-framer-name="(?:Logos|Numbers|Create Modes|Platform)"|id="(?:team|testimonials|pricing)")/i;
const retiredHomeHydration = /\(h\.section,\{className:[^,]+,"data-framer-name":\x60(?:Logos|Numbers|Create Modes|Platform|Team|Testimonials|Pricing)\x60/;

async function render(code, path, options = {}) {
  const [{renderSharedPage}, {getMarket}] = await Promise.all([paths, markets]);
  const region = getMarket(code);
  const {default: copy} = await import('../locales/content/' + region.language + '.mjs');
  const href = origin + '/' + code.toLowerCase() + '/' + (path ? path + '/' : '');
  const seoDocument = `<!doctype html><html><head><title>Projekt &amp; Team · Yasin</title>
    <meta name="description" content="Entwickeln Sie eine passende Lösung.">
    <link rel="canonical" href="${href}">
    <link rel="alternate" hreflang="de-DE" href="${href}">
    <meta property="og:title" content="Projekt &amp; Team">
    <script type="application/ld+json">{"inLanguage":"${code}"}</script>
    <script src="/locales/regional.mjs"></script></head><body>Separate layout</body></html>`;
  const html = await renderSharedPage({region, path, page, seoDocument, copy, ...options});
  const [, json] = /window\.PortfolioRegional=([\s\S]*?);<\/script>/.exec(html);
  return {html, context: JSON.parse(json), href};
}

test('localized Home uses the exact approved Framer shell and early locale metadata', async () => {
  const {html, context, href} = await render('de-DE', '', {strings: {'AI & Product Development': 'Other text'}});
  assert.match(html, /<html lang="de-DE" dir="ltr" data-market="de-DE" data-redirect-timezone="1">/);
  assert.match(html, /<base href="\/kaviyan-concept\/">/);
  assert.ok(html.includes('data-framer-bundle="main"'));
  assert.ok(html.includes('/concept-02/home-content.mjs'));
  assert.equal(context.template, '/concept-02/home.html');
  assert.equal(context.route, 'home');
  assert.equal(context.title, 'Projekt & Team · Yasin');
  assert.ok(html.indexOf('<meta charset="utf-8">') < html.indexOf('window.PortfolioRegional'));
  assert.ok(html.indexOf('/locales/shared-locale-bootstrap.js') < html.indexOf('window.PortfolioHome=true'));
  assert.equal((html.match(/<title>/g) ?? []).length, 1);
  assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1);
  assert.match(html, /<section id="tecreate-hero"[\s\S]*?<h1>Other text<\/h1>[\s\S]*?<\/section>\s*<div id="main"/);
  assert.doesNotMatch(html, /welcome-signature\.(?:js|css)/);
  assert.doesNotMatch(html, retiredHomeSections);
  assert.doesNotMatch(html, /id="__framer-badge-container"/);
  assert.ok(html.includes(`rel="canonical" href="${href}"`));
  assert.doesNotMatch(html, /<script src="\/locales\/regional\.mjs"/);
});

test('public Home has no original template claims before JavaScript runs', async () => {
  const {markets: editions} = await markets;
  const output = join(__dirname, '../dist');
  const files = ['concept-02/home.html', ...editions.map(({code}) => `${code.toLowerCase()}/index.html`)];
  for (const path of files) {
    const page = readFileSync(join(output, path), 'utf8');
    assert.doesNotMatch(page, retiredHomeCopy, path);
    assert.doesNotMatch(page, retiredHomeSections, path);
    assert.match(page, /data-framer-hydrate-v2/, path);
    assert.match(page, /data-framer-bundle="main"/, path);
    assert.match(page, /src="runtime\/portfolio-home\.mjs/, path);
    assert.match(page, /home-content\.mjs/, path);
    assert.match(page, /<section id="tecreate-hero"[\s\S]*?<\/section>\s*<div id="main"/, path);
  }
  for (const suffix of ['', '-page', '-journal-card', '-profile-card']) {
    const path = `kaviyan-concept/runtime/portfolio-home${suffix}.mjs`;
    assert.doesNotMatch(readFileSync(join(output, path), 'utf8'), retiredHomeCopy, path);
  }
});

test('Home hydration omits the same seven retired sections as the initial document', () => {
  for (const base of [join(__dirname, '..'), join(__dirname, '../dist')]) {
    const runtime = join(base, 'kaviyan-concept/runtime');
    assert.doesNotMatch(readFileSync(join(runtime, 'portfolio-home-page.mjs'), 'utf8'), retiredHomeHydration);
    assert.doesNotMatch(readFileSync(join(runtime, 'portfolio-home.mjs'), 'utf8'), /__framer-badge-container/);
  }
});

test('services, work, about, and contact use the same approved dynamic shell', async () => {
  for (const path of ['services', 'services/websites', 'work', 'about', 'contact']) {
    const {html, context} = await render('ar-AE', path);
    assert.match(html, /<html lang="ar-AE" dir="rtl" data-market="ar-AE">/);
    assert.match(html, /<base href="\/concept-02\/">/);
    assert.ok(html.includes(`class="skip-link" href="/ar-ae/${path}/#content"`), path);
    assert.match(html, /<noscript><section class="av-intro"><h1>Projekt &amp; Team<\/h1>/);
    assert.match(html, /services-page\.js/);
    assert.match(html, /shell-context\.js/);
    assert.doesNotMatch(html, /Concept details|Concept information|Search the concept|Titana repository/);
    assert.equal(context.route, path);
    assert.equal(context.template, '/concept-02/portfolio-shell.html');
    assert.equal(context.dir, 'rtl');
  }
});

test('regional standalone variants keep their original scripts, designs and route contexts', async () => {
  const cases = [
    ['guides/modern-business-websites', '/fa/index.html', 'services', '/guides/website-guide.mjs'],
    ['work/workflow-automation', '/index.html', 'work', '/work/project.mjs'],
    ['journal', '/index.html', 'blog', '/journal/journal.mjs'],
    ['journal/start-with-the-process', '/index.html', 'blog', '/journal/journal.mjs'],
    ['templates', '/index.html', 'store', '/concept-02/market-store-page.js'],
    ['templates/aspectly-pro', '/index.html', 'store/aspectly-pro', '/concept-02/market-store-page.js'],
    ['templates/aspectly-pro/checkout', '/index.html', 'store/aspectly-pro', '/concept-02/aspectly-checkout.js'],
    ['services/request', '/index.html', 'contact', '/concept-02/service-request.mjs'],
  ];
  for (const [path, suffix, route, resource] of cases) {
    const {html, context} = await render('fa-IR', path);
    assert.ok(html.includes(resource), path);
    assert.equal(context.template, '/' + path + suffix, path);
    assert.equal(context.route, route, path);
    assert.ok(html.includes('/locales/shared-locale-ui.mjs?v=5'), path);
    if (path.startsWith('templates') || path === 'services/request') assert.match(html, /<noscript><section class="av-intro"><h1>/);
    else assert.doesNotMatch(html, /<noscript><section class="av-intro"><h1>/);
  }
});

test('the guide directory uses original approved editorial card styles and nine local links', async () => {
  const {html, context} = await render('es-MX', 'guides');
  assert.equal(context.template, '/journal/index.html');
  assert.equal(context.route, 'services');
  assert.match(html, /class="journal-card journal-featured"/);
  assert.equal((html.match(/href="\/es-mx\/guides\/[a-z0-9-]+\/"/g) ?? []).length, 9);
});

test('initial substitutions escape translated markup and avoid scripts and unrelated attributes', async () => {
  const strings = {'Titana Data': 'Arbeitsablauf & <Werkzeuge>', 'Skip to content': 'Zum Inhalt',
    'Show next project': 'Nächstes Projekt', 'script': '</script><img src=x>'};
  const {html, context} = await render('de-DE', 'work/workflow-automation', {strings});
  assert.ok(html.includes('<h1 id="wk-title">Arbeitsablauf &amp; &lt;Werkzeuge&gt;</h1>'));
  assert.ok(html.includes('Zum Inhalt'));
  assert.match(html, /id="wk-title"/);
  assert.equal(context.strings.script, '</script><img src=x>');
  assert.doesNotMatch(html, /<img src=x>/);
});

test('guide localization preserves demo artwork while translating the surrounding interface', async () => {
  const {html} = await render('es-ES', 'guides/mobile-app-development-guide', {strings: {
    'Overview': 'Vista general', 'Welcome back': 'Bienvenido de nuevo', '9:41': '09:41',
    'What to plan before building a mobile app': 'Qué planificar antes de crear una app',
    'Preview the banking app': 'Ver la vista previa de la aplicación bancaria',
  }});
  const content = html.slice(html.indexOf('<body'));
  assert.match(content, /<strong>Welcome back<\/strong>/);
  assert.match(content, /<time datetime="09:41">9:41<\/time>/);
  assert.equal((content.match(/>Overview<\/span>/g) ?? []).length, 6);
  assert.doesNotMatch(content, /Vista general|Bienvenido de nuevo/);
  assert.match(content, /<h1 id="guide-title">Qué planificar antes de crear una app<\/h1>/);
  assert.match(content, />Ver la vista previa de la aplicación bancaria<\/button>/);
  assert.match(content, /href="\/es-es\/services\/mobile-apps\/"/);
});

test('market directory shares the approved navigation, footer and metadata in every language', async () => {
  const [{directory}, {localePaths}, {directoryLanguages, directoryPath, getMarket, markets: editions}] = await Promise.all([
    import('../locales/render.mjs'), import('../locales/locale-paths.mjs'), markets,
  ]);
  for (const [language, code] of Object.entries(directoryLanguages)) {
    const region = getMarket(code);
    const {default: copy} = await import('../locales/content/' + language + '.mjs');
    const html = await directory(region, copy, origin, localePaths, {'Skip to content': 'Translated skip link'});
    assert.match(html, /\/kaviyan-concept\/portfolio-nav\.js\?v=editorial-cms-1/, language);
    assert.match(html, /data-yasin-footer/, language);
    assert.doesNotMatch(html, /class="regional-header"|\/locales\/approved-dock/, language);
    assert.match(html, /Translated skip link/, language);
    assert.ok(html.includes('rel="canonical" href="' + origin + directoryPath(language) + '"'), language);
    assert.equal((html.match(/data-quick-language/g) ?? []).length, 6, language);
    for (const edition of editions) assert.ok(html.includes(`data-locale-choice="${edition.code}"`), `${language}: ${edition.code}`);
  }
});


test('only Store catalogues reserve initial viewport and sticky header without changing mounted controls', async () => {
  for (const code of ['en-US','fa-IR','ar-AE','de-DE','zh-CN']) {
    const {html} = await render(code,'templates');
    assert.equal(html.split('id="store-initial-reserve"').length - 1,1,code);
    assert.ok(html.indexOf('id="store-initial-reserve"') < html.indexOf('/locales/shared-locale-bootstrap.js'),code);
    assert.match(html,/body\.market-store-page #store:not\(:has\(>\.ys-market\)\)/);
    assert.match(html,/body\.market-store-page:not\(\.entry-navigation-ready\)::before/);
    assert.match(html,/--store-entry-reserve:calc\(72px/);
    assert.match(html,/max-width:719px/);
    assert.match(html,/--store-entry-reserve:calc\(64px/);
    assert.match(html,/<main id="store">[\s\S]*?<noscript>/);
    for (const script of ['store.js','market-store-page.js','site-scroll.mjs']) {
      assert.ok(html.includes(script + '?v=store-faq-nav-50'),script);
    }
  }
  for (const path of ['templates/aspectly-pro','templates/aspectly-pro/checkout','services','contact','journal']) {
    const {html} = await render('en-US',path);
    assert.ok(!html.includes('id="store-initial-reserve"'),path);
  }
});
