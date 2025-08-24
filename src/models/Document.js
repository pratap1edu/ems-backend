const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    name: { type: String, required: true },
    type: { type: String, required: true },
    filePath: { type: String, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    accessLevel: {
      type: String,
      enum: ["employee", "HR", "Admin"],
      default: "employee",
    },
    uploadDate: { type: Date, default: Date.now },
    audit: [
      {
        action: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
        date: Date,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);
