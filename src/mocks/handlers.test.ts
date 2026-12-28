import { setupServer } from 'msw/node';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { handlers } from './handlers';

const server = setupServer(...handlers);
beforeAll(() => server.listen());
afterAll(() => server.close());

const get = (path: string, token = 'mock-u2') =>
  fetch(`http://localhost/api${path}`, { headers: { Authorization: `Bearer ${token}` } });

it('filters the records on the server', async () => {
  const rows = (await (await get('/records?search=DISPOSED&departmentId=lab&wasteClass=B')).json()) as Record<string, string>[];
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.every((r) => r.status === 'disposed' && r.departmentId === 'lab' && r.wasteClass === 'B')).toBe(true);
});

it.each([
  ['admin', 'mock-u1', 200],
  ['manager', 'mock-u2', 403],
  ['head', 'mock-u3', 403],
  ['a guest', 'wrong', 401],
])('GET /users as %s', async (_, token, status) => {
  expect((await get('/users', token)).status).toBe(status);
});

it('returns one record by id, or 404', async () => {
  expect(await (await get('/records/WR-00015')).json()).toMatchObject({ id: 'WR-00015' });
  const missing = await get('/records/WR-99999');
  expect(missing.status).toBe(404);
  expect(await missing.json()).toEqual({ message: 'Record not found.' });
});
