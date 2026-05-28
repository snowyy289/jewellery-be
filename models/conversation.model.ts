import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    session_id: {
      type: String, // Cho khách vãng lai
      index: true
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId, // Cho khách đã đăng nhập
      ref: 'Users',
      default: null
    },
    participant_name: {
      type: String, // Tên tạm thời của khách
      default: 'Khách hàng'
    },
    last_message: {
      type: String,
      default: ''
    },
    unread_admin: {
      type: Number,
      default: 0
    },
    unread_client: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['active', 'resolved'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

const Conversation = mongoose.model('Conversation', schema, "conversations");

export default Conversation;
