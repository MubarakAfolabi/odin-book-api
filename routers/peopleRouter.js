const { Router } = require("express");
const peopleRouter = Router();
const peopleController = require("../controllers/peopleController.js");
const isAuthenticated = require("../middleware/auth.js");

peopleRouter.get("/people", isAuthenticated, peopleController.peopleList);
peopleRouter.post(
  "/people/:id/follow",
  isAuthenticated,
  peopleController.follow,
);
peopleRouter.delete(
  "/people/:id/follow",
  isAuthenticated,
  peopleController.unfollow,
);

peopleRouter.get(
  "/people/requests",
  isAuthenticated,
  peopleController.requests,
);
peopleRouter.post(
  "/people/requests/:id/accept",
  isAuthenticated,
  peopleController.accept,
);
peopleRouter.delete(
  "/people/requests/:id",
  isAuthenticated,
  peopleController.decline,
);

module.exports = peopleRouter;
