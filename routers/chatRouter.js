const { Router } = require("express");
const chatRouter = Router();
const chatController = require("../controllers/chatController.js");
const isAuthenticated = require("../middleware/auth.js");

chatRouter.get("/conversations", isAuthenticated, chatController.list);
chatRouter.post("/conversations", isAuthenticated, chatController.start);
chatRouter.get(
  "/conversations/:id/messages",
  isAuthenticated,
  chatController.messages,
);
chatRouter.post(
  "/conversations/:id/messages",
  isAuthenticated,
  chatController.send,
);
chatRouter.get(
  "/messages/unread-count",
  isAuthenticated,
  chatController.unreadCount,
);

module.exports = chatRouter;
