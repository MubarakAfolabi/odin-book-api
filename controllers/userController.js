const { matchedData, validationResult } = require("express-validator");
const { getProfile, updateUser } = require("../prisma/queries/userQueries.js");
const { profileRules } = require("../validators/userValidators.js");
const { uploadImage } = require("../configs/cloudinary.js");

const userProfile = async (req, res) => {
  try {
    const profile = await getProfile(req.params.username);

    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // only show the email address to its owner
    if (profile.id !== req.user.id) delete profile.email;

    return res.status(200).json({ success: true, profile });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const userProfilePatch = [
  profileRules,
  async (req, res) => {
    const id = req.user.id;

    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        const firstError = errors.array();
        return res
          .status(400)
          .json({ success: false, message: firstError[0].msg });
      }

      const { firstname, lastname, bio, accent } = matchedData(req);

      let avatar;
      if (req.file) {
        avatar = await uploadImage(req.file.buffer, {
          folder: "odinbook/avatars",
          transformation: [
            { width: 256, height: 256, crop: "fill", gravity: "face" },
          ],
        });
      } else if (req.body.removeAvatar === "true") {
        avatar = null;
      }

      await updateUser(id, { firstname, lastname, bio, accent, avatar });
      return res
        .status(200)
        .json({ success: true, message: "User profile updated successfully" });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

module.exports = { userProfile, userProfilePatch };
