const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require("../middleware/auth.middleware");
const {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
} = require("../controller/user.controller");

// Endpoint mengambil detail profile
router.get("/profile", protect, getUserProfile);

// Endpoint untuk memperbarui data user
router.put("/profile", protect, updateUserProfile);

// ROUTE KHUSUS ADMIN//
router.get("/", protect, isAdmin, getAllUsers);

module.exports = router;
