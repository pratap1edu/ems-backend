const mongoose = require("mongoose");

const clearanceSchema = new mongoose.Schema(
  {
    exitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exit",
      required: true,
    },
    assetReturned: [
      {
        assetId: { type: mongoose.Schema.Types.ObjectId, ref: "Asset" },
        returned: { type: Boolean, default: false },
      },
    ],
    documentReturned: [
      {
        documentId: { type: mongoose.Schema.Types.ObjectId, ref: "Document" },
        returned: { type: Boolean, default: false },
      },
    ],
    checklist: [{ item: String, completed: { type: Boolean, default: false } }],
    audit: [{ action: String, by: mongoose.Schema.Types.ObjectId, date: Date }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Clearance", clearanceSchema);
