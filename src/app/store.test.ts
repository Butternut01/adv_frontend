import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { selectOpenAlertCount } from '@/features/notifications';
import { handlers } from '@/mocks/handlers';
import { forecastReceived, taskRequested } from '@/shared/events';
import { TOKEN_KEY } from '@/shared/lib/storage';
import { createStore } from './store';

// Node has no page origin, so the API address must be absolute here.
vi.mock('@/shared/config', async (load) => ({
  ...(await load<typeof import('@/shared/config')>()),
  API_URL: 'http://localhost/api',
}));

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  vi.stubGlobal('localStorage', memoryStorage());
  vi.stubGlobal('sessionStorage', memoryStorage());
  sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token: 'mock-u2', user: { id: 'u2', role: 'manager' } }));
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const id = 'surgery:2026-01-02';
const exceeding = forecastReceived({
  departmentId: 'surgery',
  departmentName: 'Surgery',
  horizon: 14,
  points: [{ date: '2026-01-02', predicted: 60 }, { date: '2026-01-03', predicted: 40 }],
});
const request = taskRequested({ sourceId: id, departmentId: 'surgery', dueDate: '2026-01-02', title: 'Extra pickup' });

it('forecast -> alert -> task: features cooperate only through events', async () => {
  const store = createStore();
  store.dispatch(exceeding);
  expect(selectOpenAlertCount(store.getState())).toBe(1);
  store.dispatch(request);
  await vi.waitFor(() => expect(store.getState().notifications.requests[id]).toBe('done'));
  expect(selectOpenAlertCount(store.getState())).toBe(0);
});

it('keeps the alert open when the task cannot be saved', async () => {
  server.use(http.post('*/api/tasks', () => HttpResponse.json({ message: 'down' }, { status: 500 })));
  const store = createStore();
  store.dispatch(exceeding);
  store.dispatch(request);
  await vi.waitFor(() => expect(store.getState().notifications.requests[id]).toBe('failed'));
  expect(selectOpenAlertCount(store.getState())).toBe(1);
});

it('signs the user out when the API answers 401', async () => {
  server.use(http.post('*/api/tasks', () => HttpResponse.json({ message: 'expired' }, { status: 401 })));
  const store = createStore();
  expect(store.getState().auth.session).not.toBeNull();
  store.dispatch(request);
  await vi.waitFor(() => expect(store.getState().auth.session).toBeNull());
});
