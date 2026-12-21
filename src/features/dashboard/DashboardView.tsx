import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { kg, shortDate } from '@/shared/lib/format';
import { Card, StatTile } from '@/shared/ui';
import type { Summary } from './dashboardApi';

function RankedBars({ data }: { data: { name: string; total: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={data.length * 44 + 10}>
      <BarChart data={data} layout="vertical" margin={{ right: 85 }}>
        <XAxis type="number" hide domain={[0, 'dataMax']} />
        <YAxis type="category" dataKey="name" width={170} axisLine={false} tickLine={false} />
        <Tooltip formatter={(value) => [kg(Number(value)), 'Last 30 days']} cursor={{ fill: 'var(--page)' }} />
        <Bar dataKey="total" fill="var(--series-1)" barSize={18} radius={[0, 4, 4, 0]} isAnimationActive={false}>
          <LabelList dataKey="total" position="right" fill="var(--ink)" formatter={(value) => kg(Number(value))} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Presenter: depends only on its props. */
export function DashboardView({ summary }: { summary: Summary }) {
  const sign = summary.changePercent > 0 ? '+' : '';
  return (
    <div className="stack">
      <div className="tiles">
        <StatTile label="Waste, last 30 days" value={kg(summary.total30)} note={`${sign}${summary.changePercent}% vs. previous 30 days`} />
        <StatTile label="Forecast, next 7 days" value={kg(summary.forecast7)} note="All departments" />
        <StatTile label="Open collection tasks" value={String(summary.openTasks)} />
      </div>
      <Card title="Daily waste, all departments (kg)">
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={summary.daily}>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis dataKey="date" tickFormatter={shortDate} minTickGap={40} tickLine={false} stroke="var(--axis)" tick={{ fill: 'var(--muted)' }} />
            <YAxis width={44} axisLine={false} tickLine={false} />
            <Tooltip labelFormatter={(label) => shortDate(String(label))} formatter={(value) => [kg(Number(value)), 'Total']} />
            <Area dataKey="total" stroke="var(--series-1)" strokeWidth={2} fill="var(--series-1)" fillOpacity={0.1} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
      <div className="columns">
        <Card title="By department, last 30 days"><RankedBars data={summary.byDepartment} /></Card>
        <Card title="By waste class, last 30 days"><RankedBars data={summary.byClass} /></Card>
      </div>
    </div>
  );
}
