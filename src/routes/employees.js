const express = require("express");
const router = express.Router();
const employeeController = require("../controllers/employeeController");
const auth = require("../middlewares/auth");
const {
  employeeValidationRules,
  validate,
} = require("../middlewares/validateEmployee");

// All routes require authentication
router.use(auth());

router.post(
  "/",
  employeeValidationRules(),
  validate,
  employeeController.createEmployee
);
router.get("/", employeeController.getEmployees);
router.get("/:id", employeeController.getEmployeeById);
router.put(
  "/:id",
  employeeValidationRules(),
  validate,
  employeeController.updateEmployee
);
router.delete("/:id", employeeController.deleteEmployee);

module.exports = router;
