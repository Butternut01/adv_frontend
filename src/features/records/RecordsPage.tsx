import { Suspense, useMemo } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { List, type RowComponentProps } from 'react-window';
import { useGetDepartmentsQuery } from '@/shared/api/baseApi';
import type { Department } from '@/shared/api/types';
import { AsyncView } from '@/shared/ui';
import { MemoFilters, MemoHeader, MemoRow, MemoSummary } from './MemoParts';
import type { WasteRecord } from './recordsApi';
import { summarize } from './recordsLogic';
import { ROW_HEIGHT } from './RecordsParts';
import { useRecordsSearch } from './useRecordsSearch';
import { useSortAndSelection } from './useRecordsTable';

const NO_DEPARTMENTS: Department[] = [];

interface RowData {
  rows: WasteRecord[];
  selected: ReadonlySet<string>;
  /** The current query string: links to a record keep the filters. */
  search: string;
  onToggle: (id: string) => void;
}

/**
 * Thin adapter between react-window and MemoRow. The list creates a new `style` object on every
 * render, so it stays on this wrapper: passed to MemoRow, it would defeat the memoization.
 */
function VirtualRow({ index, style, rows, selected, search, onToggle }: RowComponentProps<RowData>) {
  const record = rows[index];
  return (
    <div style={style} role="presentation">
      <MemoRow record={record} rowIndex={index + 2} selected={selected.has(record.id)} to={`/records/${record.id}${search}`} onToggle={onToggle} />
    </div>
  );
}

/** Only the visible rows, plus a few spare ones, exist in the DOM. */
function RecordsTable({ records }: { records: WasteRecord[] }) {
  const { sorted: rows, sort, onSort, selected, onToggle } = useSortAndSelection(records);
  const summary = useMemo(() => summarize(rows), [rows]);
  const { search } = useLocation();
  const rowProps = useMemo(() => ({ rows, selected, search, onToggle }), [rows, selected, search, onToggle]);
  return (
    <div className="stack">
      <MemoSummary summary={summary} count={rows.length} selectedCount={selected.size} />
      <div className="card records" role="table" aria-label="Waste records" aria-rowcount={rows.length + 1}>
        <MemoHeader sort={sort} onSort={onSort} />
        <List className="records-body" role="rowgroup" rowComponent={VirtualRow} rowCount={rows.length} rowHeight={ROW_HEIGHT} rowProps={rowProps} />
      </div>
    </div>
  );
}

export function RecordsPage() {
  const { data: departments = NO_DEPARTMENTS } = useGetDepartmentsQuery();
  const { filters, onChange, query } = useRecordsSearch();
  return (
    <div className="stack">
      <h1>Waste records</h1>
      {/* Outside AsyncView, so the input keeps its focus while results load or fail. */}
      <MemoFilters filters={filters} departments={departments} onChange={onChange} />
      {/* The nested page /records/:id. Its own Suspense keeps the table visible while its code loads. */}
      <Suspense fallback={<div className="card skeleton" role="status">Loading record…</div>}>
        <Outlet />
      </Suspense>
      <AsyncView query={query}>{(records) => <RecordsTable records={records} />}</AsyncView>
    </div>
  );
}
