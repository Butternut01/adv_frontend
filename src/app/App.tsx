import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { LoginPage, ProfilePage, RequireAuth } from '@/features/auth';
import { DashboardPage } from '@/features/dashboard';
import { ForecastsPage } from '@/features/forecasts';
import { NotificationsPage, SettingsPage } from '@/features/notifications';
import { RecordsPage } from '@/features/records';
import { TasksPage } from '@/features/tasks';
import { Layout } from './Layout';

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth><Layout /></RequireAuth>,
    children: [
      { path: '/', element: <DashboardPage /> },
      { path: '/forecasts', element: <ForecastsPage /> },
      { path: '/records', element: <RecordsPage /> },
      { path: '/tasks', element: <TasksPage /> },
      { path: '/notifications', element: <NotificationsPage /> },
      { path: '/settings', element: <RequireAuth roles={['admin', 'manager']}><SettingsPage /></RequireAuth> },
      { path: '/profile', element: <ProfilePage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

export const App = () => <RouterProvider router={router} />;
