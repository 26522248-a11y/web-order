const { redis, sendTelegram, sendSheet } = require('./_lib');

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function is5Star(order) {
  if (order.type) return order.type === '5-star';
  return !!order.is5;
}

// Thông báo admin cho MỌI đơn mới (VietQR lẫn PayPal)
function newOrderAdminMessage(order) {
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
    `📦 Nền tảng: ${is5Star(order) ? '⭐ Đánh giá 5 sao' : '🧹 Xoá review xấu'} — ${esc(
      order.platform?.emoji || ''
    )} ${esc(order.platform?.label || '')}`
  );
  lines.push(`🔢 Số lượng: ${esc(order.qty || 0)}`);
  if (shown.length) {
    lines.push('🔗 Links:');
    shown.forEach((l, i) => lines.push(`   ${i + 1}. ${esc(l)}`));
  }

  if (isPaypal) {
    const usd = Number(order.totalUsd || 0);
    lines.push(`💵 Tổng: <b>$${usd.toFixed(2)}</b>`);
  } else {
    lines.push(`💵 Tổng: <b>${Number(order.total || 0).toLocaleString('vi-VN')}₫</b>`);
  }

  lines.push(`👤 Liên hệ: ${esc(order.contact)}`);
  if (order.note) lines.push(`📝 Ghi chú: ${esc(order.note)}`);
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
    const order = req.body || {};
    const hasAmount = order.total || order.totalUsd;
    if (!order.orderId || !hasAmount || !order.contact) {
      return res.status(400).json({ error: 'Thiếu thông tin đơn hàng' });
    }
    const data = { ...order, status: 'PENDING', createdAt: Date.now() };
    await redis('SET', `order:${order.orderId}`, JSON.stringify(data), 'EX', 7200);
    if (order.transferNote) {
      await redis('SET', `note:${String(order.transferNote).toUpperCase()}`, order.orderId, 'EX', 7200);
    }

    // Ghi Google Sheet — lỗi ở đây không được làm hỏng response
    try {
      await sendSheet('created', data);
    } catch (e) {
      console.error('create-order sendSheet:', e.message);
    }

    // Mọi đơn mới đều bắn Telegram cho admin (PayPal không có webhook tự xác nhận;
    // VietQR để admin biết có khách vào phễu ngay khi khách bấm đặt)
    try {
      await sendTelegram(newOrderAdminMessage(data));
    } catch (e) {
      console.error('create-order telegram:', e.message);
    }

    return res.status(200).json({ orderId: order.orderId, status: 'PENDING' });
  } catch (e) {
    console.error('create-order:', e.message);
    return res.status(500).json({ error: 'redis_error' });
  }
};
