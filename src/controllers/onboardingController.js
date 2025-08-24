const Onboarding = require("../models/Onboarding");
const { validationResult } = require("express-validator");

// Assign onboarding checklist
exports.assignChecklist = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    const { employeeId, checklist, startDate } = req.body;
    const onboarding = new Onboarding({
      employeeId,
      checklist,
      startDate,
      status: "pending",
      audit: [{ action: "assigned", by: req.user._id, date: new Date() }],
    });
    await onboarding.save();
    res.status(201).json(onboarding);
  } catch (err) {
    next(err);
  }
};

// Update onboarding status
exports.updateOnboardingStatus = async (req, res, next) => {
  try {
    const { status, checklist } = req.body;
    const onboarding = await Onboarding.findById(req.params.id);
    if (!onboarding)
      return res.status(404).json({ message: "Onboarding not found" });
    onboarding.status = status;
    if (checklist) onboarding.checklist = checklist;
    onboarding.audit.push({
      action: status,
      by: req.user._id,
      date: new Date(),
    });
    await onboarding.save();
    res.json(onboarding);
  } catch (err) {
    next(err);
  }
};

// List onboarding records
exports.listOnboarding = async (req, res, next) => {
  try {
    const { employeeId, status } = req.query;
    const query = {};
    if (employeeId) query.employeeId = employeeId;
    if (status) query.status = status;
    const records = await Onboarding.find(query).populate("employeeId");
    res.json(records);
  } catch (err) {
    next(err);
  }
};
