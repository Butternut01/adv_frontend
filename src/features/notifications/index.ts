import { lazy } from 'react';

export { registerNotificationListeners } from './listeners';
export { notificationsReducer, selectOpenAlertCount } from './notificationsSlice';
export const NotificationsPage = lazy(() => import('./NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
export const SettingsPage = lazy(() => import('./SettingsPage').then((m) => ({ default: m.SettingsPage })));
