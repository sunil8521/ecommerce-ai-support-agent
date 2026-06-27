import { Router } from "express";
import { isAuthenticated } from "../middleware/auth.js";
import { createOrder, verifyPayment } from "../controllers/payment.js";

const router: Router = Router();

// ─── Create Razorpay Order ───────────────────────────────────────────────
router.post("/create-order", isAuthenticated, createOrder);

// ─── Verify Payment and Save DB ──────────────────────────────────────────
router.post("/verify", isAuthenticated, verifyPayment);

export default router;
