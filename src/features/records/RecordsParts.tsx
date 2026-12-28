import { NavLink } from 'react-router-dom';
import type { Department } from '@/shared/api/types';
import { kg, shortDate } from '@/shared/lib/format';
import { StatTile } from '@/shared/ui';
import type { WasteRecord } from './recordsApi';
import type { Filters, Sort, SortKey, summarize } from './recordsLogic';

/*
 * Plain presenters shared by every build variant (see docs/PERFORMANCE.md).
 * The variants differ only in how they call these components, so the comparison is fair.
 */

export const ROW_HEIGHT = 40;

const columns: { key: SortKey; title: string }[] = [
  { key: 'id', title: 'Record' },
  { key: 'date', title: 'Date' },
  { key: 'departmentName', title: 'Department' },
  { key: 'wasteClass', title: 'Class' },
  { key: 'weight', title: 'Weight' },
  { key: 'containers', title: 'Containers' },
  { key: 'operator', title: 'Operator' },
  { key: 'status', title: 'Status' },
];

interface FiltersProps { filters: Filters; departments: Department[]; onChange: (filters: Filters) => void }

export function RecordsFilters({ filters, departments, onChange }: FiltersProps) {
  return (
    <div className="filters">
      <label>Search
        <input type="search" value={filters.search} placeholder="Record, operator, status" onChange={(e) => onChange({ ...filters, search: e.target.value })} />
      </label>
      <label>Department
        <select value={filters.departmentId} onChange={(e) => onChange({ ...filters, departmentId: e.target.value })}>
          <option value="">All</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </label>
      <label>Class
        <select value={filters.wasteClass} onChange={(e) => onChange({ ...filters, wasteClass: e.target.value })}>
          <option value="">All</option>
          {['A', 'B', 'C', 'D'].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
    </div>
  );
}

interface SummaryProps { summary: ReturnType<typeof summarize>; count: number; selectedCount: number }

export function RecordsSummary({ summary, count, selectedCount }: SummaryProps) {
  return (
    <div className="tiles">
      <StatTile label="Records" value={count.toLocaleString('en-US')} note={`${selectedCount} selected`} />
      <StatTile label="Total weight" value={kg(summary.total)} note={`${kg(summary.average)} per record`} />
      <StatTile label="Hazardous (B, C, D)" value={kg(summary.hazardous)} />
    </div>
  );
}

export function RecordsHeader({ sort, onSort }: { sort: Sort; onSort: (key: SortKey) => void }) {
  return (
    <div className="record-row record-head" role="row">
      <span role="columnheader" aria-label="Selected" />
      {columns.map(({ key, title }) => {
        const active = sort.key === key;
        return (
          <span key={key} role="columnheader" aria-sort={active ? (sort.descending ? 'descending' : 'ascending') : 'none'}>
            <button onClick={() => onSort(key)}>{title}{active && (sort.descending ? ' ↓' : ' ↑')}</button>
          </span>
        );
      })}
    </div>
  );
}

export interface RecordRowProps {
  record: WasteRecord;
  rowIndex: number;
  selected: boolean;
  /** Address of the details page. The study variants have no links, so their cost does not change. */
  to?: string;
  onToggle: (id: string) => void;
}

export function RecordRow({ record, rowIndex, selected, to, onToggle }: RecordRowProps) {
  return (
    <div className={selected ? 'record-row selected' : 'record-row'} role="row" aria-rowindex={rowIndex}>
      <span role="cell"><input type="checkbox" checked={selected} aria-label={`Select ${record.id}`} onChange={() => onToggle(record.id)} /></span>
      <span role="cell">{to ? <NavLink to={to}>{record.id}</NavLink> : record.id}</span>
      <span role="cell">{shortDate(record.date)}</span>
      <span role="cell">{record.departmentName}</span>
      <span role="cell">{record.wasteClass}</span>
      <span role="cell">{kg(record.weight)}</span>
      <span role="cell">{record.containers}</span>
      <span role="cell">{record.operator}</span>
      <span role="cell">{record.status}</span>
    </div>
  );
}
