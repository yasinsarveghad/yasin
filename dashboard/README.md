# Yasin Dashboard

Source for the owner dashboard that manages published content, incoming requests, orders, and growth insights. The live dashboard uses owner-restricted Sites access and application sign-in.

## Build and test

From this directory, use Node.js 22 or later.

```sh
npm ci
npm test
npm run build
```

The build writes the browser assets to `dist/client/` and the worker, its runtime template, and database migrations to `dist/server/`. The tests and build run with source files and fixtures.

## Runtime bindings

| Name | Purpose |
| --- | --- |
| `ASSETS` | Serves the built dashboard interface. |
| `DB` | D1 binding for accounts, sessions, drafts, and media metadata. |
| `MEDIA` | R2 binding for uploaded media. |
| `CMS_PUBLISH_KEY` | Deployment secret for publication and operations on the portfolio service. |
| `SITE_ORIGIN` | Public portfolio origin used for publishing and operations. |

Configure these bindings in the private deployment and apply the SQL migrations in `drizzle/`. Store the publishing key in the platform's secret manager. Create the owner account through the dashboard's protected setup flow.

When the public portfolio moves to another host, set `SITE_ORIGIN` to its new HTTPS origin and use the same publishing key as the public Worker. Keep the dashboard behind its owner-only Sites gateway. See the [public CMS deployment guide](../docs/cms-deployment.md) for the independent public site and its storage.

## Independent Cloudflare deployment

Use a dedicated D1 database and a Worker custom domain for the dashboard. Build with `SITE_ORIGIN` set to the public website, then configure the generated `dist/server/wrangler.json` with the dedicated database ID, the custom domain, and `ADMIN_AUTH_MODE=standalone` in `vars`. Disable `workers_dev` and `preview_urls` to use only the custom domain. Apply the included migrations before deploying.

Set `CMS_PUBLISH_KEY` as a Worker secret with the same value as the public site. For Workers on the same Cloudflare account, bind the public Worker to the dashboard as the `PORTFOLIO` service. Set `ADMIN_SETUP_CODE` as a separate Worker secret containing a random 32–128 character value. Use it to create the owner account on the dashboard and remove the setup secret after enrollment. An enrolled dashboard uses its own password and session cookie. The original Sites deployment uses its existing sign-in when `ADMIN_AUTH_MODE` is unset.

The public site and dashboard can store requests and edits without R2. Direct uploads and the publication of newly uploaded files need a `MEDIA` binding on both Workers. Use an existing image URL or a checked-in asset until storage is configured. An independent dashboard starts with the built-in catalog. Drafts, private uploads and owner credentials from a previous dashboard require a separate migration.

The initial content in `worker/base-content.json` comes from the public portfolio. To refresh it after rebuilding the portfolio, run `node scripts/seed.mjs ..` from this directory.
