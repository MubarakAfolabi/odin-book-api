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
          firstname: true,
          lastname: true,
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
              firstname: true,
              lastname: true,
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

async function setReaction(userId, postId, type) {
  if (!type) {
    return prisma.reaction.deleteMany({ where: { userId, postId } });
  }

  return prisma.reaction.upsert({
    where: { userId_postId: { userId, postId } },
    update: { type },
    create: { userId, postId, type },
  });
}

async function toggleBookmark(userId, postId) {
  const { count } = await prisma.bookmark.deleteMany({
    where: { userId, postId },
  });

  if (count > 0) return false;

  await prisma.bookmark.create({ data: { userId, postId } });
  return true;
}

async function addComment(userId, postId, content) {
  return prisma.comment.create({
    data: { content, postId, authorId: userId },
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

async function getPostsByUser(username, viewerId, cursor) {
  const limit = 10;

  const rows = await prisma.post.findMany({
    where: { author: { username } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1, // one extra, to know if there is another page
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    include: {
      author: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
          username: true,
          color: true,
        },
      },
      comments: {
        orderBy: { createdAt: "asc" },
        include: {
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
      },
      _count: { select: { comments: true } },
      reactions: { select: { type: true, userId: true } },
      bookmarks: { where: { userId: viewerId }, select: { userId: true } },
    },
  });

  const hasMore = rows.length > limit;
  const posts = hasMore ? rows.slice(0, limit) : rows;

  return { posts, nextCursor: hasMore ? posts.at(-1).id : null };
}

async function getSavedPosts(viewerId, cursor) {
  const limit = 10;

  const rows = await prisma.post.findMany({
    where: { bookmarks: { some: { userId: viewerId } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1, // one extra, to know if there is another page
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    include: {
      author: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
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
              firstname: true,
              lastname: true,
              username: true,
              color: true,
            },
          },
        },
      },
      _count: { select: { comments: true } },
      reactions: { select: { type: true, userId: true } },
      bookmarks: { where: { userId: viewerId }, select: { userId: true } },
    },
  });

  const hasMore = rows.length > limit;
  const posts = hasMore ? rows.slice(0, limit) : rows;

  return { posts, nextCursor: hasMore ? posts.at(-1).id : null };
}

async function getLikedPosts(viewerId, cursor) {
  const limit = 10;

  const rows = await prisma.post.findMany({
    where: { reactions: { some: { userId: viewerId } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1, // one extra, to know if there is another page
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    include: {
      author: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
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
              firstname: true,
              lastname: true,
              username: true,
              color: true,
            },
          },
        },
      },
      _count: { select: { comments: true } },
      reactions: { select: { type: true, userId: true } },
      bookmarks: { where: { userId: viewerId }, select: { userId: true } },
    },
  });

  const hasMore = rows.length > limit;
  const posts = hasMore ? rows.slice(0, limit) : rows;

  return { posts, nextCursor: hasMore ? posts.at(-1).id : null };
}

async function getFeed(userId, cursor) {
  const limit = 10;

  // everyone whose follow request was accepted
  const follows = await prisma.follow.findMany({
    where: { followerId: userId, status: "ACCEPTED" },
    select: { followingId: true },
  });
  const authorIds = [userId, ...follows.map((f) => f.followingId)];

  const rows = await prisma.post.findMany({
    where: { authorId: { in: authorIds } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1, // one extra, to know if there is another page
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    include: {
      author: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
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
              firstname: true,
              lastname: true,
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

  const hasMore = rows.length > limit;
  const posts = hasMore ? rows.slice(0, limit) : rows;

  return { posts, nextCursor: hasMore ? posts.at(-1).id : null };
}

module.exports = {
  createPost,
  setReaction,
  toggleBookmark,
  addComment,
  getPostsByUser,
  getSavedPosts,
  getLikedPosts,
  getFeed,
};
