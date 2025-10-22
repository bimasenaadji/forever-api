const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const { protect } = require("./middleware/auth.middleware");
const cartRoutes = require("./routes/cart.routes");
const orderRoutes = require("./routes/order.routes");
const userRoutes = require("./routes/user.routes");
const cors = require("cors");

const app = express();

app.use(cors());

// Middleware untuk parsing JSON
app.use(express.json());
// Middleware untuk parsing URL-encoded data
app.use(express.urlencoded({ extended: true }));

// Endpoint Auth
app.use("/api/auth", authRoutes);

// Endpoint Product
app.use("/api/products", productRoutes);

// Endpoint Cart
app.use("/api/cart", protect, cartRoutes);

// Endpoint Order
app.use("/api/orders", orderRoutes);

// Endpoint User
app.use("/api/users", userRoutes);

const HOST = process.env.NODE_ENV === "production" ? "0.0.0.0" : "localhost";

// Koneksi ke MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Terhubung ke MongoDB");
    app.listen(process.env.PORT || 5000, HOST, () => {
      console.log(`Server berjalan di http://${HOST}:${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.error("Gagal terhubung ke MongoDB", err);
  });
