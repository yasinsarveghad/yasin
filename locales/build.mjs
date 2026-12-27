import {createHash} from 'node:crypto';
import {access, copyFile, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import en from './content/en.mjs';
import fa from './content/fa.mjs';
import es from './content/es.mjs';
import de from './content/de.mjs';
import ar from './content/ar.mjs';
import zhCN from './content/zh-cn.mjs';
import zhTW from './content/zh-tw.mjs';
import {directoryLanguages, directoryPath, getMarket, markets, routeFor} from './markets.mjs';
import {marketFlagFiles} from './locale-flags.mjs';
import {directory, pageDocument, pagesFor} from './render.mjs';
import {alternateTags, editorialAlternates, editorialCanonical, origin, regionalAlternates} from './seo.mjs';
import {renderSharedPage} from './shared-templates.mjs';
import {commercialSearchCopy, regionalDescription} from './seo-copy.mjs';
import {portrait} from './catalog.mjs';
import {sharedCommonCopy} from './shared-common-copy.mjs';
import {sharedProfileCopy} from './shared-profile-copy.mjs';
import {sharedServiceCopy} from './shared-service-copy.mjs';
import {journalSectionPages, sharedEditorialCopy} from './shared-editorial-copy.mjs';
import {sharedStoreCopy} from './shared-store-copy.mjs';
import {guideOperationsCopy} from './content/guide-copy-operations.mjs';
import {guideProductCopy} from './content/guide-copy-products.mjs';
import {guideDesignCopy} from './content/guide-copy-design.mjs';
import {routeAliasDocuments} from './route-aliases.mjs';
import {workEntriesFor} from '../work/projects.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const languagePacks = {en, fa, es, de, ar, 'zh-cn': zhCN, 'zh-tw': zhTW};
for (const [language, pack] of Object.entries(languagePacks)) pack.work.entries = workEntriesFor(language);
const regionalRoutes = new Set(markets.map(market => '/' + market.code.toLowerCase() + '/'));
const documents = new Map();
const pageJobs = [];
const dictionaries = new Map();
const sitemapURLs = new Set(Object.keys(directoryLanguages).map(language => origin + directoryPath(language)));
const map = market => {
  if (market.code !== 'de-CH') return languagePacks[market.language];
  // Swiss standard German uses ss in place of ß. Apply to the shared German
  // content at build time as well as the separate Swiss market message.
  return JSON.parse(JSON.stringify(languagePacks.de).replaceAll('ß', 'ss').replaceAll('ẞ', 'SS'));
};
const trim = value => value.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trimEnd() + '\n';
const copyAdapters = [sharedCommonCopy, sharedProfileCopy, sharedServiceCopy, sharedEditorialCopy, sharedStoreCopy,
  guideOperationsCopy, guideProductCopy, guideDesignCopy];
function translatedStrings(context) {
  const strings = Object.create(null);
  for (const adapter of copyAdapters) {
    for (const [source, localized] of adapter(context)) {
      if (typeof source !== 'string' || typeof localized !== 'string' || !source.trim() || !localized.trim()) continue;
      const key = source.replace(/\s+/g, ' ').trim();
      const text = context.region.code === 'de-CH' ? localized.replaceAll('ß', 'ss').replaceAll('ẞ', 'SS') : localized;
      if (key !== text.trim()) strings[key] = text;
    }
  }
  return strings;
}
let paths;

for (const region of markets) {
  const copy = map(region);
  const pages = pagesFor(region, copy);
  for (const [path, page] of journalSectionPages(region, copy)) pages.set(path, page);
  pages.set('services/request', {
    title: copy.request.title, description: copy.request.lead, cover: portrait, noindex: true,
  });
  paths ??= Array.from(pages.keys());
  if (paths.length !== pages.size || paths.some(path => !pages.has(path))) throw new Error('Inconsistent localized routes: ' + region.code);
  for (const [path, page] of pages) {
    const href = origin + routeFor(region, path);
    const canonical = page.regional || page.noindex ? href : editorialCanonical(region, path, page.legacyPath);
    const alternateLinks = page.noindex ? [] : page.regional ? regionalAlternates(path) : editorialAlternates(path, page.legacyPath);
    const [searchTitle, searchDescription] = commercialSearchCopy(region, path);
    const title = searchTitle ?? (page.regional ? (path ? page.title + ' — ' + region.nativeName : region.headline) : page.seoTitle ?? page.title);
    const description = searchDescription ?? (page.regional
      ? (path ? regionalDescription(region, path, page.description) : region.description)
      : page.description);
    if (!page.noindex && canonical === href) sitemapURLs.add(href);
    const seoDocument = pageDocument({
      region, copy, path, title, description, canonical, origin, cover: page.cover, content: '', alternateLinks, noindex: page.noindex,
    });
    const strings = translatedStrings({region, copy, path});
    const dictionary = JSON.stringify(strings);
    let pack;
    if (Buffer.byteLength(dictionary) >= 8192) {
      const id = createHash('sha256').update(dictionary).digest('hex').slice(0, 20);
      if (!dictionaries.has(id)) dictionaries.set(id, {name: id + '.js', dictionary, references: 0});
      pack = dictionaries.get(id);
      pack.references += 1;
    }
    const serviceSummary = path.startsWith('services/') && !page.noindex ? searchDescription : undefined;
    pageJobs.push({region, path, page, seoDocument, copy, strings, pack, serviceSummary});
  }
}
const knownPaths = new Set(paths);
for (const {pack, ...job} of pageJobs) {
  const stringsAsset = pack?.references > 1 ? '/locales/shared-locale-copy/' + pack.name : undefined;
  documents.set(routeFor(job.region, job.path), await renderSharedPage({...job, stringsAsset, knownPaths}));
}
for (const [path, document] of routeAliasDocuments(origin, knownPaths)) documents.set(path, document);

for (const [language, code] of Object.entries(directoryLanguages)) {
  const region = getMarket(code);
  const copy = languagePacks[language];
  const strings = translatedStrings({region, copy, path: 'markets'});
  documents.set(directoryPath(language), await directory(region, copy, origin, knownPaths, strings));
}
const publicAssets = [
  'regional.css', 'regional.mjs', 'project-brief.mjs', 'markets.mjs',
  'locale-preference.mjs', 'locale-entry.mjs', 'locale-detection.mjs', 'market-suggestion.mjs', 'portfolio-routes.mjs',
  'market-directory.css', 'market-directory.mjs',
  'approved-routes.mjs', 'approved-dock.css', 'approved-dock-client.mjs',
  'approved-home.css', 'approved-home-ui.mjs', 'service-index.css', 'service-index-ui.mjs',
  'locale-flags.mjs', 'flags/LICENSE.txt', ...marketFlagFiles.map(name => 'flags/' + name),
  'shared-locale-bootstrap.js', 'shared-locale-ui.mjs', 'shared-copy-targets.mjs',
];
for (const name of publicAssets) await access(join(root, 'locales', name));
for (const [route, html] of documents) {
  const file = join(dist, route, 'index.html');
  await mkdir(dirname(file), {recursive: true});
  await writeFile(file, trim(html));
}
const publicLocaleAssets = join(dist, 'locales');
await mkdir(publicLocaleAssets, {recursive: true});
const sharedCopyDirectory = join(publicLocaleAssets, 'shared-locale-copy');
await rm(sharedCopyDirectory, {recursive: true, force: true});
await mkdir(sharedCopyDirectory, {recursive: true});
for (const {name, dictionary, references} of dictionaries.values()) {
  if (references > 1) await writeFile(join(sharedCopyDirectory, name), 'window.PortfolioRegional.strings=' + dictionary + ';\n');
}
for (const name of publicAssets) {
  const target = join(publicLocaleAssets, name);
  await mkdir(dirname(target), {recursive: true});
  await copyFile(join(root, 'locales', name), target);
}
const routeMap = '// Generated by locales/build.mjs.\nexport const localePaths = new Set(' + JSON.stringify(paths, null, 2) + ');\n';
await Promise.all([
  writeFile(join(root, 'locales', 'locale-paths.mjs'), routeMap),
  writeFile(join(publicLocaleAssets, 'locale-paths.mjs'), routeMap),
]);

const sitemapFile = join(root, 'sitemap.xml');
const previous = await readFile(sitemapFile, 'utf8');
const legacy = previous.replace(/^  <url><loc>([^<]+)<\/loc>(?:<lastmod>[^<]+<\/lastmod>)?<\/url>\r?\n/gm, (entry, href) => {
  const {pathname} = new URL(href);
  const prefix = '/' + pathname.split('/')[1] + '/';
  return regionalRoutes.has(prefix) || prefix === '/markets/' ? '' : entry;
});
const mapping = Array.from(sitemapURLs, url => `  <url><loc>${url}</loc></url>`).join('\n');
const sitemap = legacy.replace('</urlset>', mapping + '\n</urlset>');
await Promise.all([writeFile(sitemapFile, sitemap), writeFile(join(dist, 'sitemap.xml'), sitemap)]);
for (const base of ['', 'templates']) {
  const file = join(base, 'index.html');
  const original = await readFile(join(root, file), 'utf8');
  const clean = original.replace(/\n?<!-- regional-alternates -->[\s\S]*?<!-- end regional-alternates -->\n?/g, '');
  const withAlternates = clean.replace('</head>', '\n<!-- regional-alternates -->\n'
    + alternateTags(regionalAlternates(base)) + '\n<!-- end regional-alternates -->\n</head>');
  await mkdir(dirname(join(dist, file)), {recursive: true});
  await Promise.all([writeFile(join(root, file), withAlternates), writeFile(join(dist, file), withAlternates)]);
}
console.log(`${documents.size} localized documents · ${sitemapURLs.size} regional and language-master sitemap entries.`);
