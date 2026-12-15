const prisma = require("../prisma");

async function createPost(userId, { content, image }) {
  return prisma.post.create({
    data: {
      content,
      image: image || null,
      authorId: userId,
    },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          color: true,
        },
      },
      comments: {
        take: 1,
        orderBy: { createdAt: "desc" },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              color: true,
            },
          },
        },
      },
      _count: { select: { comments: true } },
      reactions: { select: { type: true, userId: true } },
      bookmarks: { where: { userId }, select: { userId: true } },
    },
  });
}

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
  // getFeed,
  createPost,
  // setReaction,
  getPostsByUser,
  getSavedPosts,
  getLikedPosts,
};
