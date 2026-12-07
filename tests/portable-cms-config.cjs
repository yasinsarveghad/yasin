const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const {mkdtempSync, readFileSync, rmSync, writeFileSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const test = require('node:test');

test('the portable public Worker binds its custom domain and both stores', t => {
  const work = mkdtempSync(join(tmpdir(), 'yasin-cms-config-'));
  t.after(() => rmSync(work, {force:true, recursive:true}));
  const file = join(work, 'wrangler.json');
  const initial = {
    name:'yasin-portfolio', main:'index.js', vars:{SITE_ORIGIN:'https://portfolio.example.test'},
    assets:{binding:'ASSETS', directory:'../client', run_worker_first:['/cms/*', '/sitemap.xml', '/journal/*']},
    d1_databases:[{binding:'DB', database_name:'yasin-content', database_id:'00000000-0000-0000-0000-000000000000', migrations_dir:'drizzle'}],
  };
  writeFileSync(file, JSON.stringify(initial));
  const run = overrides => spawnSync(process.execPath, [join(__dirname, '../cms-worker/configure.mjs'), file], {
    encoding:'utf8',
    env:{CMS_D1_DATABASE:'portfolio-db', CMS_D1_DATABASE_ID:'12345678-1234-1234-1234-123456789012', CMS_R2_BUCKET:'portfolio-media', ...overrides},
  });
  const rejected = run({CMS_D1_DATABASE_ID:initial.d1_databases[0].database_id});
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /CMS_D1_DATABASE_ID/);
  assert.deepEqual(JSON.parse(readFileSync(file)), initial);

  const configured = run();
  assert.equal(configured.status, 0, configured.stderr);
  const release = JSON.parse(readFileSync(file));
  assert.deepEqual(release.vars, initial.vars);
  assert.deepEqual(release.assets, initial.assets);
  assert.deepEqual(release.d1_databases, [{binding:'DB', database_name:'portfolio-db', database_id:'12345678-1234-1234-1234-123456789012', migrations_dir:'drizzle'}]);
  assert.deepEqual(release.r2_buckets, [{binding:'MEDIA', bucket_name:'portfolio-media'}]);
  assert.deepEqual(release.routes, [{pattern:'portfolio.example.test', custom_domain:true}]);
  assert.equal(release.workers_dev, false);
  assert.equal(release.preview_urls, false);
});
