import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Message from '../models/Message.js';

const userSockets = new Map();

const addSocket = (userId, socketId) => {
  const sockets = userSockets.get(userId) || new Set();
  sockets.add(socketId);
  userSockets.set(userId, sockets);
};

const removeSocket = (userId, socketId) => {
  const sockets = userSockets.get(userId);
  if (!sockets) return false;
  sockets.delete(socketId);
  if (!sockets.size) userSockets.delete(userId);
  return !sockets.size;
};

export const setupSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on('connection', async (socket) => {
    const userId = String(socket.user._id);
    addSocket(userId, socket.id);
    await User.findByIdAndUpdate(userId, { isOnline: true });
    io.emit('presence:online', { userId });

    socket.on('conversation:join', (conversationId) => {
      socket.join(String(conversationId));
      socket.to(String(conversationId)).emit('user:joined', { userId, name: socket.user.name });
    });

    socket.on('conversation:leave', (conversationId) => {
      socket.leave(String(conversationId));
      socket.to(String(conversationId)).emit('user:left', { userId, name: socket.user.name });
    });

    socket.on('typing:start', ({ conversationId }) => {
      socket.to(String(conversationId)).emit('typing:start', { conversationId, user: socket.user });
    });

    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(String(conversationId)).emit('typing:stop', { conversationId, userId });
    });

    socket.on('message:delivered', async ({ messageId, conversationId }) => {
      await Message.findByIdAndUpdate(messageId, {
        $addToSet: { deliveredTo: userId },
        status: 'delivered'
      });
      socket.to(String(conversationId)).emit('message:delivered', { messageId, userId });
    });

    socket.on('notification:new', ({ receiverId, payload }) => {
      const sockets = userSockets.get(String(receiverId));
      sockets?.forEach((socketId) => io.to(socketId).emit('notification:new', payload));
    });

    socket.on('disconnect', async () => {
      const wentOffline = removeSocket(userId, socket.id);
      if (wentOffline) {
        const lastSeen = new Date();
        await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen });
        io.emit('presence:offline', { userId, lastSeen });
      }
    });
  });
};
