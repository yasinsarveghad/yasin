const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const host = 'https://yasin.titanaraino.chatgpt.site';
const scripts = ['service-catalog', 'service-guide-routes', 'next-steps', 'services-page']
  .map(name => read('concept-02/' + name + '.js')).join('\n');

const examples = {
  websites: 'data-guide-story-progress',
  'interface-design': 'data-gd-compare',
  'ai-systems': 'data-sys-monitor',
  dashboards: 'data-gd-dash-status',
  software: 'data-ops-stage-selector="repair"',
  'mobile-apps': 'data-exp-device-play',
  motion: 'data-exp-reduce-motion',
  automation: 'data-sys-run-replay',
  'technical-support': 'data-ops-stage-selector="incident"',
};

const addedReferences = {
  motion: 'motion-janeb',
  automation: 'automation-aoutive',
  'technical-support': 'support-zenvix',
};

test('regional RTL guides inherit page direction while keeping illustrations and ratios isolated', () => {
  for (const [region, language] of [['fa-ir', 'fa-IR'], ['ar-ae', 'ar-AE']]) {
    const directory = `dist/${region}/guides/`;
    const glow = read(directory + 'mobile-app-development-guide/index.html');
    const support = read(directory + 'website-troubleshooting-guide/index.html');

    for (const page of [glow, support]) {
      assert.match(page, new RegExp(`<html lang="${language}" dir="rtl"`));
    }
    assert.match(glow, /<div class="av-store av-mobile-glow av-mobile-glow--reference">/);
    assert.match(glow, /class="glow-bank-screen"[^>]+lang="en" dir="ltr" translate="no"/);
    assert.match(support, /<strong><bdi dir="ltr">[7۷٧] <small>\/ [8۸٨]<\/small><\/bdi><\/strong>/);
  }
});

