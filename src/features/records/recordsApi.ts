import { baseApi } from '@/shared/api/baseApi';

export interface WasteRecord {
  id: string;
  date: string;
  departmentId: string;
  departmentName: string;
  wasteClass: 'A' | 'B' | 'C' | 'D';
  weight: number;
  containers: number;
  operator: string;
  status: 'collected' | 'stored' | 'disposed';
}

export const { useGetRecordsQuery, useGetRecordQuery } = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getRecords: build.query<WasteRecord[], void>({ query: () => '/records' }),
    getRecord: build.query<WasteRecord, string>({ query: (id) => `/records/${encodeURIComponent(id)}` }),
  }),
});
