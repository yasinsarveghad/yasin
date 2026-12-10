import {growthDevices, growthLanding, growthOutcomeReasons, growthSources, isAvailableProduct} from './operations.mjs';

const dayMs = 86400000;
const eventLimit = 4096;
const dailyLimit = 50000;
const events = new Set(['view', 'start', 'zero-search']);
const topics = new Set(['resume', 'blog', 'storefront', 'software', 'other']);
const localeCodes = new Set([
  'en-US', 'en-GB', 'en-CA', 'en-AU', 'en-AE', 'fa-IR', 'es-ES', 'es-MX', 'es-CO', 'es-CL', 'es-AR',
  'de-DE', 'de-AT', 'de-CH', 'ar-AE', 'ar-SA', 'ar-QA', 'ar-KW', 'zh-CN', 'zh-TW',
]);
const languageDefaults = {en:'en-US', fa:'fa-IR', es:'es-ES', de:'de-DE', ar:'ar-AE', zh:'zh-CN',
  'zh-Hans':'zh-CN', 'zh-Hant':'zh-TW'};
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const allowedFields = new Set(['event', 'slug', 'topic', 'session', 'source', 'device', 'locale']);
const encoder = new TextEncoder();
const cacheHeaders = {'cache-control':'no-store', 'x-content-type-options':'nosniff'};
const productSlug = slug => typeof slug === 'string' && slug.length <= 64 && slugPattern.test(slug);
const dayAt = milliseconds => new Date(milliseconds).toISOString().slice(0, 10);

class GrowthError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function json(data, status = 200, headers = {}) {
  return Response.json(data, {status, headers:{...cacheHeaders, ...headers}});
}

function knownLocale(locale) {
  if (typeof locale !== 'string' || locale.length > 16) return null;
  let canonical;
  try {
    [canonical] = Intl.getCanonicalLocales(locale);
  } catch {
    return null;
  }
  return localeCodes.has(canonical) ? canonical
    : Object.hasOwn(languageDefaults, canonical) ? languageDefaults[canonical] : null;
}

async function eventJson(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
    throw new GrowthError('Expected JSON content.', 415);
  }
  if (Number(request.headers.get('content-length')) > eventLimit) throw new GrowthError('Event is too large.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new GrowthError('Expected an event.');
  const decoder = new TextDecoder('utf-8', {fatal:true});
  let size = 0, text = '';
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      size += value.byteLength;
      if (size > eventLimit) {
        await reader.cancel();
        throw new GrowthError('Event is too large.', 413);
      }
      text += decoder.decode(value, {stream:true});
    }
  } catch (error) {
    if (error instanceof GrowthError) throw error;
    throw new GrowthError('Invalid event JSON.');
  }
}

async function recordEvent(request, env, url) {
  if (request.headers.get('origin') !== url.origin) throw new GrowthError('Use the Store to send an event.', 403);
  const data = await eventJson(request);
  if (!data || typeof data !== 'object' || Array.isArray(data) || Object.keys(data).some(key => !allowedFields.has(key))) {
    throw new GrowthError('Invalid event.');
  }
  const {event, slug, topic, session, source, device} = data;
  const locale = knownLocale(data.locale);
  if (!events.has(event) || typeof session !== 'string' || !uuidPattern.test(session)
      || !growthSources.has(source) || !growthDevices.has(device) || !locale) {
    throw new GrowthError('Invalid event.');
  }
  const zeroSearch = event === 'zero-search';
  if (zeroSearch ? !topics.has(topic) || Object.hasOwn(data, 'slug') : !productSlug(slug) || Object.hasOwn(data, 'topic')) {
    throw new GrowthError('Invalid event target.');
  }
  if (!zeroSearch && !await isAvailableProduct(env.DB, slug)) throw new GrowthError('Product not found.', 404);

  const day = dayAt(Date.now());
  const target = zeroSearch ? topic : slug;
  // Only an event-scoped hash is kept. The server date rolls uniqueness forward at midnight UTC.
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode([day, event, target, session.toLowerCase()].join('/')));
  const fingerprint = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  await env.DB.prepare(
    'INSERT INTO cms_growth_dedupe (fingerprint, day, event, target, source, device, locale) ' +
    'SELECT ?, ?, ?, ?, ?, ?, ? WHERE COALESCE((SELECT total FROM cms_growth_volume WHERE day = ?), 0) < ? ' +
    'ON CONFLICT (fingerprint) DO NOTHING',
  ).bind(fingerprint, day, event, target, source, device, locale, day, dailyLimit).run();
  return new Response(null, {status:204, headers:cacheHeaders});
}

