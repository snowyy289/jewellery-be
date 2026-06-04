import { Request, Response } from "express";
import { orderService } from "../../services/client/order.service";

export const orderController = {
  // Create order (checkout)
  checkout: async (req: Request, res: Response) => {
    try {
      const { shipping_address, payment_method, customer_note } = req.body;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      const order = await orderService.createOrderFromCart(
        userId,
        shipping_address,
        payment_method,
        customer_note
      );

      res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: order
      });
    } catch (error: any) {
      console.error('[BE ORDER CHECKOUT ERROR]:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get user orders
  getUserOrders: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      const result = await orderService.getUserOrders(userId, page, limit);

      res.status(200).json({
        success: true,
        data: result.orders,
        pagination: result.pagination
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get order details
  getOrderDetails: async (req: Request, res: Response) => {
    try {
      const { order_code } = req.params;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      const orderCode = Array.isArray(order_code) ? order_code[0] : order_code;
      const order = await orderService.getOrderByCode(orderCode, userId);

      res.status(200).json({
        success: true,
        data: order
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  },

  // Cancel order
  cancelOrder: async (req: Request, res: Response) => {
    try {
      const { order_code } = req.params;
      const { reason } = req.body;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      // Get order first to get ID
      const orderCode = Array.isArray(order_code) ? order_code[0] : order_code;
      const existingOrder = await orderService.getOrderByCode(orderCode, userId);
      
      const order = await orderService.cancelOrder(
        existingOrder._id.toString(),
        userId,
        reason
      );

      res.status(200).json({
        success: true,
        message: 'Order cancelled successfully',
        data: order
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Track order (public - no auth required, just order code)
  trackOrder: async (req: Request, res: Response) => {
    try {
      const { order_code } = req.params;

      const orderCode = Array.isArray(order_code) ? order_code[0] : order_code;
      const order = await orderService.getOrderByCode(orderCode);

      // Return limited info for tracking
      const trackingInfo = {
        order_code: order.order_code,
        status: order.status,
        status_history: order.status_history,
        tracking_number: order.tracking_number,
        estimated_delivery: order.estimated_delivery,
        delivered_at: order.delivered_at,
        createdAt: order.createdAt
      };

      res.status(200).json({
        success: true,
        data: trackingInfo
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  },

  // Request order return
  requestReturn: async (req: Request, res: Response) => {
    try {
      const { order_code } = req.params;
      const { reason } = req.body;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      // Get order first to get ID
      const orderCode = Array.isArray(order_code) ? order_code[0] : order_code;
      const existingOrder = await orderService.getOrderByCode(orderCode, userId);
      
      const order = await orderService.requestReturnOrder(
        existingOrder._id.toString(),
        userId,
        reason
      );

      res.status(200).json({
        success: true,
        message: 'Return requested successfully',
        data: order
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
};
