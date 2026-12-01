const crypto = require('crypto');
const { redis, sendTelegram, sendSheet, normalizeOrderType, TG_TOKEN } = require('./_lib');

const SEPAY_API_KEY = process.env.SEPAY_API_KEY || '';
const SEPAY_WEBHOOK_SECRET = process.env.SEPAY_WEBHOOK_SECRET || '';
const ORDER_TTL_SECONDS = 30 * 24 * 3600;

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function extractCode(text) {
  if (!text) return null;
  const m = String(text).toUpperCase().match(/YF[A-Z0-9]{4,10}/);
  return m ? m[0] : null;
}

function rawBodyOf(req) {
  if (req.rawBody) return Buffer.isBuffer(req.rawBody) ? req.rawBody.toString('utf8') : String(req.rawBody);
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (req.body && typeof req.body === 'object') return JSON.stringify(req.body);
  return '';
}

function hmacHex(secret, data) {
  return crypto.createHmac('sha256', secret).update(data, 'utf8').digest('hex');
}

function safeEqualStr(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ba.length !== bb.length) return false;
  try { return crypto.timingSafeEqual(ba, bb); } catch (e) { return false; }
}

function verify(req, signatureHeader) {
  if (!SEPAY_WEBHOOK_SECRET) return { ok: false, reason: 'no_secret' };

  const sigRaw = String(signatureHeader || '').trim();
  if (!sigRaw) return { ok: false, reason: 'no_signature' };

  const received = sigRaw.startsWith('sha256=') ? sigRaw.slice(7) : sigRaw;
  const ts = String(req.headers['x-sepay-timestamp'] || '').trim();
  const raw = rawBodyOf(req);

  const candidates = [];
  if (ts) candidates.push({ name: 'ts.body', hex: hmacHex(SEPAY_WEBHOOK_SECRET, `${ts}.${raw}`) });
  candidates.push({ name: 'body', hex: hmacHex(SEPAY_WEBHOOK_SECRET, raw) });

  for (const c of candidates) {
    if (safeEqualStr(c.hex, received)) return { ok: true, scheme: c.name, ts, raw };
  }
  return { ok: false, reason: 'mismatch', ts, raw, received, candidates };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ success: false, error: 'method' });

  const sigHeader =
    req.headers['x-sepay-signature'] ||
    req.headers['x-signature'] ||
    req.headers['x-webhook-signature'] ||
    '';

  let result = verify(req, sigHeader);

  // fallback: API key
  if (!result.ok && SEPAY_API_KEY) {
    const token = String(req.headers['authorization'] || '').replace(/^Apikey\s+/i, '').trim();
    if (token === SEPAY_API_KEY) result = { ok: true, scheme: 'apikey' };
  }

  if (!result.ok) {
    try {
      await redis('SET', 'dbg:sepay', JSON.stringify({
        at: new Date().toISOString(),
        reason: result.reason,
        ts: result.ts || null,
        received: result.received || null,
        candidates: result.candidates || null,
        rawLength: (result.raw || '').length,
        rawPreview: (result.raw || '').slice(0, 600),
        headers: {
          'x-sepay-signature': req.headers['x-sepay-signature'] || null,
          'x-sepay-timestamp': req.headers['x-sepay-timestamp'] || null,
          'content-type': req.headers['content-type'] || null,
          'user-agent': req.headers['user-agent'] || null,
        },
      }), 'EX', 900);
    } catch (e) { console.error('debug save failed', e.message); }

    return res.status(401).json({
      success: false,
      error: 'unauthorized',
      reason: result.reason,
      hasTs: !!req.headers['x-sepay-timestamp'],
      sigPrefix: String(sigHeader).slice(0, 12),
    });
  }

  try {
    const body = req.body || {};
    const id = body.id;
    const amount = Number(body.transferAmount || 0);
    const content = body.content || body.description || '';
    const transferType = body.transferType || 'in';

    if (transferType !== 'in') return res.status(200).json({ success: true, ignored: 'out' });

    if (id) {
      const dup = await redis('GET', `sepay:${id}`);
      if (dup) return res.status(200).json({ success: true, duplicate: true });
      await redis('SET', `sepay:${id}`, '1', 'EX', 86400);
    }

    const transferNote =
      extractCode(body.code) || extractCode(content) || extractCode(body.description) || null;

    if (!transferNote) {
      await sendTelegram(
        `💰 <b>TIỀN VÀO (SePay)</b>\n\n` +
        `Số tiền: <b>${amount.toLocaleString('vi-VN')}₫</b>\n` +
        `Nội dung: ${esc(content) || '(trống)'}\n\n` +
        `⚠️ Không tìm thấy mã đơn (YF...) — kiểm tra thủ công.`
      );
      return res.status(200).json({ success: true, matched: false });
    }

    const orderId = await redis('GET', `note:${transferNote}`);
    if (!orderId) {
      await sendTelegram(
        `💰 <b>TIỀN VÀO (SePay)</b>\n\n` +
        `Số tiền: <b>${amount.toLocaleString('vi-VN')}₫</b>\n` +
        `Mã: <code>${esc(transferNote)}</code>\n` +
        `Nội dung: ${esc(content)}\n\n` +
        `⚠️ Mã này không khớp đơn nào (có thể đã hết hạn 24 giờ).`
      );
      return res.status(200).json({ success: true, matched: false });
    }

    // Đơn đặt qua Telegram bot
    if (String(orderId).startsWith('tg:')) {
      return await handleTelegramOrder(res, {
        orderId: String(orderId).slice(3),
        amount,
        transferNote,
        sepayId: id || null,
      });
    }

    const rawOrder = await redis('GET', `order:${orderId}`);
    if (!rawOrder) {
      await sendTelegram(
        `💰 <b>TIỀN VÀO (SePay)</b>\nMã <code>${esc(transferNote)}</code> — đơn không còn trong hệ thống.\nSố tiền: <b>${amount.toLocaleString('vi-VN')}₫</b>`
      );
      return res.status(200).json({ success: true, matched: false });
    }

    const order = JSON.parse(rawOrder);
    if (order.status === 'PAID') return res.status(200).json({ success: true, already: true });

    const expected = Number(order.total || 0);
    const enough = amount >= expected;
    const type = normalizeOrderType(order);

    order.status = 'PAID';
    order.paidAt = Date.now();
    order.paidAmount = amount;
    order.sepayId = id || null;
    await redis('SET', `order:${orderId}`, JSON.stringify(order), 'EX', ORDER_TTL_SECONDS);

    // Cập nhật Google Sheet — lỗi ở đây không được ảnh hưởng luồng xác nhận
    try {
      await sendSheet('paid', order);
    } catch (e) {
      console.error('sepay sendSheet:', e.message);
    }

    const typeLabel =
      type === 'seo'
        ? '🚀 Gói SEO & Hunting'
        : type === 'badreview'
        ? '🧹 Xoá đánh giá xấu'
        : '⭐ Đánh giá 5 sao';

    const lines = [];
    lines.push(enough ? '✅ <b>ĐÃ NHẬN THANH TOÁN</b>' : '⚠️ <b>NHẬN TIỀN THIẾU</b>');
    lines.push('');
    lines.push(`📋 Mã đơn: <code>${esc(order.orderId)}</code>`);
    lines.push(`🕐 ${new Date().toLocaleString('vi-VN')}`);
    lines.push(`👤 Liên hệ: ${esc(order.contact)}`);
    lines.push(`📦 ${typeLabel} — ${esc(order.platform?.emoji || '')} ${esc(order.platform?.label || '')}`);

    if (type === '5star') {
      lines.push(`🔗 Link: ${esc(order.links?.[0] || '')}`);
      lines.push(`🔢 Số lượng: ${esc(order.qty)} đánh giá`);
      lines.push(`✍️ Nội dung: ${order.content === 'random' ? '🎲 Tự động' : '✏️ Tuỳ chỉnh'}`);
    } else if (type === 'seo') {
      if (order.links?.[0]) lines.push(`🔗 Kênh/Maps: ${esc(order.links[0])}`);
      lines.push(`🗓️ Thời hạn: ${esc(order.qty || 1)} tháng`);
    } else {
      lines.push(`🔢 Số link: ${esc(order.qty)}`);
      (order.links || []).forEach((l, i) => lines.push(`   ${i + 1}. ${esc(l)}`));
      lines.push(`⚡ Ưu tiên: ${order.priority === 'urgent' ? '🔴 Khẩn cấp' : '🟡 Thường'}`);
    }

    if (order.industry) lines.push(`🏢 Ngành / Khu vực: ${esc(order.industry)}`);
    if (order.note) lines.push(`📝 Ghi chú: ${esc(order.note)}`);
    if (order.customReviews) {
      lines.push(`💬 Nội dung tuỳ chỉnh:\n<code>${esc(String(order.customReviews).slice(0, 500))}</code>`);
    }
    lines.push('');
    lines.push(`💰 Cần: <b>${expected.toLocaleString('vi-VN')}₫</b>`);
    lines.push(`💵 Nhận: <b>${amount.toLocaleString('vi-VN')}₫</b>`);
    lines.push(`📝 NDCK: <code>${esc(order.transferNote)}</code>`);
    lines.push('');
    lines.push(enough ? '🎉 Tự động xác nhận qua SePay.' : '⚠️ Nhận ít hơn đơn giá — kiểm tra lại.');

    await sendTelegram(lines.join('\n'));
    return res.status(200).json({ success: true, matched: true, orderId, enough });
  } catch (e) {
    console.error('sepay webhook error:', e.message);
    return res.status(200).json({ success: false, error: 'server_error' });
  }
};

