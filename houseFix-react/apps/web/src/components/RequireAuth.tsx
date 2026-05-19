import { useEffect, type PropsWithChildren } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { apiFetch } from '../lib/api';

export default function RequireAuth({ role, children }: PropsWithChildren<{ role?: 'manager' | 'employee' }>) {
  const { user, access } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!user && !access) {
      // Try refresh once on mount
      apiFetch('/api/auth/me').catch(() => {});
    }
  }, [user, access]);

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
}
