import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {authRoute, requireAdmin} from '../worker/auth.mjs';

const origin = 'https://owner-admin.example';
const owner = 'test-owner';
const otherOwner = 'test-other';
const email = 'owner@example.test';
const password = 'test-fixture-first-password';
const nextPassword = 'test-fixture-next-password';
const migration = readFileSync(new URL('../drizzle/0000_admin_auth.sql', import.meta.url), 'utf8');

function fixture(t) {
  const db = new DatabaseSync(':memory:');
  db.exec(migration);
  t.after(() => db.close());
  const env = {DB: {
    prepare(sql) {
      const statement = db.prepare(sql);
      const bound = values => ({
        first: () => statement.get(...values) ?? null,
        run: () => ({meta: statement.run(...values)}),
      });
      return {...bound([]), bind: (...values) => bound(values)};
    },
    async batch(statements) {
      db.exec('BEGIN');
      try {
        const result = statements.map(statement => statement.run());
        db.exec('COMMIT');
        return result;
      } catch (failure) {
        db.exec('ROLLBACK');
        throw failure;
      }
    },
  }};
  return {db, env};
}

function request(path, {body, method, id = owner, cookie, ...headers} = {}) {
  const actualMethod = method ?? (body === undefined ? 'GET' : 'POST');
  return new Request(origin + path, {method: actualMethod, headers: {
    ...(id ? {'oai-authenticated-user-id': id} : {}),
    ...(actualMethod === 'POST' ? {Origin: origin, 'Content-Type': 'application/json'} : {}),
    ...(cookie ? {Cookie: cookie} : {}),
    ...headers,
  }, body: typeof body === 'string' || body === undefined ? body : JSON.stringify(body)});
}

function sessionCookie(response) {
  const header = response.headers.get('Set-Cookie');
  assert.match(header, /^__Host-yasin_admin=[0-9a-f]{64}; Path=\/; Max-Age=28800; Secure; HttpOnly; SameSite=Strict$/);
  return header.split(';', 1)[0];
}

test('setup is private, validates credentials and binds an atomic owner account', async t => {
  const {db, env} = fixture(t);
  assert.equal(await authRoute(request('/api/content'), env), null);
  assert.equal((await authRoute(request('/api/session', {id: ''}), env)).status, 401);
  assert.equal((await authRoute(request('/api/setup'), env)).status, 405);
  assert.equal((await authRoute(request('/api/setup', {body: {email, password}, Origin: 'https://other.example'}), env)).status, 403);
  assert.equal((await authRoute(request('/api/setup', {body: {email, password}, 'Sec-Fetch-Site': 'cross-site'}), env)).status, 403);
  assert.equal((await authRoute(request('/api/setup', {body: {email, password: 'short'}}), env)).status, 422);
  assert.deepEqual(await (await authRoute(request('/api/session'), env)).json(), {mode: 'setup'});

  const [first, second] = await Promise.all([
    authRoute(request('/api/setup', {body: {email: email.toUpperCase(), password}}), env),
    authRoute(request('/api/setup', {body: {email, password: nextPassword}, id: otherOwner}), env),
  ]);
  const [winner, loser] = first.ok ? [first, second] : [second, first];
  const winnerId = first.ok ? owner : otherOwner;
  const loserId = first.ok ? otherOwner : owner;
  assert.equal(winner.status, 200);
  assert.equal(loser.status, 409);
  const cookie = sessionCookie(winner);
  assert.equal(winner.headers.get('Cache-Control'), 'no-store');
  assert.equal(loser.headers.get('Set-Cookie'), null);
  const storedOwner = db.prepare('SELECT * FROM admin_owner').get();
  assert.equal(storedOwner.owner_id, winnerId);
  assert.equal(storedOwner.email, email);
  assert.equal(storedOwner.password_algorithm, 'scrypt-32768-8-3');
  assert.match(storedOwner.password_hash, /^[\da-f]{64}$/);
  assert.match(storedOwner.password_salt, /^[\da-f]{32}$/);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM admin_session').get().count, 1);
  const token = cookie.split('=')[1];
  const storedSession = db.prepare('SELECT * FROM admin_session').get();
  assert.equal(storedSession.token_hash, createHash('sha256').update(token).digest('hex'));
  assert.equal((await requireAdmin(request('/api/content', {id: winnerId, cookie}), env))?.ownerId, winnerId);
  assert.equal(await requireAdmin(request('/api/content', {id: loserId, cookie}), env), null);
  assert.equal(await requireAdmin(request('/api/content', {id: '', cookie}), env), null);
  assert.equal((await authRoute(request('/api/session', {id: loserId, cookie}), env)).status, 403);
  assert.deepEqual(await (await authRoute(request('/api/session', {id: winnerId, cookie}), env)).json(), {mode: 'admin', email});
});

