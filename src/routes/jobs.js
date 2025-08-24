const express = require("express");
const { body } = require("express-validator");
const jobController = require("../controllers/jobController");
const auth = require("../middlewares/auth");
const router = express.Router();

// Create job
router.post(
  "/",
  auth(["HR", "Admin"]),
  [body("title").notEmpty(), body("department").notEmpty()],
  jobController.createJob
);
// Get all jobs
router.get("/", jobController.getJobs);
// Get job by id
router.get("/:id", jobController.getJob);
// Update job
router.put("/:id", auth(["HR", "Admin"]), jobController.updateJob);
// Delete job
router.delete("/:id", auth(["HR", "Admin"]), jobController.deleteJob);
// Close job
router.post("/:id/close", auth(["HR", "Admin"]), jobController.closeJob);

module.exports = router;
