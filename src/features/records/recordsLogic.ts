import type { WasteRecord } from './recordsApi';

export type SortKey = 'id' | 'date' | 'departmentName' | 'wasteClass' | 'weight' | 'containers' | 'operator' | 'status';
export interface Sort { key: SortKey; descending: boolean }
export interface Filters { search: string; departmentId: string; wasteClass: string }

export const NO_FILTERS: Filters = { search: '', departmentId: '', wasteClass: '' };

export function filterRecords(records: WasteRecord[], { search, departmentId, wasteClass }: Filters) {
  const text = search.trim().toLowerCase();
  return records.filter(
    (r) =>
      (!departmentId || r.departmentId === departmentId) &&
      (!wasteClass || r.wasteClass === wasteClass) &&
      (!text || `${r.id} ${r.departmentName} ${r.operator} ${r.status}`.toLowerCase().includes(text)),
  );
}

export function sortRecords(records: WasteRecord[], { key, descending }: Sort) {
  const direction = descending ? -1 : 1;
  return [...records].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    const order = typeof x === 'number' ? x - (y as number) : x.localeCompare(y as string);
    return order * direction;
  });
}

export function summarize(records: WasteRecord[]) {
  const total = records.reduce((sum, r) => sum + r.weight, 0);
  return {
    total,
    average: records.length ? total / records.length : 0,
    hazardous: records.reduce((sum, r) => (r.wasteClass === 'A' ? sum : sum + r.weight), 0),
  };
}

export const nextSort = (sort: Sort, key: SortKey): Sort =>
  ({ key, descending: sort.key === key && !sort.descending });
