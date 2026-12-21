import { AsyncView } from '@/shared/ui';
import { DashboardView } from './DashboardView';
import { useGetSummaryQuery } from './dashboardApi';

/** Container: gets the data and leaves rendering to the presenter. */
export function DashboardPage() {
  const query = useGetSummaryQuery();
  return (
    <>
      <h1>Dashboard</h1>
      <AsyncView query={query}>{(summary) => <DashboardView summary={summary} />}</AsyncView>
    </>
  );
}
