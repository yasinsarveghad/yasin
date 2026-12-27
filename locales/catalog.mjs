import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {projects} from '../work/projects.mjs';

const read = file => readFile(new URL('../' + file, import.meta.url), 'utf8');
const [source, store, guideRoutes] = await Promise.all([
  read('concept-02/service-catalog.js'),
  read('concept-02/store.js'),
  read('concept-02/service-guide-routes.js'),
]);
const serviceCatalog = runInNewContext(source + '\nserviceCatalog');
const serviceGuideRoutes = runInNewContext(guideRoutes + '\nserviceGuideRoutes');
const storeContext = {
  window: {},
  location: {pathname: '/templates/'},
  document: {documentElement: {lang: 'en'}},
};
runInNewContext(store, storeContext);

export const image = name => '/concept-02/work-assets/artwork/' + name + '.webp';
export const portrait = '/sidefolio/dist/assets/yasin-sarveghad.webp';
export const logo = '/concept-02/favicon/favicon.svg?v=yasin-4';
export const mailbox = 'connect@helloyasin.com';
export const categories = ['E-Commerce', 'Service', 'SaaS'];
export const products = storeContext.window.PortfolioStore.catalog;
export const productFrames = storeContext.window.PortfolioStore.productFrames;

const guideArtwork = {
  websites: 'web-hero',
  'interface-design': 'web-platform',
  'ai-systems': 'ai-platform',
  dashboards: 'ys-platform',
  software: 'ys-hero',
  'mobile-apps': 'ai-hero',
  motion: 'strategy-hero',
  automation: 'automation-hero',
  'technical-support': 'integrations-hero',
};

const relatedServices = {
  websites: ['interface-design', 'automation', 'technical-support'],
  'interface-design': ['websites', 'motion', 'mobile-apps'],
  'ai-systems': ['automation', 'software', 'dashboards'],
  dashboards: ['automation', 'software', 'ai-systems'],
  software: ['dashboards', 'mobile-apps', 'automation'],
  'mobile-apps': ['interface-design', 'software', 'motion'],
  motion: ['interface-design', 'websites', 'mobile-apps'],
  automation: ['ai-systems', 'dashboards', 'software'],
  'technical-support': ['websites', 'software', 'automation'],
};

export const services = serviceCatalog.map(([id]) => ({
  id,
  guide: serviceGuideRoutes[id].split('/')[2],
  image: '/concept-02/service-artwork/' + id + '.webp',
  guideImage: image(guideArtwork[id]),
  related: relatedServices[id],
}));

export const work = projects.map(({id, slug}) => ({
  id,
  slug,
  image: '/concept-02/work-assets/cases/' + id + '-hero.webp',
  views: ['platform', 'tool'].map(view => '/concept-02/work-assets/cases/' + id + '-' + view + '.webp'),
}));

export const posts = [
  ['start-with-the-process', 'ai-human-review', 'ai-systems'],
  ['connect-with-intention', 'workflow-handoff', 'automation'],
  ['make-the-next-step-clear', 'interface-next-step', 'interface-design'],
].map(([slug, art, topic]) => ({slug, image: "/journal/assets/" + art + ".webp", topic}));
