import {validatePlanPrices} from './service-prices.mjs';
import {cleanArticleBlocks,plotSVG,mountArticleCharts,mountArticleInteractions,journalGallery,referenceBlockImages,mountDataReference,mountEditorialReference,mountProcessReference} from './article-blocks.mjs';
import {siteSettingsRoute} from './site-settings.mjs';
import {editorialResponse, journalReadMinutesByLanguage} from './editorial.mjs';
import {growthRoute} from './growth.mjs';
import {operationsRoute} from './operations.mjs';
import {checkTelegramPairing, deliverTelegram} from './telegram.mjs';
import {getSiteOrigin, portableContentURLs} from './site-origin.mjs';

const editorialKinds = new Set(['articles', 'work', 'guides']);
const kinds = new Set(['products', 'services', 'pages', ...editorialKinds]);
const reserved = new Set(['product', 'request', 'checkout', 'index', 'admin']);
const editorialReserved = new Set(['all-posts', 'topics', 'fa', 'assets', 'fonts']);
const locales = ['fa', 'es', 'de', 'ar', 'zh-cn', 'zh-tw'];
const editorialBodyPaths = ['$.body','$.structuredBody', ...locales.flatMap(locale => [`$.localizations."${locale}".body`,`$.localizations."${locale}".structuredBody`])].map(path => `'${path}'`).join(',');
const slugPattern = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const mediaPattern = /^([a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})\.(webp|png|jpg|gif|avif)$/;
const imageFormats = {webp:'image/webp', png:'image/png', jpg:'image/jpeg', gif:'image/gif', avif:'image/avif'};
const textLimits = {title:160, summary:600, body:16000, coverAlt:240, category:72, platform:48, seoTitle:160, seoDescription:320, planNotes:3000};
const translatedFields = ['title', 'summary', 'body', 'coverAlt', 'seoTitle', 'seoDescription', 'planNotes'];
const editorialTextLimits = {role:160, client:160, actionLabel:80};
const jsonLimit = 256 * 1024;
// Match the private editor's expanded limit for all seven editorial languages.
const editorialJsonLimit = 768 * 1024;
const mediaLimit = 5 * 1024 * 1024;
const encoder = new TextEncoder();
const immutable = 'public, max-age=31536000, immutable';
const noStore = 'no-store';
const upsert = table => [
  `INSERT INTO ${table} (kind, slug, data, revision) VALUES (?1, ?2, ?3, ?4)`,
  'ON CONFLICT(kind, slug) DO UPDATE SET data = excluded.data, revision = excluded.revision',
  `WHERE excluded.revision > ${table}.revision`,
].join(' ');

class RequestError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function json(data, status = 200, cacheControl = noStore, extra = {}) {
  return Response.json(data, {status, headers: {
    'cache-control': cacheControl, 'x-content-type-options': 'nosniff', ...extra,
  }});
}

async function authorized(request, env) {
  const secret = env.CMS_PUBLISH_KEY;
  if (typeof secret !== 'string' || !/^[!-~]{32,512}$/.test(secret)) return false;
  const header = request.headers.get('authorization') ?? '';
  const token = /^Bearer ([!-~]{1,512})$/i.exec(header)?.[1];
  if (!token || typeof crypto.subtle.timingSafeEqual !== 'function') return false;
  const [expected, supplied] = await Promise.all([secret, token].map(value =>
    crypto.subtle.digest('SHA-256', encoder.encode(value))));
  return crypto.subtle.timingSafeEqual(expected, supplied);
}

