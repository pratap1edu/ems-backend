const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  type: { type: String, required: true }, // e.g., sick, casual, earned
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: {
    type: String,
    enum: [
      "pending",
      "manager_approved",
      "manager_rejected",
      "approved",
      "rejected",
    ],
    default: "pending",
  },
  approvers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  managerComment: { type: String },
  hrComment: { type: String },
  auditTrail: [
    {
      action: String, // e.g., submitted, approved, rejected
      by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      at: { type: Date, default: Date.now },
      comment: String,
    },
  ],
  reason: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Leave", leaveSchema);
