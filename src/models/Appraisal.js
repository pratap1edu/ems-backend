const mongoose = require("mongoose");

const appraisalSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  cycle: { type: String, required: true }, // e.g., 2025-Q1
  goals: [{ goal: String, kpi: String, rating: Number }],
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  comments: { type: String },
  status: {
    type: String,
    enum: ["draft", "submitted", "reviewed", "approved", "rejected"],
    default: "draft",
  },
  feedback: [
    {
      reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      comment: String,
      date: { type: Date, default: Date.now },
    },
  ],
  audit: [
    {
      action: String,
      by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      date: { type: Date, default: Date.now },
    },
  ],
  performanceScore: { type: Number },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Appraisal", appraisalSchema);