test('login, password rotation and logout maintain session revocation', async t => {
  const {db, env} = fixture(t);
  const setup = await authRoute(request('/api/setup', {body: {email, password}}), env);
  const initialCookie = sessionCookie(setup);
  const yes = await authRoute(request('/api/login', {body: {email, password}}), env);
  const otherCookie = sessionCookie(yes);
  assert.notEqual(initialCookie, otherCookie);
  assert.deepEqual(await (await authRoute(request('/api/session'), env)).json(), {mode: 'login'});

  const changed = await authRoute(request('/api/password', {cookie: initialCookie,
    body: {currentPassword: password, newPassword: nextPassword}}), env);
  const changedCookie = sessionCookie(changed);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM admin_session').get().count, 1);
  for (const cookie of [initialCookie, otherCookie]) assert.equal(await requireAdmin(request('/api/content', {cookie}), env), null);
  assert.equal((await requireAdmin(request('/api/content', {cookie: changedCookie}), env))?.email, email);
  assert.equal((await authRoute(request('/api/login', {body: {email, password}}), env)).status, 401);
  const newLogin = await authRoute(request('/api/login', {body: {email, password: nextPassword}}), env);
  assert.equal(newLogin.status, 200);

  const logout = await authRoute(request('/api/logout', {cookie: changedCookie, body: {}}), env);
  assert.match(logout.headers.get('Set-Cookie'), /^__Host-yasin_admin=; Path=\/; Max-Age=0; Secure; HttpOnly; SameSite=Strict$/);
  assert.equal(await requireAdmin(request('/api/content', {cookie: changedCookie}), env), null);
  const newCookie = sessionCookie(newLogin);
  db.prepare('UPDATE admin_session SET expires_at = 0').run();
  assert.equal(await requireAdmin(request('/api/content', {cookie: newCookie}), env), null);
});

test('rate limiting tracks owner identity across email changes and rejects incompatible payloads', async t => {
  const {db, env} = fixture(t);
  await authRoute(request('/api/setup', {body: {email, password}}), env);
  db.prepare('INSERT INTO admin_auth_attempt VALUES (?, ?, ?, ?)').run(owner, 'login', 7, Date.now() + 60_000);
  assert.equal((await authRoute(request('/api/login', {body: {email: 'unknown@example.test', password}}), env)).status, 401);
  const rejected = await authRoute(request('/api/login', {body: {email, password}}), env);
  assert.equal(rejected.status, 429);
  assert.ok(Number(rejected.headers.get('Retry-After')) > 0);
  db.prepare('UPDATE admin_auth_attempt SET reset_at = 0 WHERE action = ?').run('login');
  assert.equal((await authRoute(request('/api/login', {body: {email, password}}), env)).status, 200);
  assert.equal((await authRoute(request('/api/login', {body: '[0]'}), env)).status, 400);
  assert.equal((await authRoute(request('/api/login', {body: 'a'.repeat(4097)}), env)).status, 413);
  assert.equal((await authRoute(request('/api/login', {body: {email, password}, 'Content-Type': 'text/plain'}), env)).status, 415);
});

