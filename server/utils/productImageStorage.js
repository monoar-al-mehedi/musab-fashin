import { existsSync, mkdirSync, writeFileSync, unlinkSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const uploadsDir = join(__dirname, "../uploads/products");

function ensureUploadsDir() {
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }
}

export function saveProductBase64Image(imageBase64, prefix = "product") {
  const matches = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!matches) {
    throw new Error("Invalid image format. Please upload a valid image file.");
  }

  if (process.env.VERCEL) {
    return imageBase64;
  }

  ensureUploadsDir();

  const mimeType = matches[1];
  const buffer = Buffer.from(matches[2], "base64");
  const extension =
    mimeType === "image/png" ? ".png" : mimeType === "image/webp" ? ".webp" : ".jpg";
  const filename = `${prefix}-${Date.now()}${extension}`;
  const filePath = join(uploadsDir, filename);

  writeFileSync(filePath, buffer);
  return `/uploads/products/${filename}`;
}

export function deleteProductImageFile(imagePath) {
  if (!imagePath?.startsWith("/uploads/products/")) return;

  const filePath = join(__dirname, "..", imagePath.replace(/^\//, ""));
  if (existsSync(filePath)) {
    unlinkSync(filePath);
  }
}