// The reserved .invalid domain marks synthetic submissions which can stay in Orders for inspection.
const countedProductOrders = "kind = 'product' AND lower(email) NOT LIKE '%.invalid'";
const websiteRequests = [
  "WITH requests AS (SELECT slug, locale, json_extract(details, '$.growthSource') AS source,",
  "json_extract(details, '$.growthDevice') AS device FROM cms_operations",
  `WHERE ${countedProductOrders} AND idempotency_key LIKE 'public:%' AND created_at >= ?1 AND created_at < ?2)`,
  "SELECT 'products' AS dimension, slug AS label, 'request' AS event, COUNT(*) AS total FROM requests GROUP BY slug",
  "UNION ALL SELECT 'sources', source, 'request', COUNT(*) FROM requests GROUP BY source",
  "UNION ALL SELECT 'devices', device, 'request', COUNT(*) FROM requests GROUP BY device",
  "UNION ALL SELECT 'locales', locale, 'request', COUNT(*) FROM requests GROUP BY locale",
].join(' ');

const acquisition = [
  "WITH submissions AS (SELECT kind, json_extract(details, '$.growthSource') AS source,",
  "NULLIF(json_extract(details, '$.growthLanding'), '') AS landing, status, payment_status",
  "FROM cms_operations WHERE idempotency_key LIKE 'public:%' AND lower(email) NOT LIKE '%.invalid'",
  "AND created_at >= ?1 AND created_at < ?2),",
  "counts AS (SELECT *, CASE WHEN kind != 'message' AND status IN ('confirmed', 'in-progress', 'completed')",
  "THEN 1 ELSE 0 END AS confirmed, CASE WHEN kind != 'message' AND payment_status = 'paid'",
  "THEN 1 ELSE 0 END AS paid FROM submissions),",
  "landings AS (SELECT kind, landing, COUNT(*) AS requests, SUM(confirmed) AS confirmed, SUM(paid) AS paid",
  "FROM counts GROUP BY kind, landing ORDER BY requests DESC, kind, landing LIMIT 20)",
  "SELECT 'kind' AS dimension, kind, NULL AS label, COUNT(*) AS requests, SUM(confirmed) AS confirmed,",
  "SUM(paid) AS paid FROM counts GROUP BY kind",
  "UNION ALL SELECT 'source', kind, source, COUNT(*), SUM(confirmed), SUM(paid) FROM counts GROUP BY kind, source",
  "UNION ALL SELECT 'landing', kind, landing, requests, confirmed, paid FROM landings",
  "ORDER BY dimension, requests DESC, kind, label",
].join(' ');

function acquisitionFor(rows) {
  const result = {kinds:[], sources:[], landings:[]};
  for (const {dimension, kind, label, ...counts} of rows) {
    const row = {kind, ...counts};
    if (dimension === 'kind') result.kinds.push(row);
    if (dimension === 'source') result.sources.push({...row, source:growthSources.has(label) ? label : 'unknown'});
    if (dimension === 'landing') result.landings.push({...row, path:growthLanding(label) || null});
  }
  return result;
}

