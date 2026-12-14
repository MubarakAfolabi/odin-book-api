const { Router } = require("express");
const userRouter = Router();
const userController = require("../controllers/userController.js");
const isAuthenticated = require("../middleware/auth.js");

userRouter.get(
  "/profile/:username",
  isAuthenticated,
  userController.userProfile,
);

module.exports = userRouter;
