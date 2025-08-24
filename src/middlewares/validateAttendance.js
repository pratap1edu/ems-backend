const { body, validationResult } = require("express-validator");

const attendanceValidationRules = () => [
  body("employee").notEmpty().withMessage("Employee reference is required"),
  body("clockIn")
    .optional()
    .isISO8601()
    .withMessage("Clock-in must be a valid date"),
  body("clockOut")
    .optional()
    .isISO8601()
    .withMessage("Clock-out must be a valid date"),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  attendanceValidationRules,
  validate,
};
