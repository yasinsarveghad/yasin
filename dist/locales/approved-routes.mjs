import {localePaths} from './locale-paths.mjs?v=1';

const approvedLanguages = new Map([['en-us', 'en'], ['fa-ir', 'fa']]);
const shellPages = new Set(['', 'about', 'contact', 'work']);
const homeAnchors = new Set(['#product', '#faq']);
const catalogCategories = new Map([['0', 'e-commerce'], ['1', 'service'], ['2', 'saas']]);
const checkoutSetup = new Map([['template', 'self'], ['branding', 'brand']]);
const checkoutStages = new Set(['#brand', '#self', '#review', '#payment']);

export function approvedRoute(code, path, search = '', hash = '') {
  const language = typeof code === 'string' && approvedLanguages.get(code.toLowerCase());
  if (!language || typeof path !== 'string') return undefined;
  const route = path.replace(/^\/+|\/+$/g, '');
  if (!localePaths.has(route) || route === 'guides') return undefined;

  const params = new URLSearchParams(search);
  params.set('lang', language);
  const section = route.split('/')[0];
  let anchor = typeof hash === 'string' && hash ? (hash.startsWith('#') ? hash : '#' + hash) : '';
  if (shellPages.has(route) || section === 'services') {
    if (route || !homeAnchors.has(anchor)) anchor = '#/' + (route || 'home');
    return '/concept-02/?' + params + anchor;
  }

  if (route === 'templates') {
    const category = catalogCategories.get(params.get('category'));
    if (category) params.set('category', category);
    if (anchor === '#catalog') anchor = '#market-catalog';
  }
  if (route.endsWith('/checkout')) {
    const setup = checkoutSetup.get(params.get('setup'));
    if (setup) params.set('setup', setup);
    if (!checkoutStages.has(anchor)) anchor = '';
  }
  if (section === 'guides' && /^#section-\d+$/.test(anchor)) anchor = '';
  const persianGuide = section === 'guides' && language === 'fa' ? 'fa/' : '';
  return '/' + route + '/' + persianGuide + '?' + params + anchor;
}
