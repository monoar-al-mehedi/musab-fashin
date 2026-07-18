import { Router } from "express";
import {
  getAllBanners,
  getBannerByKey,
  updateBanner,
  deleteBanner,
} from "../controllers/bannerController.js";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";

const router = Router();

router.get("/", getAllBanners);
router.get("/:key", getBannerByKey);
router.put("/:key", authMiddleware, adminMiddleware, updateBanner);
router.delete("/:key", authMiddleware, adminMiddleware, deleteBanner);

export default router;
