const { query } = require("express-validator");

const exploreRules = [
  query("q")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search is too long"),
  query("tag")
    .optional()
    .trim()
    .matches(/^#?[a-z0-9_]+$/i)
    .withMessage("Invalid tag")
    .isLength({ max: 100 })
    .withMessage("Tag is too long"),
  query("sort")
    .optional()
    .isIn(["trending", "latest"])
    .withMessage("Unknown sort"),
  query("cursor")
    .optional()
    .isAlphanumeric()
    .isLength({ max: 40 })
    .withMessage("Invalid cursor"),
];

module.exports = { exploreRules };
