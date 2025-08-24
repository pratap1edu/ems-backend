const { body, validationResult } = require("express-validator");

const appraisalValidationRules = () => [
  body("employee").notEmpty().withMessage("Employee reference is required"),
  body("cycle").notEmpty().withMessage("Appraisal cycle is required"),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  appraisalValidationRules,
  validate,
};
