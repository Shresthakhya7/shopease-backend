
import type { Request, Response } from "express";

import {
  initiateEsewaPayment,
  verifyEsewaPayment,
} from "../services/payment.service.js";

// Initiate eSewa payment
export async function initiatePayment(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user?.id;
    const orderId = req.params.orderId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in first",
      });
    }

    if (typeof orderId !== "string" || !orderId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const payment = await initiateEsewaPayment(
      orderId,
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Payment initiated successfully",
      payment,
    });

  } catch (error) {
    console.error("Initiate payment error:", error);

    if (error instanceof Error) {
      switch (error.message) {
        case "ORDER_NOT_FOUND":
          return res.status(404).json({
            success: false,
            message: "eSewa order not found",
          });

        case "PAYMENT_NOT_PENDING":
          return res.status(400).json({
            success: false,
            message: "Payment is not pending",
          });

        case "ESEWA_SECRET_MISSING":
          return res.status(500).json({
            success: false,
            message: "Payment configuration is incomplete",
          });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to initiate payment",
    });
  }
}

// Verify eSewa payment
export async function verifyPayment(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user?.id;
    const orderId = req.params.orderId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in first",
      });
    }

    if (typeof orderId !== "string" || !orderId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const result = await verifyEsewaPayment(
      orderId,
      userId
    );

    return res.status(200).json({
      success: result.success,
      message: result.success
        ? "Payment completed successfully"
        : "Payment could not be verified",
      result: result.result,
    });

  } catch (error) {
    console.error("Verify payment error:", error);

    if (error instanceof Error) {
      switch (error.message) {
        case "PAYMENT_NOT_FOUND":
          return res.status(404).json({
            success: false,
            message: "Payment not found",
          });

        case "PAYMENT_ALREADY_COMPLETE":
          return res.status(400).json({
            success: false,
            message: "Payment is already completed",
          });

        case "ESEWA_VERIFICATION_FAILED":
          return res.status(502).json({
            success: false,
            message: "Could not verify payment with eSewa",
          });

        case "ESEWA_NETWORK_ERROR":
          return res.status(503).json({
            success: false,
            message:
              "eSewa verification server is temporarily unreachable. Please try again later.",
          });
      }

      // Node.js fetch network errors
      if (
        error instanceof TypeError &&
        error.message === "fetch failed"
      ) {
        return res.status(503).json({
          success: false,
          message:
            "Unable to connect to eSewa. Please try again later.",
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
}
