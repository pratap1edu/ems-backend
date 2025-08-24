// Payslip download endpoint
router.get("/:id/download-payslip", auth(), payrollController.downloadPayslip);
// Statutory export endpoints
router.get(
  "/export/pf",
  auth(["accountant", "admin"]),
  payrollController.exportPF
);
router.get(
  "/export/esi",
  auth(["accountant", "admin"]),
  payrollController.exportESI
);
router.get(
  "/export/gst",
  auth(["accountant", "admin"]),
  payrollController.exportGST
);
// Generate payslip PDF (stub)
router.post(
  "/:id/generate-payslip",
  auth(["accountant", "admin"]),
  payrollController.generatePayslip
);
const express = require("express");
const router = express.Router();
const payrollController = require("../controllers/payrollController");
const auth = require("../middlewares/auth");
const {
  payrollValidationRules,
  validate,
} = require("../middlewares/validatePayroll");

router.use(auth());

router.post(
  "/",
  payrollValidationRules(),
  validate,
  payrollController.createPayroll
);
router.get("/", payrollController.getPayrolls);
router.get("/:id", payrollController.getPayrollById);
router.put(
  "/:id",
  payrollValidationRules(),
  validate,
  payrollController.updatePayroll
);
router.delete("/:id", payrollController.deletePayroll);

module.exports = router;
