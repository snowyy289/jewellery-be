import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    fullName: String,
    email: String,
    phone: String,
    avatar: String,
    password: String,
    status: String,
    createBy: String,
    updateBy: String,
    role_id: String,
    deleted: {
      type: Boolean,
      default: false
    },
    deletedBy: String,
    deletedAt: Date
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('Users', schema,'users');

export default User;