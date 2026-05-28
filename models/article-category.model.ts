import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    slug: {
      type: String,
      unique: true
    },
    parent_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ArticleCategory',
      default: null
    },
    description: String,
    thumbnail: String,
    status: {
      type: String,
      default: "active"
    },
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
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
    deletedAt: Date
  },
  {
    timestamps: true,
  }
);

const ArticleCategory = mongoose.model('ArticleCategory', schema, "article-categories");

export default ArticleCategory;
