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
    // Legacy public inference is retired. The gateway handles both old and new paths.
    return isChat ? json({error:'Live replies are unavailable.'},503) : json({enabled:false},200,'no-store');
  } catch (error) {
    if (error instanceof SettingsError || Number.isInteger(error?.status)) return json({error:error.message},error.status);
    return json({error:'Site settings are temporarily unavailable.'},503);
  }
}
