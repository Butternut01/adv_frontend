import { Area, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { kg, shortDate } from '@/shared/lib/format';
import type { ChartRow } from './chartData';

const formatValue = (value: unknown) =>
  Array.isArray(value) ? `${kg(Number(value[0]))} to ${kg(Number(value[1]))}` : kg(Number(value));

export function ForecastChart({ rows }: { rows: ChartRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={340}>
      <ComposedChart data={rows}>
        <CartesianGrid vertical={false} stroke="var(--grid)" />
        <XAxis dataKey="date" tickFormatter={shortDate} minTickGap={40} tickLine={false} stroke="var(--axis)" tick={{ fill: 'var(--muted)' }} />
        <YAxis width={44} axisLine={false} tickLine={false} />
        <Tooltip labelFormatter={(label) => shortDate(String(label))} formatter={(value, name) => [formatValue(value), name]} />
        <Legend formatter={(name) => <span style={{ color: 'var(--ink)' }}>{name}</span>} />
        <Area name="95% interval" dataKey="range" stroke="none" fill="var(--series-2)" fillOpacity={0.15} isAnimationActive={false} />
        <Line name="Actual" dataKey="actual" stroke="var(--series-1)" strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line name="Forecast" dataKey="predicted" stroke="var(--series-2)" strokeWidth={2} dot={false} isAnimationActive={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
