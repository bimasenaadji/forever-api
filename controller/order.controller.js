const Order = require("../models/order.models");
const Cart = require("../models/cart.models");
const Product = require("../models/product.models");

const createOrder = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const { shippingAddress, paymentMethod } = req.body;
    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping address is required" });
    }

    if (
      !shippingAddress.firstName ||
      !shippingAddress.lastName ||
      !shippingAddress.email ||
      !shippingAddress.phone ||
      !shippingAddress.addressLine1 ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.zipCode ||
      !shippingAddress.country
    ) {
      return res
        .status(400)
        .json({ message: "Detail alamat pengiriman tidak lengkap" });
    }

    if (!paymentMethod) {
      return res
        .status(400)
        .json({ message: "Metode pembayaran harus dipilih" });
    }

    const validPaymentMethods = ["stripe", "razorpay", "cod"];
    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({ message: "Metode pembayaran tidak valid" });
    }

    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!cart) {
      return res.status(400).json({ message: "Cart not found" });
    }

    let totalAmount = 0;

    const orderItems = cart.items.map((item) => {
      const itemPrice = item.product.price * item.quantity;
      totalAmount += itemPrice;

      return {
        productId: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        size: item.size,
      };
    });

    const newOrder = new Order({
      user: userId,
      products: orderItems,
      totalAmount: totalAmount,
      shippingAddress: shippingAddress,
      paymentMethod: paymentMethod,
      status: "pending",
    });

    const savedOrder = await newOrder.save();

    await Cart.findOneAndDelete({ user: userId });

    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const orders = await Order.find({ user: userId }).populate(
      "products.productId"
    );
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "id name email")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = [
      "pending",
      "paid",
      "shipped",
      "delivered",
      "canceled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Status tidak valid" });
    }

    const order = await Order.findById(req.params.id);

    if (order) {
      order.status = status;
      const updatedOrder = await order.save();
      res.status(200).json(updatedOrder);
    } else {
      res.status(404).json({ message: "Pesanan tidak ditemukan" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
};
