const { Router } = require("express");
const postRouter = Router();
const postController = require("../controllers/postController.js");
const isAuthenticated = require("../middleware/auth.js");
const { upload } = require("../middleware/upload.js");

postRouter.post(
  "/post",
  upload.single("image"),
  isAuthenticated,
  postController.postContent,
);

module.exports = postRouter;
