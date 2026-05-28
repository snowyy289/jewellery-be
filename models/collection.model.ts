import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    slug: {
      type: String,
      required: true,
      unique: true
    },
    description: String,
    thumbnail: String,     // Small image for list
    cover_image: String,   // Large hero image for detail page
    products: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    }],
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    position: Number,
    featured: {
      type: Boolean,
      default: false
    },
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

schema.index({ status: 1 });
schema.index({ deleted: 1 });

const Collection = mongoose.model('Collection', schema, "collections");

export default Collection;
