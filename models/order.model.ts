import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    // Order Code
    order_code: {
      type: String,
      required: true,
      unique: true
    },
    
    // User
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users',
      required: true
    },
    
    // Order Items
    items: [{
      product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      product_title: {
        type: String,
        required: true
      },
      product_sku: {
        type: String,
        required: true
      },
      product_thumbnail: String,
      quantity: {
        type: Number,
        required: true,
        min: 1
      },
      price: {
        type: Number,
        required: true
      },
      discount_percentage: {
        type: Number,
        default: 0
      },
      subtotal: {
        type: Number,
        required: true
      }
    }],
    
    // Pricing
    subtotal: {
      type: Number,
      required: true
    },
    discount_amount: {
      type: Number,
      default: 0
    },
    shipping_fee: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    },
    
    // Shipping Information
    shipping_address: {
      full_name: {
        type: String,
        required: true
      },
      phone: {
        type: String,
        required: true
      },
      email: String,
      address_line: {
        type: String,
        required: true
      },
      ward: String,
      district: String,
      province: {
        type: String,
        required: true
      },
      postal_code: String
    },
    
    // Payment Information
    payment_method: {
      type: String,
      enum: ['cod', 'vnpay', 'momo', 'zalopay'],
      required: true
    },
    payment_status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    payment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
      default: null
    },
    
    // Order Status
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'cancelled', 'refunded'],
      default: 'pending'
    },
    status_history: [{
      status: {
        type: String,
        required: true
      },
      note: String,
      changed_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users'
      },
      changed_at: {
        type: Date,
        default: Date.now
      }
    }],
    
    // Tracking
    tracking_number: String,
    estimated_delivery: Date,
    delivered_at: Date,
    
    // Voucher
    voucher_code: String,
    voucher_discount: {
      type: Number,
      default: 0
    },
    
    // Notes
    customer_note: String,
    admin_note: String,
    cancellation_reason: String,
    
    // Stock Management
    stock_export_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StockExport',
      default: null
    },
    stock_reserved: {
      type: Boolean,
      default: false
    },
    stock_released: {
      type: Boolean,
      default: false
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
// Note: order_code already has unique: true in schema, no need to add index again
schema.index({ user_id: 1, createdAt: -1 });
schema.index({ status: 1, createdAt: -1 });
schema.index({ payment_status: 1 });
schema.index({ createdAt: -1 });

const Order = mongoose.model('Order', schema, "orders");

export default Order;
