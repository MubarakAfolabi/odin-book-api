const { getProfile } = require("../prisma/queries/userQueries.js");

const userProfile = async (req, res) => {
  try {
    const profile = await getProfile(req.params.username);

    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({ success: true, profile });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = { userProfile };
