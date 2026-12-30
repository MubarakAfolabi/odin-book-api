const { matchedData, validationResult } = require("express-validator");
const {
  getTrendingTags,
  findPeople,
  explorePosts,
} = require("../prisma/queries/exploreQueries.js");
const { toDto } = require("./postController.js");
const { exploreRules } = require("../validators/exploreValidators.js");

const searchPosts = [
  exploreRules,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { q, tag, sort, cursor } = matchedData(req);
      const { posts, nextCursor } = await explorePosts(req.user.id, {
        q,
        tag,
        sort,
        cursor,
      });

      return res.status(200).json({
        success: true,
        posts: posts.map((p) => toDto(p, req.user.id)),
        nextCursor,
      });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const trendingTags = async (req, res) => {
  try {
    const tags = await getTrendingTags();
    return res.status(200).json({ success: true, tags });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const searchPeople = [
  exploreRules,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { q } = matchedData(req);
      const rows = await findPeople(req.user.id, q);

      const state = (row) =>
        !row ? "none" : row.status === "ACCEPTED" ? "following" : "requested";

      const people = rows.map((u) => ({
        id: u.id,
        firstname: u.firstname,
        lastname: u.lastname,
        username: u.username,
        color: u.color,
        avatar: u.avatar,
        status: state(u.followers[0]),
        followsYou: state(u.following[0]),
      }));

      return res.status(200).json({ success: true, people });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

module.exports = { searchPosts, trendingTags, searchPeople };
