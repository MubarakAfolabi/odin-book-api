const { validationResult, matchedData } = require("express-validator");
const {
  canChat,
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage,
  countUnreadMessages,
} = require("../prisma/queries/chatQueries.js");
const {
  startChatRules,
  conversationIdRule,
  messageRules,
} = require("../validators/chatValidators.js");

const list = async (req, res) => {
  try {
    const rows = await getConversations(req.user.id);

    const conversations = rows.map((c) => ({
      id: c.id,
      updatedAt: c.updatedAt,
      participant: c.userAId === req.user.id ? c.userB : c.userA, // the other person
      lastMessage: c.messages[0] ?? null,
      unread: c._count.messages,
    }));

    return res.status(200).json({ success: true, conversations });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const start = [
  startChatRules,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { userId } = matchedData(req);

      if (userId === req.user.id) {
        return res
          .status(400)
          .json({ success: false, message: "You can't message yourself" });
      }

      if (!(await canChat(req.user.id, userId))) {
        return res.status(403).json({
          success: false,
          message: "You can only message people you follow or who follow you",
        });
      }

      const conversation = await getOrCreateConversation(req.user.id, userId);
      return res.status(200).json({ success: true, conversation });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const messages = [
  conversationIdRule,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { id } = matchedData(req);

      const rows = await getMessages(id, req.user.id);
      if (!rows) {
        return res
          .status(404)
          .json({ success: false, message: "Conversation not found" });
      }
      return res.status(200).json({ success: true, messages: rows });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const send = [
  conversationIdRule,
  messageRules,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { id, content } = matchedData(req);

      const message = await sendMessage(id, req.user.id, content);
      if (!message) {
        return res
          .status(404)
          .json({ success: false, message: "Conversation not found" });
      }
      return res.status(201).json({ success: true, message });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const unreadCount = async (req, res) => {
  try {
    const count = await countUnreadMessages(req.user.id);
    return res.status(200).json({ success: true, count });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = { list, start, messages, send, unreadCount };
