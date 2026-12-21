import { useGetDepartmentsQuery } from '@/shared/api/baseApi';
import type { Department } from '@/shared/api/types';
import { AsyncView } from '@/shared/ui';
import { MemoFilters, MemoHeader, MemoRow, MemoSummary } from './MemoParts';
import { useGetRecordsQuery, type WasteRecord } from './recordsApi';
import { useRecordsTable } from './useRecordsTable';

const NO_DEPARTMENTS: Department[] = [];

/** MEMO variant for measurements only (`vite build --mode memo`): memoization without virtualization. */
function RecordsTable({ records }: { records: WasteRecord[] }) {
  const { data: departments = NO_DEPARTMENTS } = useGetDepartmentsQuery();
  const table = useRecordsTable(records);
  return (
    <div className="stack">
      <MemoFilters filters={table.filters} departments={departments} onChange={table.setFilters} />
      <MemoSummary summary={table.summary} count={table.rows.length} selectedCount={table.selected.size} />
      <div className="card records" role="table" aria-label="Waste records" aria-rowcount={table.rows.length + 1}>
        <MemoHeader sort={table.sort} onSort={table.onSort} />
        <div className="records-body" role="rowgroup">
          {table.rows.map((record, index) => (
            <MemoRow key={record.id} record={record} rowIndex={index + 2} selected={table.selected.has(record.id)} onToggle={table.onToggle} />
          ))}
        </div>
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
