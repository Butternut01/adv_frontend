import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { baseApi, baseQuery } from '@/shared/api/baseApi';
import type { WasteRecord } from './recordsApi';
import type { Filters } from './recordsLogic';

/** Asks the server for the records that match the filters. Aborting the thunk cancels the HTTP request. */
export const searchRecords = createAsyncThunk<WasteRecord[], Filters, { rejectValue: FetchBaseQueryError }>(
  'records/search',
  async ({ search, departmentId, wasteClass }, api) => {
    const params = {
      search: search || undefined,
      departmentId: departmentId || undefined,
      wasteClass: wasteClass || undefined,
    };
    const result = await baseQuery({ url: '/records', params }, { ...api, endpoint: 'searchRecords', type: 'query' }, {});
    return result.error ? api.rejectWithValue(result.error) : (result.data as WasteRecord[]);
  },
);

interface RecordsState {
  /** Undefined until the first answer. Kept while a new search is loading. */
  items?: WasteRecord[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error?: unknown;
  /** The newest request. Answers to any other request are out of date and ignored. */
  requestId?: string;
}

const initialState: RecordsState = { status: 'idle' };

const recordsSlice = createSlice({
  name: 'records',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(searchRecords.pending, (state, { meta }) => {
        state.status = 'loading';
        state.error = undefined;
        state.requestId = meta.requestId;
      })
      .addCase(searchRecords.fulfilled, (state, { payload, meta }) => {
        if (state.requestId !== meta.requestId) return;
        state.status = 'succeeded';
        state.items = payload;
      })
      .addCase(searchRecords.rejected, (state, { payload, error, meta }) => {
        if (state.requestId !== meta.requestId) return;
        // Cancelled on purpose (the user left the page): not an error to show.
        state.status = meta.aborted ? 'idle' : 'failed';
        state.error = meta.aborted ? undefined : (payload ?? error);
      })
      // Signing out resets the API cache; the records must not outlive it.
      .addCase(baseApi.util.resetApiState, () => initialState);
  },
  selectors: { selectRecords: (state) => state },
});

export const recordsReducer = recordsSlice.reducer;
export const { selectRecords } = recordsSlice.selectors;
