const Clearance = require("../models/Clearance");
const { validationResult } = require("express-validator");

// Update asset/document return and checklist
exports.updateClearance = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    const { assetReturned, documentReturned, checklist } = req.body;
    const clearance = await Clearance.findById(req.params.id);
    if (!clearance)
      return res.status(404).json({ message: "Clearance not found" });
    if (assetReturned) clearance.assetReturned = assetReturned;
    if (documentReturned) clearance.documentReturned = documentReturned;
    if (checklist) clearance.checklist = checklist;
    clearance.audit.push({
      action: "update",
      by: req.user._id,
      date: new Date(),
    });
    await clearance.save();
    res.json(clearance);
  } catch (err) {
    next(err);
  }
};

// Get clearance by exitId
exports.getClearanceByExit = async (req, res, next) => {
  try {
    const clearance = await Clearance.findOne({
      exitId: req.params.exitId,
    }).populate("assetReturned.assetId documentReturned.documentId");
    if (!clearance)
      return res.status(404).json({ message: "Clearance not found" });
    res.json(clearance);
  } catch (err) {
    next(err);
  }
};
