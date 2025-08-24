const mongoose = require("mongoose");

const assetHistorySchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
  action: { type: String, enum: ["assigned", "returned", "lost"] },
  date: { type: Date, default: Date.now },
});

const assetSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
  status: {
    type: String,
    enum: ["available", "assigned", "returned", "lost"],
    default: "available",
  },
  serialNumber: { type: String },
  assignedDate: { type: Date },
  returnDate: { type: Date },
  dueDate: { type: Date },
  assetHistory: [assetHistorySchema],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Asset", assetSchema);
