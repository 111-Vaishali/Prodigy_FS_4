import { NavLink, Outlet } from 'react-router-dom';
import { FiLogOut, FiMoon, FiSettings, FiSun, FiUsers } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import Avatar from '../components/Avatar.jsx';

export default function AppLayout() {
  const { user, logout, isAdmin } = useAuth();
  const { dark, toggleTheme } = useTheme();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside className="hidden w-16 flex-col items-center justify-between border-r border-slate-200 bg-white py-4 dark:border-slate-800 dark:bg-slate-900 md:flex">
        <div className="flex flex-col items-center gap-4">
          <NavLink to="/" className="grid h-10 w-10 place-items-center rounded bg-brand-600 text-white">
            C
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className="grid h-10 w-10 place-items-center rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Admin">
              <FiUsers />
            </NavLink>
          )}
          <NavLink to="/profile" className="grid h-10 w-10 place-items-center rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Profile">
            <FiSettings />
          </NavLink>
        </div>
        <div className="flex flex-col items-center gap-3">
          <button onClick={toggleTheme} className="grid h-10 w-10 place-items-center rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Theme">
            {dark ? <FiSun /> : <FiMoon />}
          </button>
          <button onClick={logout} className="grid h-10 w-10 place-items-center rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Logout">
            <FiLogOut />
          </button>
          <Avatar user={user} size="sm" />
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
