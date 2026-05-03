import mongoose from "mongoose";

const stockExportSchema = new mongoose.Schema(
    {
        export_code: {
            type: String,
            required: true,
            unique: true,
        },
        export_type: {
            type: String,
            enum: ['order', 'return', 'damaged', 'other'],
            required: true,
        },
        order_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            default: null,
        },
        export_date: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ['draft', 'confirmed', 'cancelled'],
            default: 'draft',
        },
        items: [
            {
                product_id: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 1,
                },
                export_price: {
                    type: Number,
                    required: true,
                    min: 0,
                },
                total: {
                    type: Number,
                    required: true,
                    min: 0,
                },
            }
        ],
        total_quantity: {
            type: Number,
            required: true,
            default: 0,
        },
        total_amount: {
            type: Number,
            required: true,
            default: 0,
        },
        notes: {
            type: String,
            default: "",
        },
        createBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
        },
        updateBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
        },
        confirmedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
        },
        confirmedAt: {
            type: Date,
        },
        cancelledBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
        },
        cancelledAt: {
            type: Date,
        },
        deleted: {
            type: Boolean,
            default: false,
        },
        deletedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const StockExport = mongoose.model("StockExport", stockExportSchema, "stock_exports");

export default StockExport;
