const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const Sale = require('../models/Sale');
const UploadBatch = require('../models/UploadBatch');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const FIELD_ALIASES = {
  date: ['date', 'order date', 'sale date'],
  product: ['product', 'product name', 'item'],
  category: ['category', 'product category'],
  region: ['region', 'location', 'state'],
  customer: ['customer', 'customer name', 'client'],
  quantity: ['quantity', 'qty', 'units'],
  unitPrice: ['unit price', 'price', 'unitprice'],
  totalAmount: ['total', 'total amount', 'amount', 'sales', 'revenue'],
};

function normalizeKey(key) {
  return String(key).trim().toLowerCase();
}

function mapRow(row) {
  const normalized = {};
  for (const key of Object.keys(row)) {
    normalized[normalizeKey(key)] = row[key];
  }

  const mapped = { raw: row };
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    for (const alias of aliases) {
      if (normalized[alias] !== undefined) {
        mapped[field] = normalized[alias];
        break;
      }
    }
  }

  if (mapped.date) {
    const parsed = new Date(mapped.date);
    mapped.date = isNaN(parsed.getTime()) ? undefined : parsed;
  }
  mapped.quantity = Number(mapped.quantity) || 0;
  mapped.unitPrice = Number(mapped.unitPrice) || 0;
  mapped.totalAmount = Number(mapped.totalAmount) || mapped.quantity * mapped.unitPrice;

  return mapped;
}

router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Use field name "file".' });
    }

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer', cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(sheet, { defval: null });

    if (!rows.length) {
      return res.status(400).json({ error: 'The uploaded sheet has no data rows.' });
    }

    const batch = await UploadBatch.create({
      fileName: req.file.originalname,
      rowCount: rows.length,
      columns: Object.keys(rows[0]),
    });

    const docs = rows.map((row) => ({ ...mapRow(row), batchId: batch._id.toString() }));
    await Sale.insertMany(docs);

    res.status(201).json({
      message: 'File uploaded and processed successfully.',
      batchId: batch._id,
      rowsInserted: docs.length,
      columns: batch.columns,
    });
  } catch (err) {
    console.error('Upload failed:', err);
    res.status(500).json({ error: 'Failed to process the uploaded file.' });
  }
});

module.exports = router;
