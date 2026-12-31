import {scrypt, timingSafeEqual} from 'node:crypto';

const cookieName = '__Host-yasin_admin';
const sessionSeconds = 8 * 60 * 60;
const attemptWindow = 15 * 60 * 1000;
const attemptLimits = {setup: 5, login: 8, password: 5};
const maxBodyBytes = 4096;
const passwordAlgorithm = 'scrypt-32768-8-3';
const scryptOptions = {N: 32_768, r: 8, p: 3, maxmem: 40 * 1024 * 1024};
const tokenFormat = /^[0-9a-f]{64}$/;
const passwordSaltFormat = /^[0-9a-f]{32}$/;
const encoder = new TextEncoder();
const methods = new Map([
  ['/api/session', 'GET'], ['/api/setup', 'POST'], ['/api/login', 'POST'],
  ['/api/logout', 'POST'], ['/api/password', 'POST'],
]);

const selectOwner = `SELECT owner_id, email, password_salt, password_hash, password_algorithm, credential_version
  FROM admin_owner WHERE singleton = 1`;
const createSession = `INSERT INTO admin_session (token_hash, owner_id, credential_version, expires_at)
  SELECT ?, owner_id, credential_version, ? FROM admin_owner
  WHERE singleton = 1 AND owner_id = ? AND credential_version = ?`;

function json(body, status = 200, headers = {}) {
  return Response.json(body, {status, headers: {
    'Cache-Control': 'no-store',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  }});
}

const error = (message, status, headers) => json({error: message}, status, headers);
const expired = () => error('Sign in to continue.', 401);
const forbidden = () => error('This panel is private.', 403);
const unauthorized = () => error('Email or password is incorrect.', 401);

function authenticatedOwner(request, env) {
  if (env.ADMIN_AUTH_MODE === 'standalone') return 'dashboard-owner';
  const id = request.headers.get('oai-authenticated-user-id');
  return id && id.length <= 512 && !/[,\s]/.test(id) ? id : null;
}

async function validSetupCode(expected, submitted) {
  if (typeof expected !== 'string' || expected.length < 32 || expected.length > 128 ||
      typeof submitted !== 'string' || submitted.length < 32 || submitted.length > 128) return false;
  const hashes = await Promise.all([digestToken(expected), digestToken(submitted)]);
  return timingSafeEqual(fromHex(hashes[0]), fromHex(hashes[1]));
}

function tokenFromCookie(request) {
  let token;
  for (const pair of (request.headers.get('Cookie') || '').split(';')) {
    const cookie = pair.trim();
    if (!cookie.startsWith(`${cookieName}=`)) continue;
    if (token) return null;
    token = cookie.slice(cookieName.length + 1);
    if (!tokenFormat.test(token)) return null;
  }
  return token || null;
}

function sessionCookie(token, age) {
  return `${cookieName}=${token}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Strict`;
}

function hex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(value) {
  return Uint8Array.from(value.match(/../g), byte => Number.parseInt(byte, 16));
}

async function digestToken(token) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(token))));
}

async function passwordHash(password, salt, algorithm) {
  if (algorithm !== passwordAlgorithm) throw new Error('Unsupported password algorithm');
  // Use the OWASP 32 MiB configuration within workerd's isolate limits.
  return new Promise((resolve, reject) => {
    scrypt(encoder.encode(password), salt, 32, scryptOptions, (failure, key) => {
      if (failure) reject(failure);
      else resolve(key);
    });
  });
}

async function newCredentials(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await passwordHash(password, salt, passwordAlgorithm);
  return {salt: hex(salt), hash: hex(hash), algorithm: passwordAlgorithm};
}

async function verifyPassword(password, owner) {
  if (!passwordSaltFormat.test(owner.password_salt) || !tokenFormat.test(owner.password_hash)) return false;
  const expected = fromHex(owner.password_hash);
  const derived = await passwordHash(password, fromHex(owner.password_salt), owner.password_algorithm);
  return timingSafeEqual(expected, derived);
}

async function freshSession(now) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  return {token, hash: await digestToken(token), expiresAt: now + sessionSeconds * 1000};
}

function signedIn(session) {
  return json({ok: true}, 200, {'Set-Cookie': sessionCookie(session.token, sessionSeconds)});
}

