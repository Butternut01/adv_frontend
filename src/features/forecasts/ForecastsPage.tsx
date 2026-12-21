import { useState } from 'react';
import { useGetDepartmentsQuery } from '@/shared/api/baseApi';
import type { Department } from '@/shared/api/types';
import { AsyncView } from '@/shared/ui';
import { HORIZONS, useGetForecastQuery, type Horizon } from './forecastsApi';
import { ForecastView } from './ForecastView';

function ForecastPanel({ departments }: { departments: Department[] }) {
  const [departmentId, setDepartmentId] = useState(departments[0].id);
  const [horizon, setHorizon] = useState<Horizon>(14);
  const { currentData, error, isFetching, refetch } = useGetForecastQuery({ departmentId, horizon });

  return (
    <>
      <div className="filters">
        <label>Department
          <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label>Horizon
          <select value={horizon} onChange={(e) => setHorizon(Number(e.target.value) as Horizon)}>
            {HORIZONS.map((h) => <option key={h} value={h}>{h} days</option>)}
          </select>
        </label>
      </div>
      {/* currentData (not data): never show one department's forecast under another's name. */}
      <AsyncView query={{ data: currentData, error, isFetching, refetch }}>
        {(forecast) => <ForecastView forecast={forecast} />}
      </AsyncView>
    </>
  );
}

export function ForecastsPage() {
  const departments = useGetDepartmentsQuery();
  return (
    <>
      <h1>Forecasts</h1>
      <AsyncView query={departments}>{(list) => <ForecastPanel departments={list} />}</AsyncView>
    </>
  );
}
