const { uploadToCloudinary } = require("../config/upload.config");
const Product = require("../models/product.models");

const getAllProducts = async (req, res) => {
  try {
    // Bagian pagination
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 15;
    const skip = (page - 1) * 1;

    // Bagian Filter
    const { category, type } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (type) filter.type = type;

    // Bagian Sort
    const { sort } = req.query;
    let sortOptions = {};
    if (sort === "price_asc") sortOptions.price = 1;
    if (sort === "price_desc") sortOptions.price = -1;
    if (!sort) sortOptions.createAt = -1;

    // Eksekusi query
    const products = await Product.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    // Jumlah data
    const totalProducts = await Product.countDocuments(filter);

    res.status(200).json({
      products,
      currentPage: page,
      totalPages: Math.ceil(totalProducts / limit),
      totalProducts,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const createProduct = async (req, res) => {
  try {
    // 2. Cek apakah ada file yang di-upload
    if (!req.file) {
      return res
        .status(400)
        .json({ message: "File gambar produk wajib diisi" });
    }

    // 3. Upload file (buffer) ke Cloudinary
    const uploadResult = await uploadToCloudinary(req.file.buffer);

    // 4. Buat produk baru dengan data dari req.body
    //    dan imageUrl dari hasil upload
    const product = new Product({
      ...req.body,
      imageUrl: uploadResult.secure_url, // <-- URL aman dari Cloudinary
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    // 5. Cek jika ada file gambar BARU yang di-upload saat update
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer);
      updateData.imageUrl = uploadResult.secure_url;
      // Nanti bisa ditambahkan logika untuk menghapus gambar lama di Cloudinary
    }

    // 6. Update produk
    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
