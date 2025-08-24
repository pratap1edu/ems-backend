const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  employeeId: { type: String, required: true, unique: true },
  kycDocs: [{ type: String }], // URLs or file references
  onboardingChecklist: [{ item: String, completed: Boolean }],
  department: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
  role: { type: mongoose.Schema.Types.ObjectId, ref: "Role" },
  assets: [{ type: mongoose.Schema.Types.ObjectId, ref: "Asset" }],
  orgChartParent: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Employee", employeeSchema);
