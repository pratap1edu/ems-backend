const express = require("express");
const router = express.Router();
const assetController = require("../controllers/assetController");
const auth = require("../middlewares/auth");
const {
  assetValidationRules,
  validate,
} = require("../middlewares/validateAsset");

router.use(auth());

// Create asset
router.post(
  "/",
  auth(["Admin", "HR"]),
  assetValidationRules(),
  validate,
  assetController.createAsset
);
// Get all assets
router.get("/", auth(["Admin", "HR", "Manager"]), assetController.getAssets);
// Get single asset
router.get(
  "/:id",
  auth(["Admin", "HR", "Manager", "Employee"]),
  assetController.getAssetById
);
// Update asset
router.put(
  "/:id",
  auth(["Admin", "HR"]),
  assetValidationRules(),
  validate,
  assetController.updateAsset
);
// Delete asset
router.delete("/:id", auth(["Admin"]), assetController.deleteAsset);

// Assign asset to employee
router.post("/:id/assign", auth(["Admin", "HR"]), assetController.assignAsset);
// Return asset
router.post(
  "/:id/return",
  auth(["Admin", "HR", "Employee"]),
  assetController.returnAsset
);
// Mark asset as lost
router.post("/:id/lost", auth(["Admin", "HR"]), assetController.markAssetLost);
// Get asset history
router.get(
  "/:id/history",
  auth(["Admin", "HR", "Manager"]),
  assetController.getAssetHistory
);
// Check overdue assets (for scheduled job)
router.get(
  "/overdue/check",
  auth(["Admin", "HR"]),
  assetController.checkOverdueAssets
);

module.exports = router;
