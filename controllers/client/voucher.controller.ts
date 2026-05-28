import { Request, Response } from "express";
import Voucher from "../../models/voucher.model";

export const voucherController = {
  // Get available vouchers for clients
  getAvailableVouchers: async (req: Request, res: Response) => {
    try {
      const now = new Date();
      
      // Find active vouchers that are currently valid
      const vouchers = await Voucher.find({
        status: "active",
        deleted: false,
        start_date: { $lte: now },
        end_date: { $gte: now },
        $expr: {
          $or: [
            { $eq: ["$usage_limit", 0] }, // 0 means unlimited
            { $lt: ["$used_count", "$usage_limit"] }
          ]
        }
      }).select("code discount_type discount_value min_order_value max_discount start_date end_date description usage_limit used_count").sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        data: vouchers
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};
