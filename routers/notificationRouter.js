const { Router } = require("express");
const notificationRouter = Router();
const notificationController = require("../controllers/notificationController.js");
const isAuthenticated = require("../middleware/auth.js");

notificationRouter.get(
  "/notifications",
  isAuthenticated,
  notificationController.list,
);
notificationRouter.get(
  "/notifications/unread-count",
  isAuthenticated,
  notificationController.unreadCount,
);
notificationRouter.post(
  "/notifications/read",
  isAuthenticated,
  notificationController.markRead,
);

module.exports = notificationRouter;
