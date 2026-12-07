// Shared helpers & canonical pricing for Vercel serverless functions
const TG_TOKEN = process.env.TG_TOKEN || '';
const TG_CHAT_ID = process.env.TG_CHAT_ID || '7714178225';

const RURL = process.env.UPSTASH_REDIS_REST_URL || '';
const RTOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || '';

// Local development in-memory fallback (only active outside Vercel when Redis env vars are absent)
const localStore = global.__vicorpLocalRedis || (global.__vicorpLocalRedis = new Map());

const PRICING = {
  '5star': {
    google_vn:   { price: 75000,  usd: 3,  emoji: '🔵', labelVi: 'Google Việt Nam',   labelEn: 'Google Vietnam' },
    google_intl: { price: 250000, usd: 10, emoji: '🔵', labelVi: 'Google Nước Ngoài', labelEn: 'Google International' },
    tripadvisor: { price: 350000, usd: 14, emoji: '🟢', labelVi: 'TripAdvisor',       labelEn: 'TripAdvisor' },
    yelp:        { price: 500000, usd: 20, emoji: '🔴', labelVi: 'Yelp',              labelEn: 'Yelp' },
  },
  badreview: {
    google:      { price: 1500000, urgentPrice: 2000000, usd: 60, urgentUsd: 80, emoji: '🔵', labelVi: 'Google Maps', labelEn: 'Google Maps' },
    tripadvisor: { price: 1500000, urgentPrice: 2000000, usd: 60, urgentUsd: 80, emoji: '🟢', labelVi: 'TripAdvisor', labelEn: 'TripAdvisor' },
    yelp:        { price: 1500000, urgentPrice: 2000000, usd: 60, urgentUsd: 80, emoji: '🔴', labelVi: 'Yelp',        labelEn: 'Yelp' },
  },
  seo: {
    seo_basic: { price: 1699000, usd: 68,  emoji: '🚀', labelVi: 'Gói SEO Cơ Bản (100+ bài/tháng)',       labelEn: 'Starter SEO (100+ posts/mo)' },
    seo_pro:   { price: 2999000, usd: 120, emoji: '🔥', labelVi: 'Gói SEO & Hunting Toàn Diện (300+ bài)', labelEn: 'Full SEO & Hunting (300+ posts/mo)' },
  },
};

function normalizeOrderType(order) {
  const raw = String((order && order.type) || '').toLowerCase().trim();
  if (raw === 'seo' || raw === 'seo-monthly') return 'seo';
  if (raw === '5star' || raw === '5-star') return '5star';
  if (raw === 'badreview' || raw === 'bad-removal') return 'badreview';
  if (order && typeof order.is5 === 'boolean') return order.is5 ? '5star' : 'badreview';
  return '5star';
}

function computeCanonicalTotals(order) {
  const type = normalizeOrderType(order);
  const pid = String((order && order.platform && order.platform.id) || '').trim();
  const lang = order && order.lang === 'en' ? 'en' : 'vi';

  if (type === '5star') {
    const item = PRICING['5star'][pid];
    if (!item) return { ok: false, error: 'invalid_platform' };
    const qty = Math.floor(Number(order.qty) || 0);
    if (qty < 5 || qty > 1000) return { ok: false, error: 'invalid_quantity' };
    return {
      ok: true,
      type: '5star',
      is5: true,
      qty,
      total: item.price * qty,
      totalUsd: item.usd * qty,
      platform: {
        id: pid,
        emoji: item.emoji,
        label: lang === 'en' ? item.labelEn : item.labelVi,
      },
    };
  }

  if (type === 'badreview') {
    const item = PRICING.badreview[pid];
    if (!item) return { ok: false, error: 'invalid_platform' };
    const links = Array.isArray(order.links)
      ? order.links.map((s) => String(s || '').trim()).filter((s) => /^https?:\/\/\S+$/i.test(s))
      : [];
    if (links.length < 1 || links.length > 100) return { ok: false, error: 'invalid_links' };
    const qty = links.length;
    const isUrgent = order.priority === 'urgent';
    const unitVnd = isUrgent ? item.urgentPrice : item.price;
    const unitUsd = isUrgent ? item.urgentUsd : item.usd;
    return {
      ok: true,
      type: 'badreview',
      is5: false,
      qty,
      links,
      priority: isUrgent ? 'urgent' : 'normal',
      total: unitVnd * qty,
      totalUsd: unitUsd * qty,
      platform: {
        id: pid,
        emoji: item.emoji,
        label: lang === 'en' ? item.labelEn : item.labelVi,
      },
    };
  }

  if (type === 'seo') {
    const item = PRICING.seo[pid];
    if (!item) return { ok: false, error: 'invalid_platform' };
    const qty = Math.min(Math.max(Math.floor(Number(order.qty) || 1), 1), 24);
    return {
      ok: true,
      type: 'seo',
      is5: false,
      qty,
      total: item.price * qty,
      totalUsd: item.usd * qty,
      platform: {
        id: pid,
        emoji: item.emoji,
        label: lang === 'en' ? item.labelEn : item.labelVi,
      },
    };
  }

  return { ok: false, error: 'invalid_type' };
}

function buildCompositeNote(order) {
  const parts = [];
  if (order.industry) parts.push(`[Ngành/Khu vực: ${String(order.industry).trim()}]`);
  if (order.note) parts.push(String(order.note).trim());
  if (order.customReviews) parts.push(`[Nội dung review tuỳ chỉnh]:\n${String(order.customReviews).trim()}`);
  return parts.join('\n');
}

async function redis(...args) {
  if (!RURL || !RTOKEN) {
    if (process.env.VERCEL) throw new Error('Redis not configured');
    const cmd = String(args[0] || '').toUpperCase();
    const key = String(args[1] || '');
    if (cmd === 'GET') {
      const entry = localStore.get(key);
      if (!entry) return null;
      if (entry.exp && Date.now() > entry.exp) {
        localStore.delete(key);
        return null;
      }
      return entry.val;
    }
    if (cmd === 'SET') {
      const val = args[2];
      let exp = null;
      if (String(args[3] || '').toUpperCase() === 'EX' && Number(args[4]) > 0) {
        exp = Date.now() + Number(args[4]) * 1000;
      }
      localStore.set(key, { val: String(val), exp });
      return 'OK';
    }
    if (cmd === 'LPUSH') {
      const entry = localStore.get(key);
      const arr = entry && Array.isArray(entry.val) ? entry.val : [];
      arr.unshift(args[2]);
      localStore.set(key, { val: arr, exp: null });
      return arr.length;
    }
    return null;
  }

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
    const sheetOrder = {
      ...order,
      note: buildCompositeNote(order),
    };
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, order: sheetOrder, at: new Date().toISOString() }),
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
  PRICING,
  normalizeOrderType,
  computeCanonicalTotals,
  buildCompositeNote,
  redis,
  sendTelegram,
  sendSheet,
};
