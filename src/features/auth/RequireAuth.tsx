import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { selectUser } from './authSlice';
import type { Role } from './types';

/** Route guard. It improves UX only; a real backend must check permissions itself. */
export function RequireAuth({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const user = useSelector(selectUser);
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
