import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiCheck, FiCheckCircle, FiCopy, FiDownload, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../services/api.js';
import { displayTime, mediaUrl } from '../utils/format.js';

export default function MessageBubble({ message, own }) {
  const [menu, setMenu] = useState(false);
  const deleted = message.deletedForEveryone;

  const copy = async () => {
    await navigator.clipboard.writeText(message.message || '');
    toast.success('Copied');
  };

  const remove = async (everyone = false) => {
    await api.delete(`/messages/${message._id}`, { data: { everyone } });
    toast.success('Message deleted');
  };

  return (
    <div className={`group flex ${own ? 'justify-end' : 'justify-start'}`}>
      <div className={`relative max-w-[78%] rounded px-3 py-2 shadow-sm ${own ? 'bg-[#d9fdd3] dark:bg-brand-700' : 'bg-white dark:bg-slate-800'}`}>
        {!own && <p className="mb-1 text-xs font-semibold text-brand-700 dark:text-brand-100">{message.sender?.name}</p>}
        {deleted ? (
          <p className="italic text-slate-500">This message was deleted</p>
        ) : (
          <>
            {message.attachments?.map((file) => (
              <a key={file.url} href={mediaUrl(file.url)} download className="mb-2 block overflow-hidden rounded border border-slate-200 dark:border-slate-700">
                {file.mimeType?.startsWith('image/') ? (
                  <img src={mediaUrl(file.url)} alt={file.originalName} className="max-h-72 w-full object-cover" />
                ) : (
                  <span className="flex items-center gap-2 p-3 text-sm">
                    <FiDownload /> {file.originalName || 'Attachment'}
                  </span>
                )}
              </a>
            ))}
            {message.message && <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.message}</p>}
          </>
        )}
        <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-slate-500 dark:text-slate-300">
          {message.editedAt && <span>edited</span>}
          <span>{displayTime(message.createdAt)}</span>
          {own && (message.status === 'seen' ? <FiCheckCircle className="text-sky-500" /> : <FiCheck />)}
        </div>
        <button onClick={() => setMenu((value) => !value)} className="absolute right-1 top-1 hidden h-7 w-7 place-items-center rounded bg-white/70 text-slate-600 group-hover:grid dark:bg-slate-900/70" title="Message actions">
          ...
        </button>
        {menu && (
          <div className="absolute right-2 top-8 z-10 w-40 rounded bg-white p-1 shadow-soft dark:bg-slate-900">
            <button onClick={copy} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
              <FiCopy /> Copy
            </button>
            {own && (
              <button onClick={() => toast('Edit through API is ready')} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiEdit2 /> Edit
              </button>
            )}
            <button onClick={() => remove(false)} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
              <FiTrash2 /> Delete
            </button>
            {own && (
              <button onClick={() => remove(true)} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiTrash2 /> Delete all
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
