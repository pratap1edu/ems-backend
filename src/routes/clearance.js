const express = require("express");
const { body } = require("express-validator");
const clearanceController = require("../controllers/clearanceController");
const auth = require("../middlewares/auth");
const router = express.Router();

// Update asset/document return and checklist
router.put("/:id", auth(["HR", "Admin"]), clearanceController.updateClearance);
// Get clearance by exitId
router.get(
  "/exit/:exitId",
  auth(["HR", "Admin", "Manager"]),
  clearanceController.getClearanceByExit
);

module.exports = router;
