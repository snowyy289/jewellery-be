import express from "express";
import { voucherController } from "../../controllers/client/voucher.controller";
import { verifyToken as authMiddleware } from "../../middlewares/auth.middleware";

const router = express.Router();

// Get available public vouchers (only for authenticated users as requested by the client)
router.get("/", authMiddleware, voucherController.getAvailableVouchers);

export default router;
