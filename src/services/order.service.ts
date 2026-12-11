
import { prisma } from "../config/prisma";


type PaymentMethod = "ESEWA" | "CASH_ON_DELIVERY";

type DeliveryDetails = {
    fullName: string;
    phone: string;
    address: string;
    city: string;
};

export async function createOrder(
    userId: string,
    paymentMethod: PaymentMethod,
    delivery: DeliveryDetails
) {
    const { fullName, phone, address, city } = delivery;

    if (
        !fullName?.trim() ||
        !phone?.trim() ||
        !address?.trim() ||
        !city?.trim()
    ) {
        throw new Error("DELIVERY_DETAILS_REQUIRED");
    }

    return prisma.$transaction(async (tx) => {
        const cart = await tx.cart.findUnique({
            where: { userId },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
            },
        });

        if (!cart || cart.items.length === 0) {
            throw new Error("CART_EMPTY");
        }

        let totalAmount = 0;

        for (const item of cart.items) {
            if (!item.product.isActive) {
                throw new Error("PRODUCT_NOT_AVAILABLE");
            }

            if (item.quantity > item.product.stock) {
                throw new Error("INSUFFICIENT_STOCK");
            }

            totalAmount +=
                Number(item.product.price) * item.quantity;
        }

        const order = await tx.order.create({
            data: {
                userId,
                totalAmount,
                status: "PENDING",

                fullName: fullName.trim(),
                phone: phone.trim(),
                address: address.trim(),
                city: city.trim(),

                items: {
                    create: cart.items.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: item.product.price,
                    })),
                },

                payment: {
                    create: {
                        method: paymentMethod,
                        amount: totalAmount,
                        status: "PENDING",
                    },
                },
            },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
                payment: true,
            },
        });

        for (const item of cart.items) {
            await tx.product.update({
                where: { id: item.productId },
                data: {
                    stock: {
                        decrement: item.quantity,
                    },
                },
            });
        }

        await tx.cartItem.deleteMany({
            where: { cartId: cart.id },
        });

        return order;
    });
}


export async function getMyOrders(userId: string) {
    return prisma.order.findMany({
        where: { userId },
        include: {
            items: {
                include: {
                    product: true,
                },
            },
            payment: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}

export async function getOrderById(
    orderId: string,
    userId: string
) {
    return prisma.order.findFirst({
        where: {
            id: orderId,
            userId,
        },
        include: {
            items: {
                include: {
                    product: true,
                },
            },
            payment: true,
        },
    });
}


export async function getAllOrders() {
    return prisma.order.findMany({
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            items: {
                include: {
                    product: true,
                },
            },
            payment: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}

export async function updateOrderStatus(
    orderId: string,
    status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED"
) {
    return prisma.order.update({
        where: {
            id: orderId,
        },
        data: {
            status,
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            items: {
                include: {
                    product: true,
                },
            },
            payment: true,
        },
    });
}


export async function confirmCodPayment(orderId: string) {
    return prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
            where: { id: orderId },
            include: {
                payment: true,
            },
        });

        if (!order) {
            throw new Error("ORDER_NOT_FOUND");
        }

        if (order.status !== "DELIVERED") {
            throw new Error("ORDER_NOT_DELIVERED");
        }

        if (!order.payment) {
            throw new Error("PAYMENT_NOT_FOUND");
        }

        if (order.payment.method !== "CASH_ON_DELIVERY") {
            throw new Error("NOT_COD_ORDER");
        }

        if (order.payment.status !== "PENDING") {
            throw new Error("PAYMENT_ALREADY_PROCESSED");
        }

        // Only confirm a pending COD payment.
        const result = await tx.payment.updateMany({
            where: {
                id: order.payment.id,
                method: "CASH_ON_DELIVERY",
                status: "PENDING",
            },
            data: {
                status: "COMPLETE",
            },
        });

        if (result.count === 0) {
            throw new Error("PAYMENT_ALREADY_PROCESSED");
        }

        return tx.order.findUnique({
            where: { id: orderId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                items: {
                    include: {
                        product: true,
                    },
                },
                payment: true,
            },
        });
    });
}
