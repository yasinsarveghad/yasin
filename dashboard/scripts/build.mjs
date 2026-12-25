import {access, cp, mkdir, readdir, readFile, rm, writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {getSiteOrigin} from '../worker/site-origin.mjs';

const siteOrigin = getSiteOrigin(process.env.SITE_ORIGIN);

await Promise.all(['ui/index.html', 'ui/admin.css', 'ui/admin.js', 'worker/base-content.json'].map(path => access(path)));
await rm('dist', {recursive:true, force:true});
await Promise.all(['dist/server', 'dist/client', 'dist/.openai'].map(path => mkdir(path, {recursive:true})));
await Promise.all([
  cp('ui', 'dist/client', {recursive:true}),
  cp('.openai/hosting.json', 'dist/.openai/hosting.json').catch(error => {
    if (error.code !== 'ENOENT') throw error;
  }),
  cp('drizzle', 'dist/server/drizzle', {recursive:true}),
]);
const dashboardPage = await readFile('ui/index.html', 'utf8');
await writeFile('dist/client/index.html', dashboardPage.replace('__SITE_ORIGIN__', siteOrigin));
const entries = (await readdir('drizzle')).filter(name => /^\d{4}_.+\.sql$/.test(name)).sort();
await mkdir('dist/server/drizzle/meta', {recursive:true});
await writeFile('dist/server/drizzle/meta/_journal.json', JSON.stringify({
  version:'7', dialect:'sqlite', entries:entries.map((name, idx) => ({idx, version:'6', when:1796515200000 + idx, tag:name.slice(0,-4), breakpoints:true})),
}, null, 2));
await writeFile('dist/server/wrangler.json', JSON.stringify({
  name:'yasin-admin', main:'index.js', compatibility_date:'2026-08-20', compatibility_flags:['nodejs_compat'],
  assets:{directory:'../client', binding:'ASSETS', html_handling:'auto-trailing-slash', not_found_handling:'none', run_worker_first:true},
  vars:{SITE_ORIGIN:siteOrigin},
  d1_databases:[{binding:'DB', database_name:'yasin-admin', database_id:'00000000-0000-0000-0000-000000000000', migrations_dir:'drizzle'},...(process.env.SALES_D1_ID ? [{binding:'SALES_DB',database_name:'ys-sales-intelligence',database_id:process.env.SALES_D1_ID}] : [])],
}, null, 2));
await build({entryPoints:['worker/index.mjs'], outfile:'dist/server/index.js', platform:'neutral', target:'es2022', format:'esm', bundle:true, external:['node:*']});
console.log(`Built owner-private dashboard with ${entries.length} schema migrations.`);
