const {
  getNotifications,
  countUnread,
  markAllRead,
} = require("../prisma/queries/notificationQueries");

const list = async (req, res) => {
  try {
    const notifications = await getNotifications(req.user.id);
    return res.status(200).json({ success: true, notifications });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const unreadCount = async (req, res) => {
  try {
    const count = await countUnread(req.user.id);
    return res.status(200).json({ success: true, count });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const markRead = async (req, res) => {
  try {
    await markAllRead(req.user.id);
    return res.status(204).end();
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = { list, unreadCount, markRead };
