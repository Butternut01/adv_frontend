import { expect, it } from 'vitest';
import { toChartRows } from './chartData';

it('joins the forecast to the last actual value', () => {
  const rows = toChartRows({
    history: [{ date: '2026-01-01', value: 10 }],
    points: [{ date: '2026-01-02', predicted: 12, lower: 9, upper: 15 }],
  });
  expect(rows).toEqual([
    { date: '2026-01-01', actual: 10, predicted: 10, range: [10, 10] },
    { date: '2026-01-02', predicted: 12, range: [9, 15] },
  ]);
});
