import { Request, Response } from "express";
import Order from "../../models/order.model";

const ghnToOrderStatus: Record<string, string> = {
  'ready_to_pick': 'confirmed',
  'picking': 'processing',
  'picked': 'processing',
  'storing': 'processing',
  'delivering': 'shipping',
  'delivered': 'delivered',
  'cancel': 'cancelled',
  'returned': 'refunded'
};

export const shippingController = {
  /**
   * Handle GHN Webhook callback for shipping status updates
   * POST /client/shipping/ghn-webhook
   */
  ghnWebhook: async (req: Request, res: Response) => {
    try {
      const { OrderCode, Status, Time } = req.body;

      if (!OrderCode || !Status) {
        return res.status(400).json({
          success: false,
          message: "OrderCode and Status are required in webhook payload."
        });
      }

      console.log(`[GHNWebhook] Received status update: Order ${OrderCode} -> ${Status}`);

      const order = await Order.findOne({ tracking_number: OrderCode, deleted: false });
      if (!order) {
        return res.status(404).json({
          success: false,
          message: `Order with tracking number ${OrderCode} not found.`
        });
      }

      const newStatus = ghnToOrderStatus[Status];
      if (newStatus && order.status !== newStatus) {
        order.status = newStatus as any;
        
        // Handle delivery completion
        if (newStatus === 'delivered') {
          order.delivered_at = new Date();
          if (order.payment_method === 'cod') {
            order.payment_status = 'paid';
          }
        }

        order.status_history.push({
          status: newStatus,
          note: `Đơn vị vận chuyển cập nhật trạng thái: ${Status}`,
          changed_at: Time ? new Date(Time) : new Date()
        } as any);

        await order.save();
        console.log(`[GHNWebhook] Successfully updated Order ${order.order_code} status to ${newStatus}`);
      }

      return res.status(200).json({
        success: true,
        message: "Webhook processed successfully"
      });
    } catch (error: any) {
      console.error("[GHNWebhook] Error processing webhook:", error);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  /**
   * Manual webhook simulator endpoint for developer/admin testing
   * POST /client/shipping/simulate-webhook
   */
  simulateWebhook: async (req: Request, res: Response) => {
    try {
      const { tracking_number, status } = req.body;

      if (!tracking_number || !status) {
        return res.status(400).json({
          success: false,
          message: "tracking_number and status are required."
        });
      }

      const order = await Order.findOne({ tracking_number, deleted: false });
      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order with tracking number not found."
        });
      }

      order.status = status as any;

      if (status === 'delivered') {
        order.delivered_at = new Date();
        if (order.payment_method === 'cod') {
          order.payment_status = 'paid';
        }
      }

      order.status_history.push({
        status,
        note: `[SimulateWebhook] Trạng thái cập nhật thủ công: ${status}`,
        changed_at: new Date()
      } as any);

      await order.save();

      return res.status(200).json({
        success: true,
        message: `Successfully simulated update of order ${order.order_code} to status ${status}`,
        data: order
      });
    } catch (error: any) {
      console.error("[SimulateWebhook] Error:", error);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};
