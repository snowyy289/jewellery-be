import express from "express";
import { adminPaymentController } from "../../controllers/admin/payment.controller";
import { verifyToken as authMiddleware } from "../../middlewares/auth.middleware";
import { requirePermission as permissionMiddleware } from "../../middlewares/permission.middleware";

const router = express.Router();

// All routes require authentication and admin permissions
router.use(authMiddleware);

// Get payment statistics
router.get("/statistics", permissionMiddleware("payments_view"), adminPaymentController.getPaymentStatistics);

// Export payments
router.get("/export", permissionMiddleware("payments_view"), adminPaymentController.exportPayments);

// Get all payments
router.get("/", permissionMiddleware("payments_view"), adminPaymentController.getAllPayments);

// Get payment by ID
router.get("/:id", permissionMiddleware("payments_view"), adminPaymentController.getPaymentById);

// Confirm COD payment
router.post("/:id/confirm-cod", permissionMiddleware("payments_edit"), adminPaymentController.confirmCODPayment);

export default router;
