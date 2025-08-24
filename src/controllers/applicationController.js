const Application = require("../models/Application");
const { validationResult } = require("express-validator");
const path = require("path");
const fs = require("fs");

// Apply for job (with resume upload)
exports.applyJob = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    if (!req.file)
      return res.status(400).json({ message: "No resume uploaded" });
    const { jobId, candidateName, candidateEmail } = req.body;
    const application = new Application({
      jobId,
      candidateName,
      candidateEmail,
      resumePath: req.file.path,
      audit: [{ action: "applied", by: candidateEmail, date: new Date() }],
    });
    await application.save();
    res.status(201).json(application);
  } catch (err) {
    next(err);
  }
};

// Update application status
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id);
    if (!application)
      return res.status(404).json({ message: "Application not found" });
    application.status = status;
    application.audit.push({
      action: status,
      by: req.user._id,
      date: new Date(),
    });
    await application.save();
    res.json(application);
  } catch (err) {
    next(err);
  }
};

// Download resume
exports.downloadResume = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application)
      return res.status(404).json({ message: "Application not found" });
    res.download(path.resolve(application.resumePath));
  } catch (err) {
    next(err);
  }
};

// List applications
exports.listApplications = async (req, res, next) => {
  try {
    const { jobId, status } = req.query;
    const query = {};
    if (jobId) query.jobId = jobId;
    if (status) query.status = status;
    const apps = await Application.find(query).populate("jobId");
    res.json(apps);
  } catch (err) {
    next(err);
  }
};
