// Approve leave by manager
const notificationService = require("../utils/notificationService");

exports.managerApprove = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });
    if (leave.status !== "pending")
      return res.status(400).json({ message: "Leave not pending" });
    leave.status = "manager_approved";
    leave.managerComment = req.body.comment;
    leave.auditTrail.push({
      action: "manager_approved",
      by: req.user.id,
      comment: req.body.comment,
    });
    await leave.save();

    // Notify employee
    notificationService.sendNotification({
      to: leave.employee,
      subject: "Leave Approved by Manager",
      message: `Your leave request from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} has been approved by your manager.`,
      type: "system",
    });

    // Notify HR/Admin (all users with role 'admin')
    const User = require("../models/User");
    const hrAdmins = await User.find({ role: "admin" });
    for (const hr of hrAdmins) {
      notificationService.sendNotification({
        to: hr._id,
        subject: "Leave Request Needs Final Approval",
        message: `Leave request for employee ${
          leave.employee
        } from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} is awaiting your approval.`,
        type: "system",
      });
    }

    res.json(leave);
  } catch (err) {
    next(err);
  }
};

// Reject leave by manager
exports.managerReject = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });
    if (leave.status !== "pending")
      return res.status(400).json({ message: "Leave not pending" });
    leave.status = "manager_rejected";
    leave.managerComment = req.body.comment;
    leave.auditTrail.push({
      action: "manager_rejected",
      by: req.user.id,
      comment: req.body.comment,
    });
    await leave.save();

    // Notify employee
    notificationService.sendNotification({
      to: leave.employee,
      subject: "Leave Rejected by Manager",
      message: `Your leave request from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} has been rejected by your manager.`,
      type: "system",
    });

    res.json(leave);
  } catch (err) {
    next(err);
  }
};

// Approve leave by HR/Admin
const LeaveBalance = require("../models/LeaveBalance");

exports.hrApprove = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });
    if (leave.status !== "manager_approved")
      return res.status(400).json({ message: "Leave not manager approved" });

    // Check for overlapping leaves
    const overlapping = await Leave.findOne({
      employee: leave.employee,
      status: { $in: ["approved", "manager_approved"] },
      $or: [
        {
          startDate: { $lte: leave.endDate },
          endDate: { $gte: leave.startDate },
        },
      ],
    });
    if (overlapping) {
      return res
        .status(400)
        .json({ message: "Overlapping leave exists for this employee." });
    }

    // Check leave balance
    const balance = await LeaveBalance.findOne({ employee: leave.employee });
    if (!balance)
      return res.status(400).json({ message: "Leave balance not found" });
    const typeBalance = balance.balances.find((b) => b.type === leave.type);
    if (!typeBalance)
      return res
        .status(400)
        .json({ message: `No balance for leave type: ${leave.type}` });
    const daysRequested =
      (new Date(leave.endDate) - new Date(leave.startDate)) /
        (1000 * 60 * 60 * 24) +
      1;
    const available = typeBalance.total - typeBalance.used;
    if (daysRequested > available) {
      return res.status(400).json({
        message: `Insufficient leave balance. Requested: ${daysRequested}, Available: ${available}`,
      });
    }

    // Update leave status and balance
    leave.status = "approved";
    leave.hrComment = req.body.comment;
    leave.auditTrail.push({
      action: "hr_approved",
      by: req.user.id,
      comment: req.body.comment,
    });
    await leave.save();

    typeBalance.used += daysRequested;
    balance.updatedAt = new Date();
    await balance.save();

    // Notify employee
    notificationService.sendNotification({
      to: leave.employee,
      subject: "Leave Approved by HR/Admin",
      message: `Your leave request from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} has been finally approved by HR/Admin.`,
      type: "system",
    });

    // Notify manager
    const User = require("../models/User");
    const manager = await User.findById(req.user.id); // Assuming req.user is manager
    if (manager) {
      notificationService.sendNotification({
        to: manager._id,
        subject: "Leave Approved by HR/Admin",
        message: `Leave request for employee ${
          leave.employee
        } from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} has been approved by HR/Admin.`,
        type: "system",
      });
    }
    res.json(leave);
  } catch (err) {
    next(err);
  }
};

// Reject leave by HR/Admin
exports.hrReject = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });
    if (leave.status !== "manager_approved")
      return res.status(400).json({ message: "Leave not manager approved" });
    leave.status = "rejected";
    leave.hrComment = req.body.comment;
    leave.auditTrail.push({
      action: "hr_rejected",
      by: req.user.id,
      comment: req.body.comment,
    });
    await leave.save();
    // Notify employee
    notificationService.sendNotification({
      to: leave.employee,
      subject: "Leave Rejected by HR/Admin",
      message: `Your leave request from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} has been rejected by HR/Admin.`,
      type: "system",
    });

    // Notify manager
    const User = require("../models/User");
    const manager = await User.findById(req.user.id); // Assuming req.user is manager
    if (manager) {
      notificationService.sendNotification({
        to: manager._id,
        subject: "Leave Rejected by HR/Admin",
        message: `Leave request for employee ${
          leave.employee
        } from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} has been rejected by HR/Admin.`,
        type: "system",
      });
    }
    res.json(leave);
  } catch (err) {
    next(err);
  }
};
const Leave = require("../models/Leave");

exports.createLeave = async (req, res) => {
  try {
    const leave = new Leave(req.body);
    await leave.save();
    res.status(201).json(leave);
  } catch (err) {
    next(err);
  }
};

exports.getLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find().populate("employee approvers");
    res.json(leaves);
  } catch (err) {
    next(err);
  }
};

exports.getLeaveById = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id).populate(
      "employee approvers"
    );
    if (!leave) return res.status(404).json({ message: "Leave not found" });
    res.json(leave);
  } catch (err) {
    next(err);
  }
};

exports.updateLeave = async (req, res) => {
  try {
    const leave = await Leave.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!leave) return res.status(404).json({ message: "Leave not found" });
    res.json(leave);
  } catch (err) {
    next(err);
  }
};

exports.deleteLeave = async (req, res) => {
  try {
    const leave = await Leave.findByIdAndDelete(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });
    res.json({ message: "Leave deleted" });
  } catch (err) {
    next(err);
  }
};
