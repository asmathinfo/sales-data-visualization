const express = require('express');
const Sale = require('../models/Sale');
const UploadBatch = require('../models/UploadBatch');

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

module.exports = router;
