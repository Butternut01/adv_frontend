import { combineReducers, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { authReducer, registerAuthListeners } from '@/features/auth';
import { notificationsReducer, registerNotificationListeners } from '@/features/notifications';
import { recordsReducer } from '@/features/records';
import { registerTaskListeners } from '@/features/tasks';
import { baseApi } from '@/shared/api/baseApi';

const rootReducer = combineReducers({
  auth: authReducer,
  notifications: notificationsReducer,
  records: recordsReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

/** Composition root: features are wired together here, not inside each other. */
export function createStore() {
  const listeners = createListenerMiddleware();
  registerAuthListeners(listeners);
  registerNotificationListeners(listeners);
  registerTaskListeners(listeners);
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault().prepend(listeners.middleware).concat(baseApi.middleware),
  });
}
