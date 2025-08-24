const Appraisal = require("../models/Appraisal");

exports.createAppraisal = async (req, res) => {
  try {
    const appraisal = new Appraisal({
      ...req.body,
      status: "draft",
      audit: [{ action: "created", by: req.user?._id, date: new Date() }],
    });
    await appraisal.save();
    res.status(201).json(appraisal);
  } catch (err) {
    next(err);
  }
};

exports.getAppraisals = async (req, res) => {
  try {
    const appraisals = await Appraisal.find().populate("employee reviewer");
    res.json(appraisals);
  } catch (err) {
    next(err);
  }
};

exports.getAppraisalById = async (req, res) => {
  try {
    const appraisal = await Appraisal.findById(req.params.id).populate(
      "employee reviewer"
    );
    if (!appraisal)
      return res.status(404).json({ message: "Appraisal not found" });
    res.json(appraisal);
  } catch (err) {
    next(err);
  }
};

exports.updateAppraisal = async (req, res) => {
  try {
    const appraisal = await Appraisal.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        $push: {
          audit: { action: "updated", by: req.user?._id, date: new Date() },
        },
      },
      { new: true }
    );
    if (!appraisal)
      return res.status(404).json({ message: "Appraisal not found" });
    res.json(appraisal);
  } catch (err) {
    next(err);
  }
};

exports.deleteAppraisal = async (req, res) => {
  try {
    const appraisal = await Appraisal.findByIdAndDelete(req.params.id);
    if (!appraisal)
      return res.status(404).json({ message: "Appraisal not found" });
    // Notification stub: send notification to employee
    res.json({ message: "Appraisal deleted" });
  } catch (err) {
    next(err);
  }
};

// Submit appraisal (employee)
exports.submitAppraisal = async (req, res) => {
  try {
    const appraisal = await Appraisal.findById(req.params.id);
    if (!appraisal)
      return res.status(404).json({ message: "Appraisal not found" });
    if (appraisal.status !== "draft")
      return res.status(400).json({ message: "Already submitted" });
    appraisal.status = "submitted";
    appraisal.audit.push({
      action: "submitted",
      by: req.user?._id,
      date: new Date(),
    });
    await appraisal.save();
    // Notification stub: send notification to reviewer
    res.json(appraisal);
  } catch (err) {
    next(err);
  }
};

// Review/approve/reject appraisal (manager/HR)
exports.reviewAppraisal = async (req, res) => {
  try {
    const { status, feedback, ratings } = req.body;
    const appraisal = await Appraisal.findById(req.params.id);
    if (!appraisal)
      return res.status(404).json({ message: "Appraisal not found" });
    if (!["reviewed", "approved", "rejected"].includes(status))
      return res.status(400).json({ message: "Invalid status" });
    appraisal.status = status;
    if (feedback)
      appraisal.feedback.push({
        reviewer: req.user._id,
        comment: feedback,
        date: new Date(),
      });
    if (ratings) {
      appraisal.goals.forEach((goal, idx) => {
        if (ratings[idx] !== undefined) goal.rating = ratings[idx];
      });
      // Calculate performance score
      const total = appraisal.goals.reduce(
        (sum, g) => sum + (g.rating || 0),
        0
      );
      appraisal.performanceScore = appraisal.goals.length
        ? total / appraisal.goals.length
        : null;
    }
    appraisal.reviewer = req.user._id;
    appraisal.audit.push({
      action: status,
      by: req.user._id,
      date: new Date(),
    });
    await appraisal.save();
    // Notification stub: send notification to employee
    res.json(appraisal);
  } catch (err) {
    next(err);
  }
};

// Add feedback (manager/HR)
exports.addFeedback = async (req, res) => {
  try {
    const { comment } = req.body;
    const appraisal = await Appraisal.findById(req.params.id);
    if (!appraisal)
      return res.status(404).json({ message: "Appraisal not found" });
    appraisal.feedback.push({
      reviewer: req.user._id,
      comment,
      date: new Date(),
    });
    appraisal.audit.push({
      action: "feedback",
      by: req.user._id,
      date: new Date(),
    });
    await appraisal.save();
    // Notification stub: send notification to employee
    res.json(appraisal);
  } catch (err) {
    next(err);
  }
};
