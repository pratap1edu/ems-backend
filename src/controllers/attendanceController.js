const Attendance = require("../models/Attendance");

// Clock-in
exports.clockIn = async (req, res, next) => {
  try {
    const { date, shiftId, geoLocation, ipAddress } = req.body;
    // Prevent double clock-in for same employee/date/shift
    const existing = await Attendance.findOne({
      employee: req.user._id,
      date,
      shiftId,
    });
    if (existing && existing.clockIn)
      return res
        .status(400)
        .json({ message: "Already clocked in for this shift/day" });
    // Geo/IP validation (stub, add logic as needed)
    // e.g., check geoLocation within allowed area, ipAddress in allowed range
    const attendance =
      existing || new Attendance({ employee: req.user._id, date, shiftId });
    attendance.clockIn = new Date();
    attendance.geoLocation = geoLocation;
    attendance.ipAddress = ipAddress;
    attendance.audit.push({
      action: "clockIn",
      by: req.user._id,
      date: new Date(),
    });
    await attendance.save();
    res.status(201).json(attendance);
  } catch (err) {
    next(err);
  }
};

// Clock-out
exports.clockOut = async (req, res, next) => {
  try {
    const { date, shiftId } = req.body;
    // Prevent double clock-out for same employee/date/shift
    const attendance = await Attendance.findOne({
      employee: req.user._id,
      date,
      shiftId,
    });
    if (!attendance || !attendance.clockIn)
      return res
        .status(400)
        .json({ message: "No clock-in found for this shift/day" });
    if (attendance.clockOut)
      return res
        .status(400)
        .json({ message: "Already clocked out for this shift/day" });
    attendance.clockOut = new Date();
    attendance.audit.push({
      action: "clockOut",
      by: req.user._id,
      date: new Date(),
    });
    await attendance.save();
    res.json(attendance);
  } catch (err) {
    next(err);
  }
};

// Get attendance by employee/date
exports.getAttendance = async (req, res, next) => {
  try {
    const { employeeId, date } = req.query;
    const query = {};
    if (employeeId) query.employee = employeeId;
    if (date) query.date = date;
    const records = await Attendance.find(query).populate("employee shiftId");
    res.json(records);
  } catch (err) {
    next(err);
  }
};

// Assign shift (HR/Admin)
exports.assignShift = async (req, res, next) => {
  try {
    const { employeeId, shiftId, date } = req.body;
    const attendance = await Attendance.findOneAndUpdate(
      { employee: employeeId, date },
      { shiftId },
      { new: true, upsert: true }
    );
    attendance.audit.push({
      action: "assignShift",
      by: req.user._id,
      date: new Date(),
    });
    await attendance.save();
    res.json(attendance);
  } catch (err) {
    next(err);
  }
};

exports.getAttendances = async (req, res) => {
  try {
    const attendances = await Attendance.find().populate("employee");
    res.json(attendances);
  } catch (err) {
    next(err);
  }
};

exports.getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id).populate(
      "employee"
    );
    if (!attendance)
      return res.status(404).json({ message: "Attendance not found" });
    res.json(attendance);
  } catch (err) {
    next(err);
  }
};

exports.updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!attendance)
      return res.status(404).json({ message: "Attendance not found" });
    res.json(attendance);
  } catch (err) {
    next(err);
  }
};

exports.deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);
    if (!attendance)
      return res.status(404).json({ message: "Attendance not found" });
    res.json({ message: "Attendance deleted" });
  } catch (err) {
    next(err);
  }
};
