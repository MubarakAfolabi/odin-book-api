const prisma = require("../prisma.js");

const personSelect = {
  id: true,
  firstname: true,
  lastname: true,
  username: true,
  color: true,
  avatar: true,
};

const messageSelect = {
  id: true,
  content: true,
  createdAt: true,
  senderId: true,
};

const involving = (userId) => ({
  OR: [{ userAId: userId }, { userBId: userId }],
});

async function canChat(userId, otherId) {
  const count = await prisma.follow.count({
    where: {
      status: "ACCEPTED",
      OR: [
        { followerId: userId, followingId: otherId },
        { followerId: otherId, followingId: userId },
      ],
    },
  });
  return count > 0;
}

function getConversations(userId) {
  return prisma.conversation.findMany({
    where: involving(userId),
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      updatedAt: true,
      userAId: true,
      userA: { select: personSelect },
      userB: { select: personSelect },
      messages: {
        take: 1,
        orderBy: { createdAt: "desc" },
        select: messageSelect,
      },
      _count: {
        select: {
          messages: { where: { read: false, senderId: { not: userId } } },
        },
      },
    },
  });
}

function getOrCreateConversation(userId, otherId) {
  const [userAId, userBId] = [userId, otherId].sort();

  return prisma.conversation.upsert({
    where: { userAId_userBId: { userAId, userBId } },
    update: {},
    create: { userAId, userBId },
    select: { id: true },
  });
}

function isMember(conversationId, userId) {
  return prisma.conversation.findFirst({
    where: { id: conversationId, ...involving(userId) },
    select: { id: true },
  });
}

async function getMessages(conversationId, userId) {
  if (!(await isMember(conversationId, userId))) return null;

  await prisma.message.updateMany({
    where: { conversationId, senderId: { not: userId }, read: false },
    data: { read: true },
  });

  const rows = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: messageSelect,
  });

  return rows.reverse();
}

async function sendMessage(conversationId, userId, content) {
  if (!(await isMember(conversationId, userId))) return null;

  const [message] = await prisma.$transaction([
    prisma.message.create({
      data: { content, conversationId, senderId: userId },
      select: messageSelect,
    }),
    prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    }),
  ]);

  return message;
}

function countUnreadMessages(userId) {
  return prisma.message.count({
    where: {
      read: false,
      senderId: { not: userId },
      conversation: involving(userId),
    },
  });
}

module.exports = {
  canChat,
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage,
  countUnreadMessages,
};
