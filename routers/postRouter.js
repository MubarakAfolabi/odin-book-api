const { Router } = require("express");
const postRouter = Router();
const postController = require("../controllers/postController.js");
const isAuthenticated = require("../middleware/auth.js");
const { upload } = require("../middleware/upload.js");

postRouter.post(
  "/post",
  isAuthenticated,
  upload.single("image"),
  postController.postContent,
);

postRouter.get("/profile/:username/posts", isAuthenticated, postController.userPosts);
postRouter.put(
  "/posts/:postId/reaction",
  isAuthenticated,
  postController.react,
);
postRouter.post(
  "/posts/:postId/bookmark",
  isAuthenticated,
  postController.bookmark,
);
postRouter.post(
  "/posts/:postId/comments",
  isAuthenticated,
  postController.comment,
);
postRouter.get(
  "/posts/:id/comments",
  isAuthenticated,
  postController.listComments,
);
postRouter.get("/posts/saved", isAuthenticated, postController.userSavedPosts);
postRouter.get("/posts/liked", isAuthenticated, postController.userLikedPosts);
postRouter.get("/posts/feed", isAuthenticated, postController.feed);

module.exports = postRouter;
