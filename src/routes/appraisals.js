const express = require("express");
const router = express.Router();
const appraisalController = require("../controllers/appraisalController");
const auth = require("../middlewares/auth");
const {
  appraisalValidationRules,
  validate,
} = require("../middlewares/validateAppraisal");

router.use(auth());

// Create appraisal
router.post(
  "/",
  auth(["HR", "Admin", "Manager"]),
  appraisalValidationRules(),
  validate,
  appraisalController.createAppraisal
);
// Get all appraisals
router.get(
  "/",
  auth(["HR", "Admin", "Manager"]),
  appraisalController.getAppraisals
);
// Get single appraisal
router.get(
  "/:id",
  auth(["HR", "Admin", "Manager", "Employee"]),
  appraisalController.getAppraisalById
);
// Update appraisal
router.put(
  "/:id",
  auth(["HR", "Admin", "Manager"]),
  appraisalValidationRules(),
  validate,
  appraisalController.updateAppraisal
);
// Delete appraisal
router.delete(
  "/:id",
  auth(["HR", "Admin"]),
  appraisalController.deleteAppraisal
);

// Submit appraisal (employee)
router.post(
  "/:id/submit",
  auth(["Employee"]),
  appraisalController.submitAppraisal
);
// Review/approve/reject appraisal (manager/HR)
router.post(
  "/:id/review",
  auth(["Manager", "HR"]),
  appraisalController.reviewAppraisal
);
// Add feedback (manager/HR)
router.post(
  "/:id/feedback",
  auth(["Manager", "HR"]),
  appraisalController.addFeedback
);

module.exports = router;