async function handleTelegramOrder(res, { orderId, amount, transferNote }) {
  try {
    const rawMeta = await redis('GET', `tgmeta:${orderId}`);
    if (!rawMeta) {
      await sendTelegram(
        `💰 <b>TIỀN VÀO (SePay)</b>\n` +
        `Mã <code>${esc(transferNote)}</code> nhưng không tìm thấy đơn Telegram (có thể hết hạn).\n` +
        `Số tiền: <b>${amount.toLocaleString('vi-VN')}₫</b>`
      );
      return res.status(200).json({ success: true, matched: false });
    }

    const meta = JSON.parse(rawMeta);
    const paidKey = `tgpaid:${orderId}`;
    const already = await redis('GET', paidKey);
    if (already) return res.status(200).json({ success: true, already: true });

    const expected = Number(meta.amount || 0);
    const enough = amount >= expected;
    const is5 = !!meta.is5;
    const qty = Number(meta.qty || 1);
    const days = is5 ? Math.ceil(qty / 3) : null;
    const now = new Date();

    await redis('SET', paidKey, 'PAID', 'EX', 7200);
    await redis('LPUSH', 'tg_sync', orderId);

    if (meta.chatId) {
      const cust = [
        '✅ <b>THANH TOÁN THÀNH CÔNG!</b>',
        '',
        `📋 Mã đơn: <code>${esc(orderId)}</code>`,
        `💰 Số tiền: <b>${amount.toLocaleString('vi-VN')}₫</b>`,
        `🕐 Thời gian: ${now.toLocaleString('vi-VN')}`,
      ];
      if (days) cust.push(`⏱️ Hoàn thành dự kiến: <b>${days} ngày</b>`);
      cust.push(
        '',
        '🎉 Đơn hàng của bạn đã được tiếp nhận.',
        '',
        '<b>Hướng dẫn theo dõi đơn</b>',
        '🔹 Gửi /status để kiểm tra tiến độ',
        '🔹 Bạn sẽ nhận được thông báo khi hoàn thành',
        '🔹 Bảo hành 30 ngày kể từ ngày đăng',
        '',
        '<b>Liên hệ admin nếu cần hỗ trợ</b>',
        '📱 Zalo/Hotline: 0355448915',
        '💬 Whatsapp: +84 355 448 915',
        '',
        'Cảm ơn bạn đã sử dụng dịch vụ của Vicorp Review! 🌹🌹'
      );
      await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: meta.chatId, text: cust.join('\n'), parse_mode: 'HTML' }),
      });
    }

    await sendTelegram(
      [
        enough ? '✅ <b>ĐÃ NHẬN THANH TOÁN (Telegram bot)</b>' : '⚠️ <b>NHẬN TIỀN THIẾU (Telegram bot)</b>',
        '',
        `📋 Mã đơn: <code>${esc(orderId)}</code>`,
        `🕐 ${now.toLocaleString('vi-VN')}`,
        `👤 Chat ID: ${esc(meta.chatId || '-')}`,
        `📦 ${esc(meta.summary || '-')}`,
        '',
        `💰 Cần: <b>${expected.toLocaleString('vi-VN')}₫</b>`,
        `💵 Nhận: <b>${amount.toLocaleString('vi-VN')}₫</b>`,
        `📝 NDCK: <code>${esc(transferNote)}</code>`,
        '',
        '🎉 Tự động xác nhận qua SePay.',
      ].join('\n')
    );

    return res.status(200).json({ success: true, matched: true, source: 'telegram', orderId, enough });
  } catch (e) {
    console.error('handleTelegramOrder error:', e.message);
    return res.status(200).json({ success: false, error: 'tg_handler_error' });
  }
}
