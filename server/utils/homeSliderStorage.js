import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import {
  HOME_SLIDER_COLLECTIONS,
  DEFAULT_HOME_SLIDERS,
  getCollectionItemKeys,
} from "../constants/homeSliders.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = join(__dirname, "../data/home-sliders.json");
const legacyDataPath = join(__dirname, "../data/menswear-slider.json");
const uploadsDir = join(__dirname, "../uploads/home-sliders");

function ensureUploadsDir() {
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }
}

function mergeCollectionData(collectionKey, stored = {}) {
  const defaults = DEFAULT_HOME_SLIDERS[collectionKey];
  const merged = {};

  for (const itemKey of Object.keys(defaults)) {
    merged[itemKey] = {
      ...defaults[itemKey],
      ...(stored[itemKey] || {}),
    };
  }

  return merged;
}

export function readHomeSlidersData() {
  ensureUploadsDir();
  const merged = {};

  for (const collectionKey of HOME_SLIDER_COLLECTIONS) {
    merged[collectionKey] = mergeCollectionData(collectionKey);
  }

  if (!existsSync(dataPath)) {
    return merged;
  }

  const raw = readFileSync(dataPath, "utf-8");
  const parsed = JSON.parse(raw);

  for (const collectionKey of HOME_SLIDER_COLLECTIONS) {
    merged[collectionKey] = mergeCollectionData(collectionKey, parsed[collectionKey]);
  }

  return merged;
}

export function writeHomeSlidersData(data) {
  ensureUploadsDir();
  writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

export function saveBase64Image(collectionKey, itemKey, imageBase64) {
  const matches = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!matches) {
    throw new Error("Invalid image format. Please upload a valid image file.");
  }

  ensureUploadsDir();

  const mimeType = matches[1];
  const buffer = Buffer.from(matches[2], "base64");
  const extension =
    mimeType === "image/png" ? ".png" : mimeType === "image/webp" ? ".webp" : ".jpg";
  const filename = `${collectionKey}-${itemKey}-${Date.now()}${extension}`;
  const filePath = join(uploadsDir, filename);

  writeFileSync(filePath, buffer);
  return `/uploads/home-sliders/${filename}`;
}

export function deleteSliderImageFile(imagePath) {
  if (!imagePath?.startsWith("/uploads/home-sliders/")) return;

  const filePath = join(__dirname, "..", imagePath.replace(/^\//, ""));
  if (existsSync(filePath)) {
    unlinkSync(filePath);
  }
}

function migrateLegacyMenswearData(data) {
  if (!existsSync(legacyDataPath)) return data;

  try {
    const legacy = JSON.parse(readFileSync(legacyDataPath, "utf-8"));
    data.menswear = mergeCollectionData("menswear", {
      ...data.menswear,
      ...legacy,
    });
  } catch {
    // ignore invalid legacy file
  }

  return data;
}

export function seedHomeSlidersIfMissing() {
  ensureUploadsDir();

  if (!existsSync(dataPath)) {
    let data = {};
    for (const collectionKey of HOME_SLIDER_COLLECTIONS) {
      data[collectionKey] = { ...DEFAULT_HOME_SLIDERS[collectionKey] };
    }
    data = migrateLegacyMenswearData(data);
    writeHomeSlidersData(data);
    if (existsSync(legacyDataPath)) {
      unlinkSync(legacyDataPath);
    }
    return;
  }

  if (existsSync(legacyDataPath)) {
    const data = migrateLegacyMenswearData(readHomeSlidersData());
    writeHomeSlidersData(data);
    unlinkSync(legacyDataPath);
  }
}
