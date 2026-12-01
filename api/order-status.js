const { redis, normalizeOrderType } = require('./_lib');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const code = String((req.query && req.query.code) || '').trim().toUpperCase();
  if (!code) return res.status(400).json({ error: 'missing_code' });

  try {
    const raw = await redis('GET', `order:${code}`);
    if (!raw) return res.status(404).json({ status: 'not_found' });
    const order = JSON.parse(raw);
    return res.status(200).json({
      status: order.status || 'PENDING',
      paidAt: order.paidAt || null,
      createdAt: order.createdAt || null,
      orderId: order.orderId,
      total: order.total,
      totalUsd: order.totalUsd || null,
      currency: order.currency || 'VND',
      paymentMethod: order.paymentMethod || 'vietqr',
      transferNote: order.transferNote,
      type: normalizeOrderType(order),
      qty: order.qty || 1,
      priority: order.priority || null,
      platform: order.platform || null,
    });
  } catch (e) {
    console.error('order-status error:', e.message);
    return res.status(500).json({ error: 'server_error' });
  }
};
