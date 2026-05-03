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
    
    // Content
    description: {
      type: String,
      comment: "Mô tả ngắn / excerpt"
    },
    content: {
      type: String,
      required: true,
      comment: "Nội dung bài viết (HTML)"
    },
    
    // Media
    thumbnail: String,
    images: [String],
    
    // Category (optional - stored as string or ObjectId without ref)
    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    
    // Author
    author_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users',
      required: true
    },
    
    // SEO
    meta_title: String,
    meta_description: String,
    meta_keywords: [String],
    
    // Metadata
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft'
    },
    featured: {
      type: Boolean,
      default: false,
      comment: "Bài viết nổi bật"
    },
    position: {
      type: Number,
      default: 0
    },
    tags: [String],
    
    // Publishing
    published_at: {
      type: Date,
      default: null
    },
    
    // Analytics
    view_count: {
      type: Number,
      default: 0
    },
    like_count: {
      type: Number,
      default: 0
    },
    comment_count: {
      type: Number,
      default: 0
    },
    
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
// Note: slug already has unique index, no need to add again
schema.index({ category_id: 1 });
schema.index({ author_id: 1 });
schema.index({ status: 1 });
schema.index({ featured: 1 });
schema.index({ deleted: 1 });
schema.index({ published_at: -1 });
schema.index({ view_count: -1 });
schema.index({ tags: 1 });

// Text search index
schema.index({ title: 'text', description: 'text', content: 'text' });

const Article = mongoose.model('Article', schema, "articles");

export default Article;
