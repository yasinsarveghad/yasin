const socials = {
  instagram:['instagram.com'], x:['x.com', 'twitter.com'], linkedin:['linkedin.com'],
  github:['github.com'], whatsapp:['wa.me', 'whatsapp.com'], telegram:['t.me', 'telegram.me'],
};
const defaultLinks = {github:'https://github.com/yasinsarveghad'};
const model = 'gpt-4.1-mini';
const encoder = new TextEncoder();
const day = 86400_000;
const rateWindow = 600_000;

class SettingsError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function normalizeLinks(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.keys(data).some(name => !Object.hasOwn(socials, name))) throw new SettingsError('Invalid social links.');
  const result = {};
  for (const [network, value] of Object.entries(data)) {
    if (value === '') continue;
    if (typeof value !== 'string' || value.length > 512 || /[\s<>"'\\]/.test(value)) {
      throw new SettingsError('Enter an HTTPS profile link for ' + network + '.');
    }
    let url;
    try { url = new URL(value); } catch { throw new SettingsError('Invalid link for ' + network + '.'); }
    const allowed = socials[network].some(host => url.hostname === host || url.hostname === 'www.' + host ||
      (network === 'whatsapp' && ['chat.whatsapp.com', 'api.whatsapp.com'].includes(url.hostname)));
    if (!allowed || url.protocol !== 'https:' || url.username || url.password || url.port || url.pathname === '/') {
      throw new SettingsError('Enter an HTTPS profile link for ' + network + '.');
    }
    result[network] = url.href;
  }
  return result;
}

async function current(db, name) {
  const row = await db.prepare('SELECT revision, data FROM cms_site_settings WHERE name = ?').bind(name).first();
  return row ? {revision:row.revision, data:JSON.parse(row.data)} : {revision:0, data:{}};
}

async function save(db, name, revision, row, data) {
  const conflict = () => new SettingsError('Settings were updated in another tab. Reload and retry.', 409);
  if (!Number.isSafeInteger(revision) || revision !== row.revision) throw conflict();
  const result = await db.prepare(
    'INSERT INTO cms_site_settings (name, revision, data) VALUES (?, ?, ?) ' +
    'ON CONFLICT(name) DO UPDATE SET revision = excluded.revision, data = excluded.data WHERE cms_site_settings.revision = ?',
  ).bind(name, revision + 1, JSON.stringify(data), revision).run();
  if (!result.meta.changes) throw conflict();
}

function configured(env) {
  return typeof env.KAI_CONFIG_KEY === 'string' && /^[a-f0-9]{64}$/i.test(env.KAI_CONFIG_KEY);
}

async function encryptionKey(env) {
  if (!configured(env)) throw new SettingsError('Kai secure storage is unavailable.', 503);
  const bytes = Uint8Array.from(env.KAI_CONFIG_KEY.match(/../g), hex => Number.parseInt(hex,16));
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt','decrypt']);
}

async function lock(env, token) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const algorithm = {name:'AES-GCM', iv, additionalData:encoder.encode('kai-openai-v1')};
  const sealed = new Uint8Array(await crypto.subtle.encrypt(algorithm, await encryptionKey(env), encoder.encode(token)));
  return btoa(String.fromCharCode(...iv, ...sealed));
}

async function unlock(env, value) {
  const data = Uint8Array.from(atob(value), char => char.charCodeAt(0));
  const algorithm = {name:'AES-GCM', iv:data.slice(0,12), additionalData:encoder.encode('kai-openai-v1')};
  return new TextDecoder().decode(await crypto.subtle.decrypt(algorithm, await encryptionKey(env), data.slice(12)));
}

function kaiStatus(env, row) {
  const available = configured(env);
  const hasKey = typeof row.data.sealed === 'string';
  return {revision:row.revision, available, hasKey, enabled:Boolean(available && hasKey && row.data.enabled), model};
}

async function updateKai(env, row, input) {
  if (typeof input.enabled !== 'boolean' || (input.removeKey !== undefined && typeof input.removeKey !== 'boolean')) {
    throw new SettingsError('Invalid Kai settings.');
  }
  const token = input.apiKey;
  if (token !== undefined && (typeof token !== 'string' || !/^sk-[A-Za-z0-9_-]{20,250}$/.test(token))) {
    throw new SettingsError('Enter a valid OpenAI API key.');
  }
  if (token && input.removeKey) throw new SettingsError('Choose to replace or remove the key.');
  const sealed = input.removeKey ? undefined : token ? await lock(env, token) : row.data.sealed;
  if (input.enabled && (!sealed || !configured(env))) throw new SettingsError('Save an OpenAI API key to enable Kai.');
  return {sealed, enabled:input.enabled};
}

