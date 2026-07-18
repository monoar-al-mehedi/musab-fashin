import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String },
    images: [{ type: String }],
    details: { type: String },
    inStock: { type: Boolean, default: true },
    type: { type: String },
    subCategory: { type: String },
    sizes: [{ type: String }],
    colors: [{ type: String }],
  },
  { timestamps: true },
);

const Product = mongoose.model("Product", productSchema);
export default Product;
