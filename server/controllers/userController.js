import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import { AppError, asyncHandler } from '../utils/errors.js';

export const searchUsers = asyncHandler(async (req, res) => {
  const q = req.query.q || '';
  const users = await User.find({
    _id: { $ne: req.user._id },
    $or: [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }]
  }).limit(20);
  res.json(users);
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  res.json(user);
});

export const onlineUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ isOnline: true }).select('name email avatar isOnline lastSeen');
  res.json(users);
});

export const blockUser = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $addToSet: { blockedUsers: req.params.id } });
  res.json({ message: 'User blocked' });
});

export const unblockUser = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { blockedUsers: req.params.id } });
  res.json({ message: 'User unblocked' });
});

export const adminStats = asyncHandler(async (req, res) => {
  const [users, conversations, groups] = await Promise.all([
    User.countDocuments(),
    Conversation.countDocuments(),
    Conversation.countDocuments({ isGroup: true })
  ]);
  res.json({ users, conversations, groups });
});

export const adminUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort('-createdAt').limit(200);
  res.json(users);
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) throw new AppError('You cannot delete yourself', 400);
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});
