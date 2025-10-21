const dotenv = require("dotenv");
dotenv.config();
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const fs = require("fs");
const path = require("path");

const Product = require("./models/product.models");
const productData = require("./product-data");

// 2. Koneksi ke database MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

const LOCAL_IMAGES_FOLDER = path.join(__dirname, "assets", "images");

// Fungsi helper untuk upload gambar
async function uploadLocalImage(imagePath) {
  try {
    const result = await cloudinary.uploader.upload(imagePath, {
      folder: "forever-api", // Nama folder di Cloudinary
    });
    return result.secure_url;
  } catch (error) {
    console.error(`Error uploading ${imagePath}:`, error.message);
    return null;
  }
}

// Fungsi utama Seeder
const runSeeder = async () => {
  try {
    await connectDB();
    console.log("Database connected.");

    // Hapus semua produk lama agar tidak duplikat
    await Product.deleteMany({});
    console.log("Old products cleared.");

    const productsToSave = [];

    // Loop melalui data lengkap yang sudah kamu siapkan
    for (const item of productData) {
      // Dapatkan path lengkap ke file gambar lokal
      const fullImagePath = path.join(LOCAL_IMAGES_FOLDER, item.imageFileName);

      // Cek apakah file gambarnya ada
      if (!fs.existsSync(fullImagePath)) {
        console.warn(
          `❌ File gambar ${item.imageFileName} tidak ditemukan. Item dilewati.`
        );
        continue; // Lanjut ke item berikutnya
      }

      console.log(`Uploading ${item.imageFileName}...`);
      // Upload gambar ke Cloudinary
      const imageUrl = await uploadLocalImage(fullImagePath);

      if (imageUrl) {
        // Buat objek produk baru menggunakan SEMUA data dari file-mu
        const newProduct = {
          name: item.name,
          description: item.description,
          price: item.price,
          category: item.category,
          type: item.type,
          sizes: item.sizes,
          isBestSeller: item.isBestSeller,
          rating: item.rating,
          numReviews: item.numReviews,
          imageUrl: imageUrl, // Ganti nama file lokal dengan URL Cloudinary
        };

        productsToSave.push(newProduct);
        console.log(`Data untuk ${item.name} berhasil disiapkan.`);
      }
    }

    // Simpan semua produk yang sudah disiapkan ke DB
    if (productsToSave.length > 0) {
      console.log(
        `Inserting ${productsToSave.length} products into database...`
      );
      await Product.insertMany(productsToSave);
      console.log("✅ Seeding complete! Database sudah terisi.");
    } else {
      console.log(
        "Tidak ada produk yang dibuat. Cek kembali path gambar atau file datamu."
      );
    }
  } catch (error) {
    console.error("❌ Error selama proses seeding:", error);
  } finally {
    mongoose.connection.close();
    console.log("Database connection closed.");
  }
};

// Jalankan skripnya
runSeeder();
