import '../concept-02/cookie-consent.mjs?v=ys-cookie-v4';
import {getMarket, routeFor} from './markets.mjs?v=2';
import {mountOrderPreview, mountProjectBrief} from './project-brief.mjs?v=1';
import {wireLocaleChoices} from './locale-preference.mjs?v=2';
import {marketDirectoryContext} from '../concept-02/legacy-market-route.mjs?v=6';

const root = document.documentElement;
root.classList.add('js');
wireLocaleChoices(document);

function mountDialog(dialog, triggers) {
  if (!dialog?.showModal) return;
  let returnFocus;
  for (const trigger of triggers) {
    trigger.hidden = false;
    trigger.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || dialog.open) return;
      event.preventDefault();
      returnFocus = trigger;
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => returnFocus?.focus({preventScroll: true}));
}

function mountLanguagePicker(picker) {
  if (!picker) return;
  const trigger = picker.querySelector('[data-market-trigger]');
  const panel = picker.querySelector('.regional-language-options');
  const choices = [...panel.querySelectorAll('[data-locale-choice]')];
  const focusTrigger = () => trigger.focus({preventScroll: true});
  const setOpen = open => {
    picker.toggleAttribute('data-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
  };
  const modifier = event => event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

  trigger.setAttribute('role', 'button');
  trigger.addEventListener('click', event => {
    if (modifier(event)) return;
    event.preventDefault();
    setOpen(panel.inert);
  });
  trigger.addEventListener('keydown', event => {
    if (modifier(event)) return;
    if (event.key === ' ') {
      event.preventDefault();
      setOpen(panel.inert);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      choices.at(event.key === 'ArrowDown' ? 0 : -1)?.focus();
    }
  });
  picker.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.inert) return;
    event.preventDefault();
    setOpen(false);
    focusTrigger();
  });
  picker.addEventListener('focusout', event => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!picker.contains(event.target)) setOpen(false);
  });
  panel.addEventListener('click', event => {
    if (modifier(event)) return;
    const link = event.target.closest?.('a');
    if (link?.getAttribute('aria-current') === 'true' && link.href === location.href) {
      event.preventDefault();
      focusTrigger();
    }
    setOpen(false);
  });
  import('/concept-02/clear-glass.mjs?v=3').then(({mountClearGlass}) => {
    if (picker.isConnected) mountClearGlass(picker.querySelector('.regional-language-lens'));
  }).catch(() => {});
}

const marketPicker = document.querySelector('[data-market-picker]');
mountLanguagePicker(marketPicker);
mountDialog(document.querySelector('[data-menu-dialog]'), document.querySelectorAll('[data-menu-trigger]'));

const themeToggle = document.querySelector('[data-theme-toggle]');
if (themeToggle) {
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ?? (systemTheme.matches ? 'dark' : 'light')) === 'dark';
  const updateLabel = () => {
    const dark = isDark();
    themeToggle.setAttribute('aria-label', dark ? themeToggle.dataset.light : themeToggle.dataset.dark);
    themeToggle.setAttribute('aria-pressed', String(dark));
  };
  themeToggle.hidden = false;
  updateLabel();
  themeToggle.addEventListener('click', () => {
    const theme = isDark() ? 'light' : 'dark';
    root.dataset.theme = theme;
    try {localStorage.setItem('yasin-portfolio-theme', theme);} catch {}
    addContext(document.querySelectorAll(
      '[data-market-picker] a[hreflang], [data-market-directory] a[hreflang], [data-region-directory-link], [data-market-directory-crosslink]',
    ), [['theme', theme]]);
    updateLabel();
  });
  systemTheme.addEventListener('change', updateLabel);
}

const query = new URLSearchParams(location.search);
const directory = document.querySelector('[data-market-directory]');
const directoryLinks = document.querySelectorAll('[data-region-directory-link]');
const requestedTheme = query.get('theme');
const themeParameter = requestedTheme === 'light' || requestedTheme === 'dark' ? requestedTheme : '';
const suggestionLabels = {en:'Suggested', fa:'پیشنهادشده', es:'Sugerido', de:'Vorgeschlagen', ar:'مقترحة', 'zh-cn':'建议地区', 'zh-tw':'建議地區'};

