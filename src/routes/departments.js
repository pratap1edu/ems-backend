const express = require("express");
const router = express.Router();
const departmentController = require("../controllers/departmentController");
const auth = require("../middlewares/auth");
const {
  departmentValidationRules,
  validate,
} = require("../middlewares/validateDepartment");

router.use(auth());

router.post(
  "/",
  departmentValidationRules(),
  validate,
  departmentController.createDepartment
);
router.get("/", departmentController.getDepartments);
router.get("/:id", departmentController.getDepartmentById);
router.put(
  "/:id",
  departmentValidationRules(),
  validate,
  departmentController.updateDepartment
);
router.delete("/:id", departmentController.deleteDepartment);

module.exports = router;
