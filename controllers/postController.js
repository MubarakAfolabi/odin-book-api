const { validationResult, matchedData } = require("express-validator");
const { createPostRules } = require("../validators/postValidators");
const { createPost } = require("../prisma/queries/postQueries.js");
const { uploadImage } = require("../configs/cloudinary.js");

const postContent = [
  createPostRules,
  async (req, res, next) => {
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
      next(err);
    }
  },
];
module.exports = { postContent };
