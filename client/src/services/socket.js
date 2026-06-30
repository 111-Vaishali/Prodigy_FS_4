import { io } from 'socket.io-client';

let socket;

export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5050';

export const connectSocket = (token) => {
  if (!token) return null;
  if (socket?.connected) return socket;
  socket = io(SOCKET_URL, {
    auth: { token },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 800
  });
  socket.on('connect_error', (error) => {
    console.warn('Socket connection failed:', error.message);
  });
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) socket.disconnect();
  socket = null;
};
