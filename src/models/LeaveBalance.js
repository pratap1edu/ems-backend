const mongoose = require("mongoose");

const leaveBalanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
    unique: true,
  },
  balances: [
    {
      type: { type: String, required: true }, // e.g., sick, casual, earned
      total: { type: Number, required: true },
      used: { type: Number, default: 0 },
    },
  ],
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("LeaveBalance", leaveBalanceSchema);
