import { Router } from "express";
import {
  getAllHomeSliders,
  getHomeSliderCollection,
  updateHomeSliderItem,
  deleteHomeSliderImage,
} from "../controllers/homeSliderController.js";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";

const router = Router();

router.get("/", getAllHomeSliders);
router.get("/:collectionKey", getHomeSliderCollection);
router.put(
  "/:collectionKey/:itemKey",
  authMiddleware,
  adminMiddleware,
  updateHomeSliderItem,
);
router.delete(
  "/:collectionKey/:itemKey",
  authMiddleware,
  adminMiddleware,
  deleteHomeSliderImage,
);

export default router;
