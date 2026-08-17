import Product from "../models/Product.js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import {
  saveProductBase64Image,
  deleteProductImageFile,
} from "../utils/productImageStorage.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const productsDataPath = join(__dirname, "../data/products.json");

function loadSeedProducts() {
  const raw = readFileSync(productsDataPath, "utf-8");
  return JSON.parse(raw);
}

function normalizeProduct(product, { includeGallery = true } = {}) {
  const normalized = product.toObject
    ? product.toObject({ getters: true, versionKey: false })
    : { ...product };
  normalized.id = normalized._id;
  delete normalized._id;
  if (!includeGallery) {
    delete normalized.images;
  }
  return normalized;
}

async function resolveProductImage({ imageBase64, currentImage }) {
  if (imageBase64) {
    if (currentImage?.startsWith("/uploads/products/")) {
      deleteProductImageFile(currentImage);
    }
    return saveProductBase64Image(imageBase64);
  }

  return currentImage || "";
}

async function resolveExtraImages({
  imagesBase64 = [],
  images = [],
  removedImages = [],
  currentImages = [],
}) {
  removedImages.forEach((imagePath) => {
    if (currentImages.includes(imagePath)) {
      deleteProductImageFile(imagePath);
    }
  });

  const keptImages =
    images === undefined
      ? currentImages.filter((imagePath) => !removedImages.includes(imagePath))
      : images.filter(
          (imagePath) =>
            typeof imagePath === "string" &&
            imagePath.trim() &&
            currentImages.includes(imagePath) &&
            !removedImages.includes(imagePath),
        );

  const newlySaved = await Promise.all(
    (imagesBase64 || []).map((base64, index) =>
      saveProductBase64Image(base64, `product-gallery-${Date.now()}-${index}`),
    ),
  );

  return [...keptImages, ...newlySaved];
}

export async function getProducts(req, res) {
  try {
    const products = await Product.find();
    if (products.length > 0) {
      return res.json(
        products.map((product) => normalizeProduct(product)),
      );
    }
    res.json(loadSeedProducts());
  } catch {
    try {
      res.json(loadSeedProducts());
    } catch {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  }
}

export async function getProductById(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(normalizeProduct(product));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
}

export async function createProduct(req, res) {
  try {
    const { imageBase64, imagesBase64, ...productData } = req.body;
    const resolvedImage = await resolveProductImage({ imageBase64 });

    if (!resolvedImage) {
      return res.status(400).json({ error: "Please upload a main product image" });
    }

    const resolvedImages = await Promise.all(
      (imagesBase64 || []).map((base64, index) =>
        saveProductBase64Image(base64, `product-gallery-${Date.now()}-${index}`),
      ),
    );

    const product = await Product.create({
      ...productData,
      image: resolvedImage,
      images: resolvedImages,
    });
    res.status(201).json(normalizeProduct(product));
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to create product" });
  }
}

export async function updateProduct(req, res) {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: "Product not found" });

    const { imageBase64, imagesBase64, images, removedImages, ...productData } = req.body;
    const resolvedImage = await resolveProductImage({
      imageBase64,
      currentImage: existing.image,
    });

    const resolvedImages = await resolveExtraImages({
      imagesBase64: imagesBase64 || [],
      images: Object.prototype.hasOwnProperty.call(req.body, "images")
        ? images
        : undefined,
      removedImages: removedImages || [],
      currentImages: existing.images || [],
    });

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { ...productData, image: resolvedImage, images: resolvedImages },
      { new: true },
    );
    res.json(normalizeProduct(product));
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to update product" });
  }
}

export async function deleteProduct(req, res) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    deleteProductImageFile(product.image);
    (product.images || []).forEach(deleteProductImageFile);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete product" });
  }
}
