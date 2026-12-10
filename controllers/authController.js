const { registerRules } = require("../validators/authValidators.js");
const { validationResult, matchedData } = require("express-validator");
const {
  findUserByEmail,
  createUser,
} = require("../prisma/queries/userQueries.js");
const bcrypt = require("bcryptjs");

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

      const { username, email, password } = matchedData(req);

      const existingUser = await findUserByEmail(email);

      if (existingUser) {
        return res
          .status(400)
          .json({ success: false, message: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await createUser(username, email, hashedPassword);
      return res
        .status(200)
        .json({ success: true, message: "User created successfully" });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

module.exports = { registerUser };
