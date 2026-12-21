import { useMemo } from 'react';
import { List, type RowComponentProps } from 'react-window';
import { useGetDepartmentsQuery } from '@/shared/api/baseApi';
import type { Department } from '@/shared/api/types';
import { AsyncView } from '@/shared/ui';
import { MemoFilters, MemoHeader, MemoRow, MemoSummary } from './MemoParts';
import { useGetRecordsQuery, type WasteRecord } from './recordsApi';
import { ROW_HEIGHT } from './RecordsParts';
import { useRecordsTable } from './useRecordsTable';

const NO_DEPARTMENTS: Department[] = [];

interface RowData {
  rows: WasteRecord[];
  selected: ReadonlySet<string>;
  onToggle: (id: string) => void;
}

/**
 * Thin adapter between react-window and MemoRow. The list creates a new `style` object on every
 * render, so it stays on this wrapper: passed to MemoRow, it would defeat the memoization.
 */
function VirtualRow({ index, style, rows, selected, onToggle }: RowComponentProps<RowData>) {
  const record = rows[index];
  return (
    <div style={style} role="presentation">
      <MemoRow record={record} rowIndex={index + 2} selected={selected.has(record.id)} onToggle={onToggle} />
    </div>
  );
}

/** Only the visible rows, plus a few spare ones, exist in the DOM. */
function RecordsTable({ records }: { records: WasteRecord[] }) {
  const { data: departments = NO_DEPARTMENTS } = useGetDepartmentsQuery();
  const table = useRecordsTable(records);
  const { rows, selected, onToggle } = table;
  const rowProps = useMemo(() => ({ rows, selected, onToggle }), [rows, selected, onToggle]);
  return (
    <div className="stack">
      <MemoFilters filters={table.filters} departments={departments} onChange={table.setFilters} />
      <MemoSummary summary={table.summary} count={rows.length} selectedCount={selected.size} />
      <div className="card records" role="table" aria-label="Waste records" aria-rowcount={rows.length + 1}>
        <MemoHeader sort={table.sort} onSort={table.onSort} />
        <List className="records-body" role="rowgroup" rowComponent={VirtualRow} rowCount={rows.length} rowHeight={ROW_HEIGHT} rowProps={rowProps} />
      </div>
    </div>
  );
}

export function RecordsPage() {
  const query = useGetRecordsQuery();
  return (
    <>
      <h1>Waste records</h1>
      <AsyncView query={query}>{(records) => <RecordsTable records={records} />}</AsyncView>
    </>
  );
}
