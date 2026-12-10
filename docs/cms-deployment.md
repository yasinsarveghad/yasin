# Deploy the portfolio with its CMS

Use Node.js **22.12 or newer within the 22 LTS line** to build the release and run Wrangler. `cms-build.mjs` uses Node's standard library. The commands below pin Wrangler to `4.171.1`.

The public Worker serves the same site files at your HTTPS custom domain. It also handles published CMS content, upload delivery, published editorial pages, dynamic sitemap entries, contact and order intake, and store analytics. For a file-only deployment, publish `dist/client` from the same release as described in the [deployment guide](../README.md).

## Configure the public Worker

Use a Cloudflare account with an active DNS zone for your custom domain and R2 enabled. Run these commands from the portfolio repository root. Set `SITE_ORIGIN` to the final HTTPS origin without a path. Use a hostname available for a Worker Custom Domain in that zone. Choose two distinct empty directories outside the checkout for `STATIC_DIR` and `RELEASE_DIR`, and names for `CMS_D1_DATABASE` and `CMS_R2_BUCKET`.

1. Authenticate and provision the storage for a new installation. An existing installation reuses its D1 database and R2 bucket.

   ```sh
   npx --yes wrangler@4.171.1 login
   npx --yes wrangler@4.171.1 d1 create "$CMS_D1_DATABASE"
   npx --yes wrangler@4.171.1 r2 bucket create "$CMS_R2_BUCKET"
   ```

   Set `CMS_D1_DATABASE_ID` to the ID shown by the D1 create command. Export `SITE_ORIGIN`, `CMS_D1_DATABASE`, `CMS_D1_DATABASE_ID` and `CMS_R2_BUCKET` so the Node commands can read them. For CI authentication, provide `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` through the CI secret store instead of logging in interactively.

2. Build and configure the release. The configurator updates the release's Wrangler file with your Cloudflare resources and its custom-domain route. The repository's Sites settings are independent of this deployment.

   ```sh
   node scripts/rebuild-site.mjs "$STATIC_DIR"
   node cms-build.mjs "$RELEASE_DIR" "$STATIC_DIR"
   CONFIG="$RELEASE_DIR/dist/server/wrangler.json"
   node cms-worker/configure.mjs "$CONFIG"
   npx --yes wrangler@4.171.1 deploy --config "$CONFIG" --dry-run
   ```

3. Apply the public schema migrations and deploy. Create a private JSON object for `--secrets-file` containing the `CMS_PUBLISH_KEY` entry. Use a random, printable ASCII secret of at least 32 characters and at most 512 characters, with no whitespace. Restrict permissions on the file and keep it outside the checkout. Wrangler uploads this value as an encrypted Worker secret.

   ```sh
   npx --yes wrangler@4.171.1 d1 migrations apply DB --config "$CONFIG" --remote
   npx --yes wrangler@4.171.1 deploy --config "$CONFIG" --secrets-file "$CMS_SECRET_FILE"
   ```

   Set `CMS_SECRET_FILE` to the absolute path of that private JSON file. On later deploys, omit `--secrets-file` to preserve the existing managed secret. To rotate it, update both public Worker and private dashboard so publication and intake stay available.

4. Confirm the site and the public API on your domain. The content endpoint returns an empty `items` list for a new database. The static catalog, guides and articles are still part of the release.

   ```sh
   curl -fsS "$SITE_ORIGIN/en-us/" -o /dev/null
   curl -fsS "$SITE_ORIGIN/sitemap.xml" -o /dev/null
   curl -fsS "$SITE_ORIGIN/cms/content"
   ```

### Names used by the deployment

| Name | Type | Purpose |
| --- | --- | --- |
| `SITE_ORIGIN` | Build input and public Worker variable | Sets canonicals, social metadata, sitemap URLs and the Worker custom host. |
| `CMS_D1_DATABASE`, `CMS_D1_DATABASE_ID` | Configuration inputs | Select the D1 database for the public Worker. |
| `CMS_R2_BUCKET` | Configuration input | Selects the R2 bucket for published uploads. |
| `ASSETS` | Worker binding | Serves the packaged site from `dist/client`. |
| `DB` | Worker D1 binding | Stores published CMS records, messages, order requests and growth data. |
| `MEDIA` | Worker R2 binding | Delivers published images through `/cms/media/`. Direct bucket access is unnecessary. |
| `CMS_PUBLISH_KEY` | Worker secret | Authenticates dashboard writes and private operations and supports intake rate limiting. |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | Optional Wrangler inputs | Authenticate a non-interactive Cloudflare deployment. |

