const express = require("express");
const { login, register } = require("../controller/auth.controller");
const router = express.Router();

// Endpoint untuk registrasi pengguna baru
router.post("/register", register);

// Endpoint untuk login pengguna
router.post("/login", login);

module.exports = router;
