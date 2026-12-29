const { body } = require("express-validator");

const profileRules = [
  body("firstname")
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage("First name must be 1-30 characters"),
  body("lastname")
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage("Last name must be 1-30 characters"),
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 160 })
    .withMessage("Bio must be 160 characters or fewer"),
  body("accent")
    .optional()
    .matches(/^#[0-9a-fA-F]{6}$/)
    .withMessage("Accent must be a hex colour like #A78BFA"),
];

module.exports = { profileRules };
