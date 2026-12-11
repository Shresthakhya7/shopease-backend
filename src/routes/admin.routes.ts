
import { Router } from "express";
import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware.js";

const router = Router();

// Only logged-in admins can access this route.
router.get(
  "/dashboard",
  authenticate,
  requireAdmin,
  (_req, res) => {
    res.json({
      message: "Welcome to the admin dashboard!",
      access: "ADMIN",
    });
  }
);

export default router;
