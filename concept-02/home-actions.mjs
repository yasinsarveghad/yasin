import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';

const portfolio = route => '/concept-02/#/' + route;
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
  './blog': ['Explore the journal', 'مشاهدهٔ مجله', '/journal/', 'journal'],
  './blog/northfold-4x-social-cuts': ['Explore design notes', 'یادداشت‌های طراحی', '/journal/topics/interface-design/', 'journal'],
  './blog/reusable-video-editing-workflows': ['Explore automation notes', 'یادداشت‌های اتوماسیون', '/journal/topics/automation/', 'journal'],
  './blog/maison-vire-120-localized-edits': ['Explore automation notes', 'یادداشت‌های اتوماسیون', '/journal/topics/automation/', 'journal'],
  './blog/ai-video-editing-guide': ['Explore AI notes', 'یادداشت‌های هوش مصنوعی', '/journal/topics/ai-systems/', 'journal'],
  './pricing': ['Explore the store', 'مشاهدهٔ فروشگاه', '/templates/', 'store'],
};
const legacySelector = 'a.framer-COTOK';
const main = document.getElementById('main');
const replacements = new Map();
let scheduled = false;

function actionFor(legacy) {
  const href = legacy.getAttribute('href')?.replace(/^(?:\.\.?\/)+|^\//, './');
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
    legacy.dataset.homeReplaced = '';
    const spec = actionFor(legacy);
    if (!spec) continue;
    const [en, fa, href, symbol] = spec;
    const label = persian ? fa : en;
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
    if (records.some(({addedNodes, removedNodes}) => [...addedNodes, ...removedNodes].some(node =>
      node.nodeType === Node.ELEMENT_NODE && (node.matches(legacySelector) || node.querySelector(legacySelector))))) scheduleSync();
  }).observe(main, {childList: true, subtree: true});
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
