const { validationResult, matchedData } = require("express-validator");
const {
  createPostRules,
  commentRules,
  feedRules,
} = require("../validators/postValidators");
const {
  createPost,
  getPostsByUser,
  setReaction,
  toggleBookmark,
  addComment,
  getSavedPosts,
  getLikedPosts,
  getFeed,
} = require("../prisma/queries/postQueries.js");
const { uploadImage } = require("../configs/cloudinary.js");
const { getComments } = require("../prisma/queries/peopleQueries.js");
const {
  notifyReaction,
  clearReactionNotification,
  notifyComment,
} = require("../prisma/queries/notificationQueries.js");

const postContent = [
  createPostRules,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { content, image } = matchedData(req);

      const imageUrl = req.file ? await uploadImage(req.file.buffer) : image;

      await createPost(req.user.id, { content, image: imageUrl });

      return res
        .status(201)
        .json({ success: true, message: "Post created successfully" });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

function toDto(post, viewerId) {
  const counts = { LOVE: 0, FIRE: 0, LAUGH: 0 };
  post.reactions.forEach((r) => counts[r.type]++);
  const mine = post.reactions.find((r) => r.userId === viewerId);

  return {
    id: post.id,
    author: post.author,
    content: post.content,
    image: post.image,
    createdAt: post.createdAt,
    reactions: { love: counts.LOVE, fire: counts.FIRE, laugh: counts.LAUGH },
    myReaction: mine ? mine.type.toLowerCase() : null,
    saved: post.bookmarks.length > 0,
    comments: post.comments,
    commentCount: post._count.comments,
  };
}

const userPosts = async (req, res) => {
  try {
    const { posts, nextCursor } = await getPostsByUser(
      req.params.username,
      req.user.id,
      req.query.cursor,
    );

    return res.status(200).json({
      success: true,
      posts: posts.map((post) => toDto(post, req.user.id)),
      nextCursor,
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const userSavedPosts = async (req, res) => {
  try {
    const { posts, nextCursor } = await getSavedPosts(
      req.user.id,
      req.query.cursor,
    );

    return res.status(200).json({
      success: true,
      posts: posts.map((post) => toDto(post, req.user.id)),
      nextCursor,
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const userLikedPosts = async (req, res) => {
  try {
    const { posts, nextCursor } = await getLikedPosts(
      req.user.id,
      req.query.cursor,
    );

    return res.status(200).json({
      success: true,
      posts: posts.map((post) => toDto(post, req.user.id)),
      nextCursor,
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const react = async (req, res) => {
  const id = req.user.id;
  const postId = req.params.postId;
  const type = req.body.type ? req.body.type.toUpperCase() : null;

  try {
    await setReaction(id, postId, type);

    if (type) {
      await notifyReaction(id, postId, type);
    } else {
      await clearReactionNotification(id, postId);
    }

    return res.json({ success: true, message: "Reaction set successfully" });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const bookmark = async (req, res) => {
  const id = req.user.id;
  const postId = req.params.postId;
  try {
    const saved = await toggleBookmark(id, postId);
    return res.status(200).json({ success: true, saved });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const comment = [
  commentRules,
  async (req, res) => {
    const id = req.user.id;
    const postId = req.params.postId;

    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { content } = matchedData(req);
      const comment = await addComment(id, postId, content);
      await notifyComment(id, postId, content);
      return res.status(200).json({ success: true, comment });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const feed = [
  feedRules,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { cursor, scope } = matchedData(req);
      const { posts, nextCursor } = await getFeed(req.user.id, cursor, scope);

      return res.status(200).json({
        success: true,
        posts: posts.map((post) => toDto(post, req.user.id)),
        nextCursor,
      });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const listComments = async (req, res) => {
  try {
    const comments = await getComments(req.params.id);
    return res.status(200).json({ success: true, comments });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = {
  postContent,
  userPosts,
  react,
  bookmark,
  comment,
  userSavedPosts,
  userLikedPosts,
  feed,
  listComments,
  toDto,
};