function addContext(links, context) {
  for (const link of links) {
    const url = new URL(link.href);
    const replaced = new Set();
    for (const [key, value] of context) {
      if (!replaced.has(key) || value === null) url.searchParams.delete(key);
      replaced.add(key);
      if (value !== null) url.searchParams.append(key, value);
    }
    link.href = url.href;
  }
}

if (directory) {
  // Apply only routes that exist for all markets. Arbitrary paths and URLs are
  // intentionally ignored, including path traversal and external destinations.
  const routes = new Set(JSON.parse(directory.dataset.routes));
  const {route, forwarded, anchor} = marketDirectoryContext(query, routes);
  const suggested = getMarket(query.get('suggested'));
  const suffix = forwarded.size ? '?' + forwarded : '';
  const languageLinks = document.querySelectorAll('[data-market-directory] a[hreflang], [data-market-picker] a[hreflang]');
  for (const link of languageLinks) {
    const market = getMarket(link.hreflang);
    if (market) link.href = routeFor(market, route + suffix + anchor);
  }
  if (suggested) {
    const suggestion = directory.querySelector(`a[hreflang="${suggested.code}"]:not([data-quick-language])`);
    if (suggestion) {
      suggestion.dataset.suggestedMarket = '';
      const label = document.createElement('span');
      label.className = 'regional-suggestion-label';
      label.textContent = suggestionLabels[getMarket(root.dataset.market)?.language] ?? suggestionLabels.en;
      suggestion.insertBefore(label, suggestion.querySelector('small'));
    }
  }
  if (route) forwarded.set('from', route);
  if (anchor) forwarded.set('anchor', anchor.slice(1));
  if (suggested) forwarded.set('suggested', suggested.code);
  const otherLanguage = document.querySelector('[data-market-directory-crosslink]');
  if (forwarded.size) addContext(otherLanguage ? [...directoryLinks, otherLanguage] : directoryLinks, forwarded);
} else if (marketPicker) {
  // Keep selected enquiry options when changing language directly or through the directory.
  const context = new URLSearchParams();
  const localeLinks = [...marketPicker.querySelectorAll('a[hreflang]'), ...directoryLinks];
  if (themeParameter) context.set('theme', themeParameter);
  const currentForm = document.querySelector('[data-request]');
  if (currentForm) {
    mountProjectBrief();
    const serviceSelect = currentForm.elements.namedItem('service');
    const product = query.get('product');
    const products = JSON.parse(currentForm.dataset.products);
    if (serviceSelect.value) context.set('service', serviceSelect.value);
    if (product && Object.hasOwn(products, product)) context.set('product', product);
    serviceSelect.addEventListener('change', () => {
      const service = serviceSelect.value;
      const current = new URL(location.href);
      if (service) current.searchParams.set('service', service);
      else current.searchParams.delete('service');
      history.replaceState(history.state, '', current);
      addContext(localeLinks, [['service', service || null]]);
    });
  }
  if (context.size) addContext(localeLinks, context);
}

const catalog = document.querySelector('[data-catalog]');
if (catalog) {
  const filters = catalog.querySelector('.regional-filter');
  const items = Array.from(catalog.querySelectorAll('[data-catalog-item]'));
  const search = filters.querySelector('[data-search]');
  const category = filters.querySelector('[data-category]');
  const platform = filters.querySelector('[data-platform]');
  const status = catalog.querySelector('[data-catalog-status]');
  const digits = new Intl.NumberFormat(root.lang);
  const normalize = value => value.normalize('NFKD').toLocaleLowerCase(root.lang).replace(/\p{Mark}/gu, '');
  for (const [filter, key] of [[category, 'category'], [platform, 'platform']]) {
    const initial = query.get(key);
    if (Array.from(filter.options).some(option => option.value === initial)) filter.value = initial;
  }
  const index = items.map(item => [item, normalize(item.textContent)]);
  const update = () => {
    const term = normalize(search.value.trim());
    let count = 0;
    for (const [item, text] of index) {
      const match = (!category.value || category.value === item.dataset.category) &&
        (!platform.value || platform.value === item.dataset.platform) && text.includes(term);
      item.hidden = !match;
      count += Number(match);
    }
    status.textContent = count ? status.dataset.results.replace('{count}', digits.format(count)) : status.dataset.none;
  };
  filters.hidden = false;
  search.addEventListener('input', update);
  category.addEventListener('change', update);
  platform.addEventListener('change', update);
  update();
}

mountOrderPreview();
