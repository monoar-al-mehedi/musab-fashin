import { existsSync, mkdirSync, unlinkSync, readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join, extname } from "path";
import multer from "multer";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = join(__dirname, "../data/homeBanner.json");
const videosDir = join(__dirname, "../uploads/videos");

export function ensureVideosDir() {
  if (!existsSync(videosDir)) {
    mkdirSync(videosDir, { recursive: true });
  }
}

export function readHomeBannerData() {
  const raw = readFileSync(dataPath, "utf-8");
  return JSON.parse(raw);
}

export function writeHomeBannerData(data) {
  writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

export function getHomeVideo() {
  const data = readHomeBannerData();
  return {
    src: data.video?.src || "",
    poster: data.video?.poster || "",
    alt: data.video?.alt || "Home banner video",
  };
}

export function deleteUploadedVideo(filePath) {
  if (!filePath?.startsWith("/uploads/videos/")) return;
  const fullPath = join(__dirname, "..", filePath.replace(/^\//, ""));
  if (existsSync(fullPath)) {
    unlinkSync(fullPath);
  }
}

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    ensureVideosDir();
    cb(null, videosDir);
  },
  filename(_req, file, cb) {
    const ext = extname(file.originalname).toLowerCase() || ".mp4";
    cb(null, `runway-${Date.now()}${ext}`);
  },
});

export const homeVideoUpload = multer({
  storage,
  limits: { fileSize: 80 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    const allowedMime = /video\/(mp4|webm|quicktime)/i.test(file.mimetype);
    const allowedName = /\.(mp4|webm|mov)$/i.test(file.originalname);
    if (allowedMime || allowedName) {
      cb(null, true);
      return;
    }
    cb(new Error("Please upload an MP4, WEBM, or MOV video."));
  },
});
