const express = require("express");
const router = express.Router();
const documentController = require("../controllers/documentController");
const auth = require("../middlewares/auth");
const {
  documentValidationRules,
  validate,
} = require("../middlewares/validateDocument");

router.use(auth());

const multer = require("multer");
const path = require("path");
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// Upload document
router.post(
  "/upload",
  auth(["Employee", "HR", "Admin"]),
  upload.single("file"),
  [
    body("employee").notEmpty(),
    body("name").notEmpty(),
    body("type").notEmpty(),
    body("accessLevel").notEmpty(),
  ],
  documentController.uploadDocument
);

// Download document
router.get(
  "/:id/download",
  auth(["Employee", "HR", "Admin"]),
  documentController.downloadDocument
);

// List documents
router.get(
  "/",
  auth(["Employee", "HR", "Admin"]),
  documentController.listDocuments
);

// Delete document
router.delete("/:id", auth(["HR", "Admin"]), documentController.deleteDocument);

module.exports = router;
