const express = require("express");
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controller/product.controller");
const router = express.Router();
const { protect, isAdmin } = require("../middleware/auth.middleware");
const { upload } = require("../config/upload.config");

// Endpoint untuk mendapatkan semua produk
router.get("/", getAllProducts);

// Endpoint untuk produk spesifik
router.get("/:id", getProductById);

// Endpoint untuk menambahkan produk baru
router.post("/", protect, isAdmin, upload.single("image"), createProduct);

// Endpoint untuk memperbarui produk
router.put("/:id", protect, isAdmin, upload.single("image"), updateProduct);

// Endpoint untuk menghapus produk
router.delete("/:id", protect, isAdmin, deleteProduct);

module.exports = router;
