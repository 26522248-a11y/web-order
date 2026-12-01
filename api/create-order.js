const {
  redis,
  sendTelegram,
  sendSheet,
  normalizeOrderType,
  computeCanonicalTotals,
} = require('./_lib');

const ORDER_TTL_SECONDS = 30 * 24 * 3600; // 30 days (covers full warranty & order tracking)
const NOTE_TTL_SECONDS = 24 * 3600;       // 24 hours for transferNote -> orderId mapping

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serviceHeading(type) {
  if (type === 'seo') return '🚀 Gói SEO & Hunting';
  if (type === 'badreview') return '🧹 Xoá đánh giá xấu';
  return '⭐ Đánh giá 5 sao';
}

function qtyLabel(order, type) {
  if (type === 'seo') return `${esc(order.qty || 1)} tháng`;
  if (type === 'badreview') return `${esc(order.qty || 1)} link`;
  return `${esc(order.qty || 0)} đánh giá`;
}

// Thông báo admin cho MỌI đơn mới (VietQR lẫn PayPal)
function newOrderAdminMessage(order) {
  const type = normalizeOrderType(order);
  const links = Array.isArray(order.links) ? order.links : [];
  const shown = links.slice(0, 10);
  const isPaypal = order.paymentMethod === 'paypal';

  const lines = [];
  lines.push(
    isPaypal
      ? '🆕 <b>ĐƠN MỚI — PAYPAL (EN)</b>'
      : `🆕 <b>ĐƠN MỚI${order.lang === 'en' ? ' (EN)' : ''} — VIETQR</b>`
  );
  lines.push('');
  lines.push(`📋 Mã đơn: <code>${esc(order.orderId)}</code>`);
  lines.push(
    `📦 Dịch vụ: ${serviceHeading(type)} — ${esc(order.platform?.emoji || '')} ${esc(
      order.platform?.label || ''
    )}`
  );
  lines.push(`🔢 Quy mô: ${qtyLabel(order, type)}`);

  if (type === '5star') {
    lines.push(
      `✍️ Nội dung: ${order.content === 'custom' ? '✏️ Tuỳ chỉnh' : '🎲 Tự động tự nhiên'}`
    );
  } else if (type === 'badreview') {
    lines.push(
      `⚡ Ưu tiên: ${order.priority === 'urgent' ? '🔴 Khẩn cấp (1–2 ngày)' : '🟡 Thường (4–5 ngày)'}`
    );
  }

  if (order.industry) {
    lines.push(`🏢 Ngành / Khu vực: ${esc(order.industry)}`);
  }

  if (shown.length) {
    lines.push('🔗 Links:');
    shown.forEach((l, i) => lines.push(`   ${i + 1}. ${esc(l)}`));
    if (links.length > shown.length) {
      lines.push(`   ... (+${links.length - shown.length} link khác)`);
    }
  }

  if (isPaypal) {
    const usd = Number(order.totalUsd || 0);
    lines.push(`💵 Tổng: <b>$${usd.toFixed(2)}</b> (${Number(order.total || 0).toLocaleString('vi-VN')}₫)`);
  } else {
    lines.push(`💵 Tổng: <b>${Number(order.total || 0).toLocaleString('vi-VN')}₫</b>`);
  }

  lines.push(`👤 Liên hệ: ${esc(order.contact)}`);
  if (order.note) lines.push(`📝 Ghi chú: ${esc(order.note)}`);
  if (order.customReviews) {
    const preview = String(order.customReviews).slice(0, 600);
    lines.push(`💬 Nội dung review khách gửi:\n<code>${esc(preview)}</code>`);
  }
  if (order.transferNote) lines.push(`🏷️ Mã tham chiếu: <code>${esc(order.transferNote)}</code>`);
  lines.push('');
  lines.push(
    isPaypal
      ? '⏳ Kiểm tra hộp thư PayPal: nguyenxuanvi.0403.08@gmail.com — nhận tiền rồi cập nhật Sheet thủ công.'
      : '⏳ Chờ khách chuyển khoản — SePay sẽ tự xác nhận khi tiền về.'
  );

  return lines.join('\n');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const body = req.body || {};
    const orderId = String(body.orderId || '').trim();
    const contact = String(body.contact || '').trim().slice(0, 200);

    if (!orderId || !/^[A-Z0-9-]{6,40}$/i.test(orderId) || !contact) {
      return res.status(400).json({ error: 'Thiếu hoặc sai thông tin đơn hàng' });
    }

    const pricing = computeCanonicalTotals(body);
    if (!pricing.ok) {
      return res.status(400).json({ error: pricing.error || 'Dữ liệu gói dịch vụ không hợp lệ' });
    }

    const links = Array.isArray(body.links)
      ? body.links.map((s) => String(s || '').trim()).filter((s) => /^https?:\/\/\S+$/i.test(s))
      : [];

    if ((pricing.type === '5star' || pricing.type === 'badreview') && links.length === 0) {
      return res.status(400).json({ error: 'Thiếu link hợp lệ' });
    }

    const lang = body.lang === 'en' ? 'en' : 'vi';
    const paymentMethod = body.paymentMethod === 'paypal' ? 'paypal' : 'vietqr';
    const transferNote = String(body.transferNote || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 12);

    const data = {
      orderId,
      transferNote,
      type: pricing.type,
      is5: pricing.is5,
      platform: pricing.platform,
      qty: pricing.qty,
      total: pricing.total,
      totalUsd: pricing.totalUsd,
      currency: paymentMethod === 'paypal' ? 'USD' : 'VND',
      paymentMethod,
      lang,
      links: pricing.links || links,
      content: pricing.type === '5star' ? (body.content === 'custom' ? 'custom' : 'random') : '-',
      priority: pricing.type === 'badreview' ? pricing.priority : '-',
      contact,
      industry: String(body.industry || '').trim().slice(0, 200),
      note: String(body.note || '').trim().slice(0, 1000),
      customReviews: String(body.customReviews || '').trim().slice(0, 4000),
      status: 'PENDING',
      createdAt: Date.now(),
    };

    await redis('SET', `order:${data.orderId}`, JSON.stringify(data), 'EX', ORDER_TTL_SECONDS);
    if (data.transferNote) {
      await redis('SET', `note:${data.transferNote}`, data.orderId, 'EX', NOTE_TTL_SECONDS);
    }

    // Ghi Google Sheet — lỗi ở đây không được làm hỏng response
    try {
      await sendSheet('created', data);
    } catch (e) {
      console.error('create-order sendSheet:', e.message);
    }

    // Mọi đơn mới đều bắn Telegram cho admin
    try {
      await sendTelegram(newOrderAdminMessage(data));
    } catch (e) {
      console.error('create-order telegram:', e.message);
    }

    return res.status(200).json({
      orderId: data.orderId,
      status: 'PENDING',
      total: data.total,
      totalUsd: data.totalUsd,
    });
  } catch (e) {
    console.error('create-order:', e.message);
    return res.status(500).json({ error: 'redis_error' });
  }
};
