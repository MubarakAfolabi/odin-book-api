const prisma = require("../prisma.js");

// Everyone except you, with your follow status for each person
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

// Sends a follow request. If one already exists, nothing changes.
async function sendFollowRequest(followerId, followingId) {
  return prisma.follow.upsert({
    where: { followerId_followingId: { followerId, followingId } },
    update: {}, // keep an existing ACCEPTED follow from being reset to PENDING
    create: { followerId, followingId },
  });
}

// Cancels a pending request, or unfollows if already following
async function removeFollow(followerId, followingId) {
  return prisma.follow.deleteMany({ where: { followerId, followingId } });
}

// Requests other people sent to you that you haven't answered yet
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
          // your own follow row pointing at them, if there is one
          followers: {
            where: { followerId: userId },
            select: { status: true },
          },
        },
      },
    },
  });
}

// Only works if the request was sent TO this user, so nobody can accept for someone else
async function acceptRequest(userId, followerId) {
  return prisma.follow.updateMany({
    where: { followerId, followingId: userId, status: "PENDING" },
    data: { status: "ACCEPTED" },
  });
}

// Declining deletes the request
async function declineRequest(userId, followerId) {
  return prisma.follow.deleteMany({
    where: { followerId, followingId: userId, status: "PENDING" },
  });
}

module.exports = {
  getPeople,
  sendFollowRequest,
  removeFollow,
  getFollowRequests,
  acceptRequest,
  declineRequest,
};
