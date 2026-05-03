import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    // Core Fields
    name: {
      type: String,
      required: true
    },
    code: {
      type: String,
      required: true,
      unique: true
    },
    
    // Contact Information
    contact_person: String,
    phone: String,
    email: String,
    address: String,
    
    // Business Information
    tax_code: String, // Mã số thuế
    
    // Metadata
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    notes: String,
    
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
// Note: code already has unique index, no need to add again
schema.index({ status: 1 });
schema.index({ deleted: 1 });
schema.index({ name: 'text' }); // Text search

const Supplier = mongoose.model('Supplier', schema, "suppliers");

export default Supplier;
