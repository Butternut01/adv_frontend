import { useEffect, useRef } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { kg, shortDate } from '@/shared/lib/format';
import { AsyncView } from '@/shared/ui';
import { useGetRecordQuery } from './recordsApi';

/** Nested page `/records/:id`. It is shown inside RecordsPage, above the table. */
export function RecordDetailsPage() {
  const { id = '' } = useParams();
  const { search } = useLocation();
  // `currentData` is empty while another record loads, so the old one is never shown under a new id.
  const { currentData, error, isFetching, refetch } = useGetRecordQuery(id);

  // The panel opens above the table: focus brings it into view and tells screen readers about it.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), [id]);

  return (
    <section className="card record-details" aria-labelledby="record-title">
      <header className="card-head">
        <h2 id="record-title" ref={heading} tabIndex={-1}>Record {id}</h2>
        {/* Keeps the query string, so the filters survive closing the panel. */}
        <Link to={{ pathname: '/records', search }}>Close</Link>
      </header>
      <AsyncView query={{ data: currentData, error, isFetching, refetch }}>
        {(record) => (
          <dl>
            <div><dt>Date</dt><dd>{shortDate(record.date)}</dd></div>
            <div><dt>Department</dt><dd>{record.departmentName}</dd></div>
            <div><dt>Waste class</dt><dd>{record.wasteClass}</dd></div>
            <div><dt>Weight</dt><dd>{kg(record.weight)}</dd></div>
            <div><dt>Containers</dt><dd>{record.containers}</dd></div>
            <div><dt>Weight per container</dt><dd>{kg(record.weight / record.containers)}</dd></div>
            <div><dt>Operator</dt><dd>{record.operator}</dd></div>
            <div><dt>Status</dt><dd>{record.status}</dd></div>
          </dl>
        )}
      </AsyncView>
    </section>
  );
}
