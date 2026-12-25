const prisma = require("../prisma.js");

const WEEK = 7 * 24 * 60 * 60 * 1000;

async function explorePosts(viewerId, { q, tag, sort, cursor }) {
  const limit = 10;
  const hashtag = tag ? `#${tag.replace(/^#/, "")}` : undefined;
  const search = hashtag
    ? { content: { contains: hashtag, mode: "insensitive" } }
    : q && { content: { contains: q, mode: "insensitive" } };
  const trending = sort !== "latest" && !q && !tag && !cursor;
  const include = {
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
  };

  let rows = await prisma.post.findMany({
    where: {
      ...search,
      ...(trending && { createdAt: { gte: new Date(Date.now() - WEEK) } }),
    },
    orderBy: trending
      ? [
          { reactions: { _count: "desc" } },
          { createdAt: "desc" },
          { id: "desc" },
        ]
      : [{ createdAt: "desc" }, { id: "desc" }],
    take: trending ? 20 : limit + 1, // one extra, to know if there is another page
    ...(!trending && cursor && { cursor: { id: cursor }, skip: 1 }),
    include,
  });

  if (trending && rows.length > 0) return { posts: rows, nextCursor: null };

  if (trending) {
    rows = await prisma.post.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      include,
    });
  }

  const hasMore = rows.length > limit;
  const posts = hasMore ? rows.slice(0, limit) : rows;
  return { posts, nextCursor: hasMore ? posts.at(-1).id : null };
}

async function getTrendingTags() {
  const posts = await prisma.post.findMany({
    where: {
      createdAt: { gte: new Date(Date.now() - WEEK) },
      content: { contains: "#" },
    },
    orderBy: { createdAt: "desc" },
    take: 500,
    select: { content: true },
  });

  const counts = new Map();
  for (const { content } of posts) {
    const tags = new Set(content.toLowerCase().match(/#[a-z0-9_]+/g) ?? []);
    for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag, count]) => ({ tag, count }));
}

async function findPeople(viewerId, q) {
  return prisma.user.findMany({
    where: {
      id: { not: viewerId },
      ...(q && {
        OR: [
          { firstname: { contains: q, mode: "insensitive" } },
          { lastname: { contains: q, mode: "insensitive" } },
          { username: { contains: q, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: [{ followers: { _count: "desc" } }, { username: "asc" }],
    take: 20,
    select: {
      id: true,
      firstname: true,
      lastname: true,
      username: true,
      color: true,
      followers: { where: { followerId: viewerId }, select: { status: true } }, // you -> them
      following: { where: { followingId: viewerId }, select: { status: true } }, // them -> you
    },
  });
}

module.exports = { explorePosts, getTrendingTags, findPeople };
