const mongoose = require("mongoose");
const { Schema } = mongoose;

const ProductSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      default: 0,
    },
    imageUrl: {
      type: String,
      required: [true, "Product image URL is required"],
    },
    category: {
      type: String,
      required: [true, "Product category is required"],
      enum: ["Men", "Women", "Kids"],
    },
    type: {
      type: String,
      required: [true, "Product type is required"],
      enum: ["Topwear", "Bottomwear", "Winterwear"],
    },
    sizes: {
      type: [String],
      required: [true, "Available sizes are required"],
      enum: ["S", "M", "L", "XL", "XXL"],
    },
    rating: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", ProductSchema);
module.exports = Product;
