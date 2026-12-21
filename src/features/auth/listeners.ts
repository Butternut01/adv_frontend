import { isAnyOf, type ListenerMiddlewareInstance } from '@reduxjs/toolkit';
import { baseApi } from '@/shared/api/baseApi';
import { sessionExpired } from '@/shared/events';
import { session, TOKEN_KEY } from '@/shared/lib/storage';
import { authEndpoints } from './authApi';
import { loggedOut } from './authSlice';

/** Side effects of authentication: session storage and clearing cached data. */
export function registerAuthListeners({ startListening }: ListenerMiddlewareInstance) {
  startListening({
    matcher: authEndpoints.login.matchFulfilled,
    effect: ({ payload }) => session.set(TOKEN_KEY, payload),
  });
  startListening({
    matcher: isAnyOf(loggedOut, sessionExpired),
    effect: (_, api) => {
      session.remove(TOKEN_KEY);
      api.dispatch(baseApi.util.resetApiState());
    },
  });
}
