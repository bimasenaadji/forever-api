const express = require("express");
const {
  getCart,
  addOrUpdateItemInCart,
  removeItemFromCart,
} = require("../controller/cart.controller");
const router = express.Router();

// Endpoint untuk mendapatkan keranjang pengguna
router.get("/", getCart);

// Endpoint untuk menambhakan atau update cart
router.post("/", addOrUpdateItemInCart);

// Endpoint untuk menghapus cart
router.delete("/:productId", removeItemFromCart);

module.exports = router;
