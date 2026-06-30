import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import { connectSocket, disconnectSocket } from '../services/socket.js';

const AuthContext = createContext(null);

const readToken = () => localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(readToken()));

  const persist = (data, remember) => {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('accessToken', data.accessToken);
    storage.setItem('refreshToken', data.refreshToken);
    setUser(data.user);
    connectSocket(data.accessToken);
  };

  const login = async (values) => {
    const { remember, ...payload } = values;
    const { data } = await api.post('/auth/login', payload);
    persist(data, remember);
    toast.success('Welcome back');
  };

  const register = async (values) => {
    const { remember, ...payload } = values;
    const { data } = await api.post('/auth/register', payload);
    persist(data, true);
    toast.success('Account created');
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
    try {
      await api.post('/auth/logout', { refreshToken });
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      disconnectSocket();
      setUser(null);
    }
  };

  const refreshMe = async () => {
    const token = readToken();
    if (!token) return setLoading(false);
    try {
      const { data } = await api.get('/auth/me');
      setUser(data);
      connectSocket(token);
    } catch {
      await logout();
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (nextUser) => setUser(nextUser);

  useEffect(() => {
    refreshMe();
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateUser, isAdmin: user?.role === 'admin' }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);



