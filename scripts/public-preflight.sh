#!/usr/bin/env bash
# Run with bash from repository root. Keep the generated dummy D1 ID.
# This local check does not verify remote bindings or authorize a release.
set -euo pipefail
export SITE_ORIGIN=https://helloyasin.com WRANGLER_SEND_METRICS=false
[ "$(node -p 'process.versions.node.split(".")[0]')" = 22 ]
[ "$(wrangler --version | tail -1)" = 4.171.1 ]
git rev-parse HEAD
out=$(mktemp -d /tmp/hello-check.XXXXXXXX)
echo "$out"
mkdir "$out/static" "$out/release"
node --test tests/*.cjs >"$out/tests.log" || { grep '^not ok' "$out/tests.log"; exit 1; }
tail -9 "$out/tests.log"
node scripts/rebuild-site.mjs "$out/static" >"$out/build.log"
node cms-build.mjs "$out/release" "$out/static"
config="$out/release/dist/server/wrangler.json"
node - "$config" <<'JS'
const fs=require('node:fs'),file=process.argv[2],c=require(file)
if(c.name!=='yasin-portfolio'||c.vars.SITE_ORIGIN!==process.env.SITE_ORIGIN||c.d1_databases.length!==1||c.d1_databases[0].binding!=='DB'||c.compatibility_date!=='2026-08-20'||c.assets.binding!=='ASSETS'||c.r2_buckets) throw Error('Review configuration')
if(c.d1_databases[0].database_id!=='00000000-0000-0000-0000-000000000000') throw Error('Expected placeholder D1 ID')
Object.assign(c,{name:'portfolio-local-check',keep_vars:true,workers_dev:false,preview_urls:false,triggers:{crons:['* * * * *']}})
delete c.routes
delete c.route
fs.writeFileSync(file,JSON.stringify(c,null,2))
JS
wrangler deploy --dry-run --config "$config"
python3 -m http.server 4185 --bind 127.0.0.1 --directory "$out/release/dist/client" >"$out/http.log" 2>&1 &
pid=$!
trap 'kill "$pid"' EXIT
sleep 1
kill -0 "$pid"
python3 scripts/check-portability.py http://127.0.0.1:4185 >"$out/crawl.log"
head -c 400 "$out/crawl.log"
