import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    title: String,
    slug: {
      type: String,
      unique: true
    },
    description: String,
    thumbnail: String,
    status: String,
    position: Number,
    createBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
    updateBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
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

const Brand = mongoose.model('Brand', schema, "brands");

export default Brand;