test('each service has a bilingual guide and a preselected enquiry route', () => {
  const shell = read('concept-02/portfolio-shell.html');
  assert.match(shell, /service-guide-routes\.js[^>]+><\/script><script defer src="services-page\.js/);
  const sitemap = read('sitemap.xml');
  const canonicalPaths = new Set();
  const layoutShapes = new Map();

  for (const lang of ['en', 'fa']) {
    const context = vm.createContext({URLSearchParams, window:{}, location:{search:''}, document:{documentElement:{lang}}});
    vm.runInContext(scripts, context);
    const entries = vm.runInContext('serviceCatalog.map(([id]) => [id, serviceGuideRoutes[id], renderServicePage(id)])', context);
    assert.equal(entries.length, 9);
    for (const [service, base, detail] of entries) {
      const suffix = lang === 'fa' ? 'fa/' : '';
      const route = base + suffix;
      const canonical = host + route;
      const file = route.slice(1) + 'index.html';
      const source = read(file);

      assert.ok([...source.matchAll(/<img\b[^>]*>/gi)].every(([image]) => /\balt="/.test(image)), file);
      assert.ok(detail.includes('data-service-guide href="' + route + '"'));
      assert.ok(detail.includes('data-ask-service="' + service + '"'));
      assert.equal(detail.match(/data-question-box/g)?.length, 1, `${service} uses the Home question box`);
      assert.ok(source.includes('data-fixed-locale="' + lang + '"'));
      assert.ok(source.includes('data-guide-service="' + service + '"'));
      assert.ok(source.includes(examples[service]), file + ' renders its approved interaction');
      assert.equal(source.match(/data-question-box/g)?.length, 1, `${file} uses the Home question box`);
      assert.equal(source.match(/data-impact-guides>/g)?.length, 1, `${file} renders the expandable guides rail`);
      assert.equal(source.match(/data-impact-toggle hidden/g)?.length, 3, `${file} keeps disclosure controls progressive`);
      const relatedGuides = [...source.matchAll(/href="(\/guides\/[\w-]+\/(?:fa\/)?)" data-impact-link/g)]
        .map(([,href]) => href);
      assert.equal(new Set(relatedGuides).size, 3, file);
      for (const href of relatedGuides) {
        assert.equal(href.endsWith('/fa/'), lang === 'fa', href);
        assert.notEqual(href, route, file);
        assert.ok(fs.existsSync(path.join(root,href.slice(1),'index.html')), href);
      }
      assert.ok(source.includes('id="related-products"'), file);
      const productLinks = [...source.matchAll(/class="website-service-option" href="(\/templates\/[\w-]+\/\?lang=(en|fa))"/g)];
      assert.equal(productLinks.length, 3, file);
      for (const [,href,locale] of productLinks) {
        assert.equal(locale, lang, href);
        const destination = href.split('?')[0].slice(1) + 'index.html';
        assert.ok(fs.existsSync(path.join(root,destination)), href);
      }
      const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
      assert.equal(new Set(ids).size, ids.length, file + ' has unique IDs');
      for (const [,fragment] of source.matchAll(/\shref="#([^"]+)"/g)) {
        assert.ok(ids.includes(fragment), file + ' resolves #' + fragment);
      }
      assert.ok(source.includes('rel="canonical" href="' + canonical + '"'));
      assert.ok(source.includes('hreflang="fa" href="' + host + base + 'fa/"'));
      assert.ok(source.includes('hreflang="en" href="' + host + base + '"'));
      const titleOffset = source.search(/<h1\b[^>]*\bid="guide-title"/);
      assert.ok(titleOffset > source.indexOf('<header'), file + ' has an identified guide title');
      const beforeTitle = source.slice(source.indexOf('<header'), titleOffset);
      assert.doesNotMatch(beforeTitle, /<(?:a|p|button)\b/, file + ' starts its hero with the title');
      if (service === 'websites') {
        assert.match(source, /data-website-marquee[\s\S]*?class="website-marquee__portrait"/);
        assert.doesNotMatch(source, /class="guide-hero-art"/);
        assert.match(source, /id="choose"[\s\S]*?id="tools"[\s\S]*?id="example"/);
        assert.match(source, /id="related-services"[\s\S]*?<section class="guide-cta"/);
        assert.equal(source.match(/class="website-service-option"/g).length, 3);
        assert.ok(source.includes('id="decision"'));
        assert.equal(source.match(/data-guide-panel="/g).length, 3);
        assert.equal(source.match(/data-guide-step="/g).length, 4);
        assert.equal(source.match(/data-guide-readiness/g)?.length, 1);
      } else {
        assert.match(source, /<article aria-labelledby="guide-title" class="guide-bespoke">/);
        assert.doesNotMatch(source, /data-guide-compare|data-guide-story|class="guide-bento"/);
        assert.equal(source.includes('/guides/ai-tinycrew.css'), service === 'ai-systems');
        assert.equal(source.includes('/guides/ai-tinycrew-ui.mjs'), service === 'ai-systems');
        assert.equal(source.includes('/guides/ai-promptdiff.css'), service === 'ai-systems');
        assert.equal(source.includes('/guides/ai-promptdiff-ui.mjs'), service === 'ai-systems');
        assert.equal(source.includes('/guides/uiux-specline.css'), service === 'interface-design');
        for (const [referenceService, basename] of Object.entries(addedReferences)) {
          assert.equal(source.includes(`/guides/${basename}.css`), service === referenceService);
          assert.equal(source.includes(`/guides/${basename}-ui.mjs`), service === referenceService);
        }
        if (addedReferences[service]) {
          assert.ok(source.includes('"dateModified":"2026-12-04"'));
          assert.ok(sitemap.includes(`<loc>${canonical}</loc><lastmod>2026-12-04</lastmod>`));
        }
        if (service === 'ai-systems') {
          assert.equal(source.match(/data-pd-example>/g)?.length, 2);
          assert.equal(source.match(/data-pd-ingredient=/g)?.length, 3);
          assert.match(source, /data-pd-switch role="tablist"/);
          assert.match(source, /class="promptdiff-avatar" src="\/guides\/assets\/ai-crew\/kai\.webp"/);
          assert.doesNotMatch(source, /<figure class="sys-ai-figure/);
          assert.match(source, /id="crew"[\s\S]*?id="how-it-works"[\s\S]*?id="decision"/);
        } else if (service === 'interface-design') {
          assert.match(source, /class="gd-ux-hero gd-specline-hero"[\s\S]*?id="example"[\s\S]*?id="playground"[\s\S]*?id="request"/);
          const gallery = source.match(/<div class="gd-specline-shots">([\s\S]*?)<\/section>/)?.[1];
          assert.ok(gallery, file);
          const descriptions = [...gallery.matchAll(/<img\b[^>]*\balt="([^"]+)"/gi)].map(([, alt]) => alt);
          assert.equal(new Set(descriptions).size, 8, file);
        } else if (service === 'dashboards') {
          const sections = [...source.matchAll(/data-arvio-section="([^"]+)"/g)].map(([,section]) => section);
          assert.deepEqual(sections, ['introduction', 'features', 'process', 'interface', 'benefits', 'comparison']);
          assert.ok(source.includes('class="arvio-hero"'));
        } else if (service === 'software') {
          assert.match(source, /class="flowlink-hero"[\s\S]*?class="flowlink-topics"[\s\S]*?class="flowlink-features"[\s\S]*?id="example"/);
          assert.equal(source.match(/data-flowlink-video=/g)?.length, 5);
          assert.match(source, /id="flowlink-pilot-title"[\s\S]*?id="prepare"[\s\S]*?id="request"/);
          assert.equal(source.match(/class="ops-case-detail guide-lens"/g)?.length, 2);
        } else if (service === 'mobile-apps') {
          const glow = [...source.matchAll(/<(?:header|section) class="glow-(hero|foundations|approaches|showcase|use-cases|delivery)"/g)]
            .map(([,section]) => section);
          assert.deepEqual(glow, ['hero', 'foundations', 'approaches', 'showcase', 'use-cases', 'delivery']);
          for (const id of ['journey', 'booking-preview', 'platforms', 'launch', 'prepare']) assert.ok(ids.includes(id));
          assert.ok(source.includes('/concept-02/mobile-glow.css'));
          assert.ok(source.includes('/concept-02/iphone-mockup.css'));
          assert.ok(source.includes('/guides/layouts/glow-preview.mjs'));
          assert.equal(source.match(/\biphone-18-frame\b/g)?.length, 5);
          assert.equal(source.match(/data-exp-progress-step=/g)?.length, 5);
          assert.deepEqual([...source.matchAll(/class="glow-bank-screen" data-glow-bank-view="(\w+)"/g)]
            .map(([, view]) => view), ['overview', 'overview', 'cashback', 'cashback', 'stocks', 'cryptos']);
          assert.equal(source.match(/src="\/concept-02\/assets\/glow\/visa\.svg"/g)?.length, 6);
          assert.equal(source.match(/class="glow-showcase-device" data-reference-reveal="replay"/g)?.length, 3);
          assert.match(source, /<dialog class="glow-guide-preview" id="glow-app-preview"/);
          assert.doesNotMatch(source, /data-glow-plans|data-ask-service=|data-service-plan-switch/);
        } else if (service === 'motion') {
          assert.match(source, /data-janeb-hero[\s\S]*?id="motion-studies"[\s\S]*?id="motion-principles"[\s\S]*?id="lab"/);
          assert.equal(source.match(/class="motion-janeb-project"/g)?.length, 6);
          assert.equal(source.match(/data-janeb-benefit=/g)?.length, 7);
        } else if (service === 'automation') {
          const sections = [...source.matchAll(/data-aoutive-section="([^"]+)"/g)].map(([,section]) => section);
          assert.deepEqual(sections, ['hero', 'tools', 'workflow', 'reliability', 'use-cases']);
          assert.match(source, /id="aoutive-use-cases"[\s\S]*?data-sys-run-replay/);
        } else if (service === 'technical-support') {
          const sections = [...source.matchAll(/data-zenvix-section="([^"]+)"/g)].map(([,section]) => section);
          assert.deepEqual(sections, ['hero', 'evidence', 'pillars']);
          assert.match(source, /data-zenvix-pillars[\s\S]*?data-ops-stage-selector="incident"/);
        }
        const main = source.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0];
        assert.ok(main, file);
        assert.equal(main.match(/<h1\b/g)?.length, 1, file);
        const structuralTags = main.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/, '<h1></h1>')
          .match(/<\/?[a-z][\w-]*/gi).join(' ');
        if (lang === 'en') layoutShapes.set(service, structuralTags);
        else assert.equal(structuralTags, layoutShapes.get(service), file);
      }
      assert.ok(source.includes('data-guide-glass href="/contact/?service=' + service + '&amp;lang=' + lang + '"'));
      const serviceUrl = service === 'mobile-apps'
        ? '/services/mobile-apps/' + suffix
        : '/services/' + service + '/?lang=' + lang;
      assert.ok(source.includes('href="' + serviceUrl + '"'));
      assert.ok(sitemap.includes('<loc>' + canonical + '</loc>'));
      assert.ok(!canonicalPaths.has(canonical), canonical);
      canonicalPaths.add(canonical);
      if (fs.existsSync(path.join(root,'dist','index.html'))) assert.equal(read('dist/' + file), source, file);
    }
  }
  assert.equal(canonicalPaths.size, 18);
  assert.equal(new Set(layoutShapes.values()).size, 8, 'Each redesigned guide needs a distinct page structure.');
});

function assertMobileServiceLayout(html, lang, selectedPlan = 'professional') {
  assert.match(html, /class="av-detail-title av-enter"/);
  assert.ok(html.includes(`<h1>${lang === 'fa' ? 'طراحی و ساخت اپلیکیشن' : 'Mobile app development'}</h1>`));
  assert.match(html, /class="av-panel av-plans" id="plans"/);
  assert.match(html, new RegExp(`id="av-plan-tab-${selectedPlan}" aria-selected="true"`));
  const plans = [...html.matchAll(/data-service-plan-action href="([^"]+)"/g)].map(([, href]) => new URL(href.replaceAll('&amp;', '&'), host));
  assert.deepEqual(plans.map(url => url.searchParams.get('plan')), ['essential', 'professional', 'custom']);
  assert.ok(plans.every(url => url.pathname === '/services/request/' && url.searchParams.get('service') === 'mobile-apps'));
  assert.match(html, /id="service-questions"[^>]+data-question-box/);
  assert.match(html, /class="av-related"/);
  assert.match(html, /data-ask-service="mobile-apps"/);
  assert.match(html, /data-service-request-action/);
  assert.ok(html.includes(`data-service-guide href="/guides/mobile-app-development-guide/${lang === 'fa' ? 'fa/' : ''}"`));
  assert.equal((html.match(/data-av-image(?: hidden)?>/g) || []).length, 1);
  assert.match(html, /data-service-illustration src="\/concept-02\/service-artwork\/mobile-apps\.webp"/);
  assert.doesNotMatch(html, /glow-hero|data-mobile-editorial|data-exp-device-play|data-glow-bank-view/);
}

test('mobile app service has crawlable service pages in both languages', () => {
  const base = '/services/mobile-apps/';
  const sitemap = read('sitemap.xml');
  for (const [lang, suffix] of [['en', ''], ['fa', 'fa/']]) {
    const route = base + suffix;
    const file = route.slice(1) + 'index.html';
    const source = read(file);
    assert.ok(source.includes(`data-fixed-locale="${lang}"`));
    assert.ok(source.includes(`rel="canonical" href="${host + route}"`));
    assert.ok(source.includes(`hreflang="en" href="${host + base}"`));
    assert.ok(source.includes(`hreflang="fa" href="${host + base}fa/"`));
    assert.ok(source.includes('"@type":"Service"'));
    assert.ok(source.includes('<main id="content"'));
    assert.equal(source.match(/<h1\b/g)?.length, 1);
    assert.doesNotMatch(source, /"@type":"Article"/);
    assertMobileServiceLayout(source, lang);
    assert.doesNotMatch(source, /href="#\/services\//);
    assert.ok(sitemap.includes(`<loc>${host + route}</loc><lastmod>2026-12-04</lastmod>`));
    if (fs.existsSync(path.join(root, 'dist', 'index.html'))) assert.equal(read('dist/' + file), source, file);
  }
});

test('the mobile app slug uses the service layout and honors a selected plan', () => {
  for (const lang of ['en', 'fa']) {
    const markup = vm.runInNewContext(scripts + '\nrenderServicePage("mobile-apps")', {
      URLSearchParams, window: {},
      location: {pathname: '/concept-02/', search: '?service=mobile-apps&plan=essential&view=plans'},
      document: {documentElement: {lang}},
    });
    assertMobileServiceLayout(markup, lang, 'essential');
  }
});
