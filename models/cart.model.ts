import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    // User or Session
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users',
      default: null
    },
    session_id: {
      type: String,
      required: true
    },
    
    // Cart Items
    items: [{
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
      price: {
        type: Number,
        required: true
      },
      discount_percentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
      },
      selected: {
        type: Boolean,
        default: true
      }
    }],
    
    // Pricing
    subtotal: {
      type: Number,
      default: 0
    },
    discount_amount: {
      type: Number,
      default: 0
    },
    voucher_code: {
      type: String,
      default: null
    },
    total: {
      type: Number,
      default: 0
    },
    
    // Expiration
    expires_at: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    },
    
    // Merge flag
    merged: {
      type: Boolean,
      default: false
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
schema.index({ user_id: 1 });
schema.index({ session_id: 1 });
schema.index({ expires_at: 1 }, { expireAfterSeconds: 0 }); // TTL index for auto-cleanup
schema.index({ "items.product_id": 1 });

const Cart = mongoose.model('Cart', schema, "carts");

export default Cart;
