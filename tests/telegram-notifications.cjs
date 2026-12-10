const assert = require('node:assert/strict');
const fs = require('node:fs');
const {DatabaseSync} = require('node:sqlite');
const {randomUUID} = require('node:crypto');
const {test} = require('node:test');

test('Telegram pairs privately, queues each public intake once, retries and delivers complete details', async t => {
  const {deliverTelegram} = await import('../cms-worker/telegram.mjs');
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec('PRAGMA foreign_keys=ON');
  for (const file of ['0002_operations.sql','0004_telegram.sql']) {
    db.exec(fs.readFileSync(new URL('../cms-worker/drizzle/' + file, 'file://' + __filename),'utf8'));
  }
  const env = {
    TELEGRAM_BOT_TOKEN:'42:' + 'X'.repeat(32), TELEGRAM_PAIR_CODE:'a'.repeat(32),
    TELEGRAM_BOT_USERNAME:'hello_yasin_notification_bot', TELEGRAM_DASHBOARD_ORIGIN:'https://admin.helloyasin.com',
    DB:{prepare(sql){return {bind(...params){return {
      first:() => db.prepare(sql).get(...params), run:() => ({meta:db.prepare(sql).run(...params)}),
    };},first:() => db.prepare(sql).get()};}},
  };
  const create = db.prepare(`INSERT INTO cms_operations
    (id, reference, idempotency_key, kind, slug, name, email, message, locale, source_path, details, answers, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'Test customer', 'test@example.com', ?, 'fa-IR', '/fa-ir/services/', '{"goal":"Website"}',
      '[{"id":"usage","label":"Usage","value":"Studio"}]', '2026-12-10', '2026-12-10')`);
  const send = [], lastFetch = globalThis.fetch;
  t.after(() => {globalThis.fetch = lastFetch;});
  const pair = {text:'/start ' + env.TELEGRAM_PAIR_CODE, from:{id:734,is_bot:false}, chat:{id:734,type:'private'}};
  let groupOnly = true;
  let failOnce = true;
  globalThis.fetch = async (address, request) => {
    if (address.endsWith('/getMe')) return Response.json({ok:true,result:{id:42,username:env.TELEGRAM_BOT_USERNAME}});
    if (address.endsWith('/getUpdates')) return Response.json({ok:true,result:groupOnly
      ? [{message:{...pair,chat:{id:-13,type:'group'}}}]
      : [{message:pair}]});
    const body = request.body instanceof FormData ? request.body : JSON.parse(request.body);
    send.push(body);
    if (typeof body.text === 'string' && body.text.includes('YS-2') && failOnce) {
      failOnce = false;
      return Response.json({ok:false,parameters:{retry_after:40}},{status:429});
    }
    return Response.json({ok:true,result:{message_id:17}});
  };
  await deliverTelegram(env);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM cms_telegram_recipient').get().count,0);
  groupOnly = false;
  await deliverTelegram(env);
  assert.equal(db.prepare('SELECT chat_id FROM cms_telegram_recipient').get().chat_id,'734');
  for (const [i,kind] of ['message','product','service'].entries()) {
    const id = randomUUID();
    create.run(id,'YS-'+i,'public:'+id,kind,kind==='message'?'':'example-item',
      i===1?'بلند '.repeat(1450):'شرح درخواست <b> &');
  }
  create.run('manual','YS-Manual','admin:manual','message','','Manual entry');
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM cms_telegram_outbox').get().count,3);
  for (const {operation_id} of db.prepare('SELECT operation_id FROM cms_telegram_outbox').all()) {
    await Promise.all([deliverTelegram(env,operation_id),deliverTelegram(env,operation_id)]);
  }
  assert.equal(send.length,4);
  assert.ok(send.some(body => body.text?.includes('پیام تماس')));
  assert.ok(send.some(body => body.text?.includes('درخواست سرویس') && body.text.includes('Usage: Studio')));
  const contact = send.find(body => body.text?.includes('پیام تماس'));
  assert.equal(contact.parse_mode,'HTML');
  assert.match(contact.text, /^<b>✉️ پیام تماس<\/b>\nشمارهٔ پیگیری: YS-0\n\n<b>👤 فرستنده<\/b>/);
  assert.ok(contact.text.includes('شرح درخواست &lt;b&gt; &amp;'));
  assert.equal(contact.reply_markup.inline_keyboard[0][0].url,'https://admin.helloyasin.com/?section=inbox');
  const document = send.find(body => body instanceof FormData);
  assert.equal(document.get('chat_id'),'734');
  assert.match(document.get('caption'),/^<b>🛍️ درخواست محصول/);
  assert.ok(document.get('caption').includes('<b>📝 متن درخواست</b>'));
  assert.equal(JSON.parse(document.get('reply_markup')).inline_keyboard[0][0].url,
    'https://admin.helloyasin.com/?section=orders');
  assert.ok((await document.get('document').text()).includes('بلند '.repeat(1450)));
  const remaining = db.prepare('SELECT available_at, attempts FROM cms_telegram_outbox').get();
  assert.equal(remaining.attempts,1);
  assert.ok(remaining.available_at > Date.now() + 35_000);
  db.exec('UPDATE cms_telegram_outbox SET available_at = 0');
  await deliverTelegram(env);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM cms_telegram_outbox').get().count,0);
});
