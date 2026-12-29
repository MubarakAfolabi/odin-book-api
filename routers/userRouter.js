const { Router } = require("express");
const userRouter = Router();
const userController = require("../controllers/userController.js");
const isAuthenticated = require("../middleware/auth.js");
const { upload } = require("../middleware/upload.js");

userRouter.get(
  "/profile/:username",
  isAuthenticated,
  userController.userProfile,
);
userRouter.patch(
  "/profile",
  isAuthenticated,
  upload.single("avatar"),
  userController.userProfilePatch,
);

module.exports = userRouter;
