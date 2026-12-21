import type { ReactNode } from 'react';
import { errorMessage } from '@/shared/api/errorMessage';

export function Card({ title, actions, children }: { title?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="card">
      {(title || actions) && (
        <header className="card-head">
          {title && <h2>{title}</h2>}
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function StatTile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="card stat">
      <span className="muted">{label}</span>
      <strong>{value}</strong>
      {note && <small className="muted">{note}</small>}
    </div>
  );
}

interface AsyncViewProps<T> {
  query: { data?: T; error?: unknown; isFetching: boolean; refetch: () => unknown };
  children: (data: T) => ReactNode;
}

/** Renders the loading, error and success states of a query in one consistent way. */
export function AsyncView<T>({ query, children }: AsyncViewProps<T>) {
  const { data, error, isFetching, refetch } = query;
  if (error && !isFetching) {
    return (
      <div className="card error" role="alert">
        <p>⚠ {errorMessage(error)}</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data === undefined) {
    return <div className="card skeleton" role="status">Loading…</div>;
  }
  return <div className={isFetching ? 'refreshing' : undefined} aria-busy={isFetching}>{children(data)}</div>;
}
