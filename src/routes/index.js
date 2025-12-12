import { Router } from "express";
import authRoutes from "./auth.js";
import healthRoutes from "./health.js";
import notificationRoutes from "./notifications.js";
import openaiRoutes from "./openai.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/notifications", notificationRoutes);
router.use("/openai", openaiRoutes);

export default router;

