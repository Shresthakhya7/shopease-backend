
import CryptoJS from "crypto-js";
import { randomUUID } from "node:crypto";
import { prisma } from "../config/prisma";

const PRODUCT_CODE = "EPAYTEST";

function generateSignature(
    totalAmount: string,
    transactionUuid: string
) {
    const secret = process.env.ESEWA_SECRET;

    if (!secret) {
        throw new Error("ESEWA_SECRET_MISSING");
    }

    const message =
        `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${PRODUCT_CODE}`;

    const hash = CryptoJS.HmacSHA256(message, secret);

    return CryptoJS.enc.Base64.stringify(hash);
}

// Create eSewa payment details for an existing order.
export async function initiateEsewaPayment(
    orderId: string,
    userId: string
) {
    const order = await prisma.order.findFirst({
        where: {
            id: orderId,
            userId,
            payment: {
                method: "ESEWA",
            },
        },
        include: {
            payment: true,
        },
    });

    if (!order || !order.payment) {
        throw new Error("ORDER_NOT_FOUND");
    }

    if (order.payment.status !== "PENDING") {
        throw new Error("PAYMENT_NOT_PENDING");
    }

    const transactionUuid = randomUUID();
    const totalAmount = Number(order.payment.amount).toFixed(2);

    const signature = generateSignature(
        totalAmount,
        transactionUuid
    );

    await prisma.payment.update({
        where: {
            orderId: order.id,
        },
        data: {
            transactionUuid,
        },
    });

    return {
        amount: totalAmount,
        tax_amount: "0",
        total_amount: totalAmount,
        transaction_uuid: transactionUuid,
        product_code: PRODUCT_CODE,
        product_service_charge: "0",
        product_delivery_charge: "0",
        success_url: `http://localhost:3000/payment/success?orderId=${order.id}`,
        failure_url: "http://localhost:3000/payment/failure",
        signature,
        signed_field_names:
            "total_amount,transaction_uuid,product_code",
        paymentUrl: "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
    };
}

// Verify eSewa payment and update the database.
export async function verifyEsewaPayment(
    orderId: string,
    userId: string
) {
    const payment = await prisma.payment.findFirst({
        where: {
            order: {
                id: orderId,
                userId,
            },
            method: "ESEWA",
        },
        include: {
            order: true,
        },
    });

    if (!payment || !payment.transactionUuid) {
        throw new Error("PAYMENT_NOT_FOUND");
    }

    if (payment.status === "COMPLETE") {
        throw new Error("PAYMENT_ALREADY_COMPLETE");
    }

    const params = new URLSearchParams({
        product_code: PRODUCT_CODE,
        total_amount: Number(payment.amount).toFixed(2),
        transaction_uuid: payment.transactionUuid,
    });

    let response: Response;

    try {
        response = await fetch(
            `https://rc.esewa.com.np/api/epay/transaction/status/?${params}`,
            {
                signal: AbortSignal.timeout(15000),
            }
        );
    } catch (error) {
        console.error("eSewa connection error:", error);

        throw new Error("ESEWA_NETWORK_ERROR");
    }

    if (!response.ok) {
        throw new Error("ESEWA_VERIFICATION_FAILED");
    }

    const result = await response.json();

    const verified =
        result.status === "COMPLETE" &&
        String(result.transaction_uuid) === payment.transactionUuid &&
        String(result.product_code) === PRODUCT_CODE &&
        Number(result.total_amount) === Number(payment.amount);

    if (verified) {
        await prisma.payment.update({
            where: {
                id: payment.id,
            },
            data: {
                status: "COMPLETE",
                transactionCode: String(result.refId ?? ""),
            },
        });
    } else if (
        result.status === "NOT_FOUND" ||
        result.status === "CANCELED"
    ) {
        await prisma.payment.update({
            where: {
                id: payment.id,
            },
            data: {
                status: "FAILED",
            },
        });
    }

    return {
        success: verified,
        result,
    };
}
