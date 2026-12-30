const prisma = require("../prisma.js");

async function notifyReaction(actorId, postId, type) {
  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });
    if (!post || post.authorId === actorId) return;

    await prisma.notification.deleteMany({
      where: { type: "REACTION", actorId, postId },
    });
    await prisma.notification.create({
      data: {
        type: "REACTION",
        recipientId: post.authorId,
        actorId,
        postId,
        reaction: type,
      },
    });
  } catch (err) {
    console.error("notifyReaction failed:", err);
  }
}

async function clearReactionNotification(actorId, postId) {
  try {
    await prisma.notification.deleteMany({
      where: { type: "REACTION", actorId, postId },
    });
  } catch (err) {
    console.error("clearReactionNotification failed:", err);
  }
}

async function notifyComment(actorId, postId, content) {
  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });
    if (!post || post.authorId === actorId) return;

    await prisma.notification.create({
      data: {
        type: "COMMENT",
        recipientId: post.authorId,
        actorId,
        postId,
        preview: content.slice(0, 100),
      },
    });
  } catch (err) {
    console.error("notifyComment failed:", err);
  }
}

async function notifyFollowAccepted(accepterId, requesterId) {
  try {
    await prisma.notification.create({
      data: {
        type: "FOLLOW_ACCEPTED",
        recipientId: requesterId,
        actorId: accepterId,
      },
    });
  } catch (err) {
    console.error("notifyFollowAccepted failed:", err);
  }
}

function getNotifications(userId) {
  return prisma.notification.findMany({
    where: { recipientId: userId },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      type: true,
      read: true,
      createdAt: true,
      reaction: true,
      preview: true,
      postId: true,
      actor: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
          username: true,
          color: true,
          avatar: true,
        },
      },
    },
  });
}

function countUnread(userId) {
  return prisma.notification.count({
    where: { recipientId: userId, read: false },
  });
}

function markAllRead(userId) {
  return prisma.notification.updateMany({
    where: { recipientId: userId, read: false },
    data: { read: true },
  });
}

module.exports = {
  notifyReaction,
  clearReactionNotification,
  notifyComment,
  notifyFollowAccepted,
  getNotifications,
  countUnread,
  markAllRead,
};
