import {markets, routeFor} from './markets.mjs';
import {siteOrigin as origin} from '../scripts/site-origin.mjs';
export {origin};

const languageDefaults = ['en-US', 'fa-IR', 'es-ES', 'de-DE', 'zh-CN', 'zh-TW', 'ar-AE'];
const defaults = markets.filter(market => languageDefaults.includes(market.code));

export function editorialCanonical(market, path, legacyPath) {
  if (legacyPath && market.language === 'en') return origin + legacyPath;
  if (legacyPath?.startsWith('/guides/') && market.language === 'fa') return origin + legacyPath + 'fa/';
  const primary = defaults.find(item => item.language === market.language);
  return origin + routeFor(primary, path);
}

export function editorialAlternates(path, legacyPath) {
  const links = defaults.map(market => [market.code, editorialCanonical(market, path, legacyPath)]);
  const en = links.find(([code]) => code === 'en-US')[1];
  const fa = links.find(([code]) => code === 'fa-IR')[1];
  // Keep the generic English/Persian links on the established site. The
  // legacy language switch uses these to navigate between published articles.
  links.push(['en', en], ['fa', fa], ['x-default', en]);
  return links;
}

export function regionalAlternates(path) {
  const links = markets.map(market => [market.code, origin + routeFor(market, path)]);
  const defaultPath = path === '' || path === 'templates' ? '/' + (path ? path + '/' : '') : routeFor('en-US', path);
  links.push(['x-default', origin + defaultPath]);
  return links;
}

export const alternateTags = links => links.map(([language, href]) =>
  `<link rel="alternate" hreflang="${language}" href="${href}">`).join('\n');

// Match only the first pathname component. Regional /en-us/journal/ entries
// belong to the localization build, even if the legacy Journal is rebuilt.
export function removeSitemapSection(xml, section) {
  return xml.replace(/^  <url><loc>([^<]+)<\/loc>(?:<lastmod>[^<]+<\/lastmod>)?<\/url>\r?\n/gm,
    (entry, href) => new URL(href).pathname.startsWith('/' + section + '/') ? '' : entry);
}
