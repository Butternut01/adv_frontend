import { expect, it } from 'vitest';
import { wasteRecords } from './data';

it('serves 5,000 unique records, the same ones on every call', () => {
  const records = wasteRecords();
  expect(new Set(records.map((r) => r.id)).size).toBe(5000);
  expect(wasteRecords()).toEqual(records);
});
