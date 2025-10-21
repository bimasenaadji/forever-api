const Cart = require("../models/cart.models");

const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product"
    );
    if (!cart) {
      return res.status(404).json({ message: "Keranjang tidak ditemukan" });
    }
    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ message: "Gagal mendapatkan keranjang", error });
  }
};

const addOrUpdateItemInCart = async (req, res) => {
  const { productId, quantity, size } = req.body;
  const userId = req.user.id || req.user._id;

  try {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = quantity;
    } else {
      cart.items.push({ product: productId, quantity, size });
    }

    await cart.save();

    const updatedCart = await Cart.findOne({ user: userId }).populate(
      "items.product"
    );

    res.status(200).json(updatedCart);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Gagal menambahkan/mengupdate item", error });
  }
};

const removeItemFromCart = async (req, res) => {
  const { productId } = req.params;
  const userId = req.user.id || req.user._id;

  try {
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Keranjang tidak ditemukan" });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    await cart.save();

    const updatedCart = await Cart.findOne({ user: userId }).populate(
      "items.product"
    );
    res.status(200).json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: "Gagal menghapus item", error });
  }
};

module.exports = { getCart, addOrUpdateItemInCart, removeItemFromCart };
