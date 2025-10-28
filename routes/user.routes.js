const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require("../middleware/auth.middleware");
const {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  changePassword,
  updateUserAvatar,
} = require("../controller/user.controller");
const { upload } = require("../config/upload.config");

// Endpoint mengambil detail profile
router.get("/profile", protect, getUserProfile);

// Endpoint untuk memperbarui data user
router.put("/profile", protect, updateUserProfile);

//Endpoint untuk menambah foto profile
router.put(
  "/profile-picture",
  protect,
  upload.single("avatar"),
  updateUserAvatar
);

// Endpoint ganti password
router.post("/change-password", protect, changePassword);

// ROUTE KHUSUS ADMIN//
router.get(
  "/",
  protect,
  isAdmin,
  getAllUsers,
  upload.single("avatar"),
  updateUserAvatar
);

module.exports = router;
