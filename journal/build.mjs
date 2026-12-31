import {glassActionContent} from '../concept-02/glass-action.mjs';
import {journalCoverVariants, journalCoverSizes} from './cover-art.mjs';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';

import {alternateTags, editorialAlternates, origin, removeSitemapSection} from '../locales/seo.mjs';
const author = 'Yasin Sarveghad';
const portrait = '/sidefolio/dist/assets/yasin-sarveghad.webp';
const posts = [
  {
    slug: 'start-with-the-process', category: 'AI systems', image: 'ai-human-review', alt: 'Three cloud characters review a workflow diagram with approval and rejection branches.',
    title: 'Start with the process.',
    summary: 'A useful AI system begins with a defined need: what should improve, who will use it, and where human judgment belongs.',
    sections: [
      ['Observe the work first', 'Pick a recurring task and trace a recent example from start to finish. Identify the information people collect, the decisions they make and the system where the outcome gets recorded. Pay particular attention to the exceptions that take longer than the routine cases.'],
      ['Decide where a person steps in', 'Make a list of decisions that can be reversed and decisions that have lasting consequences. A draft can be easy to revise. A decision that affects a customer may need explicit review. Give the reviewer the source material and a clear way to correct the recommendation.'],
      ['Measure the whole workflow', 'Run a pilot against recent examples and compare the time and correction rate to the existing process. Include the effort spent reviewing and fixing outputs. Use the results to decide which cases to automate next.'],
    ],
  },
  {
    slug: 'connect-with-intention', category: 'Automation', image: 'workflow-handoff', alt: 'Two cloud characters connect workflow modules with circular arrows and a confirmation checkmark.',
    title: 'Connect with intention.',
    summary: 'Mapping inputs, handoffs, and exceptions helps turn a collection of tools into a coherent workflow.',
    sections: [
      ['Name the source and the destination', 'Write down what starts the workflow and which system should hold its final result. For each handoff, specify the fields the next step needs and who owns incomplete or conflicting information.'],
      ['Make retries safe', 'Give each job a stable identifier. Before creating a record, use that identifier to check whether the same job has already completed. Keep enough context with failures that an operator can fix the cause and rerun the affected step.'],
      ['Test the cases people actually see', 'Try an incomplete submission, a repeated event and a temporary outage. A useful workflow tells the operator what happened, whether any writes completed and where to resume.'],
    ],
  },
  {
    slug: 'make-the-next-step-clear', category: 'Interface design', image: 'interface-next-step', alt: 'An orange cloud character points to a blue arrow button on a web interface.',
    title: 'Make the next step clear.',
    summary: 'A website should help people understand the offer and take a useful next step. Design and automation should support that journey.',
    sections: [
      ['Start with the reader’s question', 'Decide what a visitor should understand after the first screen. Put the offer in the heading and use the supporting copy to explain who it serves. Choose an image that adds evidence or context.'],
      ['Make the action specific', 'Name the next step using the outcome the visitor can expect. If it opens a project brief, say so. Keep the action near the information that helps the visitor decide whether to take it.'],
      ['Follow through after the click', 'Show what happened after the visitor submits information. Preserve entered details if something fails, give people a clear recovery path and test the flow with a keyboard and on a narrow screen.'],
    ],
  },
];

const journal = '/journal/';
const archive = journal + 'all-posts/';
const pathFor = post => journal + post.slug + '/';
const imageFor = post => '/journal/assets/' + post.image + '.webp';
const timeFor = post => Math.ceil((post.summary + ' ' + post.sections.flat().join(' ')).split(/\s+/).length / 200) + ' min read';
const escape = value => value.replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
const categoryKey = category => category.toLowerCase().replaceAll(' ', '-');
const categoryPath = category => journal + 'topics/' + categoryKey(category) + '/';
const topics = posts.map(post => post.category);
const description = 'Field notes on AI systems, automation and digital design by Yasin Sarveghad.';

