const adminOrigin = 'https://admin.helloyasin.com';
const siteOrigin = 'https://helloyasin.com';
const allowedEditorFiles = new Set(['admin.js', 'admin.css', 'articles.js', 'article-blocks.js']);

// Article writes use the same admin entry point and session validation as before.
// The existing Worker still serves the editor shell and every unrelated route.
export function journalAdminPatch(original, articleWorker, editorFiles) {
  return {...original, async fetch(request, env, context) {
    const url = new URL(request.url);
    if (url.origin !== adminOrigin) return original.fetch(request, env, context);
    if (/^\/api\/content\/articles\//.test(url.pathname) && env.SITE_ORIGIN === siteOrigin) {
      return articleWorker.fetch(request, {
        ...env, STUDIO_ROLE: 'admin', STUDIO_PUBLIC_ORIGIN: siteOrigin,
        STUDIO_STRUCTURED_RELEASE: 'production',
      }, context);
    }
    const prefix = '/__studio/assets/';
    const file = url.pathname.startsWith(prefix) && url.pathname.slice(prefix.length);
    if (request.method === 'GET' && allowedEditorFiles.has(file) && Object.hasOwn(editorFiles, file)) {
      const baseline = await original.fetch(request, env, context);
      if (!baseline.ok) return baseline;
      const headers = new Headers(baseline.headers);
      for (const name of ['etag', 'content-length', 'content-encoding', 'last-modified']) headers.delete(name);
      headers.set('cache-control','private, no-store');
      return new Response(editorFiles[file], {status:baseline.status, headers});
    }
    return original.fetch(request, env, context);
  }};
}
