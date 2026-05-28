import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    conversation_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true
    },
    sender_type: {
      type: String,
      enum: ['client', 'admin'],
      required: true
    },
    sender_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users', // Nếu là admin thì có ID, nếu client là guest thì null
      default: null
    },
    text: {
      type: String,
      required: true
    },
    is_read: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

const Message = mongoose.model('Message', schema, "messages");

export default Message;
