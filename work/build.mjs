import {mkdirSync, writeFileSync} from 'node:fs';
import {projects} from './projects.mjs';

import {alternateTags, editorialAlternates, origin} from '../locales/seo.mjs';
const assets = '/concept-02/work-assets/cases/';
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const lens = '<span class="wk-optical-lens" aria-hidden="true"></span>';
const url = slug => '/work/' + slug + '/';
const icon = path => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const arrow = icon('<path d="M4 12h15m-6-6 6 6-6 6"/>');
const back = icon('<path d="m10 6-6 6 6 6m-6-6h16"/>');

function projectPage(project, related, lang) {
  const fa = lang === 'fa';
  const t = (en, per) => fa ? per : en;
  const local = pair => escape(t(...pair));
  const copy = project[lang];
  const chapterHeadings = [
    t('The challenge','چالش'), t('The approach','رویکرد'), t('Verified delivery','خروجی و شواهد'),
  ];
  const chapters = copy.story;
  const metadata = [
    [t('Role','نقش'),copy.role],
    [t('Focus','تمرکز'),copy.focus],
    [t('Format','نوع خروجی'),copy.medium],
  ];
  const brief = [
    [t('Challenge','چالش'),copy.story[0]], [t('Goal','هدف'),copy.brief],
    [t('Output','خروجی'),copy.outcome],
  ];
  const highlights=copy.highlights;
  const artwork = (key, view, attrs, alt = '') => {
    const stem=assets+key+'-'+view;
    return `<img src="${stem}.webp" srcset="${stem}-480.webp 480w, ${stem}.webp 960w" sizes="(max-width:719px) 90vw, 480px" alt="${escape(alt)}" width="960" height="1200" ${attrs}>`;
  };
  return `<a class="wk-skip" href="#work-main">${t('Skip to project','رفتن به محتوای پروژه')}</a>
<main id="work-main" class="wk-main" dir="${t('ltr','rtl')}" lang="${lang}" tabindex="-1">
  <div class="wk-container wk-topline"><a class="wk-back entry-contact entry-contact--standalone" href="/work/?lang=${lang}">${back}${t('All work','همهٔ نمونه‌کارها')}</a></div>
  <section class="wk-hero wk-container" aria-labelledby="wk-title">
    <div class="wk-cover">${artwork(project.id,'hero','fetchpriority="high" decoding="async"',copy.alts[0])}</div>
    <div class="wk-intro">
      <div class="wk-pills">${[copy.kind,copy.focus].map(tag => `<span class="wk-pill">${lens}<span>${escape(tag)}</span></span>`).join('')}</div>
      <h1 id="wk-title">${escape(copy.title)}</h1>
      <p class="wk-lead">${escape(copy.intro)}</p>
    </div>
  </section>
  <dl class="wk-container wk-facts" aria-label="${t('Project facts','اطلاعات پروژه')}">
    ${metadata.map(([label,value])=>`<div data-wk-reveal="fact"><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}
  </dl>
  <section class="wk-container wk-brief wk-section" aria-labelledby="wk-brief-title">
    <div class="wk-section-head" data-wk-reveal="heading"><h2 id="wk-brief-title">${t('The brief.','صورت مسئله')}</h2>
      <p>${t('The challenge, the goal and what the work produced.','چالش، هدف و خروجی پروژه.')}</p></div>
    <div class="wk-brief-grid">${brief.map(([heading,value],i)=>`<article class="wk-brief-card" data-wk-reveal="brief">
      <span class="wk-brief-index" aria-hidden="true">${new Intl.NumberFormat(lang,{minimumIntegerDigits:2}).format(i+1)}</span>
      <h3>${heading}</h3><p>${escape(value)}</p></article>`).join('')}</div>
  </section>
  <section class="wk-container wk-highlights" aria-label="${t('Project highlights','نکات برجستهٔ پروژه')}">
    ${highlights.map(({title,description})=>`<article class="wk-highlight" data-wk-reveal="highlight">
      <h3>${escape(title)}</h3><p>${escape(description)}</p></article>`).join('')}
  </section>
  <section class="wk-container wk-gallery wk-section" id="project-views" aria-labelledby="wk-views-title">
    <div class="wk-section-head" data-wk-reveal="heading"><h2 id="wk-views-title">${t('Inside the project.','درون پروژه')}</h2>
      <p>${t('Illustrative product views and system flows.','نماهای نمونه محصول و مسیرهای سیستم.')}</p></div>
    <div class="wk-panels">
      ${[0,1,2].map((i,position) => {
        const view = ['hero','platform','tool'][i];
        return `<figure class="wk-view-panel${position === 0 ? ' wk-view-featured' : ''}" id="wk-panel-${i}" data-wk-reveal="screen">
          <a class="wk-zoom" href="${assets}${project.id}-${view}.webp" aria-label="${escape(t('Open full-size view: ','باز کردن نمای بزرگ: ') + copy.views[i])}" aria-describedby="wk-artwork-${i}">
            ${artwork(project.id,view,`id="wk-artwork-${i}" loading="lazy" decoding="async"`,copy.alts[i])}
          </a>
          <figcaption>${escape(copy.views[i])}</figcaption>
        </figure>`;
      }).join('')}
    </div>
    <p class="wk-gallery-note">${t('Narrative illustrations use synthetic or public project material and do not show confidential business records.','تصاویر روایی از داده‌های نمونه یا دارایی‌های عمومی پروژه استفاده می‌کنند و شامل داده‌های محرمانه نیستند.')}</p>
  </section>
  <section class="wk-container wk-story wk-section" id="project-story" aria-labelledby="wk-story-title">
    <div class="wk-story-side"><h2 id="wk-story-title" data-wk-reveal="heading">${t('The story.','داستان پروژه')}</h2>
      <dl><div><dt>${t('Tools &amp; methods','ابزار و روش')}</dt><dd>${escape(copy.tools)}</dd></div>
      <div><dt>${t('My role','نقش من')}</dt><dd>${escape(copy.role)}</dd></div></dl>
    </div>
    <div class="wk-chapters" data-wk-reveal="story">
      ${chapterHeadings.map((heading,i) => `<section${i===2?' class="wk-evidence"':''}><h3>${heading}</h3><p>${escape(chapters[i])}</p>${i === 1 ? `<ul class="wk-feature-grid" aria-label="${t('Project capabilities','قابلیت‌های پروژه')}">${copy.features.map(feature=>`<li>${escape(feature)}</li>`).join('')}</ul>` : ''}</section>`).join('')}
    </div>
  </section>
  <section class="wk-container wk-project-cta wk-section">
    <h2>${t('Build something with a clear purpose.','با هدف روشن چیزی بسازیم.')}</h2>
    <p>${t('Tell me about your project and the outcome you want to achieve.','درباره پروژه و نتیجه‌ای که می‌خواهید به آن برسید با من صحبت کنید.')}</p>
    <a href="/contact/">${t('Discuss your project','درباره پروژه گفتگو کنیم')}</a>
  </section>
  <nav class="wk-container wk-related wk-section" aria-label="${t('More work','نمونه‌کارهای دیگر')}">
    ${related.map((item,i) => `<a class="wk-related-card wk-${item.id}" href="${url(item.slug)}" rel="${i ? 'next' : 'prev'}" data-wk-reveal="related">
      <div class="wk-related-image">${artwork(item.id,'hero','loading="lazy" decoding="async"',item[lang].alts[0])}</div>
      <div class="wk-related-caption"><span class="wk-related-action">${lens}<span class="wk-related-action-label">${i ? t('Next project','پروژهٔ بعدی') + arrow : back + t('Previous project','پروژهٔ قبلی')}</span></span><h2>${escape(item[lang].title)}</h2></div>
    </a>`).join('')}
  </nav>
