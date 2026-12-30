import {readFile, writeFile} from 'node:fs/promises';

const [configPath, ...extra] = process.argv.slice(2);
if (!configPath || extra.length) throw new Error('Usage: node cms-worker/configure.mjs <release>/dist/server/wrangler.json');

const config = JSON.parse(await readFile(configPath, 'utf8'));
const database = config.d1_databases?.find(entry => entry.binding === 'DB');
if (config.name !== 'yasin-portfolio' || config.main !== 'index.js' || config.assets?.binding !== 'ASSETS' || !database) {
  throw new Error('Use the public Worker configuration produced by cms-build.mjs.');
}

function setting(name, format) {
  const value = process.env[name];
  if (!value || !format.test(value)) throw new Error(`Missing or invalid ${name}.`);
  return value;
}

const databaseName = setting('CMS_D1_DATABASE', /^[\w-]+$/);
const databaseId = setting('CMS_D1_DATABASE_ID', /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i);
if (databaseId === '00000000-0000-0000-0000-000000000000') throw new Error('CMS_D1_DATABASE_ID must identify your D1 database.');
const bucketName = setting('CMS_R2_BUCKET', /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/);

const siteOrigin = config.vars?.SITE_ORIGIN;
const domain = URL.parse(siteOrigin ?? '');
if (!domain || domain.protocol !== 'https:' || domain.origin !== siteOrigin || domain.port || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(domain.hostname)) {
  throw new Error('Build the release with SITE_ORIGIN set to its HTTPS custom domain.');
}

database.database_name = databaseName;
database.database_id = databaseId;
config.r2_buckets = [...(config.r2_buckets ?? []).filter(entry => entry.binding !== 'MEDIA'), {binding:'MEDIA', bucket_name:bucketName}];
config.routes = [{pattern:domain.hostname, custom_domain:true}];
config.workers_dev = false;
config.preview_urls = false;
if(process.env.KAI_PUBLIC_ENABLED==='true') {
  const service=setting('KAI_SERVICE_NAME',/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/);
  config.services=[...(config.services??[]).filter(s=>s.binding!=='KAI_CORE'),{binding:'KAI_CORE',service,entrypoint:'KaiService'}];
  config.vars={...config.vars,KAI_PUBLIC_ENABLED:'true'};
}

await writeFile(configPath, JSON.stringify(config, null, 2) + '\n');
console.log('Configured the public Worker custom domain and storage bindings.');
