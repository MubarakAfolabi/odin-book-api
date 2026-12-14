const prisma = require("../prisma");

const getPostsByUser = (username, viewerId, { cursor, limit }) =>
  prisma.post.findMany({
    where: { author: { username } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1, // one extra tells us if there is another page
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    include: postInclude(viewerId),
  });

const getSavedPosts = (viewerId, { cursor, limit }) =>
  prisma.post.findMany({
    where: { bookmarks: { some: { userId: viewerId } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    include: postInclude(viewerId),
  });

const getLikedPosts = (viewerId, { cursor, limit }) =>
  prisma.post.findMany({
    where: { reactions: { some: { userId: viewerId } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    include: postInclude(viewerId),
  });

module.exports = {
  getFeed,
  createPost,
  setReaction,
  getPostsByUser,
  getSavedPosts,
  getLikedPosts,
};
