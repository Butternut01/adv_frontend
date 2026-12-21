import { baseApi } from '@/shared/api/baseApi';

interface NamedTotal { name: string; total: number }

export interface Summary {
  total30: number;
  changePercent: number;
  forecast7: number;
  openTasks: number;
  daily: { date: string; total: number }[];
  byDepartment: NamedTotal[];
  byClass: NamedTotal[];
}

export const { useGetSummaryQuery } = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSummary: build.query<Summary, void>({ query: () => '/summary', providesTags: ['Summary'] }),
  }),
});
