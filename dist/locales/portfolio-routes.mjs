import {localePaths} from './locale-paths.mjs?v=3';
import {getMarket} from './markets.mjs?v=2';

const aliases = {home: '', portfolio: 'work', store: 'templates', blog: 'journal'};
const demoEntries = new Map([
  ['concept-01', ''], ['kaviyan-concept', ''], ['work-folder-concept', 'work'], ['sidefolio/dist', 'templates'],
]);
const homeLinks = {projects: 'work', gallery: 'work', pricing: 'services', services: 'services'};
const appGuideAnchors = {
  '#app-roadmap': '#journey', '#app-platforms': '#platforms', '#app-resilience': '#booking-preview',
  '#app-release': '#launch', '#app-questions': '#questions',
};
const directServices = new Set(['services/mobile-apps', 'services/request']);

export const regionalAliasPaths = Object.keys(aliases);

export function primaryAliasPaths(knownPaths = localePaths) {
  return [...regionalAliasPaths, ...demoEntries.keys(), 'about', 'contact', 'guides', 'services', 'work',
    ...Array.from(knownPaths).filter(path => path.startsWith('services/') && !directServices.has(path))];
}

function trimRoute(path) {
  return path.replace(/^\/+|\/+$/g, '').replace(/(?:^|\/)index(?:\.html)?$/i, '');
}

function officialPath(path) {
  const [section, ...rest] = path.split('/');
  if (!Object.hasOwn(aliases, section)) return path;
  return [aliases[section], ...rest].join('/');
}

function locationRoute(path, hash, legacy, knownPaths) {
  if (!legacy || !hash) return [path, hash];
  const [route, anchor = ''] = hash.slice(1).replace(/^\//, '').match(/^([^#]*)(#[\s\S]*)?$/).slice(1);
  const candidate = officialPath(trimRoute(route));
  if (hash.startsWith('#/')) return [candidate, anchor];
  return knownPaths.has(candidate) ? [candidate, anchor] : [path, hash];
}

export function portfolioLocation(url, knownPaths = localePaths) {
  const original = trimRoute(url.pathname);
  const [section, ...rest] = original.split('/');
  const market = getMarket(section);
  const shell = section === 'concept-02' || section === 'kaviyan-concept';
  const demo = demoEntries.get(original);
  const tail = market || shell ? rest.join('/') : demo ?? original;
  const legacy = (!tail || demo !== undefined) && !market;
  let [path, anchor] = locationRoute(tail, url.hash, legacy, knownPaths);
  path = officialPath(path).replace(/^(guides\/[a-z\d-]+|services\/mobile-apps)\/fa$/, '$1');
  if (section === 'kaviyan-concept' && !knownPaths.has(path)) {
    const [homeSection] = path.split('/');
    if (Object.hasOwn(homeLinks, homeSection)) path = homeLinks[homeSection];
  }
  if (!knownPaths.has(path)) return;
  if (path === 'services/mobile-apps' && Object.hasOwn(appGuideAnchors, anchor) && knownPaths.has('guides/mobile-app-development-guide')) {
    path = 'guides/mobile-app-development-guide';
    anchor = appGuideAnchors[anchor];
  }
  return {path, anchor, market, legacy};
}

export function isPortfolioEntry(url) {
  const path = trimRoute(url.pathname);
  if (!path || path === 'concept-02') return true;
  const [prefix, tail] = path.split('/');
  if (getMarket(prefix)) return regionalAliasPaths.includes(path.slice(prefix.length + 1));
  if (prefix === 'services' && tail && !directServices.has(path)) return localePaths.has(path);
  return primaryAliasPaths().includes(path);
}

export function isLegacyOrderPreview(url, destination) {
  return Boolean(destination?.legacy && !demoEntries.has(trimRoute(url.pathname))
    && /^templates(?:\/|$)/.test(destination.path) && url.searchParams.has('order-preview'));
}
