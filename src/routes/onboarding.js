const express = require("express");
const { body } = require("express-validator");
const onboardingController = require("../controllers/onboardingController");
const auth = require("../middlewares/auth");
const router = express.Router();

// Assign onboarding checklist
router.post(
  "/assign",
  auth(["HR", "Admin"]),
  [
    body("employeeId").notEmpty(),
    body("checklist").isArray(),
    body("startDate").notEmpty(),
  ],
  onboardingController.assignChecklist
);
// Update onboarding status
router.put(
  "/:id/status",
  auth(["HR", "Admin"]),
  onboardingController.updateOnboardingStatus
);
// List onboarding records
router.get(
  "/",
  auth(["HR", "Admin", "Manager"]),
  onboardingController.listOnboarding
);

module.exports = router;
