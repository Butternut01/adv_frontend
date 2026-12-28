import { useState, type FormEvent } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation, type Location } from 'react-router-dom';
import { errorMessage } from '@/shared/api/errorMessage';
import { useLoginMutation } from './authApi';
import { selectUser } from './authSlice';

export function LoginPage() {
  const user = useSelector(selectUser);
  const from = (useLocation().state as { from?: Location } | null)?.from;
  const [login, { isLoading, error }] = useLoginMutation();
  const [username, setUsername] = useState('manager');
  const [password, setPassword] = useState('demo');

  if (user) return <Navigate to={from ?? '/'} replace />;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void login({ username, password });
  };

  return (
    <main className="login">
      <form className="card form" onSubmit={submit}>
        <h1>MedWaste Forecast</h1>
        <p className="muted">Demo accounts: admin, manager, head. Password: demo.</p>
        <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></label>
        {error && <p className="error-text" role="alert">{errorMessage(error)}</p>}
        <button className="primary" disabled={isLoading}>{isLoading ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}
