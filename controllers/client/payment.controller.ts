import { Request, Response } from "express";
import { paymentService } from "../../services/client/payment.service";

export const paymentController = {
  /**
   * Create payment for order
   * POST /client/payment/create
   */
  createPayment: async (req: Request, res: Response) => {
    try {
      const { order_id, payment_method } = req.body;
      console.log('[BE CONTROLLER] === Create Payment Request ===');
      console.log('[BE CONTROLLER] Body:', req.body);
      const ipAddr = req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || '127.0.0.1';

      const result = await paymentService.createPayment(order_id, payment_method, ipAddr);

      console.log('[BE CONTROLLER] Create Payment Success, Result:', JSON.stringify(result));
      res.status(200).json({
        code: 200,
        message: 'Payment created successfully',
        data: result
      });
    } catch (error: any) {
      console.error('[BE CONTROLLER] Create payment error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to create payment'
      });
    }
  },

  /**
   * VNPay return URL handler
   * GET /client/payment/vnpay/return
   */
  vnpayReturn: async (req: Request, res: Response) => {
    try {
      const vnpParams = req.query;

      const result = await paymentService.processVNPayCallback(vnpParams);

      // Redirect to order detail page with payment result
      let redirectUrl = '';
      if (result.isSuccess) {
        redirectUrl = `${process.env.FRONTEND_URL}/payment/success?order=${result.payment.order_code}`;
      } else {
        redirectUrl = `${process.env.FRONTEND_URL}/orders/${result.payment.order_code}?payment=failed`;
      }
      res.redirect(redirectUrl);
    } catch (error: any) {
      console.error('VNPay return error:', error);
      const redirectUrl = `${process.env.FRONTEND_URL}/payment/error?message=${encodeURIComponent(error.message)}`;
      res.redirect(redirectUrl);
    }
  },

  /**
   * VNPay IPN (Instant Payment Notification) handler
   * GET /client/payment/vnpay/ipn
   */
  vnpayIPN: async (req: Request, res: Response) => {
    try {
      const vnpParams = req.query;

      const result = await paymentService.processVNPayCallback(vnpParams);

      res.status(200).json({
        RspCode: '00',
        Message: 'success'
      });
    } catch (error: any) {
      console.error('VNPay IPN error:', error);
      res.status(200).json({
        RspCode: '99',
        Message: error.message || 'Failed'
      });
    }
  },

  /**
   * MoMo return URL handler
   * GET /client/payment/momo/return
   */
  momoReturn: async (req: Request, res: Response) => {
    try {
      const momoParams = req.query;

      const result = await paymentService.processMoMoCallback(momoParams);

      // Redirect to order detail page with payment result
      let redirectUrl = '';
      if (result.isSuccess) {
        redirectUrl = `${process.env.FRONTEND_URL}/payment/success?order=${result.payment.order_code}`;
      } else {
        redirectUrl = `${process.env.FRONTEND_URL}/orders/${result.payment.order_code}?payment=failed`;
      }
      res.redirect(redirectUrl);
    } catch (error: any) {
      console.error('MoMo return error:', error);
      const redirectUrl = `${process.env.FRONTEND_URL}/payment/error?message=${encodeURIComponent(error.message)}`;
      res.redirect(redirectUrl);
    }
  },

  /**
   * MoMo IPN (Instant Payment Notification) handler
   * POST /client/payment/momo/notify
   */
  momoNotify: async (req: Request, res: Response) => {
    try {
      const momoParams = req.body;

      const result = await paymentService.processMoMoCallback(momoParams);

      res.status(200).json({
        resultCode: 0,
        message: 'success'
      });
    } catch (error: any) {
      console.error('MoMo notify error:', error);
      res.status(200).json({
        resultCode: 99,
        message: error.message || 'Failed'
      });
    }
  },

  /**
   * ZaloPay callback handler
   * POST /client/payment/zalopay/callback
   */
  zalopayCallback: async (req: Request, res: Response) => {
    try {
      const callbackData = req.body;

      const result = await paymentService.processZaloPayCallback(callbackData);

      res.status(200).json({
        return_code: 1,
        return_message: 'success'
      });
    } catch (error: any) {
      console.error('ZaloPay callback error:', error);
      res.status(200).json({
        return_code: -1,
        return_message: error.message || 'Failed'
      });
    }
  },

  /**
   * ZaloPay return URL handler
   * GET /client/payment/zalopay/return
   */
  zalopayReturn: async (req: Request, res: Response) => {
    try {
      const queryParams = req.query;
      const status = queryParams.status as string;
      const appTransId = queryParams.apptransid as string;

      let orderCode = '';
      if (appTransId) {
        orderCode = appTransId.split('_').slice(1).join('_');
      }

      if (status == '1') {
        await paymentService.processZaloPayReturn(queryParams);
        const redirectUrl = `${process.env.FRONTEND_URL}/payment/success?order=${orderCode}`;
        res.redirect(redirectUrl);
      } else {
        const redirectUrl = `${process.env.FRONTEND_URL}/orders/${orderCode}?payment=failed`;
        res.redirect(redirectUrl);
      }
    } catch (error: any) {
      console.error('ZaloPay return error:', error);
      const redirectUrl = `${process.env.FRONTEND_URL}/payment/error?message=${encodeURIComponent(error.message)}`;
      res.redirect(redirectUrl);
    }
  },

  /**
   * Get payment by order code
   * GET /client/payment/:orderCode
   */
  getPaymentByOrderCode: async (req: Request, res: Response) => {
    try {
      const { orderCode } = req.params;

      const code = Array.isArray(orderCode) ? orderCode[0] : orderCode;
      const payment = await paymentService.getPaymentByOrderCode(code);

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
   * Get payment status
   * GET /client/payment/status/:transactionId
   */
  getPaymentStatus: async (req: Request, res: Response) => {
    try {
      const { transactionId } = req.params;

      const txId = Array.isArray(transactionId) ? transactionId[0] : transactionId;
      const status = await paymentService.getPaymentStatus(txId);

      res.status(200).json({
        code: 200,
        message: 'Get payment status successfully',
        data: status
      });
    } catch (error: any) {
      console.error('Get payment status error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to get payment status'
      });
    }
  }
};
