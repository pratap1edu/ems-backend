// Manager approval/rejection
router.post(
  "/:id/manager-approve",
  auth(["manager"]),
  leaveController.managerApprove
);
router.post(
  "/:id/manager-reject",
  auth(["manager"]),
  leaveController.managerReject
);

// HR/Admin approval/rejection
router.post("/:id/hr-approve", auth(["admin"]), leaveController.hrApprove);
router.post("/:id/hr-reject", auth(["admin"]), leaveController.hrReject);
const express = require("express");
const router = express.Router();
const leaveController = require("../controllers/leaveController");
const auth = require("../middlewares/auth");
const {
  leaveValidationRules,
  validate,
} = require("../middlewares/validateLeave");

router.use(auth());

router.post("/", leaveValidationRules(), validate, leaveController.createLeave);
router.get("/", leaveController.getLeaves);
router.get("/:id", leaveController.getLeaveById);
router.put(
  "/:id",
  leaveValidationRules(),
  validate,
  leaveController.updateLeave
);
router.delete("/:id", leaveController.deleteLeave);

module.exports = router;
