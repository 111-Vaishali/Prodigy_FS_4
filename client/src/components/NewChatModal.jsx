import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiSearch, FiUsers, FiX } from 'react-icons/fi';
import api from '../services/api.js';
import { useChat } from '../context/ChatContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import Avatar from './Avatar.jsx';

export default function NewChatModal({ open, onClose }) {
  const { createPrivateConversation, createGroup } = useChat();
  const [mode, setMode] = useState('chat');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query.trim(), 250);
  const [users, setUsers] = useState([]);
  const [members, setMembers] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    if (debouncedQuery.length < 2) {
      setUsers([]);
      return undefined;
    }

    const controller = new AbortController();
    const searchUsers = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/users/search', {
          params: { q: debouncedQuery },
          signal: controller.signal
        });
        setUsers(data);
      } catch (error) {
        if (error.name !== 'CanceledError') toast.error(error.response?.data?.message || 'Could not search people');
      } finally {
        setLoading(false);
      }
    };

    searchUsers();
    return () => controller.abort();
  }, [debouncedQuery, open]);

  useEffect(() => {
    if (!open) {
      setMode('chat');
      setQuery('');
      setUsers([]);
      setMembers([]);
      setGroupName('');
      setLoading(false);
      setSubmitting(false);
    }
  }, [open]);

  if (!open) return null;

  const startPrivate = async (person) => {
    setSubmitting(true);
    try {
      await createPrivateConversation(person._id);
      toast.success(`Chat opened with ${person.name}`);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not start chat');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMember = (person) => {
    setMembers((items) =>
      items.some((item) => item._id === person._id)
        ? items.filter((item) => item._id !== person._id)
        : [...items, person]
    );
  };

  const submitGroup = async () => {
    if (!groupName.trim() || members.length < 2) return toast.error('Add a group name and at least two members');
    setSubmitting(true);
    try {
      await createGroup({ groupName: groupName.trim(), members: members.map((user) => user._id) });
      toast.success('Group created');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not create group');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
      <div className="w-full max-w-lg rounded bg-white shadow-soft dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
          <h2 className="font-semibold">New chat</h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Close">
            <FiX />
          </button>
        </div>

        <div className="border-b border-slate-200 px-4 pt-4 dark:border-slate-800">
          <div className="grid grid-cols-2 rounded bg-slate-100 p-1 text-sm font-medium dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`h-9 rounded ${mode === 'chat' ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-950 dark:text-brand-100' : 'text-slate-600 dark:text-slate-300'}`}
            >
              New chat
            </button>
            <button
              type="button"
              onClick={() => setMode('group')}
              className={`h-9 rounded ${mode === 'group' ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-950 dark:text-brand-100' : 'text-slate-600 dark:text-slate-300'}`}
            >
              New group
            </button>
          </div>
        </div>

        <div className="space-y-3 p-4">
          <label className="flex h-11 items-center gap-2 rounded border border-slate-200 px-3 text-slate-500 dark:border-slate-700">
            <FiSearch />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Enter name or email"
              className="min-w-0 flex-1 bg-transparent text-slate-900 outline-none dark:text-slate-100"
              autoFocus
            />
          </label>

          {mode === 'group' && (
            <>
              <input
                value={groupName}
                onChange={(event) => setGroupName(event.target.value)}
                placeholder="Group name"
                className="h-11 w-full rounded border border-slate-200 bg-transparent px-3 outline-brand-500 dark:border-slate-700"
              />
              {members.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {members.map((member) => (
                    <button
                      key={member._id}
                      type="button"
                      onClick={() => toggleMember(member)}
                      className="rounded bg-brand-50 px-2.5 py-1 text-sm font-medium text-brand-800 dark:bg-slate-800 dark:text-brand-100"
                    >
                      {member.name}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto px-2 pb-2">
          {loading && <p className="px-3 py-6 text-center text-sm text-slate-500">Searching...</p>}
          {!loading && debouncedQuery.length >= 2 && users.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-slate-500">No people found</p>
          )}
          {!loading && debouncedQuery.length < 2 && (
            <p className="px-3 py-6 text-center text-sm text-slate-500">Type at least 2 characters to find a person.</p>
          )}

          {!loading && users.map((person) => {
            const selected = members.some((item) => item._id === person._id);
            return (
              <button
                key={person._id}
                type="button"
                onClick={() => (mode === 'chat' ? startPrivate(person) : toggleMember(person))}
                disabled={submitting}
                className="flex w-full items-center justify-between rounded px-3 py-2 text-left hover:bg-slate-50 disabled:opacity-60 dark:hover:bg-slate-800"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar user={person} online={person.isOnline} />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{person.name}</p>
                    <p className="truncate text-xs text-slate-500">{person.email}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded bg-brand-600 px-3 py-2 text-sm font-medium text-white">
                  {mode === 'chat' ? 'Chat' : selected ? 'Added' : 'Add'}
                </span>
              </button>
            );
          })}
        </div>

        {mode === 'group' && (
          <div className="flex justify-end border-t border-slate-200 p-4 dark:border-slate-800">
            <button onClick={submitGroup} disabled={submitting} className="inline-flex items-center gap-2 rounded bg-brand-600 px-4 py-2 font-medium text-white disabled:opacity-60">
              <FiUsers />
              Create group
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
