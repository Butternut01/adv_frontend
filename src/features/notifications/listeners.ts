import { isAnyOf, type ListenerMiddlewareInstance } from '@reduxjs/toolkit';
import { taskRequestCompleted } from '@/shared/events';
import { local } from '@/shared/lib/storage';
import { STORAGE_KEY, thresholdChanged, type NotificationsState } from './notificationsSlice';

/** Keeps thresholds and completed requests after a page reload. */
export function registerNotificationListeners({ startListening }: ListenerMiddlewareInstance) {
  startListening({
    matcher: isAnyOf(thresholdChanged, taskRequestCompleted),
    effect: (_, api) => {
      const { thresholds, requests } = (api.getState() as { notifications: NotificationsState }).notifications;
      const done = Object.fromEntries(Object.entries(requests).filter(([, status]) => status === 'done'));
      local.set(STORAGE_KEY, { thresholds, requests: done });
    },
  });
}
