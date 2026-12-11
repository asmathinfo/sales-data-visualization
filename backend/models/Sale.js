const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema(
  {
    date: { type: Date },
    product: { type: String },
    category: { type: String },
    region: { type: String },
    customer: { type: String },
    quantity: { type: Number, default: 0 },
    unitPrice: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    batchId: { type: String, index: true },
    raw: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Sale', saleSchema);
