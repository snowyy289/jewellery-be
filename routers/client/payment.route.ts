import express from "express";
import { paymentController } from "../../controllers/client/payment.controller";
import { verifyToken as authMiddleware } from "../../middlewares/auth.middleware";

const router = express.Router();

// Create payment (authenticated)
router.post("/create", authMiddleware, paymentController.createPayment);

// VNPay callbacks (no auth required)
router.get("/vnpay/return", paymentController.vnpayReturn);
router.get("/vnpay/ipn", paymentController.vnpayIPN);

// MoMo callbacks (no auth required)
router.get("/momo/return", paymentController.momoReturn);
router.post("/momo/notify", paymentController.momoNotify);

// ZaloPay callbacks (no auth required)
router.post("/zalopay/callback", paymentController.zalopayCallback);
router.get("/zalopay/return", paymentController.zalopayReturn);

// Get payment info (authenticated)
router.get("/:orderCode", authMiddleware, paymentController.getPaymentByOrderCode);
router.get("/status/:transactionId", authMiddleware, paymentController.getPaymentStatus);

export default router;
