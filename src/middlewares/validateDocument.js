const { body, validationResult } = require("express-validator");

const documentValidationRules = () => [
  body("employee").notEmpty().withMessage("Employee reference is required"),
  body("name").notEmpty().withMessage("Document name is required"),
  body("url").notEmpty().withMessage("Document URL is required"),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  documentValidationRules,
  validate,
};
