const express = require('express');
const Sale = require('../models/Sale');
const UploadBatch = require('../models/UploadBatch');
const ActivityLog = require('../models/ActivityLog');

const router = express.Router();

// GET /api/sales?batchId=&page=&limit=
router.get('/', async (req, res) => {
  const { batchId } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 50, 500);

  const filter = batchId ? { batchId } : {};
  const [items, total] = await Promise.all([
    Sale.find(filter)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Sale.countDocuments(filter),
  ]);

  res.json({ items, total, page, limit });
});

// GET /api/sales/batches
router.get('/batches', async (req, res) => {
  const batches = await UploadBatch.find().sort({ createdAt: -1 }).lean();
  res.json(batches);
});

// GET /api/sales/summary?batchId=
// Returns data shaped for charts: totals by month, by product, by category, by region
router.get('/summary', async (req, res) => {
  const { batchId } = req.query;
  const match = batchId ? { batchId } : {};

  const [byMonth, byProduct, byCategory, byRegion, totals] = await Promise.all([
    Sale.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          total: { $sum: '$totalAmount' },
          quantity: { $sum: '$quantity' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Sale.aggregate([
      { $match: match },
      { $group: { _id: '$product', total: { $sum: '$totalAmount' }, quantity: { $sum: '$quantity' } } },
      { $sort: { total: -1 } },
      { $limit: 10 },
    ]),
    Sale.aggregate([
      { $match: match },
      { $group: { _id: '$category', total: { $sum: '$totalAmount' } } },
      { $sort: { total: -1 } },
    ]),
    Sale.aggregate([
      { $match: match },
      { $group: { _id: '$region', total: { $sum: '$totalAmount' } } },
      { $sort: { total: -1 } },
    ]),
    Sale.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalQuantity: { $sum: '$quantity' },
          orders: { $sum: 1 },
        },
      },
    ]),
  ]);

  res.json({
    totals: totals[0] || { totalRevenue: 0, totalQuantity: 0, orders: 0 },
    byMonth,
    byProduct,
    byCategory,
    byRegion,
  });
});

// GET /api/sales/product-insights?batchId=
// Ranks products by sales velocity (units/month) and growth trend, and flags
// fast movers plus a top investment candidate.
router.get('/product-insights', async (req, res) => {
  const { batchId } = req.query;
  const match = batchId ? { batchId } : {};

  const rows = await Sale.aggregate([
    { $match: match },
    {
      $group: {
        _id: { product: '$product', month: { $dateToString: { format: '%Y-%m', date: '$date' } } },
        quantity: { $sum: '$quantity' },
        revenue: { $sum: '$totalAmount' },
      },
    },
  ]);

  const byProduct = {};
  for (const row of rows) {
    const name = row._id.product || 'Unknown';
    if (!byProduct[name]) byProduct[name] = [];
    byProduct[name].push({ month: row._id.month, quantity: row.quantity, revenue: row.revenue });
  }

  let insights = Object.entries(byProduct).map(([product, monthsRaw]) => {
    const months = monthsRaw.sort((a, b) => a.month.localeCompare(b.month));
    const totalQuantity = months.reduce((sum, m) => sum + m.quantity, 0);
    const totalRevenue = months.reduce((sum, m) => sum + m.revenue, 0);
    const monthsActive = months.length;
    const avgMonthlyUnits = totalQuantity / monthsActive;

    const half = Math.ceil(monthsActive / 2);
    const firstHalfQty = months.slice(0, half).reduce((sum, m) => sum + m.quantity, 0);
    const secondHalfQty = months.slice(half).reduce((sum, m) => sum + m.quantity, 0);
    const growthPct = monthsActive > 1 && firstHalfQty > 0 ? ((secondHalfQty - firstHalfQty) / firstHalfQty) * 100 : null;

    return {
      product,
      totalQuantity,
      totalRevenue,
      monthsActive,
      avgMonthlyUnits: Math.round(avgMonthlyUnits * 10) / 10,
      growthPct: growthPct === null ? null : Math.round(growthPct * 10) / 10,
      firstMonth: months[0]?.month,
      lastMonth: months[months.length - 1]?.month,
    };
  });

  insights.sort((a, b) => b.avgMonthlyUnits - a.avgMonthlyUnits);
  insights.forEach((item, idx) => {
    item.fastMover = idx < 3;
  });

  const maxQty = Math.max(...insights.map((i) => i.totalQuantity), 1);
  const maxGrowth = Math.max(...insights.map((i) => i.growthPct ?? 0), 1);
  insights.forEach((item) => {
    const normQty = item.totalQuantity / maxQty;
    const normGrowth = Math.max(item.growthPct ?? 0, 0) / maxGrowth;
    item.investmentScore = Math.round((normQty * 0.6 + normGrowth * 0.4) * 100);
  });

  insights.sort((a, b) => b.investmentScore - a.investmentScore);
  if (insights[0]) insights[0].recommended = true;

  const batch = batchId ? await UploadBatch.findById(batchId).lean().catch(() => null) : null;
  await ActivityLog.create({
    viewedBy: req.user?.username || 'unknown',
    batchId: batchId || null,
    fileName: batch?.fileName || null,
    signals: insights.map((i) => ({
      product: i.product,
      avgMonthlyUnits: i.avgMonthlyUnits,
      growthPct: i.growthPct,
      fastMover: i.fastMover,
      recommended: !!i.recommended,
    })),
  });

  res.json(insights);
});

// GET /api/sales/activity-log
router.get('/activity-log', async (req, res) => {
  const logs = await ActivityLog.find().sort({ viewedAt: -1 }).limit(100).lean();
  res.json(logs);
});

module.exports = router;