function cover(post, {eager = false, alt = post.alt, mode = 'card'} = {}) {
  const image = journalCoverVariants(imageFor(post));
  return `<div class="journal-cover" data-ys-cover><img src="${image.src}" srcset="${image.srcset}" sizes="${journalCoverSizes[mode]}" width="${image.width}" height="${image.height}" alt="${escape(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
}

function byline(post, article = false) {
  return `<div class="journal-byline"><div><img src="${portrait}" alt="" width="38" height="38" loading="lazy"><span><small>Written by</small>${author}</span></div>${article ? `<span><small>Read time</small>${timeFor(post)}</span>` : '<span aria-hidden="true">↗</span>'}</div>`;
}

function card(post, featured = false) {
  return `<article class="journal-card${featured ? ' journal-featured' : ''}" data-cms-slug="${post.slug}" data-cms-category="${categoryKey(post.category)}" ${featured ? 'data-enter style="--step:3"' : 'data-reveal'}>
    <a href="${pathFor(post)}">
      ${featured ? '' : cover(post)}
      <div class="journal-card-copy"><div class="journal-tags">${featured ? '<span>Featured</span>' : ''}<span data-cms-category-label>${post.category}</span><small>${timeFor(post)}</small></div>
      <h${featured ? 2 : 3}>${post.title}</h${featured ? 2 : 3}><p>${escape(post.summary)}</p>${byline(post)}</div>
      ${featured ? cover(post, {eager: true, mode: 'featured'}) : ''}
    </a></article>`;
}

function section(title, copy, content, action = '') {
  return `<section class="journal-section"><div class="journal-section-heading" data-reveal><h2>${title}</h2><div><p>${copy}</p>${action}</div></div>${content}</section>`;
}

const grid = entries => `<div class="journal-grid" data-cms-grid>${entries.map(post => card(post)).join('')}</div>`;
const archiveIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h11"/></svg>';
const backIcon = '<svg class="journal-back-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14"/></svg>';
const explore = `<a class="entry-store market-glass-surface journal-action" href="${archive}">${glassActionContent('Explore all posts', archiveIcon)}</a>`;
const secondary = (href, label, attributes = '', icon = '') => `<a class="entry-contact entry-contact--standalone journal-action" href="${href}"${attributes}>${icon}<span>${escape(label)}</span></a>`;
const about = secondary('/about/?lang=en', 'Meet Yasin');
const topicLinks = `<nav class="journal-topics" aria-label="Journal topics">${secondary(archive, 'All posts')}${topics.map(topic => secondary(categoryPath(topic), topic, ` data-cms-category="${categoryKey(topic)}"`)).join('')}</nav>`;

function page(path, title, summary, content, post) {
  const url = origin + path;
  const image = origin + imageFor(post ?? posts[0]);
  const schema = post ? {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title,
    description: post.summary, image, url, mainEntityOfPage: url, inLanguage: 'en',
    author: {'@type': 'Person', name: author, url: origin + '/en-us/about/'},
  } : {'@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: summary, url, inLanguage: 'en'};
  mkdirSync('.' + path, {recursive: true});
  writeFileSync('.' + path + 'index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escape(title)} · ${author}</title>
<meta name="description" content="${escape(summary)}">
<link rel="canonical" href="${url}">
${alternateTags(editorialAlternates(path.slice(1, -1), path))}
<meta property="og:type" content="${post ? 'article' : 'website'}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(summary)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${escape((post ?? posts[0]).alt)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<link rel="icon" type="image/svg+xml" sizes="any" href="/concept-02/favicon/favicon.svg?v=yasin-4"><link rel="apple-touch-icon" sizes="180x180" href="/concept-02/favicon/favicon-light-180.png?v=yasin-4">
<script>try{const saved=localStorage.getItem('yasin-portfolio-theme');document.documentElement.dataset.theme=saved|| (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');const lang=new URL(location.href).searchParams.get('lang');if(lang==='fa'||lang==='en')localStorage.setItem('yasin-portfolio-language',lang);document.documentElement.lang=localStorage.getItem('yasin-portfolio-language')==='fa'?'fa':'en'}catch{}</script>
<link rel="stylesheet" href="/sidefolio/dist/fonts.css">
<link rel="stylesheet" href="/concept-02/entry-navigation.css?v=21">
<link rel="stylesheet" href="/journal/journal.css?v=${path===journal?'journal-topics-57':'journal-actions-1'}">
<link rel="stylesheet" href="/concept-02/route-wave.css?v=4">
<link rel="stylesheet" href="/concept-02/site-footer.css?v=text-fade">
<script defer src="/concept-02/route-wave.js?v=4"></script>
<script defer src="/concept-02/shell-context.js"></script>
<script defer src="/kaviyan-concept/portfolio-nav.js?v=mobile-ready-222"></script>
<script defer src="/concept-02/cms-public.js?v=media-alt-1"></script>
${post ? '' : '<script type="module" src="/concept-02/cms-editorial.js?v='+(path===journal?'journal-topics-57':'media-alt-1')+'"></script>\n'}<script type="module" src="/journal/journal.mjs?v=${path===journal?'journal-topics-57':'journal-actions-1'}"></script>
<script type="module" src="/concept-02/site-footer.mjs?v=portfolio-routes-219"></script>
</head>
<body class="journal-page${path===journal?' journal-home':''}">
<a class="journal-skip" href="#journal-main">Skip to content</a>
<main id="journal-main" class="journal-main" lang="en" dir="ltr"${post ? '' : ' data-cms-library="articles"'}${path.startsWith(journal + 'topics/') ? ` data-cms-topic="${path.split('/').at(-2)}"` : ''}>
${content}
</main>
<footer class="ys-footer" data-yasin-footer></footer>
</body>
</html>
`);
}

