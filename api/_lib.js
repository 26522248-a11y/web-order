// Shared helpers for Vercel serverless functions
const TG_TOKEN = process.env.TG_TOKEN || '';
const TG_CHAT_ID = process.env.TG_CHAT_ID || '7714178225';

const RURL = process.env.UPSTASH_REDIS_REST_URL || '';
const RTOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || '';

async function redis(...args) {
  if (!RURL || !RTOKEN) throw new Error('Redis not configured');
  const resp = await fetch(RURL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RTOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  if (!resp.ok) throw new Error('Redis error: ' + resp.status);
  const json = await resp.json();
  return json.result;
}

async function sendTelegram(text) {
  if (!TG_TOKEN) {
    console.warn('TG_TOKEN chưa cấu hình — bỏ qua gửi Telegram');
    return { ok: false };
  }
  const resp = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TG_CHAT_ID, text, parse_mode: 'HTML' }),
  });
  return resp.json();
}

async function sendSheet(event, order) {
  const url = process.env.GOOGLE_SHEET_WEBHOOK_URL || '';
  if (!url) return { ok: false, skipped: true };
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, order, at: new Date().toISOString() }),
      signal: AbortSignal.timeout(5000),
    });
    return { ok: resp.ok };
  } catch (e) {
    console.error('sendSheet error:', e.message);
    return { ok: false };
  }
}

module.exports = {
  TG_TOKEN,
  TG_CHAT_ID,
  redis,
  sendTelegram,
  sendSheet,
};
