import mongoose, { Schema, Document } from "mongoose";

export interface IPayment extends Document {
  order_id: mongoose.Types.ObjectId;
  order_code: string;
  payment_method: 'cod' | 'vnpay' | 'momo' | 'zalopay';
  payment_status: 'pending' | 'processing' | 'success' | 'failed' | 'refunded' | 'cancelled';
  amount: number;
  currency: string;
  
  // Payment gateway transaction info
  transaction_id?: string;
  gateway_transaction_id?: string;
  gateway_response?: any;
  
  // Payment URLs
  payment_url?: string;
  return_url?: string;
  cancel_url?: string;
  
  // Signature verification
  signature?: string;
  signature_verified: boolean;
  
  // Refund info
  refund_amount?: number;
  refund_reason?: string;
  refunded_at?: Date;
  refund_transaction_id?: string;
  
  // Timestamps
  paid_at?: Date;
  expired_at?: Date;
  
  // Metadata
  metadata?: any;
  error_message?: string;
  
  // Audit fields
  deleted: boolean;
  createBy?: mongoose.Types.ObjectId;
  updateBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    order_id: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true
    },
    order_code: {
      type: String,
      required: true,
      index: true
    },
    payment_method: {
      type: String,
      enum: ['cod', 'vnpay', 'momo', 'zalopay'],
      required: true
    },
    payment_status: {
      type: String,
      enum: ['pending', 'processing', 'success', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
      index: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      default: 'VND'
    },
    transaction_id: {
      type: String,
      sparse: true
    },
    gateway_transaction_id: {
      type: String,
      index: true
    },
    gateway_response: {
      type: Schema.Types.Mixed
    },
    payment_url: String,
    return_url: String,
    cancel_url: String,
    signature: String,
    signature_verified: {
      type: Boolean,
      default: false
    },
    refund_amount: {
      type: Number,
      min: 0
    },
    refund_reason: String,
    refunded_at: Date,
    refund_transaction_id: String,
    paid_at: Date,
    expired_at: Date,
    metadata: Schema.Types.Mixed,
    error_message: String,
    deleted: {
      type: Boolean,
      default: false
    },
    createBy: {
      type: Schema.Types.ObjectId,
      ref: "User"
    },
    updateBy: {
      type: Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
);

// Indexes for performance
// Note: transaction_id already has unique: true in schema
paymentSchema.index({ order_id: 1, payment_status: 1 });
paymentSchema.index({ createdAt: -1 });

const Payment = mongoose.model<IPayment>("Payment", paymentSchema);

export default Payment;
