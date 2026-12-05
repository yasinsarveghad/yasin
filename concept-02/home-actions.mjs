import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';

const regional = window.PortfolioRegional;
const portfolio = route => regional?.href(route) ?? '/concept-02/#/' + route;
const journal = regional?.href('journal') ?? '/journal/';
const store = regional?.href('templates') ?? '/templates/';
const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const icons = {
  services: icon('M5 7h14v12H5zM9 7V5h6v2M5 12h14m-8 0v2h2v-2'),
  work: icon('M3.5 7a2 2 0 0 1 2-2h4l1.8 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2Z'),
  journal: icon('M12 6v14M12 6C9 4 6 4 3.5 5v13C6 17 9 17 12 20c3-3 6-3 8.5-2V5C18 4 15 4 12 6Z'),
  store: icon('M4 8h16l1 12H3L4 8Zm4 0V6a4 4 0 0 1 8 0v2'),
  about: icon('M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 7a6 6 0 0 1 12 0'),
};
const actions = {
  './about': ['About Yasin', 'دربارهٔ یاسین', portfolio('about'), 'about'],
  './services': ['Explore services', 'مشاهدهٔ خدمات', portfolio('services'), 'services'],
  './projects': ['View selected work', 'مشاهدهٔ نمونه‌کارها', portfolio('work'), 'work'],
  './gallery': ['Explore the portfolio', 'مشاهدهٔ پرتفولیو', portfolio('work'), 'work'],
  './blog': ['Explore the journal', 'مشاهدهٔ مجله', journal, 'journal'],
  './pricing': ['Explore the store', 'مشاهدهٔ فروشگاه', store, 'store'],
};
const approvedActions = new Map(Object.entries(actions).map(([key, spec]) => [new URL(spec[2], location.href).pathname, key]));
const legacySelector = 'a.framer-COTOK';
const main = document.getElementById('main');
const replacements = new Map();
let scheduled = false;

function actionFor(legacy) {
  const currentHref = legacy.dataset.homeDestination ?? legacy.getAttribute('href');
  if (legacy.dataset.homeAction === 'note') {
    return currentHref === '/journal/' || currentHref === journal
      ? ['Explore the journal', 'مشاهدهٔ مجله', currentHref, 'journal']
      : ['Read the article', 'خواندن یادداشت', currentHref, 'journal'];
  }
  let href = currentHref?.replace(/^(?:\.\.?\/)+|^\//, './');
  if (regional && currentHref?.startsWith('/')) {
    const pathname = new URL(currentHref, location.href).pathname;
    if (pathname === new URL(portfolio('contact'), location.href).pathname) href = './contact';
    else if (pathname === new URL(portfolio('work'), location.href).pathname) href = legacy.closest('#projects') ? './projects' : './gallery';
    else href = approvedActions.get(pathname) ?? href;
  }
  if (href?.startsWith('mailto:')) {
    return legacy.closest('section[data-framer-name="FAQ"]')
      ? ['Contact support', 'تماس با پشتیبانی', portfolio('contact')]
      : ['Discuss your project', 'گفت‌وگو دربارهٔ پروژه', portfolio('contact')];
  }
  if (href === './contact' && legacy.closest('#pricing')) return actions['./pricing'];
  if (href === './contact') return ['Get in touch', 'در تماس باشیم', portfolio('contact')];
  return actions[href];
}

function syncActions() {
  scheduled = false;
  const persian = (window.PortfolioLanguage?.current ?? document.documentElement.lang) === 'fa';
  for (const [slot, state] of replacements) {
    if (slot.isConnected) continue;
    state.dispose?.();
    replacements.delete(slot);
  }
  for (const legacy of main.querySelectorAll(legacySelector)) {
    const spec = actionFor(legacy);
    if (!spec) continue;
    legacy.dataset.homeReplaced = '';
    const [en, fa, href, symbol] = spec;
    const label = regional?.t?.(en, fa) ?? (persian ? fa : en);
    const slot = legacy.parentElement;
    let state = replacements.get(slot);
    if (!state) {
      const action = document.createElement('a');
      action.dataset.homeAction = symbol ? 'explore' : 'connect';
      action.className = symbol
        ? 'home-action entry-store market-glass-surface'
        : 'home-action entry-contact entry-contact--standalone';
      action.href = href;
      if (symbol) action.innerHTML = glassActionContent(label, icons[symbol]);
      else action.textContent = label;
      legacy.before(action);
      state = {action, label, labelNode: symbol ? action.lastElementChild : action};
      replacements.set(slot, state);
      if (symbol) mountGlassAction(action).then(dispose => {
        if (action.isConnected) state.dispose = dispose;
        else dispose?.();
      }).catch(() => {});
    } else {
      if (!state.action.isConnected) legacy.before(state.action);
      if (state.action.getAttribute('href') !== href) state.action.href = href;
      if (state.label !== label) {
        state.labelNode.textContent = label;
        state.label = label;
      }
    }
  }
}

function scheduleSync() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(syncActions);
}

function mount() {
  syncActions();
  new MutationObserver(records => {
    if (records.some(({target, addedNodes, removedNodes, type}) =>
      type === 'attributes' ? target.matches(legacySelector) : [...addedNodes, ...removedNodes].some(node =>
        node.nodeType === Node.ELEMENT_NODE && (node.matches(legacySelector) || node.querySelector(legacySelector))))) scheduleSync();
  }).observe(main, {childList: true, subtree: true, attributes: true, attributeFilter: ['href']});
  new MutationObserver(scheduleSync).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
}

if (main) {
  if (performance.getEntriesByName('framer-hydration-effects-end').length) mount();
  else {
    const observer = new PerformanceObserver(entries => {
      if (!entries.getEntriesByName('framer-hydration-effects-end').length) return;
      observer.disconnect();
      mount();
    });
    observer.observe({type: 'mark', buffered: true});
  }
}
