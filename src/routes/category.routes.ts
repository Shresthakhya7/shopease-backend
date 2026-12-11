
import { Router } from "express";

import {
  getCategories,
  getCategory,
  addCategory,
  editCategory,
  removeCategory,
} from "../controllers/category.controller.js";

import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware.js";

const router = Router();

// Public routes
router.get("/", getCategories);
router.get("/:id", getCategory);

// Admin routes
router.post("/", authenticate, requireAdmin, addCategory);
router.put("/:id", authenticate, requireAdmin, editCategory);
router.delete("/:id", authenticate, requireAdmin, removeCategory);

export default router;
