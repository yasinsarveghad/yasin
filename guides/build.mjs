import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {glassActionContent} from '../concept-02/glass-action.mjs';
import {websiteGuide} from './website-guide-content.mjs';
import {guideSetA} from './service-guides-a.mjs';
import {guideSetB} from './service-guides-b.mjs';
import {website} from './layouts/website.mjs';
import {interfaceDesign,dashboards} from './layouts/design.mjs';
import {aiSystems,automation} from './layouts/systems.mjs';
import {mobileApps,motion} from './layouts/experience.mjs';
import {software,technicalSupport} from './layouts/operations.mjs';
import {renderRelatedProducts} from './layouts/website-related-services.mjs';
import {renderRelatedGuides} from './layouts/related-guides-expandable.mjs';
import {alternateTags, editorialAlternates, origin, removeSitemapSection} from '../locales/seo.mjs';

const root = new URL('../', import.meta.url);
const artwork = '/concept-02/work-assets/artwork/';
const reviewed = '2026-12-02';
const guides = {websites:{slug:'modern-business-websites', ...websiteGuide}, ...guideSetA, ...guideSetB};
const catalogCode = await readFile(new URL('concept-02/service-catalog.js', root), 'utf8');
const catalog = runInNewContext(catalogCode + '\nserviceCatalog');
const storeCode = await readFile(new URL('concept-02/store.js', root), 'utf8');
const storeWindow = {};
runInNewContext(storeCode, {window:storeWindow, location:{pathname:'/templates/'}});
const products = storeWindow.PortfolioStore.catalog;
const servicesCode = await readFile(new URL('concept-02/services-page.js', root), 'utf8');
const renderQuestionBox = runInNewContext(servicesCode + '\nrenderQuestionBox');
const guidePath = (service, lang) => '/guides/' + guides[service].slug + '/' + (lang === 'fa' ? 'fa/' : '');

const designs = {
  websites: {render:website, cover:'web-hero', related:['interface-design','automation','technical-support']},
  'interface-design': {
    render:interfaceDesign, family:'design', runtime:'design-ui', style:'uiux-specline', cover:'web-platform',
    related:['websites','motion','mobile-apps'], motion:true, referenceRevision:4,
  },
  'ai-systems': {
    render:aiSystems, family:'systems', runtime:'systems-ui', style:'ai-tinycrew', extraRuntime:'ai-tinycrew-ui',
    extraStyles:['/guides/ai-promptdiff.css?v=2'], extraModules:['/guides/ai-promptdiff-ui.mjs?v=1'],
    cover:'ai-platform', related:['automation','software','dashboards'], referenceRevision:3,
  },
  dashboards: {render:dashboards, family:'design', runtime:'design-ui', style:'dashboard-arvio', extraRuntime:'dashboard-arvio-ui', referenceRevision:6, cover:'ys-platform', related:['automation','software','ai-systems']},
  software: {render:software, family:'operations', style:'software-flowlink', extraRuntime:'software-flowlink-ui', referenceRevision:6, cover:'ys-hero', related:['dashboards','mobile-apps','automation']},
  'mobile-apps': {
    render:mobileApps, family:'experience', runtime:'experience-ui', style:'mobile-guide-glow', cover:'ai-hero',
    related:['interface-design','software','motion'], motion:true, referenceRevision:5,
    extraStyles:['/concept-02/avanza-store.css?v=2', '/concept-02/mobile-glow.css?v=5', '/concept-02/iphone-mockup.css?v=1'],
    extraModules:['/guides/layouts/glow-preview.mjs?v=1'],
  },
  motion: {
    render:motion, family:'experience', runtime:'experience-ui', style:'motion-janeb', extraRuntime:'motion-janeb-ui',
    referenceRevision:3, modified:'2026-12-04', cover:'strategy-hero', related:['interface-design','websites','mobile-apps'],
  },
  automation: {
    render:automation, family:'systems', runtime:'systems-ui', style:'automation-aoutive', extraRuntime:'automation-aoutive-ui',
    referenceRevision:3, modified:'2026-12-04', cover:'automation-hero', related:['ai-systems','dashboards','software'],
  },
  'technical-support': {
    render:technicalSupport, family:'operations', style:'support-zenvix', extraRuntime:'support-zenvix-ui',
    referenceRevision:3, modified:'2026-12-04', cover:'integrations-hero', related:['websites','software','automation'],
  },
};
if (catalog.length !== Object.keys(guides).length || catalog.some(([id]) => !guides[id] || !designs[id])) {
  throw new Error('Every service needs a guide, a layout and artwork.');
}
if (new Set(Object.values(guides).map(guide => guide.slug)).size !== catalog.length) {
  throw new Error('Each guide needs a distinct URL.');
}
for (const [service, design] of Object.entries(designs)) {
  if (design.related.length !== 3 || new Set(design.related).size !== 3 ||
      design.related.some(id => !guides[id] || id === service)) {
    throw new Error(`Expected three distinct related guides for ${service}.`);
  }
}

