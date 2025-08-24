const { body, validationResult } = require("express-validator");

const payrollValidationRules = () => [
  body("employee").notEmpty().withMessage("Employee reference is required"),
  body("ctc").isNumeric().withMessage("CTC must be a number"),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  payrollValidationRules,
  validate,
};
