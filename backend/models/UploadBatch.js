const mongoose = require('mongoose');

const uploadBatchSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    rowCount: { type: Number, default: 0 },
    columns: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('UploadBatch', uploadBatchSchema);
