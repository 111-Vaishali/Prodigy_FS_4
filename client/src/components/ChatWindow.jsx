import { useEffect, useRef, useState } from 'react';
import { FiMoreVertical, FiSearch } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';
import { useChat } from '../context/ChatContext.jsx';
import { getSocket } from '../services/socket.js';
import Avatar from './Avatar.jsx';
import MessageBubble from './MessageBubble.jsx';
import MessageComposer from './MessageComposer.jsx';

export default function ChatWindow({ onInfo }) {
  const { user } = useAuth();
  const { activeConversation, messages, typingUsers, loadMessages, onlineUsers } = useChat();
  const [search, setSearch] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeConversation?._id]);

  if (!activeConversation) {
    return (
      <section className="chat-bg grid h-full flex-1 place-items-center">
        <div className="max-w-sm text-center">
          <h2 className="text-2xl font-bold">ChatSphere</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">Select a conversation or start a new chat.</p>
        </div>
      </section>
    );
  }

  const other = activeConversation.isGroup
    ? { name: activeConversation.groupName, avatar: activeConversation.groupAvatar }
    : activeConversation.participants.find((item) => item._id !== user._id);
  const isOnline = !activeConversation.isGroup && onlineUsers.has(other?._id);

  const handleSearch = (event) => {
    event.preventDefault();
    loadMessages(activeConversation._id, search);
  };

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col">
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar user={other} online={isOnline} />
          <div className="min-w-0">
            <h2 className="truncate font-semibold">{other?.name}</h2>
            <p className="truncate text-xs text-slate-500">
              {activeConversation.isGroup
                ? `${activeConversation.participants.length} members`
                : isOnline
                  ? 'online'
                  : `last seen ${other?.lastSeen ? new Date(other.lastSeen).toLocaleString() : 'recently'}`}
            </p>
          </div>
        </div>
        <form onSubmit={handleSearch} className="hidden h-10 w-56 items-center gap-2 rounded bg-slate-100 px-3 text-slate-500 dark:bg-slate-800 sm:flex">
          <FiSearch />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search messages" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </form>
        <button onClick={onInfo} className="grid h-10 w-10 place-items-center rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Chat info">
          <FiMoreVertical />
        </button>
      </header>
      <div className="chat-bg scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 py-5">
        <div className="mx-auto flex max-w-4xl flex-col gap-2">
          {messages.map((message) => (
            <MessageBubble key={message._id} message={message} own={message.sender?._id === user._id || message.sender === user._id} />
          ))}
          {typingUsers.length > 0 && <p className="px-2 text-sm text-slate-500">{typingUsers.map((item) => item.name).join(', ')} typing...</p>}
          <div ref={endRef} />
        </div>
      </div>
      <MessageComposer
        onTyping={(typing) => {
          const socket = getSocket();
          socket?.emit(typing ? 'typing:start' : 'typing:stop', { conversationId: activeConversation._id });
        }}
      />
    </section>
  );
}
