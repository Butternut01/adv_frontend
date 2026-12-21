import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import type { WasteRecord } from './recordsApi';
import { filterRecords, nextSort, NO_FILTERS, sortRecords, summarize, type Sort, type SortKey } from './recordsLogic';

/** Table state with memoized derived data and callbacks that never change identity. */
export function useRecordsTable(records: WasteRecord[]) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState<Sort>({ key: 'date', descending: true });
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());

  // The input updates at once; the heavy list follows in an interruptible render.
  const deferredFilters = useDeferredValue(filters);

  // Sorting comes first: typing in the search box then only filters an already sorted list.
  const sorted = useMemo(() => sortRecords(records, sort), [records, sort]);
  const rows = useMemo(() => filterRecords(sorted, deferredFilters), [sorted, deferredFilters]);
  const summary = useMemo(() => summarize(rows), [rows]);

  const onSort = useCallback((key: SortKey) => setSort((current) => nextSort(current, key)), []);
  const onToggle = useCallback((id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);

  return { filters, setFilters, sort, onSort, rows, summary, selected, onToggle };
}