const e = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const down = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6"/></svg>';
const play = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path data-demo-play d="m9 6 10 6-10 6Z"/><path data-demo-pause d="M9 6v12m6-12v12"/></svg>';
const image = (name, alt, attrs = '') =>
  `<img src="${artwork}${name}.webp" width="640" height="${name.endsWith('-tool') ? 640 : 800}" alt="${e(alt)}" decoding="async" ${attrs.includes('fetchpriority=') || attrs.includes('loading=') ? attrs : 'loading="lazy"' + (attrs ? ' ' + attrs : '')}>`;
const action = (label, href, attributes = '') =>
  `<a class="entry-store market-glass-surface guide-action" data-guide-glass href="${e(href)}"${attributes}>${glassActionContent(e(label),arrow)}</a>`;

const jump = (label, href) =>
  `<a class="entry-store market-glass-surface guide-action guide-action--jump" data-guide-glass href="${e(href)}">${glassActionContent(e(label),down)}</a>`;
const demoButtonContent = label => glassActionContent(`<span data-guide-demo-label>${e(label)}</span>`,play);

function page(lang, service) {
  const fa = lang === 'fa';
  const t = (en, per) => fa ? per : en;
  const d = guides[service][lang];
  const design = designs[service];
  const modified = design.modified ?? reviewed;
  const reviewDate = new Intl.DateTimeFormat(t('en-US','fa-IR'), {dateStyle:'long', calendar:'gregory', timeZone:'UTC'})
    .format(new Date(modified));
  const serviceLabel = id => catalog.find(([key]) => key === id)[fa ? 2 : 1];
  const serviceName = serviceLabel(service);
  const pageUrl = origin + guidePath(service, lang);
  const locale = '?lang=' + lang;
  const serviceUrl = service === 'mobile-apps'
    ? '/services/mobile-apps/' + t('', 'fa/')
    : '/services/' + service + '/' + locale;
  const requestUrl = '/contact/?' + new URLSearchParams({service,lang});
  const bylineName = t('Yasin Sarveghad','یاسین سروقد');
  const metaTitle = d.title + ' · ' + bylineName;
  const cover = origin + artwork + design.cover + '.webp';
  const schema = {
    '@context':'https://schema.org', '@type':'Article', headline:d.title, description:d.lead,
    image:cover, mainEntityOfPage:pageUrl, inLanguage:lang, dateModified:modified,
    author:{'@type':'Person',name:bylineName,url:origin+t('/en-us/about/', '/fa-ir/about/')},
  };
  const stylesheets = design.family
    ? ['layouts/shared.css?v=1', `layouts/${design.family}.css?v=${design.family === 'operations' ? 4 : 5}`]
    : ['website-marquee.css?v=2', 'website-tools.css?v=3'];
  const styles = [
    ...stylesheets.map(path => `/guides/${path}`),
    ...(design.extraStyles ?? []),
    ...(design.style ? [`/guides/${design.style}.css?v=${design.referenceRevision ?? 2}`] : []),
  ].map(path => `<link rel="stylesheet" href="${path}">`).join('\n');
  const script = path => `<script type="module" src="${path}"></script>`;
  const modules = design.family
    ? ['/guides/layouts/shared-ui.mjs?v=2', ...(design.runtime ? [`/guides/layouts/${design.runtime}.mjs?v=${design.runtime === 'experience-ui' ? 4 : 3}`] : [])]
    : ['/guides/website-guide.mjs?v=6', '/guides/website-marquee-ui.mjs?v=3'];
  if (design.extraRuntime) modules.push(`/guides/${design.extraRuntime}.mjs?v=${design.referenceRevision ?? 2}`);
  if (design.extraModules) modules.push(...design.extraModules);
  if (design.motion) modules.push('/concept-02/reference-motion.mjs?v=2');
  modules.push('/guides/related-guides-expandable.mjs?v=1');
  const scripts = modules.map(script).join('\n');

  const toc = items => `<nav class="layout-toc" aria-label="${t('On this page','بخش‌های راهنما')}"><details open class="guide-toc guide-lens">
    <summary>${t('On this page','بخش‌های راهنما')}<span aria-hidden="true">⌄</span></summary>
    <ul>${items.map(([id,label]) => `<li><a href="#${e(id.replace(/^#/,''))}">${e(label)}</a></li>`).join('')}</ul>
  </details></nav>`;
  const faq = () => renderQuestionBox({
    id:'questions', heading:t('Frequently asked questions','پرسش‌های متداول'),
    label:t('Questions and answers','پرسش و پاسخ'), entries:d.faq,
  });
  const related = () => renderRelatedGuides({
    ids:design.related, lang, t, e, serviceLabel, guidePath, action,
  });
  const relatedProducts = () => renderRelatedProducts(service, {products, lang, t, e});
  const cta = () => `${relatedProducts()}<section class="guide-cta layout-cta" id="request" aria-labelledby="guide-cta-title">
    <div><h2 id="guide-cta-title">${e(d.ctaHeading || t('Let’s scope your project.','محدودهٔ پروژه را مشخص کنیم.'))}</h2><p>${e(d.ctaLead)}</p></div>
    <div class="guide-cta-actions">${action(d.cta,requestUrl)}<a class="entry-contact entry-contact--standalone guide-back" href="${serviceUrl}">${t('View the service','دیدن جزئیات سرویس')}</a></div>
  </section>`;
  const byline = () => `<div class="guide-byline"><a href="/about/${locale}"><img src="/sidefolio/dist/assets/yasin-sarveghad.webp" alt="" width="32" height="32">${e(bylineName)}</a><time datetime="${modified}">${e(reviewDate)}</time></div>`;
  const ctx = {d, lang, fa, t, e, catalog, serviceName, serviceUrl, requestUrl, action, jump, demoButtonContent, image, toc, faq, related, relatedProducts, cta, byline};
  return `<!doctype html>
<html lang="${lang}" dir="${t('ltr','rtl')}" data-fixed-locale="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(metaTitle)}</title>
<meta name="description" content="${e(d.lead)}">
<link rel="canonical" href="${pageUrl}">
${alternateTags(editorialAlternates('guides/' + guides[service].slug, guidePath(service, 'en')))}
<meta property="og:type" content="article">
<meta property="og:title" content="${e(d.title)}">
<meta property="og:description" content="${e(d.lead)}">
<meta property="og:image" content="${cover}">
<meta property="og:url" content="${pageUrl}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" sizes="any" href="/concept-02/favicon/favicon.svg?v=yasin-4">
<link rel="apple-touch-icon" sizes="180x180" href="/concept-02/favicon/favicon-light-180.png?v=yasin-4">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<script>try { const theme=localStorage.getItem('yasin-portfolio-theme'); document.documentElement.dataset.theme=['light','dark'].includes(theme)?theme:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'; } catch {}</script>
<link rel="stylesheet" href="/sidefolio/dist/fonts.css">
<link rel="stylesheet" href="/concept-02/entry-navigation.css?v=21">
<link rel="stylesheet" href="/concept-02/connect-card.css?v=mobile-ready-222">
<link rel="stylesheet" href="/concept-02/route-wave.css?v=4">
<link rel="stylesheet" href="/concept-02/site-footer.css?v=text-fade">
<link rel="stylesheet" href="/guides/website-guide.css?v=7">${styles ? '\n'+styles : ''}
<link rel="stylesheet" href="/guides/website-related-services.css?v=5">
<link rel="stylesheet" href="/kaviyan-concept/faq.css?v=question-box">
<link rel="stylesheet" href="/guides/guide-materials.css?v=1">
<link rel="stylesheet" href="/concept-02/section-tags.css?v=1">
<link rel="stylesheet" href="/guides/related-guides-expandable.css?v=1">
<script defer src="/concept-02/route-wave.js?v=4"></script>
<script defer src="/concept-02/shell-context.js?v=guide-locale"></script>
<script defer src="/kaviyan-concept/portfolio-nav.js?v=mobile-ready-222"></script>
<script type="module" src="/concept-02/site-footer.mjs?v=portfolio-routes-219"></script>
<script type="module" src="/concept-02/site-scroll.mjs?v=mobile-locale-221"></script>
${scripts}
</head>
<body class="guide-page" data-site-scroll-anchors data-guide-service="${service}">
<a class="guide-skip" href="#guide-main">${t('Skip to content','رفتن به محتوای اصلی')}</a>
<main class="guide-wrap" id="guide-main" tabindex="-1">
  <article aria-labelledby="guide-title"${service==='websites'?'':' class="guide-bespoke"'}>
${design.render(ctx).trimEnd().replace(/^\n/,"")}
  </article>
</main>
<footer class="ys-footer" data-yasin-footer></footer>
</body>
</html>
`;
}

for (const [service] of catalog) {
  for (const lang of ['en','fa']) {
    const directory = new URL('.'+guidePath(service,lang),root);
    await mkdir(directory,{recursive:true});
    await writeFile(new URL('index.html',directory),page(lang,service).replace(/[ \t]+$/gm,''));
  }
}

const routes = Object.fromEntries(catalog.map(([id])=>[id,guidePath(id,'en')]));
await writeFile(new URL('concept-02/service-guide-routes.js',root),
  '// Generated by guides/build.mjs.\nconst serviceGuideRoutes = Object.freeze(' + JSON.stringify(routes,null,2) + ');\n');

const sitemapPath = new URL('sitemap.xml',root);
const sitemap = removeSitemapSection(await readFile(sitemapPath, 'utf8'), 'guides');
const entries = catalog.flatMap(([id]) => {
  const lastmod = designs[id].modified ? `<lastmod>${designs[id].modified}</lastmod>` : '';
  return ['en','fa'].map(lang => `  <url><loc>${origin+guidePath(id,lang)}</loc>${lastmod}</url>`);
}).join('\n');
await writeFile(sitemapPath,sitemap.replace('</urlset>',entries+'\n</urlset>'));
