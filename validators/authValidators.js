const { body } = require("express-validator");

const registerRules = [
  body("firstname")
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Firstname must be 3-30 characters"),
  body("lastname")
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("lastname must be 3-30 characters"),
  body("username")
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage("Username must be 3-20 characters")
    .bail()
    .matches(/^[a-z0-9_]+$/i)
    .withMessage("Username can only use letters, numbers and _"),
  body("email")
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("Enter a valid email"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),
];

const loginRules = [
  body("email")
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("Enter a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

module.exports = { registerRules, loginRules };
