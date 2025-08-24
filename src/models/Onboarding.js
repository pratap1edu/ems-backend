const mongoose = require("mongoose");

const onboardingSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    checklist: [{ item: String, completed: { type: Boolean, default: false } }],
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },
    startDate: { type: Date },
    endDate: { type: Date },
    audit: [{ action: String, by: mongoose.Schema.Types.ObjectId, date: Date }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Onboarding", onboardingSchema);
