import mongoose from "mongoose";

const voucherSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    discount_type: {
      type: String,
      enum: ["percent", "fixed"],
      required: true
    },
    discount_value: {
      type: Number,
      required: true,
      min: 0
    },
    min_order_value: {
      type: Number,
      default: 0,
      min: 0
    },
    max_discount: {
      type: Number,
      default: null, // Only applicable if discount_type === "percent"
      min: 0
    },
    start_date: {
      type: Date,
      required: true
    },
    end_date: {
      type: Date,
      required: true
    },
    usage_limit: {
      type: Number,
      default: 0 // 0 means unlimited
    },
    used_count: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },
    description: {
      type: String,
      default: ""
    },
    applicable_category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null
    },
    deleted: {
      type: Boolean,
      default: false
    },
    deletedAt: Date,
    createBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users'
    },
    updateBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users'
    }
  },
  {
    timestamps: true
  }
);

const Voucher = mongoose.model("Voucher", voucherSchema, "vouchers");

export default Voucher;
