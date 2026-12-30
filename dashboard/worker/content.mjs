import {validatePlanPrices} from '../ui/service-prices.mjs';
import {cleanArticleBlocks,referenceBlockImages} from '../ui/article-blocks.js';
import {getSiteOrigin, portableContentURLs} from './site-origin.mjs';

const editorialKinds = new Set(['articles', 'work', 'guides']);
export const kinds = new Set(['products', 'services', 'pages', ...editorialKinds]);
const locales = ['fa', 'es', 'de', 'ar', 'zh-cn', 'zh-tw'];
const limits = {
  title: 160, summary: 600, body: 16000, coverAlt: 240, category: 72,
  platform: 48, seoTitle: 160, seoDescription: 320, planNotes: 3000,
};
const localFields = ['title', 'summary', 'body', 'coverAlt', 'seoTitle', 'seoDescription', 'planNotes'];
const reserved = new Set(['product', 'request', 'checkout', 'index', 'admin']);
const editorialReserved = new Set(['all-posts', 'topics', 'fa', 'assets', 'fonts']);
const editorialTextLimits = {role:160, client:160, actionLabel:80};
// Seven languages can fill the editorial fields with over 512 KiB of UTF-8 text.
const editorialJsonLimit = 768 * 1024;
const idPattern = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const relativeURLBase = 'https://cms.invalid';
const structuredUpload = /^\/media\/[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:webp|png|jpg|gif|avif)$/i;
export function structuredReleaseEnabled(env) {
  try { const actual=new URL(env.SITE_ORIGIN); if(env.STUDIO_STRUCTURED_RELEASE==='production') return env.STUDIO_ROLE==='admin' && env.STUDIO_PUBLIC_ORIGIN==='https://helloyasin.com' && actual.origin==='https://helloyasin.com'; return env.STUDIO_STRUCTURED_RELEASE === 'staging' && env.STUDIO_STAGING_ORIGIN === actual.origin && actual.protocol === 'https:' && actual.hostname !== 'helloyasin.com' && !actual.hostname.endsWith('.helloyasin.com'); } catch { return false; }
}
const articleFence = /^```(?:[a-z0-9_+-]{1,24})?$/i;
const articleUpload = /^!\[[^\]\n]*\]\((\/media\/[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:webp|png|jpg|gif|avif))(?:[?#][^\s)]*)?\)$/;

// Image-bearing structured blocks share the same validation and release rules.
function structuredImages(block) {
  if (block.type === 'image' || block.type === 'annotation') return [block];
  if (block.type === 'gallery') return block.images ?? [];
  return referenceBlockImages(block);
}
function normalizeStructuredImages(body) {
  for (const block of body.blocks) for (const image of structuredImages(block)) image.url = safeImage(image.url);
}
export function articleUploads(data) {
  const bodies = [data.body, ...Object.values(data.localizations ?? {}).map(copy => copy.body)];
  const sources = new Set();
  for (const body of bodies) {
    if (!body) continue;
    let code = false;
    for (const raw of body.split(/\r?\n/)) {
      const line = raw.trim();
      if (code) {
        if (line === '```') code = false;
      } else if (articleFence.test(line)) code = true;
      else {
        const file = articleUpload.exec(line)?.[1];
        if (file) sources.add(file);
      }
    }
  }
  for (const copy of [data,...Object.values(data.localizations ?? {})]) {
    if (copy?.cover?.startsWith('/media/')) sources.add(copy.cover);
    for (const block of copy?.structuredBody?.blocks ?? []) for (const image of structuredImages(block)) if (image.url?.startsWith('/media/')) {
      if (!structuredUpload.test(image.url)) throw new ContentError('Invalid uploaded block image.');
      sources.add(image.url);
    }
  }
  return [...sources];
}

export class ContentError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function adminJson(data, status = 200) {
  return Response.json(data, {status, headers: {'cache-control': 'private, no-store'}});
}