For a local Worker test, run the same migration command with `--local`, then run `npx --yes wrangler@4.171.1 dev --config "$CONFIG"`. Wrangler emulates D1 and R2 independently of the hosted data. Supply `CMS_PUBLISH_KEY` in a private `.dev.vars` file beside the generated Wrangler config when testing intake or publishing. The browser and API share the local server's origin. On the deployed site, use the configured custom domain for the same reason.

## Move existing content

The repository contains the application, static content, media and SQL schema migrations. The production D1 rows and objects uploaded through the dashboard live in the hosting provider's stores. Obtain owner-authorized exports from the current host before moving a populated site. Preserve the published rows and their revisions, including deletion records. Retain R2 object keys, content types and custom metadata so existing `/cms/media/` addresses and publication retries still work. Keep messages, order requests and other personal data in private backups and private database imports.

For a Cloudflare-to-Cloudflare move, use `wrangler d1 export` for a protected backup. The target already has the schema after migrations. Build a reviewed rows-only import for the application tables with `d1 export --no-schema --table`, then import into the new database with `d1 execute --remote --file`. For historical growth data, preserve a consistent database snapshot in the restore. Inserting both dedupe events and their already-computed aggregates with the rollup trigger active would count events twice. Copy the media with the provider's R2 tools or S3-compatible endpoint. Validate counts, sample published pages and uploaded media before switching the domain.

The [private dashboard](../dashboard/README.md) uses its own D1 database and R2 bucket for accounts, drafts and private uploads. It publishes approved records and media over HTTPS using the same `CMS_PUBLISH_KEY` and its `SITE_ORIGIN` pointing to the public Worker. Existing admin access depends on the trusted owner identity supplied by the Sites gateway. Keep that access boundary with the dashboard if you move the public host. An independent dashboard deployment needs an equivalent owner-restricted gateway that authenticates the owner, strips client-supplied `oai-authenticated-user-id`, injects the trusted owner ID and prevents direct Worker access. The public Worker and its file-only build never include the private dashboard.

## Telegram notifications

On the public Worker, set a one-minute cron trigger (`* * * * *`) and configure `TELEGRAM_BOT_USERNAME` and `TELEGRAM_DASHBOARD_ORIGIN`. Apply migration `0004_telegram.sql`. Create Worker secrets named `TELEGRAM_BOT_TOKEN` (BotFather token) and `TELEGRAM_PAIR_CODE` (a random 32–64 character base64url value). Share the pairing link privately with the owner, then have them open it and press Start. Delete the pairing secret after Telegram confirms the connection. Use a dedicated bot without an existing webhook.

The bot accepts the first valid enrollment from a private chat and binds the chat to that bot ID. After enrollment, new public submissions queue in the same database transaction as the request. Dashboard-created entries and repeated form submissions do not add notifications. The Worker attempts immediate delivery and retries pending entries on the cron trigger. Telegram can receive a duplicate if it accepts a request but its acknowledgement is lost. The dashboard remains the system of record. Only enable delivery to a private chat controlled by the site owner, since notifications include contact details and submitted answers.

## Footer links and Kai

Apply the public migration `0005_site_settings.sql` before deploying the Worker that serves footer and Kai settings. The dashboard uses its existing authenticated service connection to the public Worker. Public visitors can read the social links and whether Kai live replies are available.

For optional OpenAI live replies, configure a public Worker secret named `KAI_CONFIG_KEY` with 32 random bytes encoded as 64 hex characters. Back up this secret privately alongside the deployment settings. Changing it requires re-entering the provider key in the dashboard. The owner enters the OpenAI API key through **Settings → Kai chat assistant**. The public Worker encrypts it in D1 and returns only configuration status to the dashboard. Kai is disabled by default, falls back to local replies on an upstream error, and limits live replies to 60 requests per rolling day and six per connection address within ten minutes.
