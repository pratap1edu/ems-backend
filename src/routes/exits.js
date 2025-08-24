const express = require("express");
const { body } = require("express-validator");
const exitController = require("../controllers/exitController");
const auth = require("../middlewares/auth");
const router = express.Router();

// Initiate resignation
router.post(
  "/initiate",
  auth(["Employee"]),
  [
    body("employeeId").notEmpty(),
    body("resignationDate").notEmpty(),
    body("reason").notEmpty(),
    body("lastWorkingDay").notEmpty(),
  ],
  exitController.initiateResignation
);
// Approve/reject resignation
router.put(
  "/:id/status",
  auth(["HR", "Admin"]),
  exitController.updateResignationStatus
);
// Record exit interview
router.post(
  "/:id/interview",
  auth(["HR", "Admin"]),
  exitController.recordExitInterview
);
// Update clearance checklist
router.put(
  "/:id/clearance",
  auth(["HR", "Admin"]),
  exitController.updateClearanceChecklist
);
// Final settlement
router.post(
  "/:id/settlement",
  auth(["HR", "Admin"]),
  exitController.finalizeSettlement
);
// List exits
router.get("/", auth(["HR", "Admin", "Manager"]), exitController.listExits);

module.exports = router;
