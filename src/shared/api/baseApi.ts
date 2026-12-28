import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { API_URL } from '@/shared/config';
import { sessionExpired } from '@/shared/events';
import { session, TOKEN_KEY } from '@/shared/lib/storage';
import type { Department } from './types';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers) => {
    const token = session.get<{ token: string } | null>(TOKEN_KEY, null)?.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

/** Adds the token and reports an expired session. Shared by RTK Query and the hand-written thunks. */
export const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extra,
) => {
  const result = await rawBaseQuery(args, api, extra);
  if (result.error?.status === 401 && api.endpoint !== 'login') api.dispatch(sessionExpired());
  return result;
};

/** One API instance (one cache). Each feature injects its own endpoints into it. */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Task', 'Summary'],
  endpoints: (build) => ({
    getDepartments: build.query<Department[], void>({ query: () => '/departments' }),
  }),
});

export const { useGetDepartmentsQuery } = baseApi;
