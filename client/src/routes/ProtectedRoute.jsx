import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center dark:bg-slate-950 dark:text-white">Loading...</div>;
  return user ? <Outlet /> : <Navigate to="/auth" replace />;
}
