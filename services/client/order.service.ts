import Order from "../../models/order.model";
import Cart from "../../models/cart.model";
import Product from "../../models/product.model";
import Voucher from "../../models/voucher.model";
import Notification from "../../models/notification.model";
import { cartService } from "./cart.service";

export const orderService = {
  // Generate unique order code
  generateOrderCode: async (): Promise<string> => {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    // Find the last order of today
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));
    
    const lastOrder = await Order.findOne({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    }).sort({ createdAt: -1 });
    
    let sequence = 1;
    if (lastOrder && lastOrder.order_code) {
      const lastSequence = parseInt(lastOrder.order_code.split('-').pop() || '0');
      sequence = lastSequence + 1;
    }
    
    const orderCode = `ORD-${year}${month}${day}-${sequence.toString().padStart(3, '0')}`;
    return orderCode;
  },

  // Calculate shipping fee (simple logic, can be enhanced)
  calculateShippingFee: async (province: string, subtotal: number): Promise<number> => {
    // Free shipping for orders over 500,000 VND
    if (subtotal >= 500000) {
      return 0;
    }
    
    // Basic shipping fee by province
    const majorCities = ['Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng'];
    if (majorCities.includes(province)) {
      return 30000; // 30k VND for major cities
    }
    
    return 50000; // 50k VND for other provinces
  },

  // Create order from cart
  createOrderFromCart: async (
    userId: string,
    shippingAddress: any,
    paymentMethod: string,
    customerNote?: string
  ) => {
    try {
      // Get user's cart
      const cart = await Cart.findOne({ user_id: userId, deleted: false }).populate('items.product_id');
      
      if (!cart || cart.items.length === 0) {
        throw new Error('Cart is empty');
      }

      // Filter only selected items
      const selectedItems = cart.items.filter((item: any) => item.selected !== false);
      if (selectedItems.length === 0) {
        throw new Error('No items selected for checkout');
      }

      // Temporarily swap cart.items with selectedItems so validateStock and calculations only apply to selected items
      cart.items = selectedItems as any;

      // Validate stock availability
      const validation = await cartService.validateStock(cart._id.toString());
      if (!validation.valid) {
        throw new Error(`Some items are out of stock: ${validation.unavailable_items.map(i => i.product_title).join(', ')}`);
      }

      // Prepare order items
      const orderItems = cart.items.map((item: any) => {
        const product = item.product_id;
        const itemPrice = item.price * (1 - item.discount_percentage / 100);
        const subtotal = itemPrice * item.quantity;
        
        return {
          product_id: product._id,
          product_title: product.title,
          product_sku: product.sku,
          product_thumbnail: product.thumbnail,
          quantity: item.quantity,
          price: item.price,
          discount_percentage: item.discount_percentage,
          subtotal: Math.round(subtotal)
        };
      });

      // Calculate totals
      const subtotal = cart.subtotal;
      const discount_amount = cart.discount_amount;
      const shipping_fee = await orderService.calculateShippingFee(shippingAddress.province, subtotal);
      const total = subtotal - discount_amount + shipping_fee;

      // Generate order code
      const order_code = await orderService.generateOrderCode();

      // Create order
      const order = await Order.create({
        order_code,
        user_id: userId,
        items: orderItems,
        subtotal,
        discount_amount,
        shipping_fee,
        total,
        shipping_address: shippingAddress,
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'cod' ? 'pending' : 'pending',
        status: 'pending',
        status_history: [{
          status: 'pending',
          note: 'Order created',
          changed_by: userId,
          changed_at: new Date()
        }],
        voucher_code: cart.voucher_code,
        voucher_discount: cart.discount_amount,
        customer_note: customerNote,
        stock_reserved: false,
        createBy: userId
      });

      // Reserve stock
      await orderService.reserveStock(order._id.toString());

      // Increment voucher used_count if a voucher was applied
      if (cart.voucher_code) {
        await Voucher.updateOne(
          { code: cart.voucher_code },
          { $inc: { used_count: 1 } }
        );
      }

      // Remove only selected items after successful order
      await cartService.removeSelectedItems(cart._id.toString());

      // Create notification for admin
      await Notification.create({
        title: 'Đơn hàng mới',
        message: `Khách hàng ${shippingAddress.full_name} vừa đặt đơn hàng ${order_code} trị giá ${total.toLocaleString('vi-VN')}đ`,
        type: 'order',
        link: `/admin/orders/${order._id}`
      });

      return await Order.findById(order._id).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  },

  // Reserve stock for order
  reserveStock: async (orderId: string) => {
    try {
      const order = await Order.findById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.stock_reserved) {
        return; // Already reserved
      }

      // Update product stock
      for (const item of order.items) {
        const product = await Product.findById(item.product_id);
        if (!product) {
          throw new Error(`Product ${item.product_title} not found`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.product_title}`);
        }

        // Decrease stock
        product.stock -= item.quantity;
        await product.save();
      }

      // Mark as reserved
      order.stock_reserved = true;
      await order.save();
    } catch (error) {
      throw error;
    }
  },

  // Release stock (when order is cancelled)
  releaseStock: async (orderId: string) => {
    try {
      const order = await Order.findById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      if (!order.stock_reserved || order.stock_released) {
        return; // Not reserved or already released
      }

      // Restore product stock
      for (const item of order.items) {
        const product = await Product.findById(item.product_id);
        if (product) {
          product.stock += item.quantity;
          await product.save();
        }
      }

      // Mark as released
      order.stock_released = true;
      await order.save();
    } catch (error) {
      throw error;
    }
  },

  // Get user orders
  getUserOrders: async (userId: string, page: number = 1, limit: number = 10) => {
    try {
      const skip = (page - 1) * limit;
      
      const orders = await Order.find({ user_id: userId, deleted: false })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('items.product_id');

      const total = await Order.countDocuments({ user_id: userId, deleted: false });

      return {
        orders,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw error;
    }
  },

  // Get order by code
  getOrderByCode: async (orderCode: string, userId?: string) => {
    try {
      const query: any = { order_code: orderCode, deleted: false };
      if (userId) {
        query.user_id = userId;
      }

      const order = await Order.findOne(query).populate('items.product_id');
      
      if (!order) {
        throw new Error('Order not found');
      }

      return order;
    } catch (error) {
      throw error;
    }
  },

  // Update order status
  updateOrderStatus: async (orderId: string, status: string, note: string, adminId: string) => {
    try {
      const order = await Order.findById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      // Validate status transition
      const validTransitions: any = {
        'pending': ['confirmed', 'cancelled'],
        'confirmed': ['processing', 'cancelled'],
        'processing': ['shipping', 'cancelled'],
        'shipping': ['delivered', 'cancelled'],
        'delivered': ['refunded', 'return_requested'],
        'return_requested': ['return_approved', 'delivered'],
        'return_approved': ['returned', 'cancelled'],
        'returned': [],
        'cancelled': [],
        'refunded': []
      };

      if (!validTransitions[order.status].includes(status)) {
        throw new Error(`Cannot change status from ${order.status} to ${status}`);
      }

      // Update status
      order.status = status as any;
      order.status_history.push({
        status,
        note,
        changed_by: adminId as any,
        changed_at: new Date()
      } as any);

      // Handle special status changes
      if (status === 'confirmed') {
        try {
          const populatedOrder = await Order.findById(orderId).populate('items.product_id');
          const { shippingService } = require('../admin/shipping.service');
          const deliveryOrder = await shippingService.createDeliveryOrder(populatedOrder);
          order.tracking_number = deliveryOrder.trackingNumber;
          order.status_history.push({
            status: 'confirmed',
            note: `Tạo đơn vận chuyển thành công. Mã vận đơn: ${deliveryOrder.trackingNumber}`,
            changed_by: adminId as any,
            changed_at: new Date()
          } as any);
        } catch (shippingError: any) {
          console.error('[ShippingIntegration] Failed to create shipping order:', shippingError);
          throw new Error(`Lỗi kết nối đơn vị vận chuyển: ${shippingError.message}`);
        }
      }

      if (status === 'delivered') {
        order.delivered_at = new Date();
        order.payment_status = 'paid';

        // Increment sold count for products
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.product_id, {
            $inc: { sold: item.quantity }
          });
        }
      }

      if (status === 'cancelled' && !order.stock_released) {
        await orderService.releaseStock(orderId);
      }

      if (status === 'returned' && !order.stock_released) {
        await orderService.releaseStock(orderId);
        order.payment_status = 'refunded';
      }

      order.updateBy = adminId as any;
      await order.save();

      return await Order.findById(orderId).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  },

  // Cancel order (by customer)
  cancelOrder: async (orderId: string, userId: string, reason: string) => {
    try {
      const order = await Order.findById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      // Verify ownership
      if (order.user_id.toString() !== userId.toString()) {
        throw new Error('Unauthorized');
      }

      // Check if order can be cancelled (before shipping)
      if (!['pending', 'confirmed', 'processing'].includes(order.status)) {
        throw new Error(`Cannot cancel order with status: ${order.status}`);
      }

      // Update status
      const cancellationReason = reason || 'Khách hàng yêu cầu hủy';
      order.status = 'cancelled';
      order.cancellation_reason = cancellationReason;
      if (order.payment_status === 'pending') {
        order.payment_status = 'failed';
      }
      order.status_history.push({
        status: 'cancelled',
        note: `Cancelled by customer: ${cancellationReason}`,
        changed_by: userId as any,
        changed_at: new Date()
      } as any);

      // Release stock
      if (!order.stock_released) {
        await orderService.releaseStock(orderId);
      }

      order.updateBy = userId as any;
      await order.save();

      // Create notification for admin
      // Create notification for admin
      await Notification.create({
        title: 'Đơn hàng bị hủy',
        message: `Đơn hàng ${order.order_code} vừa bị hủy bởi khách hàng. Lý do: ${cancellationReason}`,
        type: 'order',
        link: `/admin/orders/${order._id}`
      });

      return await Order.findById(orderId).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  },

  // Request return order (by customer)
  requestReturnOrder: async (orderId: string, userId: string, reason: string) => {
    try {
      const order = await Order.findById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      // Verify ownership
      if (order.user_id.toString() !== userId.toString()) {
        throw new Error('Unauthorized');
      }

      // Check if order can be returned (must be delivered)
      if (order.status !== 'delivered') {
        throw new Error(`Cannot return order with status: ${order.status}`);
      }

      // Update status
      const returnReason = reason || 'Khách hàng yêu cầu hoàn trả';
      order.status = 'return_requested';
      order.return_reason = returnReason;
      
      order.status_history.push({
        status: 'return_requested',
        note: `Requested return by customer: ${returnReason}`,
        changed_by: userId as any,
        changed_at: new Date()
      } as any);

      order.updateBy = userId as any;
      await order.save();

      // Create notification for admin
      await Notification.create({
        title: 'Yêu cầu hoàn trả đơn hàng',
        message: `Đơn hàng ${order.order_code} vừa được yêu cầu hoàn trả. Lý do: ${returnReason}`,
        type: 'order',
        link: `/admin/orders/${order._id}`
      });

      return await Order.findById(orderId).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  },

  // Get order statistics
  getOrderStatistics: async (startDate?: Date, endDate?: Date) => {
    try {
      const matchQuery: any = { deleted: false };
      
      if (startDate && endDate) {
        matchQuery.createdAt = { $gte: startDate, $lte: endDate };
      }

      const stats = await Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            total_orders: { $sum: 1 },
            total_revenue: {
              $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, '$total', 0] }
            },
            average_order_value: { $avg: '$total' },
            pending_orders: {
              $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
            },
            confirmed_orders: {
              $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
            },
            processing_orders: {
              $sum: { $cond: [{ $eq: ['$status', 'processing'] }, 1, 0] }
            },
            shipping_orders: {
              $sum: { $cond: [{ $eq: ['$status', 'shipping'] }, 1, 0] }
            },
            delivered_orders: {
              $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
            },
            cancelled_orders: {
              $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
            }
          }
        }
      ]);

      return stats[0] || {
        total_orders: 0,
        total_revenue: 0,
        average_order_value: 0,
        pending_orders: 0,
        confirmed_orders: 0,
        processing_orders: 0,
        shipping_orders: 0,
        delivered_orders: 0,
        cancelled_orders: 0
      };
    } catch (error) {
      throw error;
    }
  },

  // Get revenue chart data
  getRevenueChartData: async (startDate: Date, endDate: Date, groupBy: 'day' | 'month' | 'year' = 'day') => {
    try {
      const matchQuery: any = { 
        deleted: false,
        status: 'delivered' 
      };
      
      if (startDate && endDate) {
        matchQuery.createdAt = { $gte: startDate, $lte: endDate };
      }

      let dateStringFormat = '%Y-%m-%d';
      if (groupBy === 'month') {
        dateStringFormat = '%Y-%m';
      } else if (groupBy === 'year') {
        dateStringFormat = '%Y';
      }

      const chartData = await Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: { $dateToString: { format: dateStringFormat, date: '$createdAt', timezone: '+07:00' } },
            revenue: { $sum: '$total' },
            orders: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      return chartData.map(item => ({
        date: item._id,
        revenue: item.revenue,
        orders: item.orders
      }));
    } catch (error) {
      throw error;
    }
  }
};
