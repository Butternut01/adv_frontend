import { createSlice } from '@reduxjs/toolkit';
import { sessionExpired } from '@/shared/events';
import { session, TOKEN_KEY } from '@/shared/lib/storage';
import { authEndpoints } from './authApi';
import type { Session } from './types';

const authSlice = createSlice({
  name: 'auth',
  initialState: () => ({
    session: session.get<Session | null>(TOKEN_KEY, null),
    /** The user pressed Sign out, as opposed to an expired session. */
    signedOut: false,
  }),
  reducers: {
    loggedOut: (state) => {
      state.session = null;
      state.signedOut = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sessionExpired, (state) => {
        state.session = null;
      })
      .addMatcher(authEndpoints.login.matchFulfilled, (state, { payload }) => {
        state.session = payload;
        state.signedOut = false;
      });
  },
  selectors: {
    selectUser: (state) => state.session?.user ?? null,
    selectSignedOut: (state) => state.signedOut,
  },
});

export const authReducer = authSlice.reducer;
export const { loggedOut } = authSlice.actions;
export const { selectUser, selectSignedOut } = authSlice.selectors;
