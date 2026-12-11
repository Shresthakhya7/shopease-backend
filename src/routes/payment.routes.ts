
import { Router } from "express";

import {
  initiatePayment,
  verifyPayment,
} from "../controllers/payment.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.post("/esewa/:orderId/initiate", initiatePayment);
router.post("/esewa/:orderId/verify", verifyPayment);

export default router;
