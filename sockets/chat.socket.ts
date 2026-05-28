import { Server, Socket } from "socket.io";
import Conversation from "../models/conversation.model";
import Message from "../models/message.model";

export const chatSocket = (io: Server) => {
  io.on("connection", (socket: Socket) => {
    console.log("New socket connection:", socket.id);

    // Client/Guest joins their own personal room using session_id
    socket.on("join_chat", async ({ session_id }: { session_id: string }) => {
      socket.join(session_id);
      
      // Find or create conversation
      let conversation = await Conversation.findOne({ session_id });
      if (!conversation) {
        conversation = await Conversation.create({ session_id });
        // Notify admins about new conversation
        io.to("admin_room").emit("new_conversation", conversation);
      } else {
        // Send history to the connected client
        const history = await Message.find({ conversation_id: conversation._id }).sort({ createdAt: 1 });
        socket.emit("chat_history", history);
      }
    });

    // Admin joins the global admin room to receive all messages
    socket.on("join_admin", () => {
      socket.join("admin_room");
      console.log("Admin joined admin_room:", socket.id);
    });

    // Handle sending message
    socket.on("send_message", async (data: { session_id: string; text: string; sender_type: 'client' | 'admin' }) => {
      try {
        const { session_id, text, sender_type } = data;
        
        let conversation = await Conversation.findOne({ session_id });
        if (!conversation) {
          conversation = await Conversation.create({ session_id });
          io.to("admin_room").emit("new_conversation", conversation);
        }

        // Create message
        const message = await Message.create({
          conversation_id: conversation._id,
          sender_type,
          text
        });

        // Update conversation last message & unread count
        conversation.last_message = text;
        if (sender_type === 'client') {
          conversation.unread_admin += 1;
        } else {
          conversation.unread_client += 1;
        }
        await conversation.save();

        // Broadcast message
        io.to(session_id).emit("receive_message", message);
        io.to("admin_room").emit("receive_message", { ...message.toObject(), session_id });
        io.to("admin_room").emit("conversation_updated", conversation);

        // Auto-reply logic: send if this is the first unread message from client
        if (sender_type === 'client' && conversation.unread_admin === 1) {
            console.log("Scheduling auto-reply for session:", session_id);
            setTimeout(async () => {
              try {
                // Double check to prevent multiple auto-replies if admin just read it
                const checkConv = await Conversation.findById(conversation._id);
                if (!checkConv || checkConv.unread_admin === 0) return;

                console.log("Sending auto-reply to:", session_id);
                const autoReplyText = "Cảm ơn bạn đã liên hệ Jewelry Eco. Nhân viên tư vấn sẽ phản hồi bạn trong ít phút nữa nhé!";
                const autoMsg = await Message.create({
                  conversation_id: conversation._id,
                  sender_type: 'admin',
                  text: autoReplyText
                });

                checkConv.last_message = autoReplyText;
                checkConv.unread_client += 1;
                await checkConv.save();

                io.to(session_id).emit("receive_message", autoMsg);
                io.to("admin_room").emit("receive_message", { ...autoMsg.toObject(), session_id });
                io.to("admin_room").emit("conversation_updated", checkConv);
              } catch (err) {
                console.error("Auto-reply error:", err);
              }
            }, 1000);
        }

      } catch (error) {
        console.error("Error sending message via socket:", error);
      }
    });

    socket.on("mark_read", async ({ session_id, reader }: { session_id: string, reader: 'admin' | 'client' }) => {
      const conversation = await Conversation.findOne({ session_id });
      if (conversation) {
        if (reader === 'admin') {
          conversation.unread_admin = 0;
          await Message.updateMany({ conversation_id: conversation._id, sender_type: 'client' }, { is_read: true });
        } else {
          conversation.unread_client = 0;
          await Message.updateMany({ conversation_id: conversation._id, sender_type: 'admin' }, { is_read: true });
        }
        await conversation.save();
        io.to("admin_room").emit("conversation_updated", conversation);
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });
};
