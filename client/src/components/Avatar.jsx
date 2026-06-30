import { initials, mediaUrl } from '../utils/format.js';

const sizes = {
  sm: 'h-9 w-9 text-sm',
  md: 'h-11 w-11 text-base',
  lg: 'h-20 w-20 text-2xl'
};

export default function Avatar({ user, size = 'md', online = false }) {
  const url = mediaUrl(user?.avatar?.url);
  return (
    <div className="relative shrink-0">
      {url ? (
        <img src={url} alt={user?.name || 'Avatar'} className={`${sizes[size]} rounded-full object-cover`} />
      ) : (
        <div className={`${sizes[size]} grid place-items-center rounded-full bg-brand-100 font-semibold text-brand-700`}>
          {initials(user?.name)}
        </div>
      )}
      {online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-brand-500 dark:border-slate-900" />}
    </div>
  );
}