async function readBytes(request, limit) {
  if (Number(request.headers.get('content-length')) > limit) throw new RequestError('Request is too large.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError('Request body is required.');
  const chunks = [];
  let size = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new RequestError('Request is too large.', 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

async function readJson(request, maxBytes = editorialJsonLimit) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
    throw new RequestError('Expected JSON content.', 415);
  }
  const bytes = await readBytes(request, maxBytes);
  let input;
  try {
    input = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
  } catch {
    throw new RequestError('Invalid JSON content.');
  }
  if (bytes.length > jsonLimit && !editorialKinds.has(input?.kind)) throw new RequestError('Request is too large.', 413);
  return input;
}

function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function cleanText(value, limit) {
  if (value == null) return '';
  if (typeof value !== 'string' || value.length > limit) throw new RequestError('Invalid content field.');
  return value.trim();
}

function cleanList(value, limit, normalize) {
  if (value == null) return [];
  if (!Array.isArray(value) || value.length > limit) throw new RequestError('Invalid content list.');
  return value.map(normalize).filter(Boolean);
}

function cleanImage(value) {
  const url = cleanText(value, 2048);
  if (!url) return '';
  if (/[\s<>"'\\\u0000-\u001f]/u.test(url) || url.startsWith('//')) throw new RequestError('Invalid image address.');
  let parsed;
  try {
    parsed = new URL(url, 'https://cms.invalid');
  } catch {
    throw new RequestError('Invalid image address.');
  }
  if (url.startsWith('/')) {
    const path = parsed.pathname;
    const valid = path.startsWith('/cms/media/')
      ? mediaPattern.test(path.slice('/cms/media/'.length))
      : /^\/(?:concept-02|guides|work|journal|sidefolio|assets|templates|design-system|kaviyan-concept\/tecreate-assets)\//.test(path);
    if (!valid) throw new RequestError('Invalid public image address.');
    return url;
  }
  if (!/^https:\/\//i.test(url) || parsed.username || parsed.password) throw new RequestError('Invalid image address.');
  return parsed.href;
}

function normalizeStructuredPublicImages(body) {
  for (const block of body.blocks) {
    if(block.example===true)throw new RequestError('Unconfirmed example data cannot be published.');
    if (block.type === 'image' || block.type === 'annotation') block.url = cleanImage(block.url);
    if (block.type === 'gallery') for (const image of block.images ?? []) image.url = cleanImage(image.url);
    for (const image of referenceBlockImages(block)) image.url = cleanImage(image.url);
  }
}

function cleanGalleryAlt(value, slots) {
  if (value == null) return undefined;
  if (!Array.isArray(value) || value.length > 8) throw new RequestError('Invalid image descriptions.');
  const descriptions = value.map(alt => alt == null ? null : cleanText(alt, textLimits.coverAlt));
  return slots.map(index => descriptions[index] ?? null);
}

function cleanDate(value) {
  const date = cleanText(value, 10);
  if (!date) return '';
  const parsed = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) throw new RequestError('Invalid calendar date.');
  return date;
}

function cleanAction(value) {
  const source = cleanText(value, 2048);
  if (!source) return '';
  if (/[\s<>"'\\\u0000-\u001f]/u.test(source) || source.startsWith('//') || !/^(?:\/|https:\/\/)/i.test(source)) throw new RequestError('Invalid action link.');
  let url;
  try { url = new URL(source, 'https://cms.invalid'); }
  catch { throw new RequestError('Invalid action link.'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new RequestError('Invalid action link.');
  return source.startsWith('/') ? url.pathname + url.search + url.hash : url.href;
}

const tags = value => cleanList(value, 12, tag => cleanText(tag, 80));

function cleanData(input, kind) {
  if (!record(input)) throw new RequestError('Invalid content.');
  // Project only public fields, even if a future dashboard sends extra editor metadata.
  const data = Object.fromEntries(Object.entries(textLimits).map(([field, limit]) => [field, cleanText(input[field], limit)]));
  if (!data.title) throw new RequestError('Content title is required.');
  const price = input.price ?? null;
  if (price !== null && (typeof price !== 'number' || !Number.isFinite(price) || price < 0 || price > 1000000)) {
    throw new RequestError('Invalid content price.');
  }
  if (input.enabled !== undefined && typeof input.enabled !== 'boolean') throw new RequestError('Invalid publication visibility.');
  data.price = price;
  if (kind === 'services' && input.planPrices != null) data.planPrices=validatePlanPrices(input.planPrices,RequestError);
  data.enabled = input.enabled !== false;
  data.cover = cleanImage(input.cover);
  if (kind === 'articles' && input.byline) data.byline = cleanText(input.byline, 120);
  const gallery = input.gallery ?? [];
  if (!Array.isArray(gallery) || gallery.length > 8) throw new RequestError('Invalid content list.');
  const images = gallery.map(cleanImage);
  const slots = images.flatMap((image, index) => image ? [index] : []);
  data.gallery = slots.map(index => images[index]);
  if (input.coverDecorative !== undefined) {
    if (typeof input.coverDecorative !== 'boolean') throw new RequestError('Invalid image description preference.');
    data.coverDecorative = input.coverDecorative;
  }
  const galleryAlt = cleanGalleryAlt(input.galleryAlt, slots);
  if (galleryAlt?.some(alt => alt !== null)) data.galleryAlt = galleryAlt;
  const included = value => cleanList(value, 30, item => cleanText(item, 240));
  data.includes = included(input.includes);
  const editorial = editorialKinds.has(kind);
  if (editorial) {
    for (const [field, limit] of Object.entries(editorialTextLimits)) data[field] = cleanText(input[field], limit);
    data.date = cleanDate(input.date);
    data.tags = tags(input.tags);
    data.actionUrl = cleanAction(input.actionUrl);
  }
  if (kind === 'articles' && input.structuredBody != null) {
    try { data.structuredBody = cleanArticleBlocks(input.structuredBody); } catch { throw new RequestError('Invalid article blocks.'); }
    normalizeStructuredPublicImages(data.structuredBody);
  }
  data.localizations = {};
  if (input.localizations != null && !record(input.localizations)) throw new RequestError('Invalid translated content.');
  for (const locale of locales) {
    const localized = input.localizations?.[locale];
    if (localized == null) continue;
    if (!record(localized)) throw new RequestError('Invalid translated content.');
    const sections = translatedFields.map(field => [field, cleanText(localized[field], textLimits[field])]);
    const translation = Object.fromEntries(sections.filter(([, value]) => value));
    if (kind === 'articles') {
      if (localized.byline) translation.byline = cleanText(localized.byline, 120);
      if (localized.cover) translation.cover = cleanImage(localized.cover);
    }
    if (kind === 'articles' && localized.structuredBody != null) {
      try { translation.structuredBody = cleanArticleBlocks(localized.structuredBody); } catch { throw new RequestError('Invalid article blocks.'); }
      normalizeStructuredPublicImages(translation.structuredBody);
    }
    const localizedGalleryAlt = cleanGalleryAlt(localized.galleryAlt, slots);
    if (localizedGalleryAlt?.some(alt => alt !== null)) translation.galleryAlt = localizedGalleryAlt;
    const extra = included(localized.includes);
    if (extra.length) translation.includes = extra;
    if (editorial) {
      for (const [field, limit] of Object.entries(editorialTextLimits)) {
        const value = cleanText(localized[field], limit);
        if (value) translation[field] = value;
      }
      const localTags = tags(localized.tags);
      if (localTags.length) translation.tags = localTags;
    }
    if (Object.keys(translation).length) data.localizations[locale] = translation;
  }
  if (kind === 'articles') data.readMinutes = journalReadMinutesByLanguage(data);
  return data;
}

async function contentRoute(request, env) {
  if (request.method === 'GET') {
    // Collection cards and search need summaries only. Keep full editorial bodies on their own pages.
    // Retrieve full data only for old article rows that predate computed metadata.
    // The full body is never assigned to the public payload.
    const {results} = await env.DB.prepare(`SELECT kind, slug, data, revision, NULL AS legacy_article FROM cms_published WHERE data IS NOT NULL
      UNION ALL SELECT kind, slug, json_remove(data, ${editorialBodyPaths}) AS data, revision,
      CASE WHEN kind = 'articles' AND json_type(data, '$.readMinutes') IS NULL THEN data ELSE NULL END AS legacy_article
      FROM cms_editorial_published WHERE data IS NOT NULL ORDER BY kind, slug`).all();
    const siteOrigin = getSiteOrigin(env.SITE_ORIGIN);
    const items = results.map(row => {
      const data=JSON.parse(row.data);
      if (row.legacy_article) data.readMinutes = journalReadMinutesByLanguage(JSON.parse(row.legacy_article));
      return {kind:row.kind, slug:row.slug, data:portableContentURLs(data, siteOrigin), revision:row.revision};
    });
    return json({items}, 200, 'public, max-age=30');
  }
  if (request.method !== 'PUT') return json({error:'Method not allowed.'}, 405, noStore, {allow:'GET, PUT'});
  if (!await authorized(request, env)) return json({error:'Authorization required.'}, 401, noStore, {'www-authenticate':'Bearer'});

  const input = await readJson(request);
  if (!record(input)) throw new RequestError('Invalid publication.');
  const {kind, slug, revision, operation} = input;
  if (!kinds.has(kind) || typeof slug !== 'string' || !slugPattern.test(slug) || reserved.has(slug)
      || (editorialKinds.has(kind) && editorialReserved.has(slug))
      || !Number.isSafeInteger(revision) || revision <= 0 || !['publish', 'unpublish'].includes(operation)) {
    throw new RequestError('Invalid publication.');
  }
  if (operation === 'unpublish' && input.data != null) throw new RequestError('An unpublish request cannot include content.');
  const data = operation === 'publish' ? JSON.stringify(cleanData(input.data, kind)) : null;
  const table = editorialKinds.has(kind) ? 'cms_editorial_published' : 'cms_published';
  const result = await env.DB.prepare(upsert(table)).bind(kind, slug, data, revision).run();
  if (!result.meta.changes) {
    const existing = await env.DB.prepare(`SELECT data, revision FROM ${table} WHERE kind = ? AND slug = ?`).bind(kind, slug).first();
    if (existing?.revision !== revision || existing.data !== data) throw new RequestError('Publication revision conflicts.', 409);
  }
  return json({ok:true, revision});
}

function imageType(bytes) {
  const ascii = (start, end) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return imageFormats.webp;
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((code, index) => bytes[index] === code)) return imageFormats.png;
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return imageFormats.jpg;
  if (['GIF87a', 'GIF89a'].includes(ascii(0, 6))) return imageFormats.gif;
  if (ascii(4, 8) === 'ftyp' && ['avif', 'avis'].includes(ascii(8, 12))) return imageFormats.avif;
  return '';
}

async function digestHex(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function mediaRoute(request, env, id) {
  const extension = mediaPattern.exec(id)?.[2];
  if (!extension) return json({error:'Image not found.'}, 404);
  const contentType = imageFormats[extension];
  if (request.method === 'GET' || request.method === 'HEAD') {
    const image = await env.MEDIA[request.method === 'HEAD' ? 'head' : 'get'](id);
    if (!image || image.httpMetadata?.contentType !== contentType) return json({error:'Image not found.'}, 404);
    const headers = {
      'content-type': contentType, 'content-length': String(image.size), 'cache-control': immutable,
      'x-content-type-options': 'nosniff', etag: image.httpEtag,
    };
    return new Response(request.method === 'HEAD' ? null : image.body, {headers});
  }
  if (request.method !== 'PUT') return json({error:'Method not allowed.'}, 405, noStore, {allow:'GET, HEAD, PUT'});
  if (!await authorized(request, env)) return json({error:'Authorization required.'}, 401, noStore, {'www-authenticate':'Bearer'});
  if (request.headers.get('content-type')?.toLowerCase() !== contentType) throw new RequestError('Image format does not match its address.', 415);
  const bytes = await readBytes(request, mediaLimit);
  if (imageType(bytes) !== contentType) throw new RequestError('Invalid image format.', 415);

  // Conditional create prevents simultaneous writes from overwriting the same public URL.
  const sha256 = await digestHex(bytes);
  const stored = await env.MEDIA.put(id, bytes, {
    onlyIf: new Headers({'If-None-Match':'*'}),
    httpMetadata: {contentType},
    customMetadata: {sha256},
  });
  if (!stored) {
    const existing = await env.MEDIA.head(id);
    if (existing?.httpMetadata?.contentType !== contentType || existing?.customMetadata?.sha256 !== sha256) {
      throw new RequestError('Image address is already in use.', 409);
    }
  }
  return json({ok:true}, stored ? 201 : 200);
}

async function staticResponse(request, assets, url) {
  const response = await assets.fetch(request);
  if (response.status !== 404 || !['GET', 'HEAD'].includes(request.method)) return response;

  const path = url.pathname.replace(/\/+$/, '');
  const name = path.split('/').at(-1);
  const destination = request.headers.get('sec-fetch-dest');
  const accept = request.headers.get('accept');
  if (/^\/(?:api|cms|dashboard)(?:\/|$)|\/\./i.test(path) ||
      (name.includes('.') && !name.toLowerCase().endsWith('.html')) ||
      (destination && !['document', 'iframe'].includes(destination)) ||
      (accept && !/(?:^|,)\s*(?:text\/html|\*\/\*)(?=\s*[,;]|\s*$)/i.test(accept))) return response;

  // Worker assets expose standalone .html files at their extensionless address.
  const page = await assets.fetch(new Request(new URL('/404', url), {method:request.method}));
  if (!page.ok) return response;
  return new Response(request.method === 'HEAD' ? null : page.body, {status:404, headers:{
    'content-type':'text/html; charset=utf-8', 'cache-control':noStore, 'x-content-type-options':'nosniff',
  }});
}

function runTelegram(env, operationId) {
  return deliverTelegram(env, operationId).catch(() => console.error('Telegram notification unavailable'));
}

// Source-only builds also serve the same reader runtime without a private overlay.
// No storage or analytics access: legacy gallery enhancement, chart and block mounts.
function articleInteractions(request) {
  if (!['GET','HEAD'].includes(request.method)) return json({error:'Method not allowed.'},405,noStore,{allow:'GET, HEAD'});
  const js = '(' + mountArticleCharts.toString() + ')(document,(' + plotSVG.toString() + '));\n' +
    '(' + mountArticleInteractions.toString() + ')(document);\n' +
    '(' + mountDataReference.toString() + ')(document);\n' + '(' + mountEditorialReference.toString() + ')(document);\n' + '(' + mountProcessReference.toString() + ')(document);\n' +
    'for(const host of document.querySelectorAll(".journal-post .cms-editorial-gallery"))(' + journalGallery.toString() + ')(host);\n';
  return new Response(request.method==='HEAD'?null:js,{headers:{'content-type':'application/javascript; charset=utf-8','cache-control':'public, max-age=3600','x-content-type-options':'nosniff'}});
}

export default {
  scheduled(_event, env, context) {
    context.waitUntil(runTelegram(env));
  },
  async fetch(request, env, context) {
    const url = new URL(request.url);
    const {pathname} = url;
    if (pathname === '/cms/article-interactions.js') return articleInteractions(request);
    if (pathname === '/cms/footer-socials' || pathname.startsWith('/cms/kai/') || pathname.startsWith('/cms/site-settings/')) {
      return await siteSettingsRoute(request, env, url, {authorized, readJson, json}) ?? json({error:'Not found.'},404);
    }
    if (pathname === '/cms/operations/telegram-pairing') {
      if (request.method !== 'POST') return json({error:'Method not allowed.'}, 405, noStore, {allow:'POST'});
      if (!await authorized(request, env)) return json({error:'Authorization required.'}, 401, noStore);
      try {
        return json(await checkTelegramPairing(env), 200, noStore);
      } catch {
        return json({error:'Telegram setup status unavailable.'}, 503, noStore);
      }
    }
    if (pathname === '/cms/growth' || pathname === '/cms/operations/growth') {
      return growthRoute(request, env, url, {authorized});
    }
    if (pathname === '/cms/intake' || pathname.startsWith('/cms/intake/') || pathname === '/cms/operations' || pathname.startsWith('/cms/operations/')) {
      try {
        const response = await operationsRoute(request, env, url, {authorized});
        if (pathname === '/cms/intake' && response?.status === 201 && context && env.TELEGRAM_BOT_TOKEN) {
          context.waitUntil(response.clone().json().then(({id}) => runTelegram(env, id))
            .catch(() => console.error('Telegram notification could not start')));
        }
        return response ?? json({error:'Not found.'},404);
      } catch {
        console.error('Operations endpoint unavailable', request.method);
        return json({error:'Requests are temporarily unavailable.'},503);
      }
    }
    const isContent = pathname === '/cms/content';
    const isMedia = pathname.startsWith('/cms/media/');
    if (!isContent && !isMedia) {
      try {
        const editorial = await editorialResponse(request, env, url);
        if (editorial) return editorial;
      } catch {
        console.error('Editorial content unavailable. Serving the existing page.');
      }
      return staticResponse(request, env.ASSETS, url);
    }
    try {
      return await (isContent ? contentRoute(request, env) : mediaRoute(request, env, pathname.slice('/cms/media/'.length)));
    } catch (error) {
      if (error instanceof RequestError) return json({error:error.message}, error.status);
      console.error('CMS endpoint unavailable', request.method, isContent ? 'content' : 'media');
      return json({error:'Publishing storage is unavailable.'}, 503);
    }
  },
};

