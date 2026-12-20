# Journal article release review

This branch records the article-only source delta, synthetic tests and build procedure for the deployed Journal update. The patch is stored for review and does not alter application files on this branch.

## Reproduce in an authorized release workspace

1. Start from the verified private integrated source checkpoint `cdb8cc56`. The public main branch lacks the earlier article-block editor, renderer and overlay sources required by this patch. It also does not contain all current production homepage and pricing changes.
2. Run `git apply --check release-review/journal/journal-source.patch` and apply the patch in the integrated checkout. The released private source checkpoint was `6697320f2bafc634beda0f34a64c302931523ac5`.
3. Use the dashboard lockfile with `npm ci --prefix dashboard`. Run the focused suite: `node --test tests/article-blocks.cjs tests/article-card-editor.test.mjs tests/editorial-cms.cjs staging-overlay/journal-patch.test.mjs`.
4. In an authorized private workspace, provide the exact previous public and admin module exports as `public-current.mjs` and `admin-current.mjs`. The builder checks their SHA-256 hashes. Keep these files and the generated packages outside public source control.
5. Run `YS_PRIVATE_BASELINES=/path/to/private/baselines node --test staging-overlay/journal-release.test.mjs` with a writable temporary directory. This synthetic test also expects the verified admin asset reference `dbbcaed3` in the private release history. It exercises draft privacy, a Persian article with all 15 blocks, publish and unpublish, and baseline behavior for the old article, home, pricing and dashboard endpoints.
6. Build into a fresh private directory with `node staging-overlay/build-journal-release.mjs /path/to/private/baselines /path/to/fresh-output`. The production release used Workers version uploads with `keep_assets` on both Workers to preserve their exact asset bundles and routing. Any future release must recheck the active and latest versions before upload, verify bindings without exporting secret values, and pin both rollback versions.

The source patch contains no production module exports, generated builds, database dumps, staging credentials, or real content fixtures. This review branch cannot reproduce the live builds on its own.
