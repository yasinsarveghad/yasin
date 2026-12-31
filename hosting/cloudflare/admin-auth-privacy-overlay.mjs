// Temporary compatibility boundary for the live admin deployment. Source worker/ui
// are also fixed; remove this boundary when their composed release is rebuilt.
const adminScripts = new Set(['/admin.js','/__studio/assets/admin.js']);
const replacements = [
  ["if (preserveUnsaved && session.mode === 'login' && email && email === state.ownerEmail && state.editor?.dirty) {",
   "if (preserveUnsaved && session.mode === 'login' && state.mode === 'admin' && state.ownerEmail && state.editor?.dirty) {"],
  ["expiredEditor = {email,kind:state.kind,editor:", "expiredEditor = {email:state.ownerEmail,kind:state.kind,editor:"],
  ["if (session.mode !== 'login' || expiredEditor?.email !== email) expiredEditor = undefined;",
   "if (session.mode !== 'login' || !preserveUnsaved) expiredEditor = undefined;"],
];

function bodyHeaders(response) {
  const headers = new Headers(response.headers);
  for (const name of ['etag','content-length','content-encoding','last-modified']) headers.delete(name);
  headers.set('cache-control','private, no-store');
  return headers;
}

export function patchAdminScript(source) {
  for (const [before, after] of replacements) {
    // A composed build may already include the source change. Never patch a
    // partially divergent or duplicated implementation silently.
    const oldCount = source.split(before).length - 1;
    const newCount = source.split(after).length - 1;
    if (oldCount === 0 && newCount === 1) continue;
    if (oldCount !== 1 || newCount !== 0) throw new Error('Admin authentication asset shape changed');
    source = source.replace(before,after);
  }
  return source;
}

function unavailable(response) {
  const headers=bodyHeaders(response);
  headers.set('content-type','application/json; charset=utf-8');
  return new Response(JSON.stringify({error:'The dashboard could not verify the session. Try again.'}),{status:503,headers});
}

export function adminAuthPrivacy(original) {
  return {...original, async fetch(request,env,context) {
    const url = new URL(request.url);
    const scriptPath = adminScripts.has(url.pathname);
    const target = (request.method === 'GET' && url.pathname === '/api/session') ||
      (scriptPath && ['GET','HEAD'].includes(request.method));
    if (url.origin !== 'https://admin.helloyasin.com' || !target) {
      return original.fetch(request,env,context);
    }
    const response = await original.fetch(request,env,context);
    if (!response.ok) return response;

    if (url.pathname === '/api/session') {
      let data;
      try { data = await response.clone().json(); } catch { return unavailable(response); }
      if (data?.mode === 'login') {
        return new Response(JSON.stringify({mode:'login'}), {status:response.status, headers:bodyHeaders(response)});
      }
      return ['admin','setup'].includes(data?.mode) ? response : unavailable(response);
    }

    if (request.method === 'HEAD') return new Response(null,{status:response.status,headers:bodyHeaders(response)});
    try {
      const script = patchAdminScript(await response.clone().text());
      return new Response(script,{status:response.status,headers:bodyHeaders(response)});
    } catch { return unavailable(response); }
  }};
}
