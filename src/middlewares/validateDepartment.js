const { body, validationResult } = require("express-validator");

const departmentValidationRules = () => [
  body("name").notEmpty().withMessage("Department name is required"),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  departmentValidationRules,
  validate,
};