export function validIdentity(kind, slug) {
  return kinds.has(kind) && idPattern.test(slug) && !reserved.has(slug) &&
    !(editorialKinds.has(kind) && editorialReserved.has(slug));
}

function cleanText(value, key, max) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string' || value.length > max) throw new ContentError(`${key} must be ${max} characters or fewer.`);
  return value.trim();
}

function list(value, limit, validate, name) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > limit) throw new ContentError(`${name} supports up to ${limit} entries.`);
  return value.map(validate).filter(Boolean);
}

function galleryDescriptions(value, slots) {
  if (value == null) return undefined;
  if (!Array.isArray(value) || value.length > 8) throw new ContentError('Gallery image descriptions support up to 8 entries.');
  const descriptions = value.map(alt => alt == null ? null : cleanText(alt, 'Gallery image description', limits.coverAlt));
  const aligned = slots.map(({index}) => descriptions[index] ?? null);
  while (aligned.length && aligned[aligned.length - 1] === null) aligned.pop();
  return aligned.length ? aligned : undefined;
}

export function safeImage(value) {
  const source = cleanText(value, 'Image URL', 2048);
  if (!source) return '';
  if (/[\s<>"'\\\u0000-\u001f]/u.test(source) || source.startsWith('//')) throw new ContentError('Enter an HTTPS image URL or use an uploaded image.');
  if (source.startsWith('/')) {
    const parsed = new URL(source, relativeURLBase);
    if (parsed.origin !== relativeURLBase || !/^\/(?:media|cms\/media|concept-02|guides|work|journal|sidefolio|assets|templates|design-system|kaviyan-concept\/tecreate-assets)\//.test(parsed.pathname)) {
      throw new ContentError('Choose an approved image or enter its HTTPS URL.');
    }
    if (/^\/(?:media|cms\/media)\//.test(parsed.pathname) && !/^\/(?:media|cms\/media)\/[a-f0-9-]{36}\.(?:webp|png|jpg|gif|avif)$/i.test(parsed.pathname)) {
      throw new ContentError('Invalid uploaded image.');
    }
    return source;
  }
  let parsed;
  try { parsed = new URL(source); } catch { throw new ContentError('Enter a valid HTTPS image URL.'); }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw new ContentError('Enter a valid HTTPS image URL.');
  return parsed.href;
}

function safeDate(value) {
  const date = cleanText(value, 'Date', 10);
  if (!date) return '';
  const parsed = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new ContentError('Enter a valid calendar date.');
  }
  return date;
}

function safeAction(value) {
  const source = cleanText(value, 'Link URL', 2048);
  if (!source) return '';
  if (/[\s<>"'\\\u0000-\u001f]/u.test(source) || source.startsWith('//') || !/^(?:\/|https:\/\/)/i.test(source)) {
    throw new ContentError('Enter an HTTPS link or a website path beginning with /.');
  }
  let url;
  try { url = new URL(source, relativeURLBase); }
  catch { throw new ContentError('Enter a valid link.'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new ContentError('Enter a valid HTTPS link.');
  return source.startsWith('/') ? url.pathname + url.search + url.hash : url.href;
}

const safeTags = value => list(value, 12, tag => cleanText(tag, 'Tag', 80), 'Tags');

export function cleanContent(input, kind) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new ContentError('Enter valid content.');
  const data = Object.fromEntries(Object.entries(limits).map(([field, max]) => [field, cleanText(input[field], field, max)]));
  if (!data.title) throw new ContentError('Enter a title.');
  const price = input.price === '' || input.price === undefined ? null : input.price;
  if (price !== null && (typeof price !== 'number' || !Number.isFinite(price) || price < 0 || price > 1000000)) throw new ContentError('Enter a valid USD price.');
  data.price = price === null ? null : Math.round(price * 100) / 100;
  if (kind === 'services' && input.planPrices != null) data.planPrices=validatePlanPrices(input.planPrices,ContentError);
  data.enabled = input.enabled !== false;
  data.cover = safeImage(input.cover);
  if (kind === 'articles' && input.byline) data.byline = cleanText(input.byline, 'Byline', 120);
  if (input.coverDecorative !== undefined) {
    if (typeof input.coverDecorative !== 'boolean') throw new ContentError('Choose whether the cover image is decorative.');
    data.coverDecorative = input.coverDecorative;
  }
  const gallerySlots = list(input.gallery, 8, (value, index) => {
    const url = safeImage(value);
    return url ? {url,index} : null;
  }, 'Gallery');
  data.gallery = gallerySlots.map(({url}) => url);
  const galleryAlt = galleryDescriptions(input.galleryAlt, gallerySlots);
  if (galleryAlt) data.galleryAlt = galleryAlt;
  data.includes = list(input.includes, 30, value => cleanText(value, 'Included item', 240), 'Included items');
  const editorial = editorialKinds.has(kind);
  if (editorial) {
    for (const [field, max] of Object.entries(editorialTextLimits)) data[field] = cleanText(input[field], field, max);
    data.date = safeDate(input.date);
    data.tags = safeTags(input.tags);
    data.actionUrl = safeAction(input.actionUrl);
  }
  if (kind === 'articles' && input.structuredBody != null) {
    try { data.structuredBody = cleanArticleBlocks(input.structuredBody); } catch { throw new ContentError('Invalid article blocks.'); }
    normalizeStructuredImages(data.structuredBody);
  }
  data.localizations = {};
  for (const locale of locales) {
    const supplied = input.localizations?.[locale];
    if (supplied === null || supplied === undefined) continue;
    if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied)) throw new ContentError('Enter valid translated content.');
    const copy = {};
    if (kind === 'articles') {
      if (supplied.byline) copy.byline = cleanText(supplied.byline, 'Byline', 120);
      if (supplied.cover) copy.cover = safeImage(supplied.cover);
    }
    if (kind === 'articles' && supplied.structuredBody != null) {
      try { copy.structuredBody = cleanArticleBlocks(supplied.structuredBody); } catch { throw new ContentError('Invalid article blocks.'); }
      normalizeStructuredImages(copy.structuredBody);
    }
    for (const field of localFields) {
      const value = cleanText(supplied[field], field, limits[field]);
      if (value) copy[field] = value;
    }
    const includes = list(supplied.includes, 30, value => cleanText(value, 'Included item', 240), 'Included items');
    if (includes.length) copy.includes = includes;
    const localizedGalleryAlt = galleryDescriptions(supplied.galleryAlt, gallerySlots);
    if (localizedGalleryAlt) copy.galleryAlt = localizedGalleryAlt;
    if (editorial) {
      for (const [field, max] of Object.entries(editorialTextLimits)) {
        const value = cleanText(supplied[field], field, max);
        if (value) copy[field] = value;
      }
      const tags = safeTags(supplied.tags);
      if (tags.length) copy.tags = tags;
    }
    if (Object.keys(copy).length) data.localizations[locale] = copy;
  }
  return data;
}

export async function readAdminJson(request, maxBytes = 256 * 1024) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new ContentError('Send JSON content.', 415);
  if (Number(request.headers.get('content-length')) > maxBytes) throw new ContentError('This request is too large.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new ContentError('Send JSON content.');
  const decoder = new TextDecoder();
  let text = '', size = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new ContentError('This request is too large.', 413);
    }
    text += decoder.decode(value, {stream: true});
  }
  try { return JSON.parse(text + decoder.decode()); }
  catch { throw new ContentError('The request body is not valid JSON.'); }
}

