/**
 * Stand-in for the dissertation model: linear trend + day-of-week effect,
 * fitted by least squares. It runs on synthetic data only.
 */
export interface DayValue { date: string; value: number }

const DAY = 86_400_000;
export const addDays = (iso: string, days: number) =>
  new Date(Date.parse(iso) + days * DAY).toISOString().slice(0, 10);
const weekday = (iso: string) => new Date(iso).getUTCDay();
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const round = (x: number) => Math.round(x * 10) / 10;

export function fit(series: DayValue[]) {
  const values = series.map((p) => p.value);
  const tMean = (series.length - 1) / 2;
  const yMean = mean(values);
  let numerator = 0;
  let denominator = 0;
  values.forEach((y, t) => {
    numerator += (t - tMean) * (y - yMean);
    denominator += (t - tMean) ** 2;
  });
  const slope = numerator / denominator;
  const trend = (t: number) => yMean + slope * (t - tMean);
  const seasonal = Array.from({ length: 7 }, (_, day) =>
    mean(series.flatMap((p, t) => (weekday(p.date) === day ? [p.value - trend(t)] : []))),
  );
  const predict = (t: number, date: string) => Math.max(0, trend(t) + seasonal[weekday(date)]);
  const sigma = Math.sqrt(mean(series.map((p, t) => (p.value - predict(t, p.date)) ** 2)));
  return { predict, sigma };
}

export function forecast(series: DayValue[], horizon: number) {
  const model = fit(series);
  const last = series[series.length - 1].date;
  return Array.from({ length: horizon }, (_, i) => {
    const date = addDays(last, i + 1);
    const predicted = model.predict(series.length + i, date);
    const margin = 1.96 * model.sigma;
    return {
      date,
      predicted: round(predicted),
      lower: round(Math.max(0, predicted - margin)),
      upper: round(predicted + margin),
    };
  });
}

/** Errors on the last `holdout` days, which the model does not see while fitting. */
export function evaluate(series: DayValue[], holdout = 14) {
  const train = series.slice(0, -holdout);
  const test = series.slice(-holdout);
  const model = fit(train);
  const errors = test.map((p, i) => p.value - model.predict(train.length + i, p.date));
  return {
    mae: round(mean(errors.map(Math.abs))),
    rmse: round(Math.sqrt(mean(errors.map((e) => e * e)))),
    mape: round(100 * mean(errors.map((e, i) => Math.abs(e / test[i].value)))),
  };
}
