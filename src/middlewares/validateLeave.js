const { body, validationResult } = require("express-validator");

const leaveValidationRules = () => [
  body("employee").notEmpty().withMessage("Employee reference is required"),
  body("type").notEmpty().withMessage("Leave type is required"),
  body("startDate")
    .isISO8601()
    .withMessage("Start date is required and must be valid"),
  body("endDate")
    .isISO8601()
    .withMessage("End date is required and must be valid"),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  leaveValidationRules,
  validate,
};
