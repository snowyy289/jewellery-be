import { Request, Response } from "express";
import Conversation from "../../models/conversation.model";
import Message from "../../models/message.model";

export const chatController = {
  // GET /admin/chats
  getConversations: async (req: Request, res: Response) => {
    try {
      const conversations = await Conversation.find()
        .sort({ updatedAt: -1 });

      res.status(200).json({
        code: 200,
        message: "Lấy danh sách chat thành công",
        data: conversations
      });
    } catch (error: any) {
      res.status(500).json({ code: 500, message: error.message });
    }
  },

  // GET /admin/chats/:session_id/messages
  getMessages: async (req: Request, res: Response) => {
    try {
      const { session_id } = req.params;
      const conversation = await Conversation.findOne({ session_id });
      
      if (!conversation) {
        return res.status(404).json({ code: 404, message: "Không tìm thấy cuộc hội thoại" });
      }

      const messages = await Message.find({ conversation_id: conversation._id })
        .sort({ createdAt: 1 });

      // Mark as read by admin
      conversation.unread_admin = 0;
      await conversation.save();
      await Message.updateMany({ conversation_id: conversation._id, sender_type: 'client' }, { is_read: true });

      res.status(200).json({
        code: 200,
        message: "Lấy tin nhắn thành công",
        data: messages
      });
    } catch (error: any) {
      res.status(500).json({ code: 500, message: error.message });
    }
  }
};