export function sameOrigin(request, url) {
  return request.headers.get('origin') === url.origin;
}

const contentTable = kind => editorialKinds.has(kind) ? 'cms_editorial' : 'cms_records';
const currentRow = (db, kind, slug) => db.prepare(`SELECT * FROM ${contentTable(kind)} WHERE kind = ? AND slug = ?`).bind(kind, slug).first();

function toItem(row, base, kind, slug, siteOrigin) {
  return {
    kind, slug, base: portableContentURLs(base?.data ?? null, siteOrigin),
    draft: row?.draft ? portableContentURLs(JSON.parse(row.draft), siteOrigin) : null,
    published: row?.published ? portableContentURLs(JSON.parse(row.published), siteOrigin) : null,
    revision: row?.revision ?? 0, updatedAt: row?.updated_at ?? null,
    pending: row?.pending ?? null,
  };
}

function checkedRevision(value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new ContentError('Reload this item before saving.', 409);
  return value;
}

function assertChanged(result) {
  if (!result?.meta?.changes) throw new ContentError('This item changed in another tab. Reload it, then try again.', 409);
}

function releaseData(data, base, kind) {
  if (!data || !base || !editorialKinds.has(kind)) return data;
  const localizations = Object.fromEntries(Object.entries(data.localizations ?? {}).map(([locale, copy]) => [locale, {
    ...copy, body: copy.body === base.data.localizations?.[locale]?.body ? '' : copy.body,
  }]));
  const galleryHasDescriptions = [data,...Object.values(localizations)].some(copy => copy.galleryAlt?.length);
  const usesOriginalGallery = JSON.stringify(data.gallery) === JSON.stringify(base.data.gallery ?? []);
  return {
    ...data,
    body: data.body === base.data.body ? '' : data.body,
    cover: data.cover === (base.data.cover ?? '') ? '' : data.cover,
    gallery: usesOriginalGallery && !galleryHasDescriptions ? [] : data.gallery,
    localizations,
  };
}

