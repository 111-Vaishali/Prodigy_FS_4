import '../config/env.js';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

await connectDB();

await Promise.all([
  User.deleteMany({}),
  Conversation.deleteMany({}),
  Message.deleteMany({}),
  Notification.deleteMany({})
]);

const users = await User.create([
  {
    name: 'Admin Sphere',
    email: 'admin@chatsphere.dev',
    password: 'Password123!',
    role: 'admin',
    bio: 'Keeping ChatSphere tidy.'
  },
  {
    name: 'Maya Rao',
    email: 'maya@chatsphere.dev',
    password: 'Password123!',
    bio: 'Design, coffee, and calm conversations.'
  },
  {
    name: 'Arjun Mehta',
    email: 'arjun@chatsphere.dev',
    password: 'Password123!',
    bio: 'Shipping features and weekend playlists.'
  }
]);

const conversation = await Conversation.create({
  participants: users.map((user) => user._id),
  isGroup: true,
  groupName: 'ChatSphere Launch',
  admin: [users[0]._id],
  creator: users[0]._id,
  participantSettings: users.map((user) => ({ user: user._id }))
});

const message = await Message.create({
  conversationId: conversation._id,
  sender: users[0]._id,
  message: 'Welcome to ChatSphere. Real-time chat is ready.',
  messageType: 'text'
});

conversation.lastMessage = message._id;
await conversation.save();

console.log('Seed data created.');
await mongoose.disconnect();

