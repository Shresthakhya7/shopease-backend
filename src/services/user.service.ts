
import { prisma } from "../config/prisma";

export async function getAllCustomers() {
    return prisma.user.findMany({
        where: {
            role: "CUSTOMER",
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,

            orders: {
                select: {
                    id: true,
                    totalAmount: true,
                    status: true,
                    createdAt: true,
                },
                orderBy: {
                    createdAt: "desc",
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}