const eventBreakdowns = [
  'WITH metrics AS (SELECT event, target, source, device, locale, total FROM cms_growth_daily WHERE day BETWEEN ?1 AND ?2)',
  "SELECT 'products' AS dimension, target AS label, event, SUM(total) AS total FROM metrics WHERE event != 'zero-search' GROUP BY target, event",
  "UNION ALL SELECT 'sources', source, event, SUM(total) FROM metrics WHERE event != 'zero-search' GROUP BY source, event",
  "UNION ALL SELECT 'devices', device, event, SUM(total) FROM metrics WHERE event != 'zero-search' GROUP BY device, event",
  "UNION ALL SELECT 'locales', locale, event, SUM(total) FROM metrics WHERE event != 'zero-search' GROUP BY locale, event",
  "UNION ALL SELECT 'topics', target, event, SUM(total) FROM metrics WHERE event = 'zero-search' GROUP BY target, event",
].join(' ');

const receivedPayments = [
  "WITH receipts AS (SELECT slug, json_extract(payment_received, '$.currency') AS currency,",
  "json_extract(payment_received, '$.amount') AS amount, json_extract(payment_received, '$.date') AS paid_day",
  `FROM cms_operations WHERE ${countedProductOrders} AND payment_received IS NOT NULL)`,
  "SELECT slug, currency, SUM(CAST(ROUND(amount * 100) AS INTEGER)) AS cents FROM receipts",
  "WHERE paid_day BETWEEN ?1 AND ?2 AND currency GLOB '[A-Z][A-Z][A-Z]'",
  "AND typeof(amount) IN ('integer', 'real') AND amount > 0 GROUP BY slug, currency",
].join(' ');

const cancellationOutcomes = [
  'WITH current_cancellations AS (SELECT id, updated_at, outcome_reason FROM cms_operations',
  `WHERE ${countedProductOrders} AND status = 'cancelled' AND outcome_reason != ''),`,
  'changes AS (SELECT activity.operation_id, activity.status, activity.created_at,',
  'LAG(activity.status) OVER (PARTITION BY activity.operation_id ORDER BY activity.revision) AS prior',
  'FROM cms_operations_activity AS activity JOIN current_cancellations ON current_cancellations.id = activity.operation_id),',
  "cancellations AS (SELECT operation_id, MAX(created_at) AS changed_at FROM changes WHERE status = 'cancelled'",
  "AND COALESCE(prior, '') != 'cancelled' GROUP BY operation_id)",
  'SELECT outcome_reason AS reason, COUNT(*) AS count FROM current_cancellations',
  'LEFT JOIN cancellations ON cancellations.operation_id = current_cancellations.id',
  'WHERE COALESCE(cancellations.changed_at, current_cancellations.updated_at) >= ?1',
  'AND COALESCE(cancellations.changed_at, current_cancellations.updated_at) < ?2 GROUP BY outcome_reason',
].join(' ');

const currentQueue = [
  "SELECT COUNT(CASE WHEN status = 'new' THEN 1 END) AS new_count,",
  "COUNT(CASE WHEN status = 'waiting' THEN 1 END) AS waiting_count,",
  "COUNT(CASE WHEN due_date < ? AND status NOT IN ('completed', 'cancelled', 'archived') THEN 1 END) AS overdue_count",
  `FROM cms_operations WHERE ${countedProductOrders}`,
].join(' ');

const labels = {products:'slug', sources:'source', devices:'device', locales:'locale'};
const counter = {view:'views', start:'starts', request:'requests'};
const orderMetrics = (left, right) => right.requests - left.requests || right.starts - left.starts || right.views - left.views;

function labelFor(dimension, label) {
  if (dimension === 'products') return productSlug(label) ? label : null;
  if (dimension === 'sources') return growthSources.has(label) ? label : 'unknown';
  if (dimension === 'devices') return growthDevices.has(label) ? label : 'unknown';
  if (dimension === 'locales') return knownLocale(label) ?? 'unknown';
  return null;
}

function countersFor(map, dimension, key) {
  if (!map.has(key)) {
    const row = {[labels[dimension]]:key, views:0, starts:0, requests:0};
    if (dimension === 'products') row.received = [];
    map.set(key, row);
  }
  return map.get(key);
}

