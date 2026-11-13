const { redis } = require('./_lib');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const code = (req.query && req.query.code) || '';
  if (!code) return res.status(400).json({ error: 'missing_code' });

  try {
    const raw = await redis('GET', `order:${code}`);
    if (!raw) return res.status(404).json({ status: 'not_found' });
    const order = JSON.parse(raw);
    return res.status(200).json({
      status: order.status || 'PENDING',
      paidAt: order.paidAt || null,
      orderId: order.orderId,
      total: order.total,
      transferNote: order.transferNote,
    });
  } catch (e) {
    console.error('order-status error:', e.message);
    return res.status(500).json({ error: 'server_error' });
  }
};
