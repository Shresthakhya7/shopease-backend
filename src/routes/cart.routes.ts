
import { Router } from "express";

import {
  getUserCart,
  addCartProduct,
  editCartItem,
  deleteCartProduct,
  deleteUserCart,
} from "../controllers/cart.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// All cart routes require login.
router.use(authenticate);

router.get("/", getUserCart);
router.post("/", addCartProduct);
router.put("/:itemId", editCartItem);
router.delete("/:itemId", deleteCartProduct);
router.delete("/", deleteUserCart);

export default router;
