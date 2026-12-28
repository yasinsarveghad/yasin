/* Only live CMS content is fetched. The existing site is the offline fallback. */
(() => {
  'use strict';
  if (window.YasinCMS) return;
  const records = new Map();
  const kinds = new Set(['products', 'services', 'pages', 'articles', 'work', 'guides']);
  const localizedText = ['title', 'summary', 'body', 'coverAlt', 'includes', 'seoTitle', 'seoDescription', 'planNotes', 'role', 'client', 'actionLabel', 'tags'];
  const pages = new Map([
    ['home', ['#tecreate-hero h1', '#tecreate-hero .te-role, #tecreate-hero .te-subtitle', '#hero-track [data-framer-name="Intro"] [data-framer-name="Body"] p']],
    ['about', ['.obsidian-about .ob-hero h1', '.obsidian-about .ob-hero-copy > p', '.obsidian-about .profile-intro p']],
    ['contact', ['#main h1', '#main .contact-hero > p, #main h1 + p']],
    ['work', ['#main h1', '#main h1 + p']],
    ['templates', ['#market-hero-title', '.market-hero > p']],
    ['journal', ['main h1', 'main h1 + p']],
    ['services', ['#av-services-hero-title', '#av-services-hero-title + p, .av-services-hero p']],
  ]);

  function language() {
    const code = window.PortfolioRegional?.language ?? document.documentElement.lang;
    if (/^zh-(tw|hk|hant)/i.test(code)) return 'zh-tw';
    if (/^zh/i.test(code)) return 'zh-cn';
    return (code || 'en').toLowerCase().split('-')[0];
  }

  function copyFor(data) {
    const code = language();
    const translation = data.localizations?.[code];
    const copy = {...data};
    if (translation) {
      for (const field of localizedText) {
        if (Object.prototype.hasOwnProperty.call(translation, field)) copy[field] = translation[field];
      }
      if (Array.isArray(data.gallery) && Array.isArray(translation.galleryAlt)) {
        copy.galleryAlt = data.gallery.map((_, index) => translation.galleryAlt[index] ?? data.galleryAlt?.[index] ?? null);
      }
    }
    if (copy.coverDecorative) copy.coverAlt = '';
    return copy;
  }

  function applyPage() {
    const fallback = location.pathname.replace(/^\/+|\/+$/g, '');
    const alias = fallback.startsWith('concept-02') ? location.hash.slice(2) : fallback;
    const route = (window.PortfolioRegional?.path ?? alias) || 'home';
    const controls = pages.get(route);
    const data = records.get('pages/' + route);
    if (!controls || !data) return;
    const page = copyFor(data);
    const visibleFields = ['title', 'summary', 'body'];
    for (const [index, selector] of controls.entries()) {
      const target = document.querySelector(selector);
      const value = page[visibleFields[index]];
      if (target && value) {
        if (target.textContent.trim() !== value) target.textContent = value;
        if (target.hasAttribute('aria-label')) target.setAttribute('aria-label', value);
      }
    }
    if (page.seoTitle) document.title = page.seoTitle;
    for (const [selector, value] of [
      ['meta[name="description"]', page.seoDescription],
      ['meta[property="og:description"]', page.seoDescription],
      ['meta[property="og:title"]', page.seoTitle],
      ['meta[property="og:image"]', page.cover],
    ]) {
      if (value) document.querySelector(selector)?.setAttribute('content', value);
    }
    if (page.cover) {
      const alt = typeof page.coverAlt === 'string' && page.coverAlt.trim();
      const existing = document.querySelector('meta[property="og:image:alt"]');
      if (!alt) existing?.remove();
      else if (existing) existing.setAttribute('content', alt);
      else if (document.querySelector('meta[property="og:image"]')) {
        const description = document.createElement('meta');
        description.setAttribute('property', 'og:image:alt');
        description.setAttribute('content', alt);
        document.head.append(description);
      }
    }
  }

  async function loadContent() {
    // Cold Worker requests can exceed the old 3-second budget. Keep the
    // static site visible and make at most one retry for transient failures.
    for (const timeout of [8000, 12000]) {
      try {
        const response = await fetch('/cms/content', {credentials: 'omit', signal: AbortSignal.timeout(timeout)});
        if (response.ok && response.headers.get('content-type')?.includes('application/json')) return await response.json();
        if (response.status < 500 && response.status !== 408 && response.status !== 429) return null;
      } catch {
        // Network errors, aborted requests and incomplete JSON can recover.
      }
    }
    return null;
  }

  const ready = loadContent()
    .then(data => {
      if (!Array.isArray(data?.items)) return;
      for (const item of data.items) {
        if (item && kinds.has(item.kind) && /^[a-z0-9][a-z0-9-]{0,62}$/.test(item.slug) && item.data && typeof item.data === 'object') {
          records.set(item.kind + '/' + item.slug, item.data);
        }
      }
      window.dispatchEvent(new Event('yasin-cms-ready'));
      applyPage();
    }).catch(() => {});

  window.YasinCMS = Object.freeze({
    ready,
    list(kind) {
      const prefix = kind + '/';
      return Array.from(records).filter(([identity]) => identity.startsWith(prefix))
          .map(([identity, data]) => ({...copyFor(data), slug: identity.slice(prefix.length)}));
    },
    document(kind, slug) {
      const data = records.get(kind + '/' + slug);
      return data ? copyFor(data) : null;
    },
  });
  window.addEventListener('portfolio-route-change', applyPage);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyPage, {once:true});
})();