test('standalone setup needs a private code and does not trust a gateway header', async t => {
  const {db, env} = fixture(t);
  env.ADMIN_AUTH_MODE = 'standalone';
  env.ADMIN_SETUP_CODE = 'standalone-fixture-code-at-least-32-characters';
  const anonymous = {id: ''};
  assert.deepEqual(await (await authRoute(request('/api/session', anonymous),env)).json(),
    {mode:'setup',setupCodeRequired:true});
  const credentials = {email,password};
  for (const setupCode of [undefined, 'incorrect-fixture-code-at-least-32-characters']) {
    const response = await authRoute(request('/api/setup',{id:'spoofed',body:{...credentials,setupCode}}),env);
    assert.equal(response.status,403);
  }
  assert.equal(db.prepare('SELECT count(*) AS total FROM admin_owner').get().total,0);
  const setup = await authRoute(request('/api/setup',{...anonymous,body:{...credentials,setupCode:env.ADMIN_SETUP_CODE}}),env);
  assert.equal(setup.status,200);
  assert.deepEqual(await (await authRoute(request('/api/session', anonymous),env)).json(), {mode:'login'});
  assert.deepEqual(await (await authRoute(request('/api/session', {...anonymous,cookie:sessionCookie(setup)}),env)).json(), {mode:'admin',email});
  delete env.ADMIN_SETUP_CODE;
  assert.equal((await authRoute(request('/api/setup',{...anonymous,body:credentials}),env)).status,409);
  assert.equal(await requireAdmin(request('/api/operations',{id:'spoofed'}),env),null);
  const loggedIn=await authRoute(request('/api/login',{...anonymous,body:credentials}),env);
  assert.equal(loggedIn.status,200);
  const session=await requireAdmin(request('/api/operations',{...anonymous,cookie:sessionCookie(loggedIn)}),env);
  assert.equal(session.email,email);
});

test('expired editor uses only previous authenticated identity and never restores across owners', () => {
  const source = readFileSync(new URL('../ui/admin.js', import.meta.url),'utf8');
  const start = source.indexOf('function syncAuth(');
  const end = source.indexOf('async function getSession()',start);
  assert.ok(start >= 0 && end > start, 'syncAuth boundary');
  const setup = new Function('URL', `
    const nodes = new Map();
    const $ = id => {
      if (!nodes.has(id)) nodes.set(id,{closest:()=>({}),replaceChildren(){},reset(){}});
      return nodes.get(id);
    };
    let expiredEditor;
    const state = {mode:'admin',ownerEmail:'owner@example.test',editor:{dirty:true,data:{title:'fixture'}},kind:'article',epoch:0};
    const siteSettings = {hide(){}}, operations = {hide(){}}, storeGrowth = {hide(){}};
    const window = {location:{href:'https://admin.example'}};
    const collectGalleryUrls=()=>{}, showAuthInputs=()=>{}, status=()=>{}, focus=()=>{}, showEditor=()=>{},
      refreshContent=()=>{}, showSection=()=>{}, isDashboardSection=()=>false;
    ${source.slice(start,end)}
    return {syncAuth,state,getDraft:()=>expiredEditor};
  `);
  let fixture=setup(URL);
  fixture.syncAuth({mode:'login'},{preserveUnsaved:true});
  assert.equal(fixture.getDraft()?.email,email);
  assert.equal(fixture.state.editor,null);
  fixture.syncAuth({mode:'admin',email});
  assert.equal(fixture.state.editor.data.title,'fixture');
  assert.equal(fixture.getDraft(),undefined);

  fixture=setup(URL);
  fixture.syncAuth({mode:'login'},{preserveUnsaved:true});
  fixture.syncAuth({mode:'admin',email:'other@example.test'});
  assert.equal(fixture.state.editor,null);
  assert.equal(fixture.getDraft(),undefined);

  fixture=setup(URL);
  fixture.syncAuth({mode:'login'});
  assert.equal(fixture.getDraft(),undefined);
  assert.equal(fixture.state.editor,null);

  fixture=setup(URL);
  fixture.state.mode='login';
  fixture.state.ownerEmail='';
  fixture.syncAuth({mode:'login',email:'spoof@example.test'},{preserveUnsaved:true});
  assert.equal(fixture.getDraft(),undefined);
});
