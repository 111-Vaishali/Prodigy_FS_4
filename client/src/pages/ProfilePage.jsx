import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiCamera, FiLock, FiSave } from 'react-icons/fi';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const profileForm = useForm({ defaultValues: { name: user?.name, bio: user?.bio } });
  const passwordForm = useForm();

  const updateProfile = async (values) => {
    const form = new FormData();
    form.append('name', values.name);
    form.append('bio', values.bio || '');
    if (values.avatar?.[0]) form.append('avatar', values.avatar[0]);
    const { data } = await api.patch('/auth/profile', form);
    updateUser(data);
    toast.success('Profile updated');
  };

  const changePassword = async (values) => {
    await api.patch('/auth/password', values);
    toast.success('Password changed');
    passwordForm.reset();
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-100 p-4 dark:bg-slate-950 sm:p-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Profile</h1>
        <form onSubmit={profileForm.handleSubmit(updateProfile)} className="mt-6 rounded bg-white p-6 shadow-sm dark:bg-slate-900">
          <div className="flex items-center gap-5">
            <Avatar user={user} size="lg" />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-slate-200 px-4 py-2 dark:border-slate-700">
              <FiCamera /> Avatar
              <input type="file" accept="image/*" {...profileForm.register('avatar')} className="hidden" />
            </label>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <input {...profileForm.register('name', { required: true })} className="h-12 rounded border border-slate-200 bg-transparent px-3 outline-brand-500 dark:border-slate-700" />
            <input value={user?.email || ''} disabled className="h-12 rounded border border-slate-200 bg-slate-50 px-3 text-slate-500 dark:border-slate-700 dark:bg-slate-800" />
          </div>
          <textarea {...profileForm.register('bio')} rows={4} className="mt-4 w-full rounded border border-slate-200 bg-transparent p-3 outline-brand-500 dark:border-slate-700" />
          <button className="mt-4 inline-flex items-center gap-2 rounded bg-brand-600 px-4 py-2 font-semibold text-white">
            <FiSave /> Save
          </button>
        </form>
        <form onSubmit={passwordForm.handleSubmit(changePassword)} className="mt-6 rounded bg-white p-6 shadow-sm dark:bg-slate-900">
          <h2 className="mb-4 flex items-center gap-2 font-semibold">
            <FiLock /> Change Password
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input {...passwordForm.register('currentPassword', { required: true })} type="password" placeholder="Current password" className="h-12 rounded border border-slate-200 bg-transparent px-3 outline-brand-500 dark:border-slate-700" />
            <input {...passwordForm.register('newPassword', { required: true, minLength: 8 })} type="password" placeholder="New password" className="h-12 rounded border border-slate-200 bg-transparent px-3 outline-brand-500 dark:border-slate-700" />
          </div>
          <button className="mt-4 rounded bg-slate-900 px-4 py-2 font-semibold text-white dark:bg-white dark:text-slate-900">Update Password</button>
        </form>
      </div>
    </div>
  );
}
