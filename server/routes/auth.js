import { Router } from "express";
import { login, getMe } from "../controllers/authController.js";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";

const router = Router();

router.post("/login", login);
router.get("/me", authMiddleware, adminMiddleware, getMe);

export default router;
