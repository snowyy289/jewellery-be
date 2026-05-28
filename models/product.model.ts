import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    // Core Fields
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
    price: {
      type: Number,
      required: true
    },
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    sold: {
      type: Number,
      default: 0
    },
    sku: {
      type: String,
      required: true,
      unique: true
    },
    
    // References
    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },
    brand_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      required: true
    },
    
    // Media
    thumbnail: String,
    images: [String],
    
    // Metadata
    featured: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    position: Number,
    tags: [String],
    
    // Audit Fields
    createBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
    updateBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
    
    // Soft Delete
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
    timestamps: true
  }
);

// Indexes for performance
// Note: slug and sku already have unique indexes, no need to add again
schema.index({ category_id: 1 });
schema.index({ status: 1 });
schema.index({ featured: 1 });
schema.index({ deleted: 1 });
schema.index({ position: 1 });

const Product = mongoose.model('Product', schema, "products");

export default Product;
