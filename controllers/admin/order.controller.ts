import { Request, Response } from "express";
import { orderService } from "../../services/client/order.service";
import Order from "../../models/order.model";

export const adminOrderController = {
  /**
   * Get all orders with filters
   * GET /admin/orders
   */
  getAllOrders: async (req: Request, res: Response) => {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        payment_status,
        payment_method,
        search,
        from_date,
        to_date
      } = req.query;

      const skip = (Number(page) - 1) * Number(limit);

      // Build query
      const query: any = { deleted: false };

      if (status) {
        query.status = status;
      }

      if (payment_status) {
        query.payment_status = payment_status;
      }

      if (payment_method) {
        query.payment_method = payment_method;
      }

      if (search) {
        query.$or = [
          { order_code: { $regex: search, $options: 'i' } },
          { 'shipping_address.full_name': { $regex: search, $options: 'i' } },
          { 'shipping_address.phone': { $regex: search, $options: 'i' } }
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

      // Get orders
      const orders = await Order.find(query)
        .populate('user_id', 'fullName email phone')
        .populate('items.product_id')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await Order.countDocuments(query);

      res.status(200).json({
        code: 200,
        message: 'Get orders successfully',
        data: orders,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error: any) {
      console.error('Get orders error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to get orders'
      });
    }
  },

  /**
   * Get order by ID
   * GET /admin/orders/:id
   */
  getOrderById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const order = await Order.findById(id)
        .populate('user_id', 'fullName email phone')
        .populate('items.product_id');

      if (!order) {
        return res.status(404).json({
          code: 404,
          message: 'Order not found'
        });
      }

      res.status(200).json({
        code: 200,
        message: 'Get order successfully',
        data: order
      });
    } catch (error: any) {
      console.error('Get order error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to get order'
      });
    }
  },

  /**
   * Update order status
   * PUT /admin/orders/:id/status
   */
  updateOrderStatus: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status, note } = req.body;
      const adminId = (req as any).account._id;

      const updatedOrder = await orderService.updateOrderStatus(
        Array.isArray(id) ? id[0] : id,
        status,
        note || '',
        adminId
      );

      res.status(200).json({
        code: 200,
        message: 'Order status updated successfully',
        data: updatedOrder
      });
    } catch (error: any) {
      console.error('Update order status error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to update order status'
      });
    }
  },

  /**
   * Update tracking info
   * PUT /admin/orders/:id/tracking
   */
  updateTracking: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { tracking_number, estimated_delivery } = req.body;
      const adminId = (req as any).account._id;

      const order = await Order.findById(id);

      if (!order) {
        return res.status(404).json({
          code: 404,
          message: 'Order not found'
        });
      }

      order.tracking_number = tracking_number;
      if (estimated_delivery) {
        order.estimated_delivery = new Date(estimated_delivery);
      }
      order.updateBy = adminId;
      await order.save();

      res.status(200).json({
        code: 200,
        message: 'Tracking info updated successfully',
        data: order
      });
    } catch (error: any) {
      console.error('Update tracking error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to update tracking info'
      });
    }
  },

  /**
   * Add admin note
   * PUT /admin/orders/:id/note
   */
  addAdminNote: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { admin_note } = req.body;
      const adminId = (req as any).account._id;

      const order = await Order.findById(id);

      if (!order) {
        return res.status(404).json({
          code: 404,
          message: 'Order not found'
        });
      }

      order.admin_note = admin_note;
      order.updateBy = adminId;
      await order.save();

      res.status(200).json({
        code: 200,
        message: 'Admin note added successfully',
        data: order
      });
    } catch (error: any) {
      console.error('Add admin note error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to add admin note'
      });
    }
  },

  /**
   * Get order statistics
   * GET /admin/orders/statistics
   */
  getOrderStatistics: async (req: Request, res: Response) => {
    try {
      const { from_date, to_date } = req.query;

      let startDate: Date | undefined;
      let endDate: Date | undefined;

      if (from_date) {
        startDate = new Date(from_date as string);
      }
      if (to_date) {
        endDate = new Date(to_date as string);
      }

      const stats = await orderService.getOrderStatistics(startDate, endDate);

      res.status(200).json({
        code: 200,
        message: 'Get order statistics successfully',
        data: stats
      });
    } catch (error: any) {
      console.error('Get order statistics error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to get order statistics'
      });
    }
  },

  /**
   * Export orders to CSV
   * GET /admin/orders/export
   */
  exportOrders: async (req: Request, res: Response) => {
    try {
      const {
        status,
        payment_status,
        from_date,
        to_date
      } = req.query;

      // Build query
      const query: any = { deleted: false };

      if (status) {
        query.status = status;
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

      const orders = await Order.find(query)
        .populate('user_id', 'fullName email phone')
        .sort({ createdAt: -1 });

      // Create CSV
      const csvHeader = 'Order Code,Customer Name,Phone,Status,Payment Status,Payment Method,Total,Created At\n';
      const csvRows = orders.map(order => {
        return [
          order.order_code,
          order.shipping_address?.full_name || '',
          order.shipping_address?.phone || '',
          order.status,
          order.payment_status,
          order.payment_method,
          order.total,
          new Date(order.createdAt).toISOString()
        ].join(',');
      }).join('\n');

      const csv = csvHeader + csvRows;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=orders-${Date.now()}.csv`);
      res.status(200).send(csv);
    } catch (error: any) {
      console.error('Export orders error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to export orders'
      });
    }
  },

  /**
   * Get revenue chart data
   * GET /admin/orders/revenue/chart
   */
  getRevenueChart: async (req: Request, res: Response) => {
    try {
      const { from_date, to_date, group_by } = req.query;

      let startDate: Date | undefined;
      let endDate: Date | undefined;

      if (from_date) {
        startDate = new Date(from_date as string);
      } else {
        // Default to last 30 days
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);
      }
      
      if (to_date) {
        endDate = new Date(to_date as string);
      } else {
        endDate = new Date();
      }

      const groupBy = (group_by as 'day' | 'month' | 'year') || 'day';

      const data = await orderService.getRevenueChartData(startDate, endDate, groupBy);

      res.status(200).json({
        code: 200,
        message: 'Get revenue chart data successfully',
        data
      });
    } catch (error: any) {
      console.error('Get revenue chart data error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to get revenue chart data'
      });
    }
  }
};
