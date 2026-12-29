require("dotenv").config();
const { v2: cloudinary } = require("cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Sends an in-memory image to Cloudinary and returns its public URL
function uploadImage(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: "odinbook/posts", resource_type: "image", ...options },
        (err, result) => (err ? reject(err) : resolve(result.secure_url)),
      )
      .end(buffer);
  });
}

module.exports = { uploadImage };