async function allowChat(request, env) {
  const now = Date.now();
  const mac = await crypto.subtle.importKey('raw', encoder.encode(env.KAI_CONFIG_KEY), {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const bucket = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', mac, encoder.encode('kai-rate:' + ip)))));
  await env.DB.prepare('DELETE FROM cms_kai_rate WHERE created_at <= ?').bind(now - day).run();
  const result = await env.DB.prepare(
    'INSERT INTO cms_kai_rate (id, bucket, created_at) SELECT ?, ?, ? ' +
    'WHERE (SELECT COUNT(*) FROM cms_kai_rate) < 60 ' +
    'AND (SELECT COUNT(*) FROM cms_kai_rate WHERE bucket = ? AND created_at > ?) < 6',
  ).bind(crypto.randomUUID(), bucket, now, bucket, now - rateWindow).run();
  return Boolean(result.meta.changes);
}

async function askKai(env, row, {message, locale}) {
  const token = await unlock(env, row.data.sealed);
  const supports = 'Yasin Sarveghad designs and develops websites, UI/UX, mobile apps, AI assistants, custom dashboards, workflow automation, custom software, interface motion and website troubleshooting. The store offers Framer, Webflow and Figma templates.';
  const instructions = 'You are Kai, the site assistant for helloyasin.com. ' + supports +
    ' Answer in the visitor’s language (site locale ' + locale + '). Keep the answer concise. ' +
    'Only help with this site, template selection, and planning those services. Do not invent prices, deadlines, availability, or capabilities. ' +
    'For project-specific advice or a quote, recommend the Contact page. Never ask for credentials, payment details, or personal data.';
  const response = await fetch('https://api.openai.com/v1/responses', {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(6500),
    headers:{authorization:'Bearer ' + token, 'content-type':'application/json'},
    body:JSON.stringify({model, instructions, input:message, max_output_tokens:240, store:false}),
  });
  if (!response.ok) return '';
  const output = (await response.json()).output;
  if (!Array.isArray(output)) return '';
  return output.flatMap(item => item.type === 'message' && Array.isArray(item.content) ? item.content : [])
    .filter(item => item.type === 'output_text' && typeof item.text === 'string').map(item => item.text).join('\n').trim().slice(0,2000);
}

export async function siteSettingsRoute(request, env, url, {authorized, readJson, json}) {
  const path = url.pathname;
  const admin = path === '/cms/site-settings/socials' || path === '/cms/site-settings/kai';
  if (!admin && !['/cms/footer-socials','/cms/kai/status','/cms/kai/chat'].includes(path)) return null;
  try {
    const {method} = request;
    if (admin) {
      if (!await authorized(request, env)) return json({error:'Authorization required.'}, 401);
      if (!['GET','PUT'].includes(method)) return json({error:'Method not allowed.'},405,'no-store',{allow:'GET, PUT'});
      const name = path.split('/').at(-1);
      const row = await current(env.DB, name);
      const view = saved => name === 'socials'
        ? {revision:saved.revision, links:saved.revision ? saved.data : defaultLinks}
        : kaiStatus(env, saved);
      if (method === 'GET') return json(view(row));
      const input = await readJson(request, 8192);
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new SettingsError('Invalid settings.');
      const data = name === 'socials' ? normalizeLinks(input.links) : await updateKai(env, row, input);
      await save(env.DB, name, input.revision, row, data);
      return json(view({revision:row.revision + 1,data}));
    }
    const isChat = path === '/cms/kai/chat';
    if (method !== (isChat ? 'POST' : 'GET')) return json({error:'Method not allowed.'},405,'no-store',{allow:isChat?'POST':'GET'});
    if (path === '/cms/footer-socials') {
      const row = await current(env.DB, 'socials');
      return json({links:row.revision ? row.data : defaultLinks}, 200, 'public, max-age=30');
    }
    if (isChat && request.headers.get('origin') !== url.origin) return json({error:'Use the site to talk to Kai.'},403);
    const row = await current(env.DB, 'kai');
    const {enabled} = kaiStatus(env, row);
    if (!isChat) return json({enabled}, 200, 'public, max-age=30');
    if (!enabled) return json({error:'Live replies are unavailable.'},503);
    const {message, locale} = await readJson(request, 4096) ?? {};
    if (typeof message !== 'string' || !message.trim() || message.length > 500 ||
        typeof locale !== 'string' || !/^[a-z]{2}(?:-[a-z]{2,4})?$/i.test(locale)) return json({error:'Invalid message.'},400);
    if (!await allowChat(request, env)) return json({error:'Live replies are busy. Try again later.'},429);
    const text = await askKai(env, row, {message:message.trim(), locale});
    if (!text) return json({error:'Live replies are unavailable.'},503);
    return json({text});
  } catch (error) {
    if (error instanceof SettingsError || Number.isInteger(error?.status)) return json({error:error.message},error.status);
    return json({error:'Site settings are temporarily unavailable.'},503);
  }
}
