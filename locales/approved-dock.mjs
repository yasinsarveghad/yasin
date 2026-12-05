import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {routeFor} from './markets.mjs';

const originalSymbols = readFileSync(new URL('../concept-02/symbols.js', import.meta.url), 'utf8');
const paths = runInNewContext(originalSymbols + '\n;symbolPaths');
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));

const destinations = [
  ['home', ''],
  ['work', 'work'],
  ['store', 'templates'],
  ['about', 'about'],
];

const controls = {
  en: ['Site navigation', 'More'],
  es: ['Navegación del sitio', 'Más'],
  de: ['Seitennavigation', 'Mehr'],
  fa: ['ناوبری سایت', 'بیشتر'],
  ar: ['التنقل في الموقع', 'المزيد'],
  'zh-cn': ['网站导航', '更多'],
  'zh-tw': ['網站導覽', '更多'],
};

function item(name, label, selected) {
  return [
    selected ? '<span class="approved-dock-lens" aria-hidden="true"></span>' : '',
    icon(name),
    `<span class="approved-dock-label" aria-hidden="true">${escape(label)}</span>`,
  ].join('');
}

export function renderApprovedDock(region, ui, path) {
  const [navigation, more] = controls[region.language];
  const section = path.split('/')[0];
  const isMore = !destinations.some(([, target]) => target === section);
  const links = destinations.map(([name, target]) => {
    const current = target === section;
    const label = ui[name];
    return `<a class="approved-dock-item" href="${escape(routeFor(region, target))}"
      aria-label="${escape(label)}"${current ? ' aria-current="page"' : ''}>${item(name, label, current)}</a>`;
  });
  return `<nav class="approved-dock" data-approved-dock aria-label="${navigation}" hidden inert>${links.join('')}
    <button type="button" class="approved-dock-item" data-menu-trigger aria-haspopup="dialog"
      aria-expanded="false" aria-label="${more}"${isMore ? ' data-current' : ''} hidden>${item('more', more, isMore)}</button>
  </nav>`;
}
