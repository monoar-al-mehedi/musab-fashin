import { Router } from "express";
import { login, register, getMe, updateMe, forgotPassword, resetPassword } from "../controllers/authController.js";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", authMiddleware, getMe);
router.put("/me", authMiddleware, updateMe);
router.get("/admin/me", authMiddleware, adminMiddleware, getMe);

export default router;
