import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Navigate } from 'react-router-dom';
import { FiTrash2, FiUsers } from 'react-icons/fi';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

export default function AdminPage() {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);

  const load = async () => {
    const [statsRes, usersRes] = await Promise.all([api.get('/users/admin/stats/overview'), api.get('/users/admin/manage')]);
    setStats(statsRes.data);
    setUsers(usersRes.data);
  };

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  if (!isAdmin) return <Navigate to="/" replace />;

  const remove = async (id) => {
    await api.delete(`/users/admin/manage/${id}`);
    toast.success('User deleted');
    load();
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-100 p-4 dark:bg-slate-950 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ['Users', stats?.users || 0],
            ['Conversations', stats?.conversations || 0],
            ['Groups', stats?.groups || 0]
          ].map(([label, value]) => (
            <div key={label} className="rounded bg-white p-5 shadow-sm dark:bg-slate-900">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>
        <section className="mt-6 rounded bg-white shadow-sm dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-200 p-4 font-semibold dark:border-slate-800">
            <FiUsers /> Manage Users
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {users.map((person) => (
              <div key={person._id} className="flex items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar user={person} online={person.isOnline} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{person.name}</p>
                    <p className="truncate text-sm text-slate-500">{person.email}</p>
                  </div>
                </div>
                <button onClick={() => remove(person._id)} className="grid h-10 w-10 place-items-center rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30" title="Delete user">
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
