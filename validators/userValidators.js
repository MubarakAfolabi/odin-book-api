const { body } = require("express-validator");

const profileRules = [
  body("firstname")
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Firstname must be 3-30 characters"),
  body("lastname")
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("lastname must be 3-30 characters"),
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 160 })
    .withMessage("Bio must be 160 characters or fewer"),
];

module.exports = { profileRules };
