import mongoose from "mongoose";

const stockImportItemSchema = new mongoose.Schema({
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  import_price: {
    type: Number,
    required: true,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

const schema = new mongoose.Schema(
  {
    // Core Fields
    import_code: {
      type: String,
      required: true,
      unique: true
    },
    supplier_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true
    },
    import_date: {
      type: Date,
      required: true,
      default: Date.now
    },
    
    // Status
    status: {
      type: String,
      enum: ['draft', 'confirmed', 'cancelled'],
      default: 'draft'
    },
    
    // Items
    items: [stockImportItemSchema],
    
    // Totals
    total_quantity: {
      type: Number,
      required: true,
      default: 0
    },
    total_amount: {
      type: Number,
      required: true,
      default: 0
    },
    
    // Notes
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
    confirmedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
    confirmedAt: Date,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
    cancelledAt: Date,
    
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
// Note: import_code already has unique index, no need to add again
schema.index({ supplier_id: 1 });
schema.index({ status: 1 });
schema.index({ import_date: -1 });
schema.index({ deleted: 1 });

const StockImport = mongoose.model('StockImport', schema, "stock_imports");

export default StockImport;