async function sessionFor(request, env) {
  const ownerId = authenticatedOwner(request, env);
  const token = tokenFromCookie(request);
  if (!ownerId || !token) return null;
  const tokenHash = await digestToken(token);
  const record = await env.DB.prepare(`SELECT owner.email, owner.credential_version, session.expires_at
    FROM admin_session AS session JOIN admin_owner AS owner ON owner.owner_id = session.owner_id
    WHERE owner.singleton = 1 AND session.owner_id = ? AND session.token_hash = ? AND session.expires_at > ?
      AND session.credential_version = owner.credential_version`)
    .bind(ownerId, tokenHash, Date.now()).first();
  return record ? {ownerId, email: record.email, expiresAt: record.expires_at, version: record.credential_version, tokenHash} : null;
}

export async function requireAdmin(request, env) {
  const session = await sessionFor(request, env);
  return session && {ownerId: session.ownerId, email: session.email, expiresAt: session.expiresAt};
}

async function allowAttempt(db, ownerId, action) {
  const now = Date.now();
  const limit = attemptLimits[action];
  const accepted = await db.prepare(`INSERT INTO admin_auth_attempt (owner_id, action, attempts, reset_at)
    VALUES (?, ?, 1, ?)
    ON CONFLICT (owner_id, action) DO UPDATE SET
      attempts = CASE WHEN reset_at <= ? THEN 1 ELSE attempts + 1 END,
      reset_at = CASE WHEN reset_at <= ? THEN excluded.reset_at ELSE reset_at END
    WHERE reset_at <= ? OR attempts < ?
    RETURNING attempts`)
    .bind(ownerId, action, now + attemptWindow, now, now, now, limit).first();
  if (accepted) return null;
  const record = await db.prepare('SELECT reset_at FROM admin_auth_attempt WHERE owner_id = ? AND action = ?')
    .bind(ownerId, action).first();
  const retryAfter = Math.max(1, Math.ceil(((record?.reset_at || now) - now) / 1000));
  return error('Too many attempts. Try again shortly.', 429, {'Retry-After': String(retryAfter)});
}

function sameOrigin(request, url) {
  const origin = request.headers.get('Origin');
  const site = request.headers.get('Sec-Fetch-Site');
  return origin === url.origin && (!site || site === 'same-origin' || site === 'none');
}

async function credentialsBody(request) {
  if (request.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
    return error('Send the request as JSON.', 415);
  }
  if (Number(request.headers.get('Content-Length')) > maxBodyBytes) return error('The request is too large.', 413);
  if (!request.body) return error('The request is missing its JSON body.', 400);
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', {fatal: true});
  let length = 0;
  let text = '';
  try {
    let chunk = await reader.read();
    while (!chunk.done) {
      length += chunk.value.byteLength;
      if (length > maxBodyBytes) {
        await reader.cancel().catch(() => {});
        return error('The request is too large.', 413);
      }
      text += decoder.decode(chunk.value, {stream: true});
      chunk = await reader.read();
    }
    const data = JSON.parse(text + decoder.decode());
    return data && typeof data === 'object' && !Array.isArray(data) ? data : error('Send a JSON object.', 400);
  } catch {
    return error('The JSON request is invalid.', 400);
  } finally {
    reader.releaseLock();
  }
}

function emailValue(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@\u0000-\u001f\u007f]+@[^\s@\u0000-\u001f\u007f]+\.[^\s@\u0000-\u001f\u007f]+$/u.test(email) ? email : null;
}

function validPassword(value, minimum = 1) {
  if (typeof value !== 'string' || value.length > 256) return false;
  const length = Array.from(value).length;
  // Web Crypto encodes isolated surrogate code units as replacement characters.
  return length >= minimum && length <= 128 && !/[\ud800-\udfff]/u.test(value);
}

async function setup(db, ownerId, email, password) {
  const limited = await allowAttempt(db, ownerId, 'setup');
  if (limited) return limited;
  const credentials = await newCredentials(password);
  const session = await freshSession(Date.now());
  const [created, issued] = await db.batch([
    db.prepare(`INSERT INTO admin_owner (singleton, owner_id, email, password_salt, password_hash, password_algorithm)
      VALUES (1, ?, ?, ?, ?, ?) ON CONFLICT (singleton) DO NOTHING`)
      .bind(ownerId, email, credentials.salt, credentials.hash, credentials.algorithm),
    db.prepare(createSession + ' AND password_salt = ?').bind(session.hash, session.expiresAt, ownerId, 1, credentials.salt),
  ]);
  return created.meta.changes === 1 && issued.meta.changes === 1
    ? signedIn(session) : error('The panel has already been set up.', 409);
}

