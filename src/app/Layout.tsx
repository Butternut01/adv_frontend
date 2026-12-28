import { Suspense, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Outlet } from 'react-router-dom';
import { canOpen, loggedOut, selectUser } from '@/features/auth';
import { useForecastMonitoring } from '@/features/forecasts';
import { selectOpenAlertCount } from '@/features/notifications';
import { USE_MOCKS } from '@/shared/config';
import { FAIL_KEY, local } from '@/shared/lib/storage';

function ErrorSimulator() {
  const [enabled, setEnabled] = useState(() => local.get(FAIL_KEY, false));
  const toggle = (value: boolean) => {
    local.set(FAIL_KEY, value);
    setEnabled(value);
  };
  return (
    <label className="toggle">
      <input type="checkbox" checked={enabled} onChange={(e) => toggle(e.target.checked)} />
      Simulate API errors
    </label>
  );
}

export function Layout() {
  useForecastMonitoring();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const alertCount = useSelector(selectOpenAlertCount);

  return (
    <div className="shell">
      <aside>
        <div className="brand">MedWaste Forecast</div>
        <nav>
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/forecasts">Forecasts</NavLink>
          <NavLink to="/records">Records</NavLink>
          <NavLink to="/tasks">Tasks</NavLink>
          <NavLink to="/notifications">Notifications{alertCount > 0 && <span className="badge">{alertCount}</span>}</NavLink>
          {canOpen(user?.role, 'settings') && <NavLink to="/settings">Settings</NavLink>}
          {canOpen(user?.role, 'users') && <NavLink to="/users">Users</NavLink>}
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <div className="aside-foot">
          {USE_MOCKS && <><small className="muted">Simulated data</small><ErrorSimulator /></>}
          <button onClick={() => dispatch(loggedOut())}>Sign out</button>
        </div>
      </aside>
      <main>
        {/* Inside the layout, so the menu stays usable while a page chunk is loading. */}
        <Suspense fallback={<div className="card skeleton" role="status">Loading page…</div>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
