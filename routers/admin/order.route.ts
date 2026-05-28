import express from "express";
import { adminOrderController } from "../../controllers/admin/order.controller";
import { verifyToken as authMiddleware } from "../../middlewares/auth.middleware";
import { requirePermission as permissionMiddleware } from "../../middlewares/permission.middleware";

const router = express.Router();

// All routes require authentication and admin permissions
router.use(authMiddleware);

// Get order statistics
router.get("/statistics", permissionMiddleware("orders_view"), adminOrderController.getOrderStatistics);

// Get revenue chart data
router.get("/revenue/chart", permissionMiddleware("orders_view"), adminOrderController.getRevenueChart);

// Export orders
router.get("/export", permissionMiddleware("orders_view"), adminOrderController.exportOrders);

// Get all orders
router.get("/", permissionMiddleware("orders_view"), adminOrderController.getAllOrders);

// Get order by ID
router.get("/:id", permissionMiddleware("orders_view"), adminOrderController.getOrderById);

// Update order status
router.put("/:id/status", permissionMiddleware("orders_edit"), adminOrderController.updateOrderStatus);

// Update tracking info
router.put("/:id/tracking", permissionMiddleware("orders_edit"), adminOrderController.updateTracking);

// Add admin note
router.put("/:id/note", permissionMiddleware("orders_edit"), adminOrderController.addAdminNote);

export default router;
