import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    // Core Fields
    title: {
      type: String,
      required: true
    },
    image: {
      type: String,
      required: true
    },
    
    // Display Settings
    position: {
      type: String,
      enum: ['home-slider', 'home-top', 'home-middle', 'home-bottom', 'sidebar'],
      default: 'home-slider',
      comment: "Vị trí hiển thị banner"
    },
    order: {
      type: Number,
      default: 0,
      comment: "Thứ tự hiển thị (số nhỏ hiển thị trước)"
    },
    
    // Content
    description: String,
    
    // Metadata
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    start_date: {
      type: Date,
      default: null,
      comment: "Ngày bắt đầu hiển thị (null = hiển thị ngay)"
    },
    end_date: {
      type: Date,
      default: null,
      comment: "Ngày kết thúc hiển thị (null = không giới hạn)"
    },
    
    // Analytics
    view_count: {
      type: Number,
      default: 0
    },
    click_count: {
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
schema.index({ position: 1, order: 1 });
schema.index({ status: 1 });
schema.index({ deleted: 1 });
schema.index({ start_date: 1, end_date: 1 });

// Virtual field to check if banner is currently active
schema.virtual('is_active').get(function() {
  if (this.status !== 'active') return false;
  
  const now = new Date();
  
  // Check start_date
  if (this.start_date && this.start_date > now) return false;
  
  // Check end_date
  if (this.end_date && this.end_date < now) return false;
  
  return true;
});

const Banner = mongoose.model('Banner', schema, "banners");

export default Banner;
