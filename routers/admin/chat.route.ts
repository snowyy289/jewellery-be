import express from "express";
import { chatController } from "../../controllers/admin/chat.controller";
import { verifyToken as authMiddleware } from "../../middlewares/auth.middleware";

const router = express.Router();

router.use(authMiddleware);

router.get("/", chatController.getConversations);
router.get("/:session_id/messages", chatController.getMessages);

export default router;
