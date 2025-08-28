import { Router } from "express";
import authRoutes from "./auth.routes.js";
import { authMiddleware } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

// router.use("/auth", authRoutes);

router.get("/me", authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

router.get(
  "/head-only",
  authMiddleware,
  requireRole("head_nurse"),
  (req, res) => {
    res.json({ message: `Hello Head Nurse ${req.user.name}` });
  }
);

router.get(
  "/nurse-or-head",
  authMiddleware,
  requireRole("nurse", "head_nurse"),
  (req, res) => {
    res.json({ message: `Hello ${req.user.role}` });
  }
);

export default router;
