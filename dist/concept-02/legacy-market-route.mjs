import {localePaths} from '../locales/locale-paths.mjs?v=3';
import {directoryPath} from '../locales/markets.mjs?v=2';

const namedRoutes = new Map([
  ['work', 'work'],
  ['services', 'services'],
  ['store', 'templates'],
  ['about', 'about'],
  ['blog', 'journal'],
  ['contact', 'contact'],
]);

const staticSections = new Set(['services', 'guides', 'templates', 'work', 'journal']);
const slugPattern = /^[a-z0-9-]+$/;
const sectionAnchor = /^[a-z][\w-]{0,100}$/i;
const planNames = new Set(['essential', 'professional', 'custom']);
const serviceCategories = new Set(['all', 'design', 'systems', 'product']);
const storeCategories = new Set(['service', 'saas', 'e-commerce', 'free', '0', '1', '2']);
const checkoutSetups = new Set(['brand', 'self', 'template', 'branding']);
const campaignFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content'];

export function legacyRegionalRoute({pathname, hash}, activeRoute = '') {
  const [section, slug = '', child] = pathname.split('/').filter(Boolean);
  if (staticSections.has(section)) {
    if (section === 'journal' && slug === 'topics' && slugPattern.test(child ?? '')) return 'journal/topics/' + child;
    if (section === 'templates' && slugPattern.test(slug) && child === 'checkout') return 'templates/' + slug + '/checkout';
    return slugPattern.test(slug) ? section + '/' + slug : section;
  }
  if (!section || section === 'concept-02' || section === 'kaviyan-concept') {
    const [route, detail = ''] = (hash.startsWith('#/') ? hash.slice(2) : activeRoute).split('/');
    const translated = namedRoutes.get(route) ?? '';
    if (['services', 'store', 'work'].includes(route) && slugPattern.test(detail)) {
      return translated + '/' + detail;
    }
    return translated;
  }
  return '';
}

function availableRegionalRoute(location, activeRoute) {
  const route = legacyRegionalRoute(location, activeRoute);
  return localePaths.has(route) ? route : route.split('/')[0];
}

function forwardRequest(route, current, target) {
  const request = route === 'contact' || route === 'services/request';
  const service = current.get('service');
  const validService = service && (localePaths.has('services/' + service) || (request && service === 'consulting'));
  const matchingService = validService && route === 'services/' + service;
  if (!request && !matchingService) return;
  const product = current.get('product');
  if (validService) target.set('service', service);
  if (request && localePaths.has('templates/' + product)) target.set('product', product);
  const plan = current.get('plan');
  if (planNames.has(plan)) target.set('plan', plan);
  if (route === 'contact' && current.get('intent') === 'collaboration') target.set('intent', 'collaboration');
  if (matchingService && current.get('view') === 'plans') target.set('view', 'plans');
}

function forwardTheme(current, target, fallback) {
  const theme = fallback || current.get('theme');
  if (theme === 'light' || theme === 'dark') target.set('theme', theme);
}

function forwardDirectoryState(route, current, target, fallbackTheme) {
  forwardRequest(route, current, target);
  forwardTheme(current, target, fallbackTheme);
  const category = current.get('category');
  if ((route === 'services' && serviceCategories.has(category)) || (route === 'templates' && storeCategories.has(category))) {
    target.set('category', category);
  }
  const setup = current.get('setup');
  if (route.endsWith('/checkout') && checkoutSetups.has(setup)) target.set('setup', setup);
  for (const field of campaignFields) {
    for (const value of current.getAll(field)) target.append(field, value);
  }
}

export function marketDirectoryContext(query, routes = localePaths) {
  const requested = query.get('from') ?? '';
  const known = routes.has(requested);
  const route = known ? requested : '';
  const forwarded = new URLSearchParams();
  forwardDirectoryState(route, query, forwarded);
  const fragment = query.get('anchor');
  const anchor = known && fragment && sectionAnchor.test(fragment) ? '#' + fragment : '';
  return {route, forwarded, anchor};
}

export function legacyMarketPickerURL(location, activeRoute = '', locale = 'en', fallbackTheme = '', exactPath) {
  if (exactPath === 'markets') {
    const current = new URLSearchParams(location.search);
    const {route, forwarded, anchor} = marketDirectoryContext(current);
    if (route) forwarded.set('from', route);
    if (anchor) forwarded.set('anchor', anchor.slice(1));
    forwardTheme(current, forwarded, fallbackTheme);
    return directoryPath(locale) + (forwarded.size ? '?' + forwarded : '') + '#regional-market-grid';
  }
  const params = new URLSearchParams();
  const route = exactPath ?? availableRegionalRoute(location, activeRoute);
  const current = new URLSearchParams(location.search);
  if (route) params.set('from', route);
  forwardDirectoryState(route, current, params, fallbackTheme);
  const fragment = location.hash.slice(1);
  if (sectionAnchor.test(fragment)) params.set('anchor', fragment);
  return directoryPath(locale) + (params.size ? '?' + params.toString() : '');
}

export function legacyRegionalPath(location, activeRoute = '', fallbackTheme = '') {
  const route = availableRegionalRoute(location, activeRoute);
  const current = new URLSearchParams(location.search);
  const params = new URLSearchParams();
  forwardRequest(route, current, params);
  forwardTheme(current, params, fallbackTheme);
  let anchor = '';
  if (route.startsWith('guides/') && location.hash === '#related') anchor = '#related';
  if (route === 'templates' && location.hash === '#market-catalog') anchor = '#catalog';
  return route + (params.size ? '?' + params.toString() : '') + anchor;
}

export function regionalSwitchPath(location, activeRoute = '', fallbackTheme = '', exactPath) {
  const params = new URLSearchParams(location.search);
  if (exactPath === 'markets') {
    const {route, forwarded, anchor} = marketDirectoryContext(params);
    forwardTheme(params, forwarded, fallbackTheme);
    return route + (forwarded.size ? '?' + forwarded : '') + anchor;
  }
  const route = exactPath ?? availableRegionalRoute(location, activeRoute);
  params.delete('lang');
  forwardTheme(params, params, fallbackTheme);
  const anchor = !location.hash.startsWith('#/') ? location.hash : '';
  return route + (params.size ? '?' + params.toString() : '') + anchor;
}
