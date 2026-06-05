import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen mesh-bg flex items-center justify-center"><div className="w-10 h-10 border-4 border-lavender-300 border-t-lavender-600 rounded-full animate-spin" /></div>;
  return user ? children : <Navigate to="/login" replace />;
}

export function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="min-h-screen mesh-bg flex items-center justify-center"><div className="w-10 h-10 border-4 border-lavender-300 border-t-lavender-600 rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}
