import { useState } from 'react';
import { useGetDepartmentsQuery } from '@/shared/api/baseApi';
import { AsyncView } from '@/shared/ui';
import { useGetRecordsQuery, type WasteRecord } from './recordsApi';
import { filterRecords, nextSort, NO_FILTERS, sortRecords, summarize, type Sort } from './recordsLogic';
import { RecordRow, RecordsFilters, RecordsHeader, RecordsSummary } from './RecordsParts';

/**
 * INITIAL variant, kept as the baseline for measurements (`vite build --mode initial`).
 * Known problems: derived data is recomputed on every render, callbacks are new every time,
 * no row is memoized and all rows are in the DOM.
 */
function RecordsTable({ records }: { records: WasteRecord[] }) {
  const { data: departments = [] } = useGetDepartmentsQuery();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState<Sort>({ key: 'date', descending: true });
  const [selected, setSelected] = useState<string[]>([]);

  const rows = sortRecords(filterRecords(records, filters), sort);
  const toggle = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <div className="stack">
      <RecordsFilters filters={filters} departments={departments} onChange={setFilters} />
      <RecordsSummary summary={summarize(rows)} count={rows.length} selectedCount={selected.length} />
      <div className="card records" role="table" aria-label="Waste records" aria-rowcount={rows.length + 1}>
        <RecordsHeader sort={sort} onSort={(key) => setSort(nextSort(sort, key))} />
        <div className="records-body" role="rowgroup">
          {rows.map((record, index) => (
            <RecordRow key={record.id} record={record} rowIndex={index + 2} selected={selected.includes(record.id)} onToggle={(id) => toggle(id)} />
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
