# Yasin Sarveghad portfolio

International portfolio, service and product pages, work, guides, journal, and the public CMS Worker. The private dashboard lives in `dashboard/` and is deployed separately.

## Rebuild and preview

Use Node.js **22 LTS** (22.12 or later) and Python 3 for the local preview. Both the static build and `cms-build.mjs` use Node's standard library. The public build has no package installation step.

```sh
git clone https://github.com/yasinsarveghad/yasin.git
cd yasin
node scripts/rebuild-site.mjs /tmp/yasin-preview
python3 -m http.server 4185 --bind 127.0.0.1 --directory /tmp/yasin-preview
```

Open `http://127.0.0.1:4185/en-us/`. The output directory must be empty. The script regenerates work, guides, journal, the mobile app service page, regional HTML and locale dictionaries from source. It does not read the checked-in `dist/` snapshot and does not edit the checkout. `dist/` remains the checked-in production snapshot for existing deployments. Serve only the selected build output.

## Publish on your own host

1. Set the final HTTPS origin, with no path. Build into a new empty directory.

   ```sh
   export SITE_ORIGIN=https://www.example.com
   node scripts/rebuild-site.mjs /tmp/yasin-release
   ```

2. Point your domain's DNS at your host and configure HTTPS there. For Nginx, publish the release files into the site's dedicated document root. The provided config assumes `/var/www/yasin` and port 80. Use its locations with your HTTPS server block, or terminate TLS at your existing reverse proxy.

   ```sh
   sudo install -d /var/www/yasin
   sudo rsync -a /tmp/yasin-release/ /var/www/yasin/
   sudo install -m 644 hosting/nginx.conf /etc/nginx/conf.d/yasin.conf
   sudo nginx -t
   sudo nginx -s reload
   ```

   On an Nginx host with several sites, set `server_name` in the installed config to your domain. For another static host, set `/tmp/yasin-release` as the publish directory, enable directory `index.html` handling and serve `.mjs` as JavaScript. Use a dedicated domain or subdomain at its root. Site links and asset paths start at `/`.

3. Verify the home, service, work, journal and sitemap URLs on your domain.

   ```sh
   for path in en-us/ en-us/services/websites/ en-us/work/ en-us/journal/ sitemap.xml; do
     curl -fsS "$SITE_ORIGIN/$path" -o /dev/null || exit 1
   done
   ```

The static deployment includes the built-in product catalog and editorial content. To keep live publishing, contact and order intake, uploaded files and analytics, deploy the [public CMS Worker](docs/cms-deployment.md) at the site's origin. Existing published records and uploads are backed up and migrated separately from app code. The dashboard remains behind its owner-only gateway.

## Routing and domain

| URL | How it resolves |
| --- | --- |
| `/en-us/`, `/fa-ir/services/websites/`, regional work, journal and guide pages | A physical `index.html` serves each route. The article or page works as HTML before JavaScript runs. |
| `/journal/`, `/work/ai-systems-and-assistants/`, `/guides/modern-business-websites/` and `/templates/` | These paths also have their own HTML. The Worker can render a published CMS override for supported editorial routes. |
| `/`, `/services/`, `/services/websites/`, `/work/`, `/store/`, retired concept links and `/concept-02/#/...` | Existing compatibility pages or the old hash router use JavaScript for locale selection and preserve query and section links. Generated aliases have a normal fallback link. URL fragments are processed by the browser. |
| `/cms/*` and editorial slugs created only in the dashboard | The public Worker serves them using D1 and R2. The static site can use its built-in content without these services. |
| `/cdn-cgi/trace` | Cloudflare can return the visitor's country. The file-only Nginx config gives a 204 response so the existing browser language and time-zone checks take over. |

`hosting/nginx.conf` preserves the explicit legacy URL forms, returns 404 for missing pages, and keeps the dashboard and dotfiles outside public access. There is no catch-all rewrite to the home page.

Use `SITE_ORIGIN` for the domain. The build applies it to canonicals, `hreflang`, Open Graph, structured data, sitemaps, `robots.txt` and existing absolute first-party URLs. The versioned production snapshot keeps the original domain for the current host. The CMS deployment sets the same `SITE_ORIGIN` in the public Worker, and the private dashboard uses it when publishing to that Worker.

See the [domain inventory](docs/site-origin.md) for the places the production origin appeared and how each is configured.

## Verify a release

With the local preview running, run the tests and crawl the sitemap, internal links and assets. Add `--live` with the current production origin to compare availability.

```sh
node --test tests/*.cjs
python3 scripts/check-portability.py http://127.0.0.1:4185
```

See the [asset and runtime audit](docs/portability-audit.md) and the [CMS deployment guide](docs/cms-deployment.md).
