import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Navigate } from 'react-router-dom';
import { FiLock, FiMail, FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const { user, login, register: registerUser } = useAuth();
  const [mode, setMode] = useState('login');
  const { register, handleSubmit, formState, clearErrors } = useForm({ defaultValues: { remember: true } });
  const { errors } = formState;

  useEffect(() => {
    clearErrors();
  }, [clearErrors, mode]);

  if (user) return <Navigate to="/" replace />;

  const submit = async (values) => {
    try {
      if (mode === 'login') await login(values);
      else await registerUser(values);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-[#d9dbd5] p-4 dark:bg-slate-950">
      <div className="absolute left-0 top-0 h-56 w-full bg-brand-600" />
      <section className="relative grid w-full max-w-5xl overflow-hidden rounded bg-white shadow-soft dark:bg-slate-900 md:grid-cols-[1fr_420px]">
        <div className="hidden bg-ink p-10 text-white md:block">
          <div className="flex h-full flex-col justify-between">
            <div>
              <p className="text-sm uppercase tracking-widest text-brand-100">ChatSphere</p>
              <h1 className="mt-6 text-4xl font-bold leading-tight">Real-time conversations for teams and friends.</h1>
            </div>
            <div className="rounded bg-white/10 p-5">
              <p className="text-sm text-slate-200">Private chats, groups, media sharing, read receipts, notifications, and admin controls in one clean workspace.</p>
            </div>
          </div>
        </div>
        <form onSubmit={handleSubmit(submit)} className="p-6 sm:p-10">
          <h2 className="text-2xl font-bold">{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
          <p className="mt-1 text-sm text-slate-500">Use your ChatSphere credentials to continue.</p>
          <div className="mt-8 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="flex h-12 items-center gap-3 rounded border border-slate-200 px-3 dark:border-slate-700">
                  <FiUser className="text-slate-400" />
                  <input
                    {...register('name', {
                      required: mode === 'register' ? 'Name is required' : false,
                      minLength: { value: 2, message: 'Name must be at least 2 characters' }
                    })}
                    placeholder="Name"
                    className="min-w-0 flex-1 bg-transparent outline-none"
                  />
                </label>
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
              </div>
            )}
            <div>
              <label className="flex h-12 items-center gap-3 rounded border border-slate-200 px-3 dark:border-slate-700">
                <FiMail className="text-slate-400" />
                <input
                  {...register('email', { required: 'Email is required' })}
                  type="email"
                  placeholder="Email"
                  className="min-w-0 flex-1 bg-transparent outline-none"
                />
              </label>
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="flex h-12 items-center gap-3 rounded border border-slate-200 px-3 dark:border-slate-700">
                <FiLock className="text-slate-400" />
                <input
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 8, message: 'Password must be at least 8 characters' }
                  })}
                  type="password"
                  placeholder="Password"
                  className="min-w-0 flex-1 bg-transparent outline-none"
                />
              </label>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>
            {mode === 'login' && (
              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" {...register('remember')} className="h-4 w-4 accent-brand-600" />
                Remember me
              </label>
            )}
          </div>
          <button disabled={formState.isSubmitting} className="mt-6 h-12 w-full rounded bg-brand-600 font-semibold text-white disabled:opacity-60">
            {formState.isSubmitting ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
          <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="mt-4 w-full text-sm font-medium text-brand-700 dark:text-brand-100">
            {mode === 'login' ? 'Create a new account' : 'Already have an account'}
          </button>
        </form>
      </section>
    </main>
  );
}
