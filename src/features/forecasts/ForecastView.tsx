import { useMemo } from 'react';
import { kg, shortDate } from '@/shared/lib/format';
import { Card, StatTile } from '@/shared/ui';
import { toChartRows } from './chartData';
import { ForecastChart } from './ForecastChart';
import type { Forecast } from './forecastsApi';

export function ForecastView({ forecast }: { forecast: Forecast }) {
  const rows = useMemo(() => toChartRows(forecast), [forecast]);
  const { mae, rmse, mape } = forecast.metrics;
  return (
    <div className="stack">
      <Card title={`${forecast.departmentName}: daily waste (kg)`}>
        <ForecastChart rows={rows} />
        <p className="muted">Model: {forecast.model}</p>
      </Card>
      <div className="tiles">
        <StatTile label="MAE" value={kg(mae)} note="Mean absolute error, 14-day holdout" />
        <StatTile label="RMSE" value={kg(rmse)} note="Penalizes large errors more" />
        <StatTile label="MAPE" value={`${mape}%`} note="Mean absolute percentage error" />
      </div>
      <Card>
        <details>
          <summary>Show forecast as a table</summary>
          <table>
            <thead><tr><th>Date</th><th>Forecast</th><th>Lower 95%</th><th>Upper 95%</th></tr></thead>
            <tbody>
              {forecast.points.map((p) => (
                <tr key={p.date}><td>{shortDate(p.date)}</td><td>{kg(p.predicted)}</td><td>{kg(p.lower)}</td><td>{kg(p.upper)}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      </Card>
    </div>
  );
}
