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

The initial content in `worker/base-content.json` comes from the public portfolio. To refresh it after rebuilding the portfolio, run `node scripts/seed.mjs ..` from this directory.
