import { describe, expect, it } from 'vitest';
import { addDays, evaluate, forecast } from './model';

const start = '2026-01-05';
const series = Array.from({ length: 70 }, (_, t) => ({
  date: addDays(start, t),
  value: 20 + (t % 7 === 0 ? 7 : 0),
}));

describe('baseline model', () => {
  it('continues dates and reproduces the weekly pattern', () => {
    const points = forecast(series, 14);
    expect(points).toHaveLength(14);
    expect(points[0].date).toBe(addDays(start, 70));
    expect(Math.abs(points[0].predicted - 27)).toBeLessThan(1);
    expect(Math.abs(points[1].predicted - 20)).toBeLessThan(1);
  });

  it('has a small holdout error on a noise-free series', () => {
    expect(evaluate(series).mae).toBeLessThan(1);
  });
});
