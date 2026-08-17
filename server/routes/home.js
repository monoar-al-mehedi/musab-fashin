import { Router } from "express";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";
import {
  readHomeBannerData,
  writeHomeBannerData,
  getHomeVideo,
  deleteUploadedVideo,
  homeVideoUpload,
} from "../utils/homeVideoStorage.js";

const router = Router();

router.get("/banner", (_req, res) => {
  try {
    res.json(readHomeBannerData());
  } catch {
    res.status(500).json({ error: "Failed to load banner data" });
  }
});

router.put("/banner", authMiddleware, adminMiddleware, (req, res) => {
  try {
    writeHomeBannerData(req.body);
    res.json({ success: true, message: "Banner updated successfully" });
  } catch {
    res.status(500).json({ error: "Failed to update banner data" });
  }
});

router.get("/banner/video", authMiddleware, adminMiddleware, (_req, res) => {
  try {
    res.json(getHomeVideo());
  } catch {
    res.status(500).json({ error: "Failed to load home video" });
  }
});

router.put(
  "/banner/video",
  authMiddleware,
  adminMiddleware,
  (req, res, next) => {
    homeVideoUpload.single("video")(req, res, (error) => {
      if (!error) return next();
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({ error: "Video is too large. Use a file under 80 MB." });
      }
      return res.status(400).json({ error: error.message || "Failed to upload video" });
    });
  },
  (req, res) => {
    try {
      const data = readHomeBannerData();
      const current = data.video || {};
      const videoUrl = typeof req.body.videoUrl === "string" ? req.body.videoUrl.trim() : "";
      const alt = typeof req.body.alt === "string" ? req.body.alt.trim() : current.alt;

      if (!req.file && !videoUrl && !current.src) {
        return res.status(400).json({ error: "Please upload a video or provide a video URL" });
      }

      const nextVideo = {
        src: current.src || "",
        poster: current.poster || "",
        alt: alt || "Home banner video",
      };

      if (req.file) {
        deleteUploadedVideo(current.src);
        nextVideo.src = `/uploads/videos/${req.file.filename}`;
      } else if (videoUrl) {
        deleteUploadedVideo(current.src);
        nextVideo.src = videoUrl;
      }

      data.video = nextVideo;
      writeHomeBannerData(data);
      res.json(nextVideo);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to update home video" });
    }
  },
);

router.delete("/banner/video", authMiddleware, adminMiddleware, (_req, res) => {
  try {
    const data = readHomeBannerData();
    deleteUploadedVideo(data.video?.src);
    data.video = {
      src: "",
      poster: data.video?.poster || "",
      alt: data.video?.alt || "Home banner video",
    };
    writeHomeBannerData(data);
    res.json({ success: true, video: data.video });
  } catch {
    res.status(500).json({ error: "Failed to delete home video" });
  }
});

export default router;
