import { FiBell, FiImage, FiLogOut, FiTrash2, FiUsers } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { useChat } from '../context/ChatContext.jsx';
import api from '../services/api.js';
import Avatar from './Avatar.jsx';

export default function InfoSidebar({ open }) {
  const { user } = useAuth();
  const { activeConversation, loadConversations } = useChat();
  if (!activeConversation) return null;

  const title = activeConversation.isGroup
    ? activeConversation.groupName
    : activeConversation.participants.find((item) => item._id !== user._id)?.name;
  const avatar = activeConversation.isGroup
    ? { name: activeConversation.groupName, avatar: activeConversation.groupAvatar }
    : activeConversation.participants.find((item) => item._id !== user._id);

  const setting = async (payload) => {
    await api.patch(`/conversations/${activeConversation._id}/settings`, payload);
    await loadConversations();
  };

  const leave = async () => {
    await api.post(`/conversations/${activeConversation._id}/leave`);
    toast.success('Left group');
    await loadConversations();
  };

  return (
    <aside className={`${open ? 'flex' : 'hidden'} h-full w-full flex-col border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 xl:flex xl:w-80`}>
      <div className="border-b border-slate-200 p-6 text-center dark:border-slate-800">
        <Avatar user={avatar} size="lg" />
        <h2 className="mt-3 text-lg font-bold">{title}</h2>
        <p className="text-sm text-slate-500">{activeConversation.isGroup ? 'Group chat' : avatar?.bio || 'Private chat'}</p>
      </div>
      <div className="space-y-2 p-4">
        <button onClick={() => setting({ pinned: true })} className="flex w-full items-center gap-3 rounded px-3 py-3 text-left hover:bg-slate-100 dark:hover:bg-slate-800">
          <FiBell /> Pin conversation
        </button>
        <button onClick={() => setting({ mutedUntil: new Date(Date.now() + 86400000) })} className="flex w-full items-center gap-3 rounded px-3 py-3 text-left hover:bg-slate-100 dark:hover:bg-slate-800">
          <FiBell /> Mute 24 hours
        </button>
        <button onClick={() => setting({ archived: true })} className="flex w-full items-center gap-3 rounded px-3 py-3 text-left hover:bg-slate-100 dark:hover:bg-slate-800">
          <FiImage /> Archive chat
        </button>
      </div>
      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          <FiUsers /> Members
        </h3>
        <div className="space-y-3">
          {activeConversation.participants.map((person) => (
            <div key={person._id} className="flex items-center gap-3">
              <Avatar user={person} size="sm" online={person.isOnline} />
              <span className="truncate text-sm">{person.name}</span>
            </div>
          ))}
        </div>
      </div>
      {activeConversation.isGroup && (
        <div className="mt-auto p-4">
          <button onClick={leave} className="flex w-full items-center justify-center gap-2 rounded bg-red-50 px-3 py-3 font-semibold text-red-600 dark:bg-red-950/30">
            <FiLogOut /> Leave group
          </button>
          <button className="mt-2 flex w-full items-center justify-center gap-2 rounded px-3 py-3 text-sm text-red-500">
            <FiTrash2 /> Creator can delete via API
          </button>
        </div>
      )}
    </aside>
  );
}
