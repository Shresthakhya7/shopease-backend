
import { Router } from "express";

import {
  getProducts,
  getAdminProducts,
  getProduct,
  addProduct,
  editProduct,
  removeProduct,
} from "../controllers/product.controller.js";

import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware.js";

const router = Router();

// Public routes
router.get("/", getProducts);
router.get("/:id", getProduct);

// Admin-only routes
router.get(
  "/admin/all",
  authenticate,
  requireAdmin,
  getAdminProducts
);

router.post(
  "/",
  authenticate,
  requireAdmin,
  addProduct
);

router.put(
  "/:id",
  authenticate,
  requireAdmin,
  editProduct
);

router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  removeProduct
);

export default router;
