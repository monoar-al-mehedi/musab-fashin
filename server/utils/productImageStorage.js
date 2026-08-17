import { existsSync, mkdirSync, writeFileSync, unlinkSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const uploadsDir = join(__dirname, "../uploads/products");

function ensureUploadsDir() {
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }
}

export async function compressImageDataUrl(imageBase64, maxWidth = 1200) {
  const matches = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!matches) {
    throw new Error("Invalid image format. Please upload a valid image file.");
  }

  const mimeType = matches[1].toLowerCase();
  const buffer = Buffer.from(matches[2], "base64");
  const pipeline = sharp(buffer)
    .rotate()
    .resize({
      width: maxWidth,
      height: maxWidth,
      fit: "inside",
      withoutEnlargement: true,
    });

  if (mimeType === "image/avif") {
    const compressed = await pipeline.avif({ quality: 55 }).toBuffer();
    return {
      buffer: compressed,
      dataUrl: `data:image/avif;base64,${compressed.toString("base64")}`,
      extension: ".avif",
    };
  }

  const compressed = await pipeline.jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  return {
    buffer: compressed,
    dataUrl: `data:image/jpeg;base64,${compressed.toString("base64")}`,
    extension: ".jpg",
  };
}

export async function saveProductBase64Image(imageBase64, prefix = "product") {
  const { buffer, dataUrl, extension } = await compressImageDataUrl(imageBase64);

  if (process.env.VERCEL) {
    return dataUrl;
  }

  ensureUploadsDir();
  const filename = `${prefix}-${Date.now()}${extension}`;
  writeFileSync(join(uploadsDir, filename), buffer);
  return `/uploads/products/${filename}`;
}

export function deleteProductImageFile(imagePath) {
  if (!imagePath?.startsWith("/uploads/products/")) return;

  const filePath = join(__dirname, "..", imagePath.replace(/^\//, ""));
  if (existsSync(filePath)) {
    unlinkSync(filePath);
  }
}
