import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import { AppError, asyncHandler } from '../utils/errors.js';

const populateConversation = (query) =>
  query
    .populate('participants', 'name email avatar isOnline lastSeen bio')
    .populate('admin', 'name email avatar')
    .populate({ path: 'lastMessage', populate: { path: 'sender', select: 'name avatar' } });

const ensureParticipant = (conversation, userId) => {
  if (!conversation.participants.some((id) => String(id._id || id) === String(userId))) {
    throw new AppError('Conversation access denied', 403);
  }
};

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await populateConversation(
    Conversation.find({ participants: req.user._id }).sort('-updatedAt')
  );
  res.json(conversations);
});

export const startPrivateConversation = asyncHandler(async (req, res) => {
  const otherUserId = req.body.userId;
  let conversation = await Conversation.findOne({
    isGroup: false,
    participants: { $all: [req.user._id, otherUserId], $size: 2 }
  });
  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, otherUserId],
      participantSettings: [{ user: req.user._id }, { user: otherUserId }]
    });
  }
  res.status(201).json(await populateConversation(Conversation.findById(conversation._id)));
});

export const createGroup = asyncHandler(async (req, res) => {
  const memberIds = [...new Set([String(req.user._id), ...(req.body.members || [])])];
  if (memberIds.length < 3) throw new AppError('A group needs at least three members', 400);
  const conversation = await Conversation.create({
    isGroup: true,
    groupName: req.body.groupName,
    participants: memberIds,
    admin: [req.user._id],
    creator: req.user._id,
    participantSettings: memberIds.map((user) => ({ user }))
  });
  await Notification.insertMany(
    memberIds
      .filter((id) => id !== String(req.user._id))
      .map((receiver) => ({
        receiver,
        sender: req.user._id,
        conversation: conversation._id,
        type: 'group_invitation',
        message: `${req.user.name} added you to ${conversation.groupName}`
      }))
  );
  res.status(201).json(await populateConversation(Conversation.findById(conversation._id)));
});

export const renameGroup = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation?.isGroup) throw new AppError('Group not found', 404);
  ensureParticipant(conversation, req.user._id);
  conversation.groupName = req.body.groupName;
  await conversation.save();
  res.json(await populateConversation(Conversation.findById(conversation._id)));
});

export const addMembers = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation?.isGroup) throw new AppError('Group not found', 404);
  ensureParticipant(conversation, req.user._id);
  const members = req.body.members || [];
  conversation.participants.addToSet(...members);
  members.forEach((user) => conversation.participantSettings.push({ user }));
  await conversation.save();
  res.json(await populateConversation(Conversation.findById(conversation._id)));
});

export const removeMember = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation?.isGroup) throw new AppError('Group not found', 404);
  const isAdmin = conversation.admin.some((id) => String(id) === String(req.user._id));
  if (!isAdmin) throw new AppError('Only admins can remove members', 403);
  conversation.participants.pull(req.params.userId);
  conversation.participantSettings = conversation.participantSettings.filter(
    (setting) => String(setting.user) !== req.params.userId
  );
  await conversation.save();
  res.json(await populateConversation(Conversation.findById(conversation._id)));
});

export const leaveGroup = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation?.isGroup) throw new AppError('Group not found', 404);
  conversation.participants.pull(req.user._id);
  conversation.admin.pull(req.user._id);
  conversation.participantSettings = conversation.participantSettings.filter(
    (setting) => String(setting.user) !== String(req.user._id)
  );
  await conversation.save();
  res.json({ message: 'Left group' });
});

export const deleteGroup = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation?.isGroup) throw new AppError('Group not found', 404);
  if (String(conversation.creator) !== String(req.user._id)) throw new AppError('Only creator can delete group', 403);
  await Message.deleteMany({ conversationId: conversation._id });
  await conversation.deleteOne();
  res.json({ message: 'Group deleted' });
});

export const updateConversationSettings = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  ensureParticipant(conversation, req.user._id);
  let setting = conversation.participantSettings.find((item) => String(item.user) === String(req.user._id));
  if (!setting) {
    setting = { user: req.user._id };
    conversation.participantSettings.push(setting);
  }
  ['pinned', 'archived', 'mutedUntil'].forEach((field) => {
    if (req.body[field] !== undefined) setting[field] = req.body[field];
  });
  await conversation.save();
  res.json(await populateConversation(Conversation.findById(conversation._id)));
});
