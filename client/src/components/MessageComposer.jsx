import EmojiPicker from 'emoji-picker-react';
import { useRef, useState } from 'react';
import { FiMic, FiPaperclip, FiSend, FiSmile, FiX } from 'react-icons/fi';
import { useChat } from '../context/ChatContext.jsx';

export default function MessageComposer({ onTyping }) {
  const { sendMessage } = useChat();
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [emoji, setEmoji] = useState(false);
  const fileRef = useRef(null);
  const typingRef = useRef(null);

  const submit = async (event) => {
    event.preventDefault();
    if (!text.trim() && files.length === 0) return;
    await sendMessage({ text, files });
    setText('');
    setFiles([]);
    setEmoji(false);
    onTyping(false);
  };

  const handleTyping = (value) => {
    setText(value);
    onTyping(true);
    clearTimeout(typingRef.current);
    typingRef.current = setTimeout(() => onTyping(false), 900);
  };

  return (
    <form onSubmit={submit} className="relative border-t border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
      {emoji && (
        <div className="absolute bottom-20 left-4 z-20">
          <EmojiPicker onEmojiClick={(item) => setText((value) => `${value}${item.emoji}`)} />
        </div>
      )}
      {files.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {files.map((file) => (
            <span key={file.name} className="inline-flex items-center gap-2 rounded bg-white px-3 py-1 text-sm dark:bg-slate-800">
              {file.name}
              <button type="button" onClick={() => setFiles((items) => items.filter((item) => item.name !== file.name))} title="Remove file">
                <FiX />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-end gap-2">
        <button type="button" onClick={() => setEmoji((value) => !value)} className="grid h-11 w-11 place-items-center rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800" title="Emoji">
          <FiSmile />
        </button>
        <button type="button" onClick={() => fileRef.current.click()} className="grid h-11 w-11 place-items-center rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800" title="Attach">
          <FiPaperclip />
        </button>
        <input ref={fileRef} type="file" multiple className="hidden" onChange={(event) => setFiles(Array.from(event.target.files || []))} />
        <textarea
          value={text}
          onChange={(event) => handleTyping(event.target.value)}
          placeholder="Type a message"
          rows={1}
          className="max-h-32 min-h-11 flex-1 resize-none rounded bg-white px-4 py-3 outline-brand-500 dark:bg-slate-800"
        />
        <button type="button" className="grid h-11 w-11 place-items-center rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800" title="Voice note">
          <FiMic />
        </button>
        <button className="grid h-11 w-11 place-items-center rounded bg-brand-600 text-white" title="Send">
          <FiSend />
        </button>
      </div>
    </form>
  );
}
