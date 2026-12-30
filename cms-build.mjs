import {access, cp, mkdir, readdir, writeFile} from 'node:fs/promises';
import {isAbsolute, join, relative, resolve, sep} from 'node:path';
import {markets} from './locales/markets.mjs';
import {configureStaticOrigin, siteOrigin} from './scripts/site-origin.mjs';

const output = process.argv[2] && resolve(process.argv[2]);
const staticDirectory = resolve(process.argv[3] || 'dist');
const outputRelativeToStatic = output && relative(staticDirectory, output);
const separateOutput = outputRelativeToStatic === '..' || outputRelativeToStatic?.startsWith('..' + sep) ||
  (outputRelativeToStatic && isAbsolute(outputRelativeToStatic));
if (!output || output === process.cwd() || !separateOutput) {
  throw new Error('Provide a separate output directory for the hosted artifact.');
}
await access(join(staticDirectory, 'index.html'));
const server = join(output, 'dist/server');
await Promise.all([
  mkdir(join(output, '.openai'), {recursive:true}),
  mkdir(join(output, 'dist/.openai'), {recursive:true}),
  mkdir(join(server, 'drizzle/meta'), {recursive:true}),
]);
await Promise.all([
  cp('.openai/hosting.json', join(output, '.openai/hosting.json')),
  cp('.openai/hosting.json', join(output, 'dist/.openai/hosting.json')),
  cp(staticDirectory, join(output, 'dist/client'), {recursive:true}),
  cp('cms-worker/index.mjs', join(server, 'index.js')),
  cp('dashboard/ui/service-prices.mjs', join(server, 'service-prices.mjs')),
  cp('dashboard/worker/site-origin.mjs', join(server, 'site-origin.mjs')),
  cp('cms-worker/editorial.mjs', join(server, 'editorial.mjs')),
  cp('journal/cover-art.mjs', join(server, 'journal-cover-art.mjs')),
  cp('dashboard/ui/article-blocks.js', join(server, 'article-blocks.mjs')),
  cp('dashboard/ui/article-reference-data.js', join(server, 'article-reference-data.js')),
  cp('dashboard/ui/article-reference-editorial.js', join(server, 'article-reference-editorial.js')),
  cp('dashboard/ui/article-reference-process.js', join(server, 'article-reference-process.js')),
  cp('cms-worker/operations.mjs', join(server, 'operations.mjs')),
  cp('cms-worker/site-settings.mjs', join(server, 'site-settings.mjs')),
  cp('cms-worker/growth.mjs', join(server, 'growth.mjs')),
  cp('cms-worker/telegram.mjs', join(server, 'telegram.mjs')),
  cp('cms-worker/drizzle', join(server, 'drizzle'), {recursive:true}),
]);
await mkdir(join(output,'dist/client/journal'),{recursive:true});
await Promise.all(['data','editorial','process'].map(name=>cp('dashboard/ui/article-reference-'+name+'.css',join(output,'dist/client/journal/article-reference-'+name+'.css'))));
await configureStaticOrigin(join(output, 'dist/client'));
const entries = (await readdir('cms-worker/drizzle')).filter(name => /^\d{4}_.+\.sql$/.test(name)).sort();
await writeFile(join(server,'drizzle/meta/_journal.json'), JSON.stringify({
  version:'7', dialect:'sqlite', entries:entries.map((name, idx) => ({idx, version:'6', when:1796515200000 + idx, tag:name.slice(0,-4), breakpoints:true})),
}, null, 2));
const editorialSections = ['journal', 'work', 'guides'];
const editorialPaths = ['', ...markets.map(market => '/' + market.code.toLowerCase())]
  .flatMap(prefix => editorialSections.map(section => `${prefix}/${section}/*`));
const assetPaths = editorialSections.map(section => `!/${section}/assets/*`);
await writeFile(join(server, 'wrangler.json'), JSON.stringify({
  name:'yasin-portfolio', main:'index.js', compatibility_date:'2026-08-20',
  assets:{directory:'../client', binding:'ASSETS', html_handling:'auto-trailing-slash', not_found_handling:'none', run_worker_first:['/cms/*', '/sitemap.xml', ...editorialPaths, ...assetPaths]},
  vars:{SITE_ORIGIN:siteOrigin},
  d1_databases:[{binding:'DB', database_name:'yasin-content', database_id:'00000000-0000-0000-0000-000000000000', migrations_dir:'drizzle'}],
}, null, 2));
console.log('Packaged existing public routes plus the published-content API.');
