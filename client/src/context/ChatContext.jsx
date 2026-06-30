import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import { getSocket } from '../services/socket.js';
import { useAuth } from './AuthContext.jsx';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  const loadConversations = async () => {
    if (!user) return;
    const { data } = await api.get('/conversations');
    setConversations(data);
    if (!activeConversation && data[0]) setActiveConversation(data[0]);
  };

  const loadMessages = async (conversationId, q = '') => {
    if (!conversationId) return;
    const { data } = await api.get(`/messages/${conversationId}`, { params: { q } });
    setMessages(data);
    await api.post(`/messages/${conversationId}/seen`);
  };

  const selectConversation = (conversation) => {
    const socket = getSocket();
    if (activeConversation?._id) socket?.emit('conversation:leave', activeConversation._id);
    setActiveConversation(conversation);
    socket?.emit('conversation:join', conversation._id);
    loadMessages(conversation._id);
  };

  const sendMessage = async ({ text, files, replyTo }) => {
    if (!activeConversation) return;
    const form = new FormData();
    if (text) form.append('message', text);
    if (replyTo) form.append('replyTo', replyTo);
    Array.from(files || []).forEach((file) => form.append('attachments', file));
    const optimistic = {
      _id: `temp-${Date.now()}`,
      message: text,
      attachments: [],
      sender: user,
      createdAt: new Date().toISOString(),
      status: 'sent'
    };
    setMessages((items) => [...items, optimistic]);
    try {
      const { data } = await api.post(`/messages/${activeConversation._id}`, form);
      setMessages((items) => items.map((item) => (item._id === optimistic._id ? data : item)));
      loadConversations();
    } catch (error) {
      setMessages((items) => items.filter((item) => item._id !== optimistic._id));
      toast.error(error.response?.data?.message || 'Message failed');
    }
  };

  const createPrivateConversation = async (userId) => {
    const { data } = await api.post('/conversations/private', { userId });
    await loadConversations();
    selectConversation(data);
  };

  const createGroup = async (payload) => {
    const { data } = await api.post('/conversations/groups', payload);
    await loadConversations();
    selectConversation(data);
  };

  useEffect(() => {
    if (user) loadConversations();
  }, [user]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const onNewMessage = (message) => {
      setMessages((items) => {
        if (items.some((item) => item._id === message._id)) return items;
        return [...items.filter((item) => !String(item._id).startsWith('temp-')), message];
      });
      loadConversations();
    };
    const onTypingStart = ({ user: typingUser }) => {
      setTypingUsers((items) => (items.some((item) => item._id === typingUser._id) ? items : [...items, typingUser]));
    };
    const onTypingStop = ({ userId }) => {
      setTypingUsers((items) => items.filter((item) => item._id !== userId));
    };
    const onOnline = ({ userId }) => setOnlineUsers((items) => new Set([...items, userId]));
    const onOffline = ({ userId }) =>
      setOnlineUsers((items) => {
        const next = new Set(items);
        next.delete(userId);
        return next;
      });

    socket.on('message:new', onNewMessage);
    socket.on('typing:start', onTypingStart);
    socket.on('typing:stop', onTypingStop);
    socket.on('presence:online', onOnline);
    socket.on('presence:offline', onOffline);
    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('typing:start', onTypingStart);
      socket.off('typing:stop', onTypingStop);
      socket.off('presence:online', onOnline);
      socket.off('presence:offline', onOffline);
    };
  }, [activeConversation?._id]);

  const value = useMemo(
    () => ({
      conversations,
      activeConversation,
      messages,
      typingUsers,
      onlineUsers,
      loadConversations,
      loadMessages,
      selectConversation,
      sendMessage,
      createPrivateConversation,
      createGroup
    }),
    [conversations, activeConversation, messages, typingUsers, onlineUsers]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChat = () => useContext(ChatContext);
