const cloudinary = require("cloudinary").v2;
const multer = require("multer");

// 1.Konfigurasi Multer
const storange = multer.memoryStorage();
const upload = multer({ storage: storange });

// 2.Helper upload ke cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    // Buat stream upload dari buffer file
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "auto", folder: "forever-api" }, // Buat folder di cloudinary
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      }
    );
    // Tulis buffer ke stream
    stream.end(fileBuffer);
  });
};

module.exports = { upload, uploadToCloudinary };
