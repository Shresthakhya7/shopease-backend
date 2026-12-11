
import type { Request, Response } from "express";

import {
    confirmCodPayment,
    createOrder,
    getAllOrders,
    getMyOrders,
    getOrderById,
    updateOrderStatus,
} from "../services/order.service.js";

// POST /api/orders
export async function placeOrder(req: Request, res: Response) {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                message: "Please log in first",
            });
        }
        const { paymentMethod, fullName, phone, address, city } = req.body;


        if (
            paymentMethod !== "ESEWA" &&
            paymentMethod !== "CASH_ON_DELIVERY"
        ) {
            return res.status(400).json({
                message: "Invalid payment method",
            });
        }


        const order = await createOrder(userId, paymentMethod, {
            fullName,
            phone,
            address,
            city,
        }); return res.status(201).json({
            message: "Order placed successfully",
            order,
        });
    } catch (error) {
        if (error instanceof Error) {
            if (error.message === "CART_EMPTY") {
                return res.status(400).json({
                    message: "Your cart is empty",
                });
            }

            if (error.message === "PRODUCT_NOT_AVAILABLE") {
                return res.status(400).json({
                    message: "One or more products are unavailable",
                });
            }

            if (error.message === "INSUFFICIENT_STOCK") {
                return res.status(400).json({
                    message: "Insufficient product stock",
                });
            }
        }

        console.error("Place order error:", error);

        return res.status(500).json({
            message: "Failed to place order",
        });
    }
}

// GET /api/orders/my-orders
export async function getOrders(req: Request, res: Response) {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                message: "Please log in first",
            });
        }

        const orders = await getMyOrders(userId);

        return res.status(200).json({
            orders,
        });
    } catch (error) {
        console.error("Get orders error:", error);

        return res.status(500).json({
            message: "Failed to fetch orders",
        });
    }
}

// GET /api/orders/:id
export async function getOrder(req: Request, res: Response) {
    try {
        const userId = req.user?.id;
        const orderId = req.params.id;

        if (!userId) {
            return res.status(401).json({
                message: "Please log in first",
            });
        }

        if (typeof orderId !== "string" || !orderId.trim()) {
            return res.status(400).json({
                message: "Invalid order ID",
            });
        }

        const order = await getOrderById(orderId, userId);

        if (!order) {
            return res.status(404).json({
                message: "Order not found",
            });
        }

        return res.status(200).json({
            order,
        });
    } catch (error) {
        console.error("Get order error:", error);

        return res.status(500).json({
            message: "Failed to fetch order",
        });
    }
}



const validOrderStatuses = [
    "PENDING",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
] as const;

// GET /api/orders/admin/all
export async function getAdminOrders(req: Request, res: Response) {
    try {
        const orders = await getAllOrders();

        return res.status(200).json({
            orders,
        });
    } catch (error) {
        console.error("Get admin orders error:", error);

        return res.status(500).json({
            message: "Failed to fetch orders",
        });
    }
}

// PATCH /api/orders/admin/:id/status
export async function changeOrderStatus(req: Request, res: Response) {
    try {
        const orderId = req.params.id;
        const { status } = req.body;

        if (typeof orderId !== "string" || !orderId.trim()) {
            return res.status(400).json({
                message: "Invalid order ID",
            });
        }

        if (!validOrderStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status",
            });
        }

        const order = await updateOrderStatus(orderId, status);

        return res.status(200).json({
            message: "Order status updated successfully",
            order,
        });
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2025"
        ) {
            return res.status(404).json({
                message: "Order not found",
            });
        }

        console.error("Update order status error:", error);

        return res.status(500).json({
            message: "Failed to update order status",
        });
    }
}


// PATCH /api/orders/admin/:id/payment-status
export async function changeCodPaymentStatus(
    req: Request,
    res: Response
) {
    try {
        const orderId = req.params.id;

        if (typeof orderId !== "string" || !orderId.trim()) {
            return res.status(400).json({
                message: "Invalid order ID",
            });
        }

        const order = await confirmCodPayment(orderId);

        return res.status(200).json({
            message: "COD payment confirmed successfully",
            order,
        });
    } catch (error) {
        if (error instanceof Error) {
            switch (error.message) {
                case "ORDER_NOT_FOUND":
                    return res.status(404).json({
                        message: "Order not found",
                    });

                case "ORDER_NOT_DELIVERED":
                    return res.status(400).json({
                        message: "Only delivered orders can have COD payment confirmed",
                    });

                case "PAYMENT_NOT_FOUND":
                    return res.status(404).json({
                        message: "Payment not found",
                    });

                case "NOT_COD_ORDER":
                    return res.status(400).json({
                        message: "This action is only available for Cash on Delivery orders",
                    });

                case "PAYMENT_ALREADY_PROCESSED":
                    return res.status(400).json({
                        message: "Payment has already been processed",
                    });
            }
        }

        console.error("Confirm COD payment error:", error);

        return res.status(500).json({
            message: "Failed to confirm COD payment",
        });
    }
}
