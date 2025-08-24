const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    candidateName: { type: String, required: true },
    candidateEmail: { type: String, required: true },
    resumePath: { type: String },
    status: {
      type: String,
      enum: ["applied", "shortlisted", "interviewed", "selected", "rejected"],
      default: "applied",
    },
    appliedDate: { type: Date, default: Date.now },
    audit: [{ action: String, by: String, date: Date }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
