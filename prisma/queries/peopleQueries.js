const prisma = require("../prisma.js");

async function getPeople(viewerId, filter) {
  const where = { id: { not: viewerId } };

  if (filter === "following") {
    where.followers = { some: { followerId: viewerId, status: "ACCEPTED" } };
  }
  if (filter === "requests") {
    where.followers = { some: { followerId: viewerId, status: "PENDING" } };
  }

  return prisma.user.findMany({
    where,
    orderBy: { username: "asc" },
    take: 50,
    select: {
      id: true,
      firstname: true,
      lastname: true,
      username: true,
      color: true,
      followers: {
        where: { followerId: viewerId },
        select: { status: true },
      },
      following: {
        where: { followingId: viewerId },
        select: { status: true },
      },
    },
  });
}

async function sendFollowRequest(followerId, followingId) {
  return prisma.follow.upsert({
    where: { followerId_followingId: { followerId, followingId } },
    update: {},
    create: { followerId, followingId },
  });
}

async function removeFollow(followerId, followingId) {
  return prisma.follow.deleteMany({ where: { followerId, followingId } });
}

async function getFollowRequests(userId) {
  return prisma.follow.findMany({
    where: { followingId: userId, status: "PENDING" },
    orderBy: { createdAt: "desc" },
    select: {
      createdAt: true,
      follower: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
          username: true,
          color: true,
          followers: {
            where: { followerId: userId },
            select: { status: true },
          },
        },
      },
    },
  });
}

async function acceptRequest(userId, followerId) {
  return prisma.follow.updateMany({
    where: { followerId, followingId: userId, status: "PENDING" },
    data: { status: "ACCEPTED" },
  });
}

async function declineRequest(userId, followerId) {
  return prisma.follow.deleteMany({
    where: { followerId, followingId: userId, status: "PENDING" },
  });
}

async function getComments(postId) {
  return prisma.comment.findMany({
    where: { postId },
    orderBy: { createdAt: "asc" }, // oldest first, so new comments land at the bottom
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
          username: true,
          color: true,
        },
      },
    },
  });
}

module.exports = {
  getPeople,
  sendFollowRequest,
  removeFollow,
  getFollowRequests,
  acceptRequest,
  declineRequest,
  getComments,
};
