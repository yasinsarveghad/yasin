# Public site origin

Set `SITE_ORIGIN` to the public HTTPS origin when rebuilding the static site and packaging the public CMS or private dashboard. Use the same value for all three builds. Supply a domain root, optionally with a port. HTTP is accepted on loopback for local verification.

`dashboard/worker/site-origin.mjs` contains the production default, shared by the static generators and both Workers. Omitting the variable preserves the current site's URLs. The build stamps the copied public artifact and passes the configured value to the generated Worker settings. The dashboard build uses this value for its View site link, publication destination and operations API. Dashboard seed images use site-relative paths.

## Origin inventory

At the audited revision `e6059cdee356f044da0f4992981f9075747c884d`, the current production origin appeared in these locations.

| Location | Purpose |
| --- | --- |
| `locales/seo.mjs` | Origin for the page generators and locale alternates. |
| `index.html`, `concept-02/index.html`, `concept-02/home.html` | Canonical and alternate links, Open Graph and Twitter image URLs. |
| `guides/*/index.html`, `guides/*/fa/index.html`, `journal/**/index.html`, `work/*/index.html` | Canonical and alternate links, Open Graph, and JSON-LD identifiers, author links and media. |
| `services/mobile-apps/index.html`, `services/mobile-apps/fa/index.html`, `templates/**/index.html` | Canonical and alternate links, and service social and structured metadata. |
| `robots.txt`, `sitemap.xml` | Sitemap address and indexable URLs. |
| `kaviyan-concept/runtime/portfolio-home.mjs` | Bundled Home runtime canonical origin. |
| `dist/**/*.html`, `dist/robots.txt`, `dist/sitemap.xml`, `dist/kaviyan-concept/runtime/portfolio-home.mjs` | 1,461 serving files with production-stamped metadata, covering every market and the legacy route aliases. |
| `cms-worker/editorial.mjs`, `cms-worker/index.mjs` | Runtime metadata, sitemap entries, internal editorial links and action URL parsing. |
| `dashboard/ui/index.html`, `dashboard/scripts/seed.mjs`, `dashboard/worker/{base-content.json,content.mjs,operations.mjs,publication.mjs}` | Site link, API destinations, URL parsing and five built-in portrait URLs. |
| `tests/{editorial-cms,locale-entry,service-guides,shared-templates,site-integrity}.cjs`, `dashboard/tests/operations-proxy.test.mjs` | Fixtures asserting compatibility with the production origin. |

Run these commands from the repo root to enumerate each file in the original audit, or every remaining occurrence in the current checkout. The initial scan found no references to the older `yasin-portfolio.titanaraino.chatgpt.site` hostname and no separate service-worker or web-app manifest origin setting.

```sh
git grep -l -F 'yasin.titanaraino.chatgpt.site' e6059cdee356f044da0f4992981f9075747c884d --
git grep -n -F 'yasin.titanaraino.chatgpt.site' --
```

The repository retains the production-stamped metadata in its static inputs and checked-in serving snapshot. The build writes the configured origin into the destination, including canonical, alternate, Open Graph, Twitter, JSON-LD, robots and sitemap URLs, without modifying that snapshot. Published CMS entries use the same value for server-rendered metadata and sitemap URLs. Previously stored links and image addresses on the production origin are treated as internal after relocation.
