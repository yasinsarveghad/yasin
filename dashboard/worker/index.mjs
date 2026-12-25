import {authRoute, requireAdmin} from './auth.mjs';
import {adminJson, contentRoute, ContentError} from './content.mjs';
import {mediaRoute} from './media.mjs';
import {publish} from './publication.mjs';
import baseContent from './base-content.json';
import {salesRoute} from './sales.mjs';
import {operationsRoute} from './operations.mjs';

const policy = "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' https:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

function secured(response) {
  const headers = new Headers(response.headers);
  headers.set('x-robots-tag', 'noindex, nofollow');
  headers.set('x-content-type-options', 'nosniff');
  headers.set('referrer-policy', 'no-referrer');
  headers.set('content-security-policy', policy);
  if (headers.get('content-type')?.startsWith('text/html')) headers.set('cache-control', 'private, no-store');
  return new Response(response.body, {status: response.status, headers});
}

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const sales = await salesRoute(request, env, requireAdmin);
  if (sales) return sales;
  if (path === '/api/health' && request.method === 'GET') {
    const {results} = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('admin_owner','cms_records','cms_media','cms_editorial')").all();
    const names = new Set(results.map(row => row.name));
    const ready = Boolean(env.ASSETS && names.size === 4 && (env.MEDIA || env.ADMIN_AUTH_MODE === 'standalone'));
    return adminJson({ready, database: names.size === 4, media: Boolean(env.MEDIA)}, ready ? 200 : 503);
  }
  if (path.startsWith('/api/') || path.startsWith('/media/')) {
    const auth = await authRoute(request, env, url);
    if (auth) return auth;
    if (!await requireAdmin(request, env)) return adminJson({error: 'Sign in to the dashboard.'}, 401);
    return await operationsRoute(request, env, url) ??
      await contentRoute(request, env, url, {baseContent, publish}) ??
      await mediaRoute(request, env, url) ?? adminJson({error: 'The requested item was not found.'}, 404);
  }
  if (!['GET', 'HEAD'].includes(request.method)) return adminJson({error: 'This action is unavailable.'}, 405);
  if (path === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', {headers: {'content-type': 'text/plain; charset=UTF-8'}});
  return env.ASSETS.fetch(request);
}

export default {
  async fetch(request, env) {
    try { return secured(await handle(request, env)); }
    catch (error) {
      if (error instanceof ContentError) return secured(adminJson({error: error.message}, error.status));
      console.error('Admin request failed', new URL(request.url).pathname, error?.name ?? 'Error');
      return secured(adminJson({error: 'The dashboard could not complete this request. Try again.'}, 500));
    }
  },
};
