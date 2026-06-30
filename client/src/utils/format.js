import { format, isToday, isYesterday } from 'date-fns';

export const displayTime = (date) => {
  if (!date) return '';
  const parsed = new Date(date);
  if (isToday(parsed)) return format(parsed, 'p');
  if (isYesterday(parsed)) return 'Yesterday';
  return format(parsed, 'MMM d');
};

export const initials = (name = 'User') =>
  name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const mediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000').replace(/\/$/, '')}${url}`;
};
