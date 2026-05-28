import { Request, Response } from "express";
import Notification from "../../models/notification.model";

export const adminNotificationController = {
  // Get all notifications (with pagination)
  getNotifications: async (req: Request, res: Response) => {
    try {
      const { page = 1, limit = 20, isRead } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const query: any = { deleted: false };
      if (isRead !== undefined) {
        query.isRead = isRead === 'true';
      }

      const notifications = await Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await Notification.countDocuments(query);
      const unreadCount = await Notification.countDocuments({ deleted: false, isRead: false });

      res.status(200).json({
        code: 200,
        message: 'Get notifications successfully',
        data: notifications,
        unreadCount,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error: any) {
      console.error('Get notifications error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to get notifications'
      });
    }
  },

  // Mark notification as read
  markAsRead: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const notification = await Notification.findByIdAndUpdate(
        id,
        { isRead: true },
        { new: true }
      );

      if (!notification) {
        return res.status(404).json({
          code: 404,
          message: 'Notification not found'
        });
      }

      res.status(200).json({
        code: 200,
        message: 'Notification marked as read',
        data: notification
      });
    } catch (error: any) {
      console.error('Mark notification read error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to mark notification as read'
      });
    }
  },

  // Mark all notifications as read
  markAllAsRead: async (req: Request, res: Response) => {
    try {
      await Notification.updateMany(
        { deleted: false, isRead: false },
        { $set: { isRead: true } }
      );

      res.status(200).json({
        code: 200,
        message: 'All notifications marked as read'
      });
    } catch (error: any) {
      console.error('Mark all notifications read error:', error);
      res.status(400).json({
        code: 400,
        message: error.message || 'Failed to mark all notifications as read'
      });
    }
  }
};
