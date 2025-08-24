const { body, validationResult } = require("express-validator");

const assetValidationRules = () => [
  body("name").notEmpty().withMessage("Asset name is required"),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  assetValidationRules,
  validate,
};
