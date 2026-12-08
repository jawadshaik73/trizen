import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { NotificationLog } from '../models/NotificationLog';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';

export async function listNotificationsController(req: Request, res: Response) {
  const notifications = await NotificationLog.find({ userId: req.user!.userId })
    .sort({ createdAt: -1 })
    .limit(25)
    .lean();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return sendSuccess(res, 200, 'Notifications retrieved', {
    items: notifications,
    unreadCount,
  });
}

export async function markNotificationReadController(req: Request, res: Response) {
  const id = String(req.params.id || '');
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid notification identifier');
  }

  const notification = await NotificationLog.findOneAndUpdate(
    { _id: id, userId: req.user!.userId },
    { isRead: true },
    { new: true }
  );
  if (!notification) {
    throw ApiError.notFound('Notification not found');
  }
  return sendSuccess(res, 200, 'Notification marked as read', notification);
}

export async function markAllNotificationsReadController(req: Request, res: Response) {
  await NotificationLog.updateMany(
    { userId: req.user!.userId, isRead: false },
    { isRead: true }
  );
  return sendSuccess(res, 200, 'All notifications marked as read', { updated: true });
}
