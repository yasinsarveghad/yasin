const sections = [
  ['articles', 'journal', 'Journal', 'مجله'],
  ['work', 'work', 'Work', 'نمونه‌کارها'],
  ['guides', 'guides', 'Guide', 'راهنما'],
];
const reserved = new Set(['admin', 'index', 'product', 'request', 'checkout', 'all-posts', 'fa', 'topics']);
const slugPattern = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const text = value => typeof value === 'string' ? value.trim() : '';
const normalize = value => text(value).normalize('NFKD').toLowerCase()
  .replace(/[\p{Mark}\u0640\u200c\u200d]/gu, '')
  .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک');

export function editorialSearchIndex(cms, localize) {
  const entries = new Map();
  for (const [kind, section, label, persianLabel] of sections) {
    const records = cms?.list?.(kind);
    if (!Array.isArray(records)) continue;
    const category = localize(label, persianLabel);
    for (const record of records) {
      const {slug} = record ?? {};
      if (typeof slug !== 'string' || !slugPattern.test(slug) || reserved.has(slug)
          || record.enabled === false || record.status === 'draft' || record.published === false) continue;
      const title = text(record.title);
      if (!title) continue;
      const tags = Array.isArray(record.tags) ? record.tags.filter(tag => typeof tag === 'string') : [];
      const path = section + '/' + slug;
      const searchable = normalize([title, record.summary, record.category, label, category, slug.replaceAll('-', ' '), ...tags]
        .filter(value => typeof value === 'string').join(' '));
      entries.set(path, {path, title, category, searchable});
    }
  }
  return [...entries.values()];
}

export function editorialHref(path, regional, language, search) {
  if (regional?.href) return regional.href(path);
  const requested = new URLSearchParams(search).get('lang');
  const code = requested === 'en' || requested === 'fa' ? requested : language === 'fa' ? 'fa' : '';
  const persianGuide = code === 'fa' && path.startsWith('guides/') ? 'fa/' : '';
  return '/' + path + '/' + persianGuide + (code ? '?lang=' + code : '');
}

export function mountEditorialSearch(panel) {
  const view = panel.ownerDocument.defaultView;
  const document = panel.ownerDocument;
  const input = panel.querySelector('#search-input');
  const results = panel.querySelector('#search-results');
  const regional = view.PortfolioRegional;
  const language = () => document.documentElement.lang.split('-')[0];
  const localize = (source, persian = source) => regional?.t?.(source, persian)
    ?? (language() === 'fa' ? persian : source);
  let entries = [];
  let lastLanguage;

  function index() {
    entries = editorialSearchIndex(view.YasinCMS, localize);
    lastLanguage = language();
  }

  function render(query = input.value) {
    if (lastLanguage !== language()) index();
    const needle = normalize(query);
    const existing = new Map([...results.querySelectorAll('[data-editorial-search]')]
      .map(link => [link.dataset.editorialSearch, link]));
    for (const entry of entries) {
      if (!entry.searchable.includes(needle)) continue;
      const current = existing.get(entry.path);
      existing.delete(entry.path);
      const link = current ?? document.createElement('a');
      if (!current) {
        const title = document.createElement('span');
        title.dir = 'auto';
        link.append(title, document.createElement('small'));
        link.dataset.editorialSearch = entry.path;
        results.append(link);
      }
      link.href = editorialHref(entry.path, regional, language(), view.location.search);
      if (link.firstElementChild.textContent !== entry.title) link.firstElementChild.textContent = entry.title;
      const category = entry.category + ' ↗';
      if (link.lastElementChild.textContent !== category) link.lastElementChild.textContent = category;
    }
    for (const link of existing.values()) {
      if (link.getRootNode().activeElement === link) input.focus({preventScroll:true});
      link.remove();
    }
    const empty = results.querySelector('button[disabled]');
    if (results.querySelector('button:not(:disabled), a[href]')) empty?.remove();
    else if (!empty) {
      const fallback = document.createElement('button');
      fallback.disabled = true;
      fallback.textContent = localize('No results. Try “template” or “about”.',
        'نتیجه‌ای پیدا نشد. «قالب» یا «درباره» را امتحان کنید.');
      results.append(fallback);
    }
  }

  index();
  if (panel.open && entries.length) render();
  view.addEventListener('yasin-cms-ready', () => {
    index();
    if (panel.open) render();
  });
  if (!view.YasinCMS) {
    import('/concept-02/cms-public.js?v=media-alt-1').then(() => view.YasinCMS?.ready).then(() => {
      index();
      if (panel.open) render();
    }).catch(() => {});
  }
  return render;
}
