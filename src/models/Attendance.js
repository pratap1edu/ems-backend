const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  date: { type: Date, required: true },
  clockIn: { type: Date },
  clockOut: { type: Date },
  geoLocation: { type: String },
  ipAddress: { type: String },
  shiftId: { type: mongoose.Schema.Types.ObjectId, ref: "Shift" },
  status: {
    type: String,
    enum: ["present", "absent", "late"],
    default: "present",
  },
  audit: [
    {
      action: String,
      by: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
      date: Date,
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Attendance", attendanceSchema);
