const {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
} = require("../controller/order.controller");
const { protect, isAdmin } = require("../middleware/auth.middleware");
const Order = require("../models/order.models");
const express = require("express");
const router = express.Router();

// Endpoint untuk membuat pesanan baru//
router.post("/", protect, createOrder);

// Endpoint untuk mendapatkan pesanan pengguna//
router.get("/", protect, getUserOrders);

// --ROUTE UNTUK ADMIN--//

// Endpoint untuk mengambil semua order dari user
router.get("/all", protect, isAdmin, getAllOrders);

// Endpoint untuk mengubah status pesanan
router.put("/:id/status", protect, isAdmin, updateOrderStatus);

module.exports = router;
