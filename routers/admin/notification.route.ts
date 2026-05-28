import { Router } from "express";
import { adminNotificationController } from "../../controllers/admin/notification.controller";

const router = Router();

router.get("/", adminNotificationController.getNotifications);
router.patch("/read-all", adminNotificationController.markAllAsRead);
router.patch("/:id/read", adminNotificationController.markAsRead);

export default router;
