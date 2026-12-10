const { Router } = require("express");
const authRouter = Router();
const authController = require("../controllers/authController.js");
const isAuthenticated = require("../middleware/auth.js");

authRouter.post("/register", authController.registerUser);
authRouter.post("/login", authController.loginUser);
authRouter.get("/me", isAuthenticated, authController.getMe);
authRouter.post("/logout", isAuthenticated, authController.logoutUser);

module.exports = authRouter;
