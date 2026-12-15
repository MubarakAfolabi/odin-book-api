const { Router } = require("express");
const postRouter = Router();
const postController = require("../controllers/postController.js");
const isAuthenticated = require("../middleware/auth.js");

postRouter.post("/post", isAuthenticated, postController.postContent);

module.exports = postRouter;
