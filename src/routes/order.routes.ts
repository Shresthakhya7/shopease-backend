
import { Router } from "express";

import {
  placeOrder,
  getOrders,
  getOrder,
  getAdminOrders,
  changeOrderStatus,
  changeCodPaymentStatus,
} from "../controllers/order.controller.js";

import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

// Customer routes
router.post("/", placeOrder);
router.get("/my-orders", getOrders);

// Admin routes
router.get("/admin/all", requireAdmin, getAdminOrders);
router.patch("/admin/:id/status", requireAdmin, changeOrderStatus);
router.patch(
  "/admin/:id/payment-status",
  requireAdmin,
  changeCodPaymentStatus
);

// Customer order details
router.get("/:id", getOrder);

export default router;
