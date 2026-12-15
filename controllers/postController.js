const { validationResult, matchedData } = require("express-validator");
const { createPostRules } = require("../validators/postValidators");
const { createPost } = require("../prisma/queries/postQueries");

const postContent = [
  createPostRules,
  async (req, res) => {
    const id = req.user.id;

    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        const firstError = errors.array();
        return res
          .status(400)
          .json({ success: false, message: firstError[0].msg });
      }

      const { content, image } = matchedData(req);
      await createPost(id, { content, image });
      return res
        .status(200)
        .json({ success: true, message: "Post created successfully" });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

module.exports = { postContent };
