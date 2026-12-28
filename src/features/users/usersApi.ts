import { baseApi } from '@/shared/api/baseApi';

export interface Account { id: string; username: string; name: string; role: 'admin' | 'manager' | 'head' }

export const { useGetUsersQuery } = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** Administrators only: the server answers 403 to everyone else. */
    getUsers: build.query<Account[], void>({ query: () => '/users' }),
  }),
});
