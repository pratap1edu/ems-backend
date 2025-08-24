const mongoose = require("mongoose");

const payrollSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  ctc: { type: Number, required: true },
  basic: { type: Number },
  hra: { type: Number },
  allowances: [{ name: String, amount: Number }],
  deductions: [{ name: String, amount: Number }],
  netPay: { type: Number },
  payslipUrl: { type: String }, // PDF link
  statutory: {
    pf: { type: Number },
    esi: { type: Number },
    gst: { type: Number },
    pfAccount: { type: String },
    esiAccount: { type: String },
    gstAccount: { type: String },
  },
  auditTrail: [
    {
      action: String, // e.g., created, updated, payslip_generated
      by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      at: { type: Date, default: Date.now },
      comment: String,
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Payroll", payrollSchema);
