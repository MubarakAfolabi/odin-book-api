const { registerRules } = require("../validators/authValidators.js");
const { validationResult, matchedData } = require("express-validator");
const {
  findUserByEmail,
  createUser,
} = require("../prisma/queries/userQueries.js");
const bcrypt = require("bcryptjs");
const passport = require("../configs/passport.js");

const registerUser = [
  registerRules,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        const firstError = errors.array();
        return res
          .status(400)
          .json({ success: false, message: firstError[0].msg });
      }

      const { firstname, lastname, username, email, password } =
        matchedData(req);

      const existingUser = await findUserByEmail(email);

      if (existingUser) {
        return res
          .status(400)
          .json({ success: false, message: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await createUser(firstname, lastname, username, email, hashedPassword);
      return res
        .status(200)
        .json({ success: true, message: "User created successfully" });
    } catch (err) {
      if (err.code === "P2002") {
        return res.status(400).json({
          success: false,
          message: "Username or email is already taken",
        });
      }
      return res
        .status(400)
        .json({ success: false, message: "Could not create your account" });
    }
  },
];

const loginUser = (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: info?.message || "Invalid email or password",
      });
    }

    req.login(user, (err) => {
      if (err) return next(err);

      return res.json({
        success: true,
        message: "Logged in",
        user: {
          id: user.id,
          firstname: user.firstname,
          lastname: user.lastname,
          username: user.username,
          email: user.email,
        },
      });
    });
  })(req, res, next);
};

const getMe = (req, res) => {
  return res.json({
    success: true,
    user: {
      id: req.user.id,
      firstname: req.user.firstname,
      lastname: req.user.lastname,
      username: req.user.username,
      email: req.user.email,
      avatar: req.user.avatar,
      color: req.user.color,
    },
  });
};

const logoutUser = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);

    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("connect.sid");
      return res.json({ success: true, message: "Logged out" });
    });
  });
};

module.exports = { registerUser, loginUser, getMe, logoutUser };
