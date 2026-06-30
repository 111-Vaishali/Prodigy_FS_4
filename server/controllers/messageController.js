import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import { AppError, asyncHandler } from '../utils/errors.js';

const assertParticipant = async (conversationId, userId) => {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) throw new AppError('Conversation not found', 404);
  if (!conversation.participants.some((id) => String(id) === String(userId))) {
    throw new AppError('Conversation access denied', 403);
  }
  return conversation;
};

export const listMessages = asyncHandler(async (req, res) => {
  await assertParticipant(req.params.conversationId, req.user._id);
  const page = Number(req.query.page || 1);
  const limit = Math.min(Number(req.query.limit || 30), 100);
  const filter = {
    conversationId: req.params.conversationId,
    deletedFor: { $ne: req.user._id }
  };
  if (req.query.q) filter.$text = { $search: req.query.q };
  const messages = await Message.find(filter)
    .populate('sender', 'name avatar')
    .populate({ path: 'replyTo', populate: { path: 'sender', select: 'name avatar' } })
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(limit);
  res.json(messages.reverse());
});

export const sendMessage = asyncHandler(async (req, res) => {
  const conversation = await assertParticipant(req.params.conversationId, req.user._id);
  const attachments = req.fileResults || [];
  const messageType =
    attachments[0]?.mimeType?.startsWith('image/')
      ? 'image'
      : attachments[0]?.mimeType?.startsWith('video/')
        ? 'video'
        : attachments[0]?.mimeType?.startsWith('audio/')
          ? 'audio'
          : attachments.length
            ? 'file'
            : 'text';
  const message = await Message.create({
    conversationId: conversation._id,
    sender: req.user._id,
    message: req.body.message || '',
    messageType,
    attachments,
    replyTo: req.body.replyTo || undefined
  });
  conversation.lastMessage = message._id;
  conversation.participantSettings.forEach((setting) => {
    if (String(setting.user) !== String(req.user._id)) setting.unreadCount += 1;
  });
  await conversation.save();
  await Notification.insertMany(
    conversation.participants
      .filter((id) => String(id) !== String(req.user._id))
      .map((receiver) => ({
        receiver,
        sender: req.user._id,
        conversation: conversation._id,
        type: attachments.length ? 'file' : 'message',
        message: attachments.length ? 'File received' : req.body.message?.slice(0, 120) || 'New message'
      }))
  );
  const populated = await Message.findById(message._id).populate('sender', 'name avatar');
  req.io?.to(String(conversation._id)).emit('message:new', populated);
  req.io?.to(String(conversation._id)).emit('conversation:updated', { conversationId: conversation._id });
  res.status(201).json(populated);
});

export const editMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) throw new AppError('Message not found', 404);
  if (String(message.sender) !== String(req.user._id)) throw new AppError('Cannot edit this message', 403);
  message.message = req.body.message;
  message.editedAt = new Date();
  await message.save();
  req.io?.to(String(message.conversationId)).emit('message:edited', message);
  res.json(message);
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) throw new AppError('Message not found', 404);
  if (req.body.everyone) {
    if (String(message.sender) !== String(req.user._id)) throw new AppError('Cannot delete for everyone', 403);
    message.deletedForEveryone = true;
  } else {
    message.deletedFor.addToSet(req.user._id);
  }
  await message.save();
  req.io?.to(String(message.conversationId)).emit('message:deleted', {
    messageId: message._id,
    everyone: Boolean(req.body.everyone)
  });
  res.json({ message: 'Message deleted' });
});

export const markSeen = asyncHandler(async (req, res) => {
  const conversation = await assertParticipant(req.params.conversationId, req.user._id);
  await Message.updateMany(
    { conversationId: conversation._id, sender: { $ne: req.user._id }, 'seenBy.user': { $ne: req.user._id } },
    { $addToSet: { seenBy: { user: req.user._id, seenAt: new Date() } }, status: 'seen' }
  );
  conversation.participantSettings.forEach((setting) => {
    if (String(setting.user) === String(req.user._id)) setting.unreadCount = 0;
  });
  await conversation.save();
  req.io?.to(String(conversation._id)).emit('message:seen', { conversationId: conversation._id, userId: req.user._id });
  res.json({ message: 'Messages marked as seen' });
});

export const forwardMessage = asyncHandler(async (req, res) => {
  const original = await Message.findById(req.params.id);
  if (!original) throw new AppError('Message not found', 404);
  const conversation = await assertParticipant(req.body.conversationId, req.user._id);
  const forwarded = await Message.create({
    conversationId: conversation._id,
    sender: req.user._id,
    message: original.message,
    messageType: original.messageType,
    attachments: original.attachments,
    forwardedFrom: original._id
  });
  conversation.lastMessage = forwarded._id;
  await conversation.save();
  const populated = await Message.findById(forwarded._id).populate('sender', 'name avatar');
  req.io?.to(String(conversation._id)).emit('message:new', populated);
  res.status(201).json(populated);
});
