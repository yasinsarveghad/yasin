import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const root = new URL('../', import.meta.url);
import {origin} from '../locales/seo.mjs';
const base = '/services/mobile-apps/';
const cover = '/concept-02/work-assets/artwork/ai-hero.webp';
const escape = text => String(text).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const source = (await Promise.all(['service-catalog', 'service-guide-routes', 'services-page'].map(name =>
  readFile(new URL(`concept-02/${name}.js`, root), 'utf8')))).join('\n');

for (const lang of ['en', 'fa']) {
  const fa = lang === 'fa';
  const t = (en, per) => fa ? per : en;
  const pathname = base + t('', 'fa/');
  const url = origin + pathname;
  const author = t('Yasin Sarveghad', 'یاسین سروقد');
  const service = t('Mobile app development', 'طراحی و ساخت اپلیکیشن موبایل');
  const name = t('How to build a mobile app for iOS and Android', 'چطور برای آیفون و اندروید اپلیکیشن بسازیم؟');
  const description = t(
    'Learn how to scope a first release, compare mobile web, cross-platform and native apps, and test your iOS or Android app before launch.',
    'برای ساخت اپلیکیشن موبایل، محدودهٔ نسخهٔ اول را تعیین کنید، وب‌اپ و اپ بومی و چندسکویی را بسنجید و با چک‌لیست تست روی آیفون و اندروید آمادهٔ انتشار شوید.',
  );
  const article = runInNewContext(source + '\nrenderServicePage("mobile-apps")', {
    URLSearchParams, window: {}, location: {pathname, search: ''}, document: {documentElement: {lang}},
  }).replace(/href="(?:\/concept-02\/)?#\//g, `href="/concept-02/?lang=${lang}#/`);

  const person = {'@type': 'Person', name: author, url: origin + '/concept-02/?lang=' + lang + '#/about'};
  const schema = JSON.stringify({
    '@context': 'https://schema.org', '@graph': [
      {'@type': 'Article', headline: name, description, mainEntityOfPage: url, inLanguage: lang,
        image: origin + cover, author: person, dateModified: '2026-12-04', about: {'@id': url + '#service'}},
      {'@type': 'Service', '@id': url + '#service', name: service, description, url,
        image: origin + cover, serviceType: service, provider: person},
    ],
  }).replaceAll('<', '\\u003c');

  const html = `<!doctype html>
<html lang="${lang}" dir="${t('ltr', 'rtl')}" data-fixed-locale="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>${escape(name)} · ${escape(author)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${origin + base}">
  <link rel="alternate" hreflang="fa" href="${origin + base}fa/">
  <link rel="alternate" hreflang="x-default" href="${origin + base}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escape(name)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${origin + cover}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" sizes="any" href="/concept-02/favicon/favicon.svg?v=yasin-4">
  <link rel="apple-touch-icon" sizes="180x180" href="/concept-02/favicon/favicon-light-180.png?v=yasin-4">
  <script type="application/ld+json">${schema}</script>
  <script>try { const stored = localStorage.getItem('yasin-portfolio-theme'); document.documentElement.dataset.theme = ['light', 'dark'].includes(stored) ? stored : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch {}</script>
  <link rel="stylesheet" href="/concept-02/design.css?revision=horizontal-dock">
  <link rel="stylesheet" href="/concept-02/entry-navigation.css?v=19">
  <link rel="stylesheet" href="/concept-02/route-wave.css?v=4">
  <link rel="stylesheet" href="/concept-02/avanza-store.css?v=2">
  <link rel="stylesheet" href="/kaviyan-concept/faq.css?v=question-box">
  <link rel="stylesheet" href="/concept-02/services-page.css?v=reference-motion">
  <link rel="stylesheet" href="/concept-02/mobile-glow.css?v=4">
  <link rel="stylesheet" href="/concept-02/mobile-service-editorial.css?v=1">
  <link rel="stylesheet" href="/concept-02/iphone-mockup.css?v=1">
  <link rel="stylesheet" href="/concept-02/connect-card.css?v=header-actions">
  <link rel="stylesheet" href="/concept-02/offer-card.css?v=service-card-minimal">
  <link rel="stylesheet" href="/concept-02/site-footer.css?v=text-fade">
  <link rel="stylesheet" href="/concept-02/section-tags.css?v=1">
  <style>html[data-theme=dark] body.services-active{--canvas:#1b1d21;color-scheme:dark}</style>
  <script defer src="/concept-02/shell-context.js?v=guide-locale"></script>
  <script defer src="/concept-02/route-wave.js?v=4"></script>
  <script defer src="/kaviyan-concept/faq.js?v=2"></script>
  <script defer src="/kaviyan-concept/portfolio-nav.js?v=regional-copy-217"></script>
  <script defer src="/concept-02/service-catalog.js?v=offerings-2"></script>
  <script defer src="/concept-02/service-guide-routes.js?v=1"></script>
  <script defer src="/concept-02/services-page.js?v=regional-copy-217"></script>
  <script defer src="/design-system/cloud-companions/characters.js"></script>
  <script defer src="/concept-02/companion.js?v=regional-copy-217"></script>
  <script type="module" src="/concept-02/site-footer.mjs?v=guide-links"></script>
  <script type="module" src="/concept-02/site-scroll.mjs?v=guide-mobile"></script>
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const main = document.querySelector('main');
      mountServicePage(main);
      const context = new URLSearchParams(location.search);
      if (context.get('service') === 'mobile-apps' && context.get('view') === 'plans') {
        main.querySelector('.av-plans')?.scrollIntoView({behavior: 'instant'});
      }
    }, {once: true});
  </script>
</head>
<body class="services-active" data-site-scroll-anchors>
  <a class="skip-link" href="#content">${t('Skip to content', 'رفتن به محتوای اصلی')}</a>
  <div class="page-frame"><main id="content" tabindex="-1">${article}</main></div>
  <footer class="ys-footer" data-yasin-footer></footer>
</body>
</html>
`;
  const target = new URL('.' + base + t('', 'fa/'), root);
  await mkdir(target, {recursive: true});
  await writeFile(new URL('index.html', target), html.replace(/[ \t]+$/gm, ''));
}
