const { redis } = require('./_lib');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const order = req.body || {};
    if (!order.orderId || !order.total || !order.contact) {
      return res.status(400).json({ error: 'Thiếu thông tin đơn hàng' });
    }
    const data = { ...order, status: 'PENDING', createdAt: Date.now() };
    await redis('SET', `order:${order.orderId}`, JSON.stringify(data), 'EX', 7200);
    if (order.transferNote) {
      await redis('SET', `note:${String(order.transferNote).toUpperCase()}`, order.orderId, 'EX', 7200);
    }
    return res.status(200).json({ orderId: order.orderId, status: 'PENDING' });
  } catch (e) {
    console.error('create-order:', e.message);
    return res.status(500).json({ error: 'redis_error' });
  }
};
