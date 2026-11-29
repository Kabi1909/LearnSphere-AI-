import Course from '../models/Course.model.js';
import Enrollment from '../models/Enrollment.model.js';
import Notification from '../models/Notification.model.js';
import User from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';

export const createNotification = async ({
  recipientId,
  type = 'system',
  title,
  message,
  link = '',
}) => {
  if (!recipientId) return null;
  return Notification.create({
    recipientId,
    type,
    title,
    message,
    link,
  });
};

export const notifyMany = async (recipientIds, { type = 'system', title, message, link = '' }) => {
  const uniqueIds = [...new Set(recipientIds.map((id) => id.toString()))];
  if (uniqueIds.length === 0) return [];
  const docs = uniqueIds.map((recipientId) => ({
    recipientId,
    type,
    title,
    message,
    link,
  }));
  return Notification.insertMany(docs);
};

export const getUserNotifications = async (userId, { page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [items, total, unreadCount] = await Promise.all([
    Notification.find({ recipientId: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments({ recipientId: userId }),
    Notification.countDocuments({ recipientId: userId, isRead: false }),
  ]);

  return {
    notifications: items,
    unreadCount,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const markNotificationAsRead = async (userId, notificationId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipientId: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  return notification;
};

export const markAllNotificationsAsRead = async (userId) => {
  await Notification.updateMany(
    { recipientId: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
  return { unreadCount: 0 };
};

export const deleteNotification = async (userId, notificationId) => {
  const deleted = await Notification.findOneAndDelete({
    _id: notificationId,
    recipientId: userId,
  });

  if (!deleted) {
    throw new AppError('Notification not found', 404);
  }
  return deleted;
};

export const sendAnnouncement = async (sender, { title, message, courseId, link = '' }) => {
  let recipientIds = [];
  let resolvedLink = link;

  if (courseId) {
    const course = await Course.findById(courseId);
    if (!course) {
      throw new AppError('Course not found', 404);
    }

    if (sender.role !== 'admin' && !course.instructorId.equals(sender._id)) {
      throw new AppError('You can only send announcements to your own courses', 403);
    }

    const enrollments = await Enrollment.find({
      courseId: course._id,
      status: { $in: ['active', 'completed'] },
    }).select('studentId');

    recipientIds = enrollments.map((e) => e.studentId);
    if (!resolvedLink) {
      resolvedLink = `/learn/${course._id}`;
    }
  } else {
    if (sender.role !== 'admin') {
      throw new AppError('Instructors must specify a courseId for announcements', 403);
    }
    const users = await User.find({
      isActive: true,
      _id: { $ne: sender._id },
    }).select('_id');
    recipientIds = users.map((u) => u._id);
  }

  const created = await notifyMany(recipientIds, {
    type: 'announcement',
    title,
    message,
    link: resolvedLink,
  });

  return { sentCount: created.length };
};
