const kinds = {message:'پیام تماس', product:'درخواست محصول', service:'درخواست سرویس'};
const icons = {message:'✉️', product:'🛍️', service:'🛠️'};
const fields = {
  intent:'موضوع', goal:'هدف', scope:'دامنهٔ پروژه', plan:'پلن', budget:'بودجه',
  timeline:'زمان‌بندی', company:'شرکت', reference:'لینک نمونه', license:'لایسنس',
  setup:'نوع راه‌اندازی', productCategory:'دستهٔ محصول', priceAtRequest:'قیمت هنگام درخواست',
};

async function telegram(token, method, payload) {
  try {
    const multipart = payload instanceof FormData;
    const response = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
      method:'POST', redirect:'manual', signal:AbortSignal.timeout(8000),
      headers:multipart ? undefined : {'content-type':'application/json'},
      body:multipart ? payload : JSON.stringify(payload),
    });
    const body = await response.json();
    if (response.ok && body.ok) return {result:body.result};
    const seconds = body.parameters?.retry_after;
    return {status:response.status, retryAfter:Number.isSafeInteger(seconds) ? Math.min(86_400, Math.max(0, seconds)) : 0};
  } catch {
    return {};
  }
}

async function pairRecipient(env, botId) {
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(env.TELEGRAM_PAIR_CODE ?? '') ||
      !env.TELEGRAM_BOT_USERNAME) return {state:'pairing_not_configured'};
  const checked = await telegram(env.TELEGRAM_BOT_TOKEN, 'getMe', {});
  const identity = checked.result;
  if (!identity) return {state:'bot_unreachable', telegramStatus:checked.status ?? null};
  if (String(identity?.id) !== botId ||
      identity.username?.toLowerCase() !== env.TELEGRAM_BOT_USERNAME.toLowerCase()) return {state:'wrong_bot'};
  const checkedUpdates = await telegram(env.TELEGRAM_BOT_TOKEN, 'getUpdates', {
    offset:-100, limit:100, timeout:0, allowed_updates:['message'],
  });
  const updates = checkedUpdates.result;
  if (!Array.isArray(updates)) return {state:'updates_unavailable', telegramStatus:checkedUpdates.status ?? null};
  const command = '/start ' + env.TELEGRAM_PAIR_CODE;
  // Bind only the first eligible personal chat and never accept reassignment via chat.
  const message = updates.find(({message:m}) => m?.text === command && m.chat?.type === 'private' &&
    m.from?.is_bot === false && Number.isSafeInteger(m.chat.id) && m.chat.id > 0 && m.from.id === m.chat.id)?.message;
  if (!message) return {state:'awaiting_private_start'};
  const saved = await env.DB.prepare('INSERT OR IGNORE INTO cms_telegram_recipient (singleton, bot_id, chat_id) VALUES (1, ?, ?)')
    .bind(botId, String(message.chat.id)).run();
  if (saved.meta.changes) {
    await telegram(env.TELEGRAM_BOT_TOKEN, 'sendMessage', {
      chat_id:message.chat.id,
      text:'ربات به چت خصوصی شما وصل شد. درخواست‌های جدید تماس، سرویس و محصول اینجا نمایش داده می‌شوند.',
    });
  }
  return {state:'paired'};
}

export async function checkTelegramPairing(env) {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!/^\d+:[A-Za-z0-9_-]{25,}$/.test(token ?? '')) return {state:'invalid_token_format'};
  const botId = token.split(':', 1)[0];
  const recipient = await env.DB.prepare('SELECT bot_id FROM cms_telegram_recipient WHERE singleton = 1').first();
  if (recipient) return {state:recipient.bot_id === botId ? 'paired' : 'wrong_bot'};
  return pairRecipient(env, botId);
}

function display(value) {
  if (Array.isArray(value)) return value.map(display).join('، ');
  if (typeof value === 'boolean') return value ? 'بله' : 'خیر';
  if (value && typeof value === 'object') return [value.amount, value.currency].join(' ');
  return String(value);
}

