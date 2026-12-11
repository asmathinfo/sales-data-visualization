const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    viewedAt: { type: Date, default: Date.now },
    viewedBy: { type: String, required: true },
    batchId: { type: String, default: null },
    fileName: { type: String, default: null },
    signals: [
      {
        product: String,
        avgMonthlyUnits: Number,
        growthPct: Number,
        fastMover: Boolean,
        recommended: Boolean,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('ActivityLog', activityLogSchema);
