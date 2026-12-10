import {adminJson, ContentError, readAdminJson, sameOrigin} from './content.mjs';
import {getSiteOrigin} from './site-origin.mjs';

const routePattern = /^\/api\/operations(?:\/(?:settings|[a-zA-Z0-9_-]{1,80}))?$/;
const queryKeys = ['kind', 'status', 'q', 'cursor', 'limit'];

export async function operationsRoute(request, env, url) {
  const siteSettings = /^\/api\/site-settings\/(?:socials|kai)$/.test(url.pathname);
  if (!siteSettings && !routePattern.test(url.pathname)) return null;
  if (siteSettings && !['GET','PUT'].includes(request.method)) throw new ContentError('This action is unavailable.', 405);
  const growth = url.pathname === '/api/operations/growth';
  if (growth && request.method !== 'GET') throw new ContentError('This action is unavailable.', 405);
  if (!['GET', 'POST', 'PATCH', 'PUT'].includes(request.method)) throw new ContentError('This action is unavailable.', 405);
  if (request.method !== 'GET' && !sameOrigin(request, url)) throw new ContentError('This request must come from the dashboard.', 403);
  if (!env.CMS_PUBLISH_KEY) throw new ContentError('The operations connection is unavailable.', 503);

  const destination = new URL(url.pathname.replace(/^\/api/, '/cms'), getSiteOrigin(env.SITE_ORIGIN));
  for (const key of growth ? ['days'] : queryKeys) {
    const value = url.searchParams.get(key);
    if (value !== null) destination.searchParams.set(key, value.slice(0, 250));
  }
  const maximumBytes = siteSettings ? 8192 : url.pathname === '/api/operations/settings' ? 768 * 1024 : 160 * 1024;
  const data = request.method === 'GET' ? undefined : await readAdminJson(request, maximumBytes);
  const headers = {authorization:'Bearer ' + env.CMS_PUBLISH_KEY, 'content-type':'application/json', accept:'application/json'};
  if (request.method === 'POST' && url.pathname === '/api/operations') {
    const key = request.headers.get('idempotency-key');
    if (key !== null) {
      if (!/^[a-f0-9-]{36}$/i.test(key)) throw new ContentError('Invalid request reference. Reload and try again.');
      headers['idempotency-key'] = key;
    }
  }
  let response;
  try {
    const options = {
      method: request.method, redirect:'error', signal:AbortSignal.timeout(12000),
      headers,
      body: data === undefined ? undefined : JSON.stringify(data),
    };
    response = await (env.PORTFOLIO
      ? env.PORTFOLIO.fetch(new Request(destination, {...options, redirect:'manual'}))
      : fetch(destination, options));
  } catch {
    throw new ContentError('The site did not answer. Your changes can be retried.', 502);
  }
  if (response.status >= 500 || response.status === 401 || (response.status >= 300 && response.status < 400) ||
      !response.headers.get('content-type')?.includes('application/json')) {
    throw new ContentError('The operations connection is unavailable. Try again.', 502);
  }
  try {
    return adminJson(await response.json(), response.status);
  } catch {
    throw new ContentError('The site returned an incomplete response. Try again.', 502);
  }
}
