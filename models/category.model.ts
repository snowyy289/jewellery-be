import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    title: String,
    slug: {
      type: String,
      unique: true
    },
    parent_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null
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

const Category = mongoose.model('Category', schema, "categories");

export default Category;
