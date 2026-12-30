const adminOrigin = 'https://admin.helloyasin.com';
const siteOrigin = 'https://helloyasin.com';
const allowedEditorFiles = new Set(['admin.js', 'admin.css', 'articles.js', 'article-blocks.js', 'article-reference-data.js', 'article-reference-editorial.js', 'article-reference-process.js', 'article-reference-editor.js', 'article-reference-examples.js', 'article-reference-data.css', 'article-reference-editorial.css', 'article-reference-process.css']);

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
    if (['GET','HEAD'].includes(request.method) && allowedEditorFiles.has(file) && Object.hasOwn(editorFiles, file)) {
      // New exact assets did not exist in the baseline. Require an authenticated
      // request to a known protected editor asset before serving any new bytes.
      const probe = file.startsWith('article-reference-') ? new Request(new URL(prefix+'admin.js',url),request) : request;
      const baseline = await original.fetch(probe, env, context);
      if (!baseline.ok) return baseline;
      if(file.startsWith('article-reference-')&&!/javascript|ecmascript/i.test(baseline.headers.get('content-type')||''))return new Response(null,{status:401,headers:{'cache-control':'private, no-store'}});
      const headers = new Headers(baseline.headers);
      for (const name of ['etag', 'content-length', 'content-encoding', 'last-modified']) headers.delete(name);
      headers.set('cache-control','private, no-store');
      headers.set('content-type',file.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8');
      headers.set('x-content-type-options','nosniff');
      return new Response(request.method==='HEAD'?null:editorFiles[file], {status:baseline.status, headers});
    }
    return original.fetch(request, env, context);
  }};
}
