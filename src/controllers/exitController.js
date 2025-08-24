const Exit = require("../models/Exit");
const { validationResult } = require("express-validator");

// Initiate resignation
exports.initiateResignation = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    const { employeeId, resignationDate, reason, lastWorkingDay } = req.body;
    const exit = new Exit({
      employeeId,
      resignationDate,
      reason,
      lastWorkingDay,
      status: "initiated",
      audit: [{ action: "initiated", by: req.user._id, date: new Date() }],
    });
    await exit.save();
    res.status(201).json(exit);
  } catch (err) {
    next(err);
  }
};

// Approve/reject resignation
exports.updateResignationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const exit = await Exit.findById(req.params.id);
    if (!exit) return res.status(404).json({ message: "Exit not found" });
    exit.status = status;
    exit.audit.push({ action: status, by: req.user._id, date: new Date() });
    await exit.save();
    res.json(exit);
  } catch (err) {
    next(err);
  }
};

// Record exit interview
exports.recordExitInterview = async (req, res, next) => {
  try {
    const { feedback, interviewer, date } = req.body;
    const exit = await Exit.findById(req.params.id);
    if (!exit) return res.status(404).json({ message: "Exit not found" });
    exit.exitInterview = { feedback, interviewer, date };
    exit.audit.push({
      action: "exitInterview",
      by: req.user._id,
      date: new Date(),
    });
    await exit.save();
    res.json(exit);
  } catch (err) {
    next(err);
  }
};

// Update clearance checklist
exports.updateClearanceChecklist = async (req, res, next) => {
  try {
    const { checklist } = req.body;
    const exit = await Exit.findById(req.params.id);
    if (!exit) return res.status(404).json({ message: "Exit not found" });
    exit.clearanceChecklist = checklist;
    exit.audit.push({
      action: "clearanceChecklist",
      by: req.user._id,
      date: new Date(),
    });
    await exit.save();
    res.json(exit);
  } catch (err) {
    next(err);
  }
};

// Final settlement
exports.finalizeSettlement = async (req, res, next) => {
  try {
    const { amount, settledDate } = req.body;
    const exit = await Exit.findById(req.params.id);
    if (!exit) return res.status(404).json({ message: "Exit not found" });
    exit.finalSettlement = { amount, settledDate };
    exit.status = "settled";
    exit.audit.push({ action: "settled", by: req.user._id, date: new Date() });
    await exit.save();
    res.json(exit);
  } catch (err) {
    next(err);
  }
};

// List exits
exports.listExits = async (req, res, next) => {
  try {
    const { employeeId, status } = req.query;
    const query = {};
    if (employeeId) query.employeeId = employeeId;
    if (status) query.status = status;
    const exits = await Exit.find(query).populate("employeeId");
    res.json(exits);
  } catch (err) {
    next(err);
  }
};