</main>`;
}

projects.forEach((project, index) => {
  const related = [-1, 1].map(offset => projects[(index + offset + projects.length) % projects.length]);
  const canonical = origin + url(project.slug);
  const title = escape(project.en.title);
  const description = escape(project.en.intro);
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} · Yasin Sarveghad</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
${alternateTags(editorialAlternates('work/' + project.slug, url(project.slug)))}
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${origin}${assets}${project.id}-hero.webp">
<link rel="icon" type="image/svg+xml" sizes="any" href="/concept-02/favicon/favicon.svg?v=yasin-4"><link rel="apple-touch-icon" sizes="180x180" href="/concept-02/favicon/favicon-light-180.png?v=yasin-4">
<link rel="stylesheet" href="/sidefolio/dist/fonts.css">
<link rel="stylesheet" href="/concept-02/glass-action.css?v=1">
<link rel="stylesheet" href="/concept-02/site-footer.css?v=text-fade">
<link rel="stylesheet" href="/work/project.css?v=case-study-v1">
<script type="module" src="/concept-02/site-scroll.mjs?v=mobile-locale-221"></script>
</head>
<body class="wk-page wk-${project.id}">
<script src="/concept-02/shell-context.js"></script>
${projectPage(project,related,'en')}
<template id="wk-persian">${projectPage(project,related,'fa')}</template>
<footer class="ys-footer" data-yasin-footer></footer>
<script defer src="/kaviyan-concept/portfolio-nav.js?v=editorial-cms-1"></script>
<script type="module" src="/work/project.mjs?v=case-study-v1"></script>
<script type="module" src="/concept-02/site-footer.mjs?v=portfolio-routes-219"></script>
</body>
</html>
`;
  const dir = new URL('./' + project.slug + '/', import.meta.url);
  mkdirSync(dir, {recursive:true});
  writeFileSync(new URL('index.html',dir), page);
});
