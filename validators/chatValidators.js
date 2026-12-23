const { body, param } = require("express-validator");

const conversationIdRule = [
  param("id")
    .isAlphanumeric()
    .isLength({ min: 10, max: 40 })
    .withMessage("Invalid conversation id"),
];

const startChatRules = [
  body("userId")
    .isAlphanumeric()
    .isLength({ min: 10, max: 40 })
    .withMessage("Invalid user id"),
];

const messageRules = [
  body("content")
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage("Message must be 1-1000 characters"),
];

module.exports = { conversationIdRule, startChatRules, messageRules };
