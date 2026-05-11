import { Request, Response } from "express";
import { paymentService } from "../../services/client/payment.service";
import Payment from "../../models/payment.model";

export const adminPaymentController = {
  /**
   * Get all payments with filters
   * GET /admin/payments
   */
  getAllPayments: async (req: Request, res: Response) => {
    try {
      const {
        page = 1,
        limit = 20,
        payment_method,
        payment_status,
        search,
        from_date,
        to_date
      } = req.query;

      const skip = (Number(page) - 1) * Number(limit);

      // Build query
      const query: any = { deleted: false };

      if (payment_method) {
        query.payment_method = payment_method;
      }

      if (payment_status) {
        query.payment_status = payment_status;
      }

      if (search) {
        query.$or = [
          { order_code: { $regex: search, $options: 'i' } },
          { transaction_id: { $regex: search, $options: 'i' } },
          { gateway_transaction_id: { $regex: search, $options: 'i' } }
        ];
      }

      if (from_date || to_date) {
        query.createdAt = {};
        if (from_date) {
          query.createdAt.$gte = new Date(from_date as string);
        }
        if (to_date) {
          query.createdAt.$lte = new Date(to_date as string);
        }
      }

      // Get payments
      const payments = await Payment.find(query)
        .populate('order_id')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await Payment.countDocuments(query);

      res.status(200).json({
        code: 200,
        message: 'Get payments successfully',
        data: payments,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error: any) {
      console.error('Get payments error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to get payments'
      });
    }
  },

  /**
   * Get payment by ID
   * GET /admin/payments/:id
   */
  getPaymentById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const payment = await Payment.findById(id).populate('order_id');

      if (!payment) {
        return res.status(404).json({
          code: 404,
          message: 'Payment not found'
        });
      }

      res.status(200).json({
        code: 200,
        message: 'Get payment successfully',
        data: payment
      });
    } catch (error: any) {
      console.error('Get payment error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to get payment'
      });
    }
  },

  /**
   * Confirm COD payment
   * POST /admin/payments/:id/confirm-cod
   */
  confirmCODPayment: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const adminId = (req as any).account._id;

      const payment = await Payment.findById(id);

      if (!payment) {
        return res.status(404).json({
          code: 404,
          message: 'Payment not found'
        });
      }

      if (payment.payment_method !== 'cod') {
        return res.status(400).json({
          code: 400,
          message: 'Only COD payments can be confirmed manually'
        });
      }

      if (payment.payment_status !== 'pending') {
        return res.status(400).json({
          code: 400,
          message: 'Payment is not pending'
        });
      }

      const confirmedPayment = await paymentService.confirmCODPayment(
        payment.order_id.toString(),
        adminId
      );

      res.status(200).json({
        code: 200,
        message: 'COD payment confirmed successfully',
        data: confirmedPayment
      });
    } catch (error: any) {
      console.error('Confirm COD payment error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to confirm COD payment'
      });
    }
  },

  /**
   * Get payment statistics
   * GET /admin/payments/statistics
   */
  getPaymentStatistics: async (req: Request, res: Response) => {
    try {
      const { from_date, to_date } = req.query;

      const matchQuery: any = { deleted: false };

      if (from_date || to_date) {
        matchQuery.createdAt = {};
        if (from_date) {
          matchQuery.createdAt.$gte = new Date(from_date as string);
        }
        if (to_date) {
          matchQuery.createdAt.$lte = new Date(to_date as string);
        }
      }

      const stats = await Payment.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            total_payments: { $sum: 1 },
            total_amount: { $sum: '$amount' },
            
            // By status
            pending_count: {
              $sum: { $cond: [{ $eq: ['$payment_status', 'pending'] }, 1, 0] }
            },
            pending_amount: {
              $sum: { $cond: [{ $eq: ['$payment_status', 'pending'] }, '$amount', 0] }
            },
            success_count: {
              $sum: { $cond: [{ $eq: ['$payment_status', 'success'] }, 1, 0] }
            },
            success_amount: {
              $sum: { $cond: [{ $eq: ['$payment_status', 'success'] }, '$amount', 0] }
            },
            failed_count: {
              $sum: { $cond: [{ $eq: ['$payment_status', 'failed'] }, 1, 0] }
            },
            failed_amount: {
              $sum: { $cond: [{ $eq: ['$payment_status', 'failed'] }, '$amount', 0] }
            },
            
            // By method
            cod_count: {
              $sum: { $cond: [{ $eq: ['$payment_method', 'cod'] }, 1, 0] }
            },
            cod_amount: {
              $sum: { $cond: [{ $eq: ['$payment_method', 'cod'] }, '$amount', 0] }
            },
            vnpay_count: {
              $sum: { $cond: [{ $eq: ['$payment_method', 'vnpay'] }, 1, 0] }
            },
            vnpay_amount: {
              $sum: { $cond: [{ $eq: ['$payment_method', 'vnpay'] }, '$amount', 0] }
            },
            momo_count: {
              $sum: { $cond: [{ $eq: ['$payment_method', 'momo'] }, 1, 0] }
            },
            momo_amount: {
              $sum: { $cond: [{ $eq: ['$payment_method', 'momo'] }, '$amount', 0] }
            },
            zalopay_count: {
              $sum: { $cond: [{ $eq: ['$payment_method', 'zalopay'] }, 1, 0] }
            },
            zalopay_amount: {
              $sum: { $cond: [{ $eq: ['$payment_method', 'zalopay'] }, '$amount', 0] }
            }
          }
        }
      ]);

      const result = stats[0] || {
        total_payments: 0,
        total_amount: 0,
        pending_count: 0,
        pending_amount: 0,
        success_count: 0,
        success_amount: 0,
        failed_count: 0,
        failed_amount: 0,
        cod_count: 0,
        cod_amount: 0,
        vnpay_count: 0,
        vnpay_amount: 0,
        momo_count: 0,
        momo_amount: 0,
        zalopay_count: 0,
        zalopay_amount: 0
      };

      res.status(200).json({
        code: 200,
        message: 'Get payment statistics successfully',
        data: result
      });
    } catch (error: any) {
      console.error('Get payment statistics error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to get payment statistics'
      });
    }
  },

  /**
   * Export payments to CSV
   * GET /admin/payments/export
   */
  exportPayments: async (req: Request, res: Response) => {
    try {
      const {
        payment_method,
        payment_status,
        from_date,
        to_date
      } = req.query;

      // Build query
      const query: any = { deleted: false };

      if (payment_method) {
        query.payment_method = payment_method;
      }

      if (payment_status) {
        query.payment_status = payment_status;
      }

      if (from_date || to_date) {
        query.createdAt = {};
        if (from_date) {
          query.createdAt.$gte = new Date(from_date as string);
        }
        if (to_date) {
          query.createdAt.$lte = new Date(to_date as string);
        }
      }

      const payments = await Payment.find(query)
        .populate('order_id')
        .sort({ createdAt: -1 });

      // Create CSV
      const csvHeader = 'Order Code,Transaction ID,Payment Method,Payment Status,Amount,Created At,Paid At\n';
      const csvRows = payments.map(payment => {
        return [
          payment.order_code,
          payment.transaction_id || '',
          payment.payment_method,
          payment.payment_status,
          payment.amount,
          new Date(payment.createdAt).toISOString(),
          payment.paid_at ? new Date(payment.paid_at).toISOString() : ''
        ].join(',');
      }).join('\n');

      const csv = csvHeader + csvRows;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=payments-${Date.now()}.csv`);
      res.status(200).send(csv);
    } catch (error: any) {
      console.error('Export payments error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to export payments'
      });
    }
  }
};
