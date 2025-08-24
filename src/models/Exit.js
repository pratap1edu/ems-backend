const mongoose = require("mongoose");

const exitSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    resignationDate: { type: Date, required: true },
    lastWorkingDay: { type: Date },
    reason: { type: String },
    status: {
      type: String,
      enum: ["initiated", "approved", "rejected", "in-clearance", "settled"],
      default: "initiated",
    },
    exitInterview: {
      feedback: String,
      interviewer: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
      date: Date,
    },
    clearanceChecklist: [
      { item: String, completed: { type: Boolean, default: false } },
    ],
    finalSettlement: {
      amount: Number,
      settledDate: Date,
    },
    audit: [{ action: String, by: mongoose.Schema.Types.ObjectId, date: Date }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Exit", exitSchema);
