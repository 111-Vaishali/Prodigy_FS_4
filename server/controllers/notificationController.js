import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/errors.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ receiver: req.user._id })
    .populate('sender', 'name avatar')
    .sort('-createdAt')
    .limit(50);
  res.json(notifications);
});

export const markNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ receiver: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'Notifications marked as read' });
});