page(journal, 'Journal', description, `
  <header class="journal-hero">
    <span class="journal-badge" data-enter><img src="/concept-02/favicon/favicon.svg" width="18" height="18" alt=""> Yasin’s Journal</span>
    <h1 aria-label="Think clearly. Build deliberately."><span data-enter style="--step:1">Think clearly.</span><span data-enter style="--step:2">Build deliberately.</span></h1>
    <p data-enter style="--step:3">${description}</p>
  </header>
  ${card(posts[0], true)}
  ${section('Latest notes.<br>Ideas in practice.', 'Practical ways to design better interfaces, connect tools and decide where AI can help.', grid(posts), explore)}
  ${section('Explore by topic.', 'Find notes by the kind of work you’re doing.', topicLinks)}
  <section class="journal-editorial" data-reveal><span>About this journal</span><h2>Good systems start with a clear understanding of the work.</h2>${about}</section>
`);

const topicSummaries = {
  'AI systems': 'Notes on designing AI assistants around a defined job, reliable source material and clear points for human review.',
  'Automation': 'Practical notes on connecting tools, mapping handoffs and building workflow automations that recover when something goes wrong.',
  'Interface design': 'Notes on website and product interface design, from choosing the next action to checking how people complete it.',
};
for (const [path, heading, entries, summary] of [
  [archive, 'All posts', posts, 'Browse the full journal archive on AI assistants, workflow automation and digital product design.'],
  ...topics.map(topic => [categoryPath(topic), topic, posts.filter(post => post.category === topic), topicSummaries[topic]]),
]) {
  page(path, heading, summary, `<header class="journal-hero journal-archive">
    ${secondary(journal, 'Journal', ' data-enter', backIcon)}<h1 data-enter style="--step:1">${heading}</h1>
    <p data-enter style="--step:2">${summary}</p>${topicLinks}</header><section class="journal-section"><h2 class="journal-visually-hidden">Posts</h2>${grid(entries)}</section>`);
}

for (const post of posts) {
  page(pathFor(post), post.title, post.summary, `<article class="journal-post">
    <header class="journal-post-intro">
      <nav class="journal-breadcrumb" aria-label="Breadcrumb" data-enter><a href="${journal}">Journal</a> <span aria-hidden="true">/</span> <a href="${categoryPath(post.category)}">${post.category}</a></nav>
      <h1 data-enter style="--step:1">${post.title}</h1><p data-enter style="--step:2">${escape(post.summary)}</p>
      <div data-enter style="--step:3">${byline(post, true)}</div>
    </header>
    <figure class="journal-post-image" data-enter style="--step:3">${cover(post, {eager: true, alt: post.alt, mode: 'article'})}</figure>
    <div class="journal-prose">${post.sections.map(([heading, copy]) => `<section><h2>${heading}</h2><p>${copy}</p></section>`).join('')}</div>
  </article>${section('Keep reading.', 'More notes from the journal.', grid(posts.filter(entry => entry !== post)), explore)}`, post);
}

const sitemapPath = 'sitemap.xml';
const sitemap = existsSync(sitemapPath) ? readFileSync(sitemapPath, 'utf8') : `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${origin}/</loc></url>
  <url><loc>${origin}/templates/</loc></url>
</urlset>
`;
const otherPages = removeSitemapSection(sitemap, 'journal');
const journalEntries = [journal, archive, ...topics.map(categoryPath), ...posts.map(pathFor)]
  .map(path => `  <url><loc>${origin + path}</loc></url>`).join('\n');
writeFileSync(sitemapPath, otherPages.replace('</urlset>', journalEntries + '\n</urlset>'));
writeFileSync('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
