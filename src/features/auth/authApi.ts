import { baseApi } from '@/shared/api/baseApi';
import type { Credentials, Session } from './types';

export const { useLoginMutation, endpoints: authEndpoints } = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<Session, Credentials>({
      query: (body) => ({ url: '/login', method: 'POST', body }),
    }),
  }),
});
