const { body, validationResult } = require("express-validator");

const employeeValidationRules = () => [
  body("user").notEmpty().withMessage("User reference is required"),
  body("employeeId").notEmpty().withMessage("Employee ID is required"),
  body("department").notEmpty().withMessage("Department reference is required"),
  body("role").notEmpty().withMessage("Role reference is required"),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  employeeValidationRules,
  validate,
};
