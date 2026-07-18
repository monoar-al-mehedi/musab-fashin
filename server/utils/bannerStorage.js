import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join, extname } from "path";
import { BANNER_KEYS, DEFAULT_BANNERS } from "../constants/banners.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = join(__dirname, "../data/banners.json");
const uploadsDir = join(__dirname, "../uploads/banners");

function ensureUploadsDir() {
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }
}

export function readBannersData() {
  ensureUploadsDir();
  if (!existsSync(dataPath)) {
    return { ...DEFAULT_BANNERS };
  }

  const raw = readFileSync(dataPath, "utf-8");
  const parsed = JSON.parse(raw);
  const merged = { ...DEFAULT_BANNERS };

  for (const key of BANNER_KEYS) {
    merged[key] = {
      ...DEFAULT_BANNERS[key],
      ...(parsed[key] || {}),
    };
  }

  return merged;
}

export function writeBannersData(data) {
  ensureUploadsDir();
  writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

export function getUploadsDir() {
  ensureUploadsDir();
  return uploadsDir;
}

export function saveBase64Image(key, imageBase64) {
  const matches = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!matches) {
    throw new Error("Invalid image format. Please upload a valid image file.");
  }

  const mimeType = matches[1];
  const buffer = Buffer.from(matches[2], "base64");
  const extension = mimeType === "image/png" ? ".png" : mimeType === "image/webp" ? ".webp" : ".jpg";
  const filename = `${key}-${Date.now()}${extension}`;
  const filePath = join(uploadsDir, filename);

  writeFileSync(filePath, buffer);
  return `/uploads/banners/${filename}`;
}

export function deleteBannerFile(imagePath) {
  if (!imagePath || !imagePath.startsWith("/uploads/banners/")) return;

  const filePath = join(__dirname, "..", imagePath.replace(/^\//, ""));
  if (existsSync(filePath)) {
    unlinkSync(filePath);
  }
}

export function seedBannersIfMissing() {
  ensureUploadsDir();
  const data = readBannersData();
  let changed = false;

  const seedFiles = {
    men: join(__dirname, "../../client/public/banners/men-banner.png"),
    women: join(__dirname, "../../client/public/banners/women-banner.png"),
  };

  for (const [key, sourcePath] of Object.entries(seedFiles)) {
    if (!data[key]?.image && existsSync(sourcePath)) {
      const filename = `${key}-seed.png`;
      const destPath = join(uploadsDir, filename);
      if (!existsSync(destPath)) {
        const buffer = readFileSync(sourcePath);
        writeFileSync(destPath, buffer);
      }
      data[key] = {
        ...data[key],
        image: `/uploads/banners/${filename}`,
        alt: DEFAULT_BANNERS[key].alt,
        updatedAt: new Date().toISOString(),
      };
      changed = true;
    }
  }

  if (!existsSync(dataPath) || changed) {
    writeBannersData(data);
    if (changed) {
      console.log("Seeded default collection banners.");
    }
  }
}