const escapeHTML = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function notification(row, chatId, dashboardOrigin) {
  const heading = icons[row.kind] + ' ' + kinds[row.kind] + (row.slug ? ' · ' + row.slug : '');
  const details = Object.entries(JSON.parse(row.details))
    .filter(([name]) => !['growthSource','growthDevice','growthLanding'].includes(name))
    .map(([name,value]) => (fields[name] ?? name) + ': ' + display(value));
  const answers = JSON.parse(row.answers).map(answer =>
    (answer.label ?? answer.id) + ': ' + display(answer.display ?? answer.value));
  const link = new URL('/', dashboardOrigin);
  link.searchParams.set('section', row.kind === 'message' ? 'inbox' : 'orders');
  const button = {inline_keyboard:[[{text:'مشاهده در داشبورد', url:link.href}]]};
  const sections = [
    [heading, ['شمارهٔ پیگیری: ' + row.reference]],
    ['👤 فرستنده', ['نام: ' + row.name, 'ایمیل: ' + row.email]],
    ['📝 متن درخواست', [row.message]],
  ];
  if (details.length) sections.push(['جزئیات درخواست', details]);
  if (answers.length) sections.push(['پاسخ‌های فرم', answers]);
  if (row.source_path) sections.push(['صفحهٔ ارسال', [row.source_path]]);
  const full = sections.map(([title,lines]) => [title, ...lines].join('\n')).join('\n\n');
  const formatted = blocks => blocks.map(([title,lines]) =>
    ['<b>' + escapeHTML(title) + '</b>', ...lines.map(escapeHTML)].join('\n')).join('\n\n');
  if (full.length <= 4000) return ['sendMessage', {
    chat_id:chatId, text:formatted(sections), parse_mode:'HTML',
    link_preview_options:{is_disabled:true}, reply_markup:button,
  }];
  const form = new FormData();
  form.set('chat_id', chatId);
  form.set('parse_mode', 'HTML');
  form.set('reply_markup', JSON.stringify(button));
  form.set('caption', formatted([...sections.slice(0, 2), ['📝 متن درخواست', ['متن و جزئیات کامل در فایل پیوست.']]]));
  form.set('document', new Blob([full + '\n\nداشبورد: ' + link.href], {type:'text/plain;charset=UTF-8'}), row.reference + '.txt');
  return ['sendDocument', form];
}

export async function deliverTelegram(env, operationId = null) {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!/^\d+:[A-Za-z0-9_-]{25,}$/.test(token ?? '') || !env.TELEGRAM_DASHBOARD_ORIGIN) return;
  const botId = token.split(':', 1)[0];
  const recipient = await env.DB.prepare('SELECT bot_id, chat_id FROM cms_telegram_recipient WHERE singleton = 1').first();
  if (!recipient) {
    if (!operationId) await pairRecipient(env, botId);
    return;
  }
  if (recipient.bot_id !== botId) return;
  const now = Date.now();
  const lease = crypto.randomUUID();
  const job = await env.DB.prepare(
    'UPDATE cms_telegram_outbox SET attempts = attempts + 1, available_at = ?, lease = ? WHERE operation_id = ' +
    '(SELECT operation_id FROM cms_telegram_outbox WHERE available_at <= ? AND (? IS NULL OR operation_id = ?) ' +
    'ORDER BY available_at, operation_id LIMIT 1) RETURNING operation_id, attempts',
  ).bind(now + 60_000, lease, now, operationId, operationId).first();
  if (!job) return;
  const row = await env.DB.prepare(
    'SELECT reference, kind, slug, name, email, message, source_path, details, answers FROM cms_operations WHERE id = ?',
  ).bind(job.operation_id).first();
  if (!row) return;
  const [method, payload] = notification(row, recipient.chat_id, env.TELEGRAM_DASHBOARD_ORIGIN);
  const sent = await telegram(token, method, payload);
  if (sent.result) {
    await env.DB.prepare('DELETE FROM cms_telegram_outbox WHERE operation_id = ? AND lease = ?').bind(job.operation_id, lease).run();
    return;
  }
  const delay = Math.max(sent.retryAfter ?? 0, Math.min(3600, 15 * 2 ** Math.min(job.attempts, 8)));
  await env.DB.prepare('UPDATE cms_telegram_outbox SET available_at = ?, lease = NULL WHERE operation_id = ? AND lease = ?')
    .bind(Date.now() + delay * 1000, job.operation_id, lease).run();
}
