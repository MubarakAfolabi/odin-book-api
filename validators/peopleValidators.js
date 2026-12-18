// validators/people.js
const { param, query } = require("express-validator");

const userIdRule = [
  param("id")
    .isAlphanumeric()
    .isLength({ min: 10, max: 40 })
    .withMessage("Invalid user id"),
];

const filterRule = [
  query("filter")
    .optional()
    .isIn(["all", "following", "requests"])
    .withMessage("Unknown filter"),
];

module.exports = { userIdRule, filterRule };
