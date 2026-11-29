import * as notificationService from '../services/notification.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const result = await notificationService.getUserNotifications(req.user._id, {
    page,
    limit,
  });
  return sendSuccess(res, {
    message: 'Notifications fetched',
    data: {
      notifications: result.notifications,
      unreadCount: result.unreadCount,
    },
    meta: result.meta,
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationAsRead(
    req.user._id,
    req.params.id
  );
  return sendSuccess(res, {
    message: 'Notification marked as read',
    data: { notification },
  });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllNotificationsAsRead(req.user._id);
  return sendSuccess(res, {
    message: 'All notifications marked as read',
    data: result,
  });
});

export const announce = asyncHandler(async (req, res) => {
  const result = await notificationService.sendAnnouncement(req.user, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: `Announcement sent to ${result.sentCount} recipient(s)`,
    data: result,
  });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  await notificationService.deleteNotification(req.user._id, req.params.id);
  return sendSuccess(res, {
    message: 'Notification deleted',
  });
});
