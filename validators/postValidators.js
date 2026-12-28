const { body, param, query } = require("express-validator");

const createPostRules = [
  body("content")
    .trim()
    .isLength({ max: 280 })
    .withMessage("Post must be 280 characters or fewer")
    .bail()
    .custom((value, { req }) => {
      // Text can be empty if there's an image: a link or an uploaded file
      if (!value && !req.body.image && !req.file) {
        throw new Error("Write something or add an image");
      }
      return true;
    }),

  body("image")
    .optional({ values: "falsy" })
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Image must be a valid http or https link"),
];

const commentRules = [
  body("content")
    .trim()
    .isLength({ min: 1, max: 280 })
    .withMessage("Comment must be 1-280 characters"),
];

const reactionRules = [
  body("type")
    .optional({ values: "null" }) // null (or missing) removes the reaction
    .isIn(["love", "fire", "laugh"])
    .withMessage("Unknown reaction"),
];

const postIdRule = [
  param("id")
    .isAlphanumeric()
    .isLength({ min: 10, max: 40 })
    .withMessage("Invalid post id"),
];

const cursorRule = [
  query("cursor")
    .optional()
    .isAlphanumeric()
    .isLength({ max: 40 })
    .withMessage("Invalid cursor"),
];

const feedRules = [
  query("cursor")
    .optional()
    .isAlphanumeric()
    .isLength({ max: 40 })
    .withMessage("Invalid cursor"),
  query("scope")
    .optional()
    .isIn(["all", "following"])
    .withMessage("Unknown feed"),
];

module.exports = {
  createPostRules,
  commentRules,
  reactionRules,
  postIdRule,
  cursorRule,
  feedRules,
};
