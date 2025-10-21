require("dotenv").config();
const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

const fakeDatabase = {
  user123: {
    _id: "user123",
    name: "Bima Customer",
    email: "bima@example.com",
    role: "customer",
  },
  admin456: {
    _id: "admin456",
    name: "Bima Admin",
    email: "admin@example.com",
    role: "admin",
  },
};

// Ini meniru User.findById(id).select('-password')
const User = {
  findById: (id) => {
    return {
      select: (fields) => {
        // Abaikan '-password' karena data palsu kita sudah aman
        return Promise.resolve(fakeDatabase[id]);
      },
    };
  },
};

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // 1. Ambil token
      token = req.headers.authorization.split(" ")[1];

      // 2. Verifikasi token
      const decoded = jwt.verify(token, JWT_SECRET);
      console.log("Token ter-decode:", decoded); // <-- LOG UNTUK MELIHAT ISI TOKEN

      // 3. Cari user palsu
      req.user = await User.findById(decoded.id).select("-password");
      console.log("User ditemukan:", req.user); // <-- LOG UNTUK MELIHAT DATA USER

      next(); // Lanjut ke middleware/controller berikutnya
    } catch (error) {
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  }
  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Not authorized as an admin" }); // <-- Menggunakan res dan kode 403
  }
};

// 1. Route Biasa (Hanya butuh login)
app.get("/api/me", protect, (req, res) => {
  // Karena sudah lolos 'protect', kita 100% punya 'req.user'
  res.status(200).json({
    message: "Selamat datang, kamu berhasil mengakses route terproteksi!",
    user: req.user,
  });
});

// 2. Route Admin (Butuh login DAN role admin)
app.get("/api/admin/stats", protect, isAdmin, (req, res) => {
  // Karena sudah lolos 'protect' DAN 'isAdmin', kita 100% adalah admin
  res.status(200).json({
    message: "Ini adalah data rahasia ADMIN",
    adminData: { sales: 1000, newUsers: 50 },
    user: req.user,
  });
});

app.listen(PORT, () => {
  console.log(`Server simulasi berjalan di http://localhost:${PORT}`);
  console.log("Gunakan token berikut untuk tes:");
  console.log("---------------------------------");
  // Kita buat token di sini menggunakan SECRET yang sama
  const customerToken = jwt.sign(
    { id: "user123", role: "customer" },
    JWT_SECRET
  );
  console.log("CUSTOMER_TOKEN:", customerToken);

  const adminToken = jwt.sign({ id: "admin456", role: "admin" }, JWT_SECRET);
  console.log("ADMIN_TOKEN:", adminToken);
  console.log("---------------------------------");
});