export async function contentRoute(request, env, url, {baseContent, publish}) {
  const match = url.pathname.match(/^\/api\/content(?:\/([a-z]+)\/([a-z0-9-]+)(?:\/(publish|unpublish))?)?$/);
  if (!match) return null;
  const [,kind,slug,action] = match;
  const method = request.method;
  const db = env.DB;
  const siteOrigin = getSiteOrigin(env.SITE_ORIGIN);
  if (method === 'GET' && !kind) {
    const active = 'WHERE draft IS NOT NULL OR published IS NOT NULL OR pending IS NOT NULL';
    const {results} = await db.prepare(`SELECT * FROM cms_records ${active} UNION ALL SELECT * FROM cms_editorial ${active}`).all();
    const rows = new Map(results.map(row => [`${row.kind}/${row.slug}`, row]));
    const items = baseContent.map(base => {
      const identity = `${base.kind}/${base.slug}`;
      const row = rows.get(identity);
      rows.delete(identity);
      return toItem(row, base, base.kind, base.slug, siteOrigin);
    });
    for (const row of rows.values()) items.push(toItem(row, null, row.kind, row.slug, siteOrigin));
    return adminJson({items, publicationAvailable: Boolean(env.CMS_PUBLISH_KEY), structuredPublicationAvailable: structuredReleaseEnabled(env)});
  }
  if (!kind || !validIdentity(kind, slug)) throw new ContentError('Content item was not found.', 404);
  const table = contentTable(kind);
  const base = baseContent.find(item => item.kind === kind && item.slug === slug);
  const row = await currentRow(db, kind, slug);
  const item = () => currentRow(db, kind, slug).then(value => toItem(value, base, kind, slug, siteOrigin));
  if (method === 'GET' && !action) {
    if (!base && !row) throw new ContentError('Content item was not found.', 404);
    return adminJson({item: toItem(row, base, kind, slug, siteOrigin)});
  }
  if (!sameOrigin(request, url)) throw new ContentError('This request must come from the dashboard.', 403);
  if ((!action && !['PUT', 'DELETE'].includes(method)) || (action && method !== 'POST')) throw new ContentError('This action is unavailable.', 405);
  const maxBytes = method === 'PUT' && editorialKinds.has(kind) ? editorialJsonLimit : undefined;
  const input = await readAdminJson(request, maxBytes);
  let revision = checkedRevision(input?.revision);
  if (method === 'PUT' && revision === 0 && row && !row.draft && !row.published && !row.pending) revision = row.revision;
  if ((row?.revision ?? 0) !== revision) throw new ContentError('This item changed in another tab. Reload it, then try again.', 409);
  if (row?.pending && row.pending !== action) throw new ContentError('This item has a pending publication. Retry that publication first.', 409);
  if (!base && (kind === 'services' || kind === 'pages')) throw new ContentError('Choose an existing page or service.', 404);
  const now = new Date().toISOString();
  if (method === 'PUT') {
    const payload = JSON.stringify(cleanContent(input.data, kind));
    if (!row) {
      assertChanged(await db.prepare(`INSERT OR IGNORE INTO ${table} (kind, slug, draft, revision, updated_at) VALUES (?, ?, ?, 1, ?)`).bind(kind, slug, payload, now).run());
    } else {
      assertChanged(await db.prepare(`UPDATE ${table} SET draft = ?, revision = revision + 1, updated_at = ? WHERE kind = ? AND slug = ? AND revision = ? AND pending IS NULL`).bind(payload, now, kind, slug, revision).run());
    }
    return adminJson({item: await item()});
  }
  if (method === 'DELETE') {
    if (!row || row.published) throw new ContentError('Unpublish this item before deleting its draft.', 409);
    // Keep the revision counter so a previously published slug can be used again safely.
    assertChanged(await db.prepare(`UPDATE ${table} SET draft = NULL, revision = revision + 1, updated_at = ? WHERE kind = ? AND slug = ? AND revision = ? AND pending IS NULL`).bind(now, kind, slug, revision).run());
    return adminJson({ok: true});
  }
  if (!env.CMS_PUBLISH_KEY) throw new ContentError('Publishing is not connected yet. Your draft is still saved.', 503);
  const data = action === 'publish' && row?.draft ? JSON.parse(row.draft) : null;
  if (!row || (action === 'publish' ? !data : !row.published)) throw new ContentError(action === 'publish' ? 'Save a draft before publishing.' : 'This item has no published changes.', 409);
  if (data && kind === 'articles' && [data,...Object.values(data.localizations ?? {})].some(copy => copy?.structuredBody?.blocks?.some(block=>block.example===true))) throw new ContentError('Review demo example data and confirm it as article content before publishing. Your draft is still saved.',409);
  if (data && kind === 'articles' && !structuredReleaseEnabled(env) && [data,...Object.values(data.localizations ?? {})].some(copy => copy?.structuredBody?.blocks?.length)) throw new ContentError('Structured articles are draft-only until the public renderer is ready.', 409);
  if (data) {
    const inline = kind === 'articles' ? articleUploads(data) : [];
    for (const source of new Set([data.cover, ...data.gallery, ...inline].filter(value => value.startsWith('/media/')))) {
      if (!await db.prepare('SELECT id FROM cms_media WHERE id = ?').bind(source.slice('/media/'.length)).first()) {
        throw new ContentError('One of these uploaded images is missing.', 409);
      }
    }
  }
  if (!row.pending) {
    assertChanged(await db.prepare(`UPDATE ${table} SET pending = ? WHERE kind = ? AND slug = ? AND revision = ? AND pending IS NULL`).bind(action, kind, slug, revision).run());
  }
  await publish({kind, slug, data: releaseData(data, base, kind), operation: action, revision: revision + 1}, env);
  const payload = data ? JSON.stringify(data) : null;
  const publication = await db.prepare(`UPDATE ${table} SET published = ?, revision = revision + 1, pending = NULL, updated_at = ? WHERE kind = ? AND slug = ? AND revision = ? AND pending = ?`).bind(payload, now, kind, slug, revision, action).run();
  if (!publication.meta.changes) {
    const current = await item();
    if (current.revision !== revision + 1 || current.pending) assertChanged(publication);
  }
  return adminJson({item: await item()});
}

