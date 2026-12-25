const { Router } = require("express");
const exploreRouter = Router();
const exploreController = require("../controllers/exploreController.js");
const isAuthenticated = require("../middleware/auth.js");

exploreRouter.get(
  "/explore/posts",
  isAuthenticated,
  exploreController.searchPosts,
);
exploreRouter.get(
  "/explore/tags",
  isAuthenticated,
  exploreController.trendingTags,
);
exploreRouter.get(
  "/explore/people",
  isAuthenticated,
  exploreController.searchPeople,
);

module.exports = exploreRouter;
