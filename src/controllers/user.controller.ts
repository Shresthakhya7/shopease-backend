
import type { Request, Response } from "express";
import { getAllCustomers } from "../services/user.service.js";

export async function getCustomers(
    req: Request,
    res: Response
) {
    try {
        const customers = await getAllCustomers();

        const formattedCustomers = customers.map((customer) => {
            const totalSpent = customer.orders.reduce(
                (total, order) =>
                    total + Number(order.totalAmount),
                0
            );

            return {
                id: customer.id,
                name: customer.name,
                email: customer.email,
                createdAt: customer.createdAt,
                totalOrders: customer.orders.length,
                totalSpent,
                orders: customer.orders,
            };
        });

        return res.status(200).json({
            customers: formattedCustomers,
        });
    } catch (error) {
        console.error("Get customers error:", error);

        return res.status(500).json({
            message: "Failed to fetch customers",
        });
    }
}
