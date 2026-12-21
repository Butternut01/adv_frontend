import { expect, it } from 'vitest';
import type { WasteRecord } from './recordsApi';
import { filterRecords, nextSort, NO_FILTERS, sortRecords, summarize } from './recordsLogic';

const classes = ['A', 'B', 'C', 'D'] as const;
const statuses = ['collected', 'stored', 'disposed'] as const;
const records = Array.from({ length: 240 }, (_, i): WasteRecord => ({
  id: `WR-${i}`,
  date: '2026-01-02',
  departmentId: i % 2 ? 'lab' : 'icu',
  departmentName: i % 2 ? 'Laboratory' : 'Intensive care',
  wasteClass: classes[Math.floor(i / 2) % 4],
  weight: (i * 7) % 15,
  containers: 1,
  operator: 'A. Demo',
  status: statuses[i % 3],
}));

it('combines the filters and ignores case', () => {
  const rows = filterRecords(records, { search: 'DISPOSED', departmentId: 'lab', wasteClass: 'B' });
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.every((r) => r.status === 'disposed' && r.departmentId === 'lab' && r.wasteClass === 'B')).toBe(true);
  expect(filterRecords(records, NO_FILTERS)).toHaveLength(records.length);
});

it('sorts without changing its input; filtering before or after gives the same rows', () => {
  const sort = { key: 'weight', descending: true } as const;
  const filters = { ...NO_FILTERS, departmentId: 'icu' };
  const before = [...records];
  const rows = sortRecords(records, sort);
  expect(records).toEqual(before);
  expect(rows[0].weight).toBe(Math.max(...records.map((r) => r.weight)));
  // The initial variant filters first, the optimized one sorts first.
  expect(filterRecords(rows, filters)).toEqual(sortRecords(filterRecords(records, filters), sort));
});

it('toggles direction only when the same column is clicked', () => {
  expect(nextSort({ key: 'date', descending: false }, 'date')).toEqual({ key: 'date', descending: true });
  expect(nextSort({ key: 'date', descending: true }, 'weight')).toEqual({ key: 'weight', descending: false });
});

it('summarizes an empty list without dividing by zero', () => {
  expect(summarize([])).toEqual({ total: 0, average: 0, hazardous: 0 });
});
