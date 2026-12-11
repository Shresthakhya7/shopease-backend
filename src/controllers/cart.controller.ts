
import type { Request, Response } from "express";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../services/cart.service.js";

function getUserId(req: Request): string | null {
  return req.user?.id ?? null;
}

// GET /api/cart
export async function getUserCart(req: Request, res: Response) {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        message: "Please log in first",
      });
    }

    const cart = await getCart(userId);

    const totalAmount = cart.items.reduce(
      (total, item) =>
        total + Number(item.product.price) * item.quantity,
      0
    );

    return res.status(200).json({
      cart,
      totalItems: cart.items.reduce(
        (total, item) => total + item.quantity,
        0
      ),
      totalAmount,
    });
  } catch (error) {
    console.error("Get cart error:", error);

    return res.status(500).json({
      message: "Failed to fetch cart",
    });
  }
}

// POST /api/cart
export async function addCartProduct(req: Request, res: Response) {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        message: "Please log in first",
      });
    }

    const { productId, quantity } = req.body;

    if (
      typeof productId !== "string" ||
      productId.trim() === "" ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        message: "Valid productId and quantity are required",
      });
    }

    const item = await addToCart(userId, productId, quantity);

    return res.status(201).json({
      message: "Product added to cart successfully",
      item,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PRODUCT_NOT_FOUND") {
        return res.status(404).json({
          message: "Product not found or unavailable",
        });
      }

      if (error.message === "INSUFFICIENT_STOCK") {
        return res.status(400).json({
          message: "Not enough stock available",
        });
      }
    }

    console.error("Add to cart error:", error);

    return res.status(500).json({
      message: "Failed to add product to cart",
    });
  }
}

// PUT /api/cart/:itemId
export async function editCartItem(req: Request, res: Response) {
  try {
    const userId = getUserId(req);
    const itemId = req.params.itemId;
    const { quantity } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "Please log in first",
      });
    }

    if (typeof itemId !== "string" || itemId.trim() === "") {
      return res.status(400).json({
        message: "Invalid cart item ID",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    const item = await updateCartItem(userId, itemId, quantity);

    return res.status(200).json({
      message: "Cart updated successfully",
      item,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "CART_NOT_FOUND" ||
          error.message === "CART_ITEM_NOT_FOUND") {
        return res.status(404).json({
          message: "Cart or cart item not found",
        });
      }

      if (error.message === "INSUFFICIENT_STOCK") {
        return res.status(400).json({
          message: "Not enough stock available",
        });
      }

      if (error.message === "PRODUCT_NOT_AVAILABLE") {
        return res.status(400).json({
          message: "This product is no longer available",
        });
      }
    }

    console.error("Update cart error:", error);

    return res.status(500).json({
      message: "Failed to update cart",
    });
  }
}

// DELETE /api/cart/:itemId
export async function deleteCartProduct(req: Request, res: Response) {
  try {
    const userId = getUserId(req);
    const itemId = req.params.itemId;

    if (!userId) {
      return res.status(401).json({
        message: "Please log in first",
      });
    }

    if (typeof itemId !== "string" || itemId.trim() === "") {
      return res.status(400).json({
        message: "Invalid cart item ID",
      });
    }

    const result = await removeCartItem(userId, itemId);

    return res.status(200).json(result);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "CART_NOT_FOUND" ||
        error.message === "CART_ITEM_NOT_FOUND")
    ) {
      return res.status(404).json({
        message: "Cart or cart item not found",
      });
    }

    console.error("Remove cart item error:", error);

    return res.status(500).json({
      message: "Failed to remove cart item",
    });
  }
}

// DELETE /api/cart
export async function deleteUserCart(req: Request, res: Response) {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        message: "Please log in first",
      });
    }

    const result = await clearCart(userId);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Clear cart error:", error);

    return res.status(500).json({
      message: "Failed to clear cart",
    });
  }
}