async function login(db, owner, email, password, attemptKey = owner.owner_id) {
  const limited = await allowAttempt(db, attemptKey, 'login');
  if (limited) return limited;
  const passwordMatches = await verifyPassword(password, owner);
  if (!passwordMatches || email !== owner.email) return unauthorized();

  const now = Date.now();
  const session = await freshSession(now);
  const [issued] = await db.batch([
    db.prepare(createSession).bind(session.hash, session.expiresAt, owner.owner_id, owner.credential_version),
    db.prepare('DELETE FROM admin_session WHERE owner_id = ? AND expires_at <= ?').bind(owner.owner_id, now),
  ]);
  return issued.meta.changes === 1 ? signedIn(session) : expired();
}

async function changePassword(request, env, owner) {
  const db = env.DB;
  const currentSession = await sessionFor(request, env);
  if (!currentSession || currentSession.version !== owner.credential_version) return expired();
  const body = await credentialsBody(request);
  if (body instanceof Response) return body;
  if (!validPassword(body.currentPassword) || !validPassword(body.newPassword, 12)) {
    return error('Use a new password with 12 to 128 characters.', 422);
  }
  const limited = await allowAttempt(db, owner.owner_id, 'password');
  if (limited) return limited;
  if (!(await verifyPassword(body.currentPassword, owner))) return error('The current password is incorrect.', 401);

  const credentials = await newCredentials(body.newPassword);
  const now = Date.now();
  const session = await freshSession(now);
  const nextVersion = currentSession.version + 1;
  const [changed, , issued] = await db.batch([
    db.prepare(`UPDATE admin_owner SET password_salt = ?, password_hash = ?, password_algorithm = ?, credential_version = ?
      WHERE singleton = 1 AND owner_id = ? AND credential_version = ?
        AND EXISTS (SELECT 1 FROM admin_session WHERE token_hash = ? AND owner_id = ? AND expires_at > ?)`)
      .bind(credentials.salt, credentials.hash, credentials.algorithm, nextVersion, owner.owner_id, currentSession.version,
        currentSession.tokenHash, owner.owner_id, now),
    db.prepare(`DELETE FROM admin_session WHERE owner_id = ? AND credential_version < ?
      AND EXISTS (SELECT 1 FROM admin_owner WHERE singleton = 1 AND password_salt = ?)`)
      .bind(owner.owner_id, nextVersion, credentials.salt),
    db.prepare(createSession + ' AND password_salt = ?')
      .bind(session.hash, session.expiresAt, owner.owner_id, nextVersion, credentials.salt),
  ]);
  return changed.meta.changes === 1 && issued.meta.changes === 1 ? signedIn(session) : expired();
}

export async function authRoute(request, env, url = new URL(request.url)) {
  const method = methods.get(url.pathname);
  if (!method) return null;
  if (request.method !== method) return error('Method not allowed.', 405, {Allow: method});
  const standalone = env.ADMIN_AUTH_MODE === 'standalone';
  const ownerId = authenticatedOwner(request, env);
  if (!ownerId) return expired();
  if (method === 'POST' && !sameOrigin(request, url)) return forbidden();
  const owner = await env.DB.prepare(selectOwner).first();
  if (owner && owner.owner_id !== ownerId) return forbidden();

  if (url.pathname === '/api/session') {
    if (!owner) return json(standalone ? {mode: 'setup', setupCodeRequired: true} : {mode: 'setup'});
    const session = await requireAdmin(request, env);
    return json(session ? {mode: 'admin', email: session.email} : {mode: 'login'});
  }
  if (url.pathname === '/api/setup' && owner) return error('The panel has already been set up.', 409);
  if (url.pathname !== '/api/setup' && !owner) return error('Set up the panel first.', 409);
  if (url.pathname === '/api/logout') {
    const token = tokenFromCookie(request);
    if (token) await env.DB.prepare('DELETE FROM admin_session WHERE token_hash = ? AND owner_id = ?')
      .bind(await digestToken(token), ownerId).run();
    return json({ok: true}, 200, {'Set-Cookie': sessionCookie('', 0)});
  }
  if (url.pathname === '/api/password') return changePassword(request, env, owner);

  const body = await credentialsBody(request);
  if (body instanceof Response) return body;
  const email = emailValue(body.email);
  const isSetup = url.pathname === '/api/setup';
  if (isSetup && standalone && !await validSetupCode(env.ADMIN_SETUP_CODE, body.setupCode)) return forbidden();
  if (!email || !validPassword(body.password, isSetup ? 12 : 1)) {
    return error(isSetup ? 'Enter a valid email and a password with 12 to 128 characters.' : 'Enter a valid email and password.', 422);
  }
  if (isSetup) return setup(env.DB, ownerId, email, body.password);
  const ip = standalone && request.headers.get('CF-Connecting-IP');
  const attemptKey = ip ? ownerId + ':' + await digestToken(ip) : ownerId;
  return login(env.DB, owner, email, body.password, attemptKey);
}
