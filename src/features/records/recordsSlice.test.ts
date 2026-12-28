import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { baseApi } from '@/shared/api/baseApi';
import { NO_FILTERS } from './recordsLogic';
import { recordsReducer, searchRecords, selectRecords } from './recordsSlice';
import { filtersFromUrl, filtersToUrl } from './recordsUrl';

// Node has no page origin, so the API address must be absolute here.
vi.mock('@/shared/config', () => ({ API_URL: 'http://localhost/api' }));

/** A fake server: each request waits until the test answers it. */
let requests: { url: URL; signal: AbortSignal; answer: (body: unknown, status?: number) => void }[];
beforeEach(() => {
  requests = [];
  vi.stubGlobal('fetch', (request: Request) =>
    new Promise<Response>((resolve) => {
      requests.push({
        url: new URL(request.url),
        signal: request.signal,
        answer: (body, status = 200) => resolve(Response.json(body, { status })),
      });
    }));
});
afterEach(() => vi.unstubAllGlobals());

const createStore = () => configureStore({ reducer: { records: recordsReducer } });
const find = (search: string) => searchRecords({ ...NO_FILTERS, search });
const sent = (count: number) => vi.waitFor(() => expect(requests).toHaveLength(count));

it('goes from loading to success and sends only the filters in use', async () => {
  const store = createStore();
  const done = store.dispatch(searchRecords({ search: 'lab', departmentId: '', wasteClass: 'B' }));
  expect(selectRecords(store.getState()).status).toBe('loading');
  await sent(1);
  expect(requests[0].url.search).toBe('?search=lab&wasteClass=B');
  requests[0].answer([{ id: 'WR-1' }]);
  await done;
  expect(selectRecords(store.getState())).toMatchObject({ status: 'succeeded', items: [{ id: 'WR-1' }] });
});

it('keeps the server message when the request fails', async () => {
  const store = createStore();
  const done = store.dispatch(find('lab'));
  await sent(1);
  requests[0].answer({ message: 'down' }, 500);
  await done;
  expect(selectRecords(store.getState())).toMatchObject({ status: 'failed', error: { status: 500, data: { message: 'down' } } });
});

it('race condition: a late answer to an old search does not replace the new one', async () => {
  const store = createStore();
  const old = store.dispatch(find('sur'));
  const latest = store.dispatch(find('surgery'));
  await sent(2);
  requests[1].answer([{ id: 'new' }]);
  await latest;
  requests[0].answer([{ id: 'old' }]);
  await old;
  expect(selectRecords(store.getState()).items).toEqual([{ id: 'new' }]);
});

it('abort cancels the HTTP request and is not shown as an error', async () => {
  const store = createStore();
  const request = store.dispatch(find('sur'));
  await sent(1);
  request.abort();
  await request;
  expect(requests[0].signal.aborted).toBe(true);
  expect(selectRecords(store.getState())).toMatchObject({ status: 'idle', error: undefined });
});

it('forgets the records when the API cache is reset at sign-out', async () => {
  const store = createStore();
  const done = store.dispatch(find('lab'));
  await sent(1);
  requests[0].answer([{ id: 'WR-1' }]);
  await done;
  store.dispatch(baseApi.util.resetApiState());
  expect(selectRecords(store.getState())).toEqual({ status: 'idle' });
});

it('reads filters from the URL and writes them back', () => {
  const filters = { search: 'a & b', departmentId: 'icu', wasteClass: 'B' };
  const url = filtersToUrl(new URLSearchParams('page=2'), filters);
  expect(url.get('page')).toBe('2');
  expect(filtersFromUrl(url)).toEqual(filters);
  expect(filtersToUrl(url, NO_FILTERS).toString()).toBe('page=2');
  expect(filtersFromUrl(new URLSearchParams('class=X'))).toEqual(NO_FILTERS);
});
