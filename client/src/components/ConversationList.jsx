import { FiArchive, FiPlus, FiSearch } from 'react-icons/fi';
import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useChat } from '../context/ChatContext.jsx';
import { displayTime } from '../utils/format.js';
import Avatar from './Avatar.jsx';
import NewChatModal from './NewChatModal.jsx';

export default function ConversationList() {
  const { user } = useAuth();
  const { conversations, activeConversation, selectConversation, onlineUsers } = useChat();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const filtered = useMemo(
    () =>
      conversations.filter((conversation) => {
        const title = conversation.isGroup
          ? conversation.groupName
          : conversation.participants.find((item) => item._id !== user._id)?.name;
        return title?.toLowerCase().includes(query.toLowerCase());
      }),
    [conversations, query, user]
  );

  const titleFor = (conversation) =>
    conversation.isGroup ? conversation.groupName : conversation.participants.find((item) => item._id !== user._id)?.name || 'Unknown';

  const avatarFor = (conversation) =>
    conversation.isGroup ? { name: conversation.groupName, avatar: conversation.groupAvatar } : conversation.participants.find((item) => item._id !== user._id);

  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:w-[390px]">
      <div className="flex h-16 items-center justify-between px-4">
        <div>
          <h1 className="text-xl font-bold">ChatSphere</h1>
          <p className="text-xs text-slate-500">Messages, groups, media</p>
        </div>
        <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded bg-brand-600 text-white" title="New chat">
          <FiPlus />
        </button>
      </div>
      <div className="px-3 pb-3">
        <label className="flex h-10 items-center gap-2 rounded bg-slate-100 px-3 text-slate-500 dark:bg-slate-800">
          <FiSearch />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search chats" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        {filtered.map((conversation) => {
          const other = avatarFor(conversation);
          const setting = conversation.participantSettings?.find((item) => item.user === user._id);
          return (
            <button
              key={conversation._id}
              onClick={() => selectConversation(conversation)}
              className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 ${
                activeConversation?._id === conversation._id ? 'bg-brand-50 dark:bg-slate-800' : ''
              }`}
            >
              <Avatar user={other} online={!conversation.isGroup && onlineUsers.has(other?._id)} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate font-semibold">{titleFor(conversation)}</p>
                  <span className="shrink-0 text-xs text-slate-500">{displayTime(conversation.lastMessage?.createdAt || conversation.updatedAt)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <p className="truncate text-sm text-slate-500">
                    {conversation.lastMessage?.sender?.name ? `${conversation.lastMessage.sender.name}: ` : ''}
                    {conversation.lastMessage?.message || 'No messages yet'}
                  </p>
                  {setting?.archived && <FiArchive className="shrink-0 text-slate-400" />}
                  {setting?.unreadCount > 0 && (
                    <span className="grid min-w-5 place-items-center rounded-full bg-brand-600 px-1.5 text-xs font-bold text-white">
                      {setting.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <NewChatModal open={open} onClose={() => setOpen(false)} />
    </aside>
  );
}
