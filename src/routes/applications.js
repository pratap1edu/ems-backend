const express = require("express");
const { body } = require("express-validator");
const multer = require("multer");
const path = require("path");
const applicationController = require("../controllers/applicationController");
const auth = require("../middlewares/auth");
const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../../uploads/resumes"));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// Apply for job (with resume upload)
router.post(
  "/apply",
  upload.single("resume"),
  [
    body("jobId").notEmpty(),
    body("candidateName").notEmpty(),
    body("candidateEmail").isEmail(),
  ],
  applicationController.applyJob
);
// Update application status
router.put(
  "/:id/status",
  auth(["HR", "Admin"]),
  applicationController.updateApplicationStatus
);
// Download resume
router.get(
  "/:id/resume",
  auth(["HR", "Admin"]),
  applicationController.downloadResume
);
// List applications
router.get("/", auth(["HR", "Admin"]), applicationController.listApplications);

module.exports = router;
