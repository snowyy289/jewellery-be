import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    title: String,
    value: {
      type: String,
      unique: true
    },
    description: String,
    group: String,
    createBy: String,
    updateBy: String,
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

const Permission = mongoose.model('Permission', schema, "permissions");

export default Permission;
