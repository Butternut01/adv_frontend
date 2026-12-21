import type { Forecast } from './forecastsApi';

export interface ChartRow { date: string; actual?: number; predicted?: number; range?: [number, number] }

/** Merges history and forecast into rows, joined at the last actual value. */
export function toChartRows({ history, points }: Pick<Forecast, 'history' | 'points'>): ChartRow[] {
  const rows: ChartRow[] = history.map((p) => ({ date: p.date, actual: p.value }));
  const last = rows.at(-1);
  if (last?.actual !== undefined) {
    last.predicted = last.actual;
    last.range = [last.actual, last.actual];
  }
  return rows.concat(
    points.map((p) => ({ date: p.date, predicted: p.predicted, range: [p.lower, p.upper] })),
  );
}