function breakdownsFor(telemetry, operations, payments) {
  const segments = {products:new Map(), sources:new Map(), devices:new Map(), locales:new Map()};
  const totals = new Map(), zeroSearch = [];
  for (const {dimension, label, event, total} of [...telemetry, ...operations]) {
    if (dimension === 'topics') {
      if (topics.has(label)) zeroSearch.push({topic:label, count:total});
      continue;
    }
    const key = labelFor(dimension, label);
    if (key) countersFor(segments[dimension], dimension, key)[counter[event]] += total;
  }
  for (const {slug, currency, cents} of payments) {
    totals.set(currency, (totals.get(currency) ?? 0) + cents);
    if (productSlug(slug)) countersFor(segments.products, 'products', slug).received.push({currency, amount:cents / 100});
  }
  for (const product of segments.products.values()) product.received.sort((a,b) => a.currency.localeCompare(b.currency));
  const result = Object.fromEntries(Object.entries(segments).map(([dimension, rows]) =>
    [dimension, [...rows.values()].sort((a,b) => orderMetrics(a,b) || a[labels[dimension]].localeCompare(b[labels[dimension]]))]));
  result.topics = zeroSearch.sort((a,b) => b.count - a.count || a.topic.localeCompare(b.topic));
  result.received = [...totals].sort(([a],[b]) => a.localeCompare(b)).map(([currency,cents]) => ({currency, amount:cents / 100}));
  return result;
}

async function report(request, env, url, authorized) {
  if (!await authorized(request, env)) return json({error:'Authorization required.'}, 401, {'www-authenticate':'Bearer'});
  const length = url.searchParams.get('days') ?? '30';
  if (!['7', '30', '90'].includes(length)) throw new GrowthError('Choose a 7-, 30-, or 90-day range.');
  const days = Number(length);
  const now = Date.now();
  const from = dayAt(now - (days - 1) * dayMs), to = dayAt(now);
  const start = from + 'T00:00:00.000Z', end = dayAt(now + dayMs) + 'T00:00:00.000Z';
  const db = env.DB;
  const [telemetry, requests, payments, outcomes, queue, tracking, attributed] = await Promise.all([
    db.prepare(eventBreakdowns).bind(from, to).all(),
    db.prepare(websiteRequests).bind(start, end).all(),
    db.prepare(receivedPayments).bind(from, to).all(),
    db.prepare(cancellationOutcomes).bind(start, end).all(),
    db.prepare(currentQueue).bind(to).first(),
    db.prepare('SELECT MIN(day) AS first_day FROM cms_growth_volume WHERE day <= ?').bind(to).first(),
    db.prepare(acquisition).bind(start, end).all(),
  ]);
  return json({days, from, to, trackingSince:tracking?.first_day ?? null,
    acquisition:acquisitionFor(attributed.results),
    ...breakdownsFor(telemetry.results, requests.results, payments.results),
    outcomes:outcomes.results.filter(row => growthOutcomeReasons.has(row.reason))
      .sort((a,b) => b.count - a.count || a.reason.localeCompare(b.reason)),
    queue:{new:queue.new_count, waiting:queue.waiting_count, overdue:queue.overdue_count},
  });
}

export async function growthRoute(request, env, url, {authorized}) {
  const isEvent = url.pathname === '/cms/growth';
  if (!isEvent && url.pathname !== '/cms/operations/growth') return null;
  const allowed = isEvent ? 'POST' : 'GET';
  if (request.method !== allowed) return json({error:'Method not allowed.'}, 405, {allow:allowed});
  try {
    return isEvent ? await recordEvent(request, env, url) : await report(request, env, url, authorized);
  } catch (error) {
    if (error instanceof GrowthError) return json({error:error.message}, error.status);
    console.error('Growth storage unavailable', isEvent ? 'event' : 'report');
    return json({error:'Growth reporting is temporarily unavailable.'}, 503);
  }
}
