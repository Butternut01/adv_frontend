import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { AccessDenied } from './AccessDenied';
import { selectSignedOut, selectUser } from './authSlice';
import { canOpen, type RestrictedModule } from './permissions';

/** Route guard. It improves UX only; the server must check permissions itself. */
export function RequireAuth({ module, children }: { module?: RestrictedModule; children: ReactNode }) {
  const user = useSelector(selectUser);
  const signedOut = useSelector(selectSignedOut);
  const location = useLocation();
  if (!user) {
    // Return to this page after signing in, unless the user left on purpose: the next one may be someone else.
    return <Navigate to="/login" replace state={signedOut ? null : { from: location }} />;
  }
  if (module && !canOpen(user.role, module)) return <AccessDenied />;
  return children;
}
