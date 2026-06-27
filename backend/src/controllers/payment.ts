import type { Request, Response } from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { prisma } from "../lib/prisma.js";
import ERROR_CLASS, { ASYNC_HANDLER } from "../error/error.js";

// Initialize Razorpay
export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// ─── Create Razorpay Order ───────────────────────────────────────────────
export const createOrder = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    const { amount, currency = "INR", receipt } = req.body;

    if (!amount) {
      throw new ERROR_CLASS(400, "Amount is required");
    }

    const options = {
      amount: amount * 100, // Razorpay works in smallest currency unit (paise)
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json({
      success: true,
      order,
    });
  }
);

// ─── Verify Payment and Save DB ──────────────────────────────────────────
export const verifyPayment = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount,
      cartItems,
      shippingInfo
    } = req.body;

    const userId = req.user!.id;

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET!;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      throw new ERROR_CLASS(400, "Invalid Payment Signature");
    }

    // Save order in database
    const order = await prisma.order.create({
      data: {
        userId,
        totalPrice: amount,
        country: shippingInfo.country || "India",
        state: shippingInfo.state || "",
        pincode: shippingInfo.pincode || "",
        addressLine: shippingInfo.addressLine || "",
        status: "PENDING",
        items: {
          create: cartItems.map((item: any) => ({
            productId: item.id,
            quantity: item.qty,
            price: item.price
          }))
        },
        payments: {
          create: {
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature,
            amount: amount,
            status: "COMPLETED"
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      orderId: order.id
    });
  }
);
