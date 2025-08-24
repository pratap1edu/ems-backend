const express = require("express");
const router = express.Router();
const attendanceController = require("../controllers/attendanceController");
const auth = require("../middlewares/auth");
const {
  attendanceValidationRules,
  validate,
} = require("../middlewares/validateAttendance");

router.use(auth());

// Clock-in
router.post(
  "/clockin",
  auth(["Employee"]),
  [
    body("date").notEmpty(),
    body("shiftId").notEmpty(),
    body("geoLocation").notEmpty(),
    body("ipAddress").notEmpty(),
  ],
  attendanceController.clockIn
);

// Clock-out
router.post(
  "/clockout",
  auth(["Employee"]),
  [body("date").notEmpty(), body("shiftId").notEmpty()],
  attendanceController.clockOut
);

// Get attendance by employee/date
router.get(
  "/",
  auth(["HR", "Admin", "Manager", "Employee"]),
  attendanceController.getAttendance
);

// Assign shift
router.post(
  "/assign-shift",
  auth(["HR", "Admin"]),
  [
    body("employeeId").notEmpty(),
    body("shiftId").notEmpty(),
    body("date").notEmpty(),
  ],
  attendanceController.assignShift
);

module.exports = router;
