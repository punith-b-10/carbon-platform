import { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  BarChart, Bar
} from 'recharts';
import type { ChartDataPoint, CategoryBreakdown, MonthlyDataPoint } from '../../types';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../../utils/carbonCalculator';

// Weekly area chart
interface WeeklyChartProps { data: ChartDataPoint[]; }
export function WeeklyChart({ data }: WeeklyChartProps) {
  const formatted = useMemo(() =>
    data.map(d => ({
      ...d,
      label: new Date(d.date).toLocaleDateString('en-GB', { weekday: 'short' }),
    })), [data]);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={formatted} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="co2Gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#16A34A" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#16A34A" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.07} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'currentColor', opacity: 0.6 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'currentColor', opacity: 0.6 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ backgroundColor: 'var(--background, #fff)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', fontSize: '12px' }}
          formatter={(val: number) => [`${val.toFixed(1)} kg CO₂`, 'Emissions']}
        />
        <Area type="monotone" dataKey="co2_kg" stroke="#16A34A" strokeWidth={2.5} fill="url(#co2Gradient)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// Category pie chart
interface PieChartProps { data: CategoryBreakdown[]; }
export function CategoryPieChart({ data }: PieChartProps) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={data}
          dataKey="co2_kg"
          nameKey="category"
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={75}
          paddingAngle={3}
        >
          {data.map((entry) => (
            <Cell
              key={entry.category}
              fill={CATEGORY_COLORS[entry.category] ?? '#6B7280'}
            />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ backgroundColor: 'var(--background, #fff)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', fontSize: '12px' }}
          formatter={(val: number, _: string, props: { name?: string }) => [
            `${val.toFixed(1)} kg CO₂`,
            CATEGORY_LABELS[props.name ?? ''] ?? props.name
          ]}
        />
        <Legend
          formatter={(value) => CATEGORY_LABELS[value] ?? value}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: '11px' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

// Monthly stacked bar chart
interface MonthlyChartProps { data: MonthlyDataPoint[]; }
export function MonthlyChart({ data }: MonthlyChartProps) {
  const formatted = useMemo(() =>
    data.map(d => ({
      ...d,
      label: new Date(d.month + '-01').toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
    })), [data]);

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={formatted} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.07} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'currentColor', opacity: 0.6 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'currentColor', opacity: 0.6 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ backgroundColor: 'var(--background, #fff)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', fontSize: '12px' }}
          formatter={(val: number, name: string) => [`${val.toFixed(1)} kg`, CATEGORY_LABELS[name] ?? name]}
        />
        <Legend formatter={(v) => CATEGORY_LABELS[v] ?? v} iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
        {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
          <Bar key={cat} dataKey={cat} stackId="a" fill={color} radius={cat === 'shopping' ? [4, 4, 0, 0] : [0, 0, 0, 0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

// Trend line for progress page
interface TrendChartProps { data: ChartDataPoint[]; }
export function TrendChart({ data }: TrendChartProps) {
  const formatted = useMemo(() =>
    data.map(d => ({
      ...d,
      label: new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    })), [data]);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={formatted} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="trendGradientT" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#16A34A" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="trendGradientE" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.07} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'currentColor', opacity: 0.6 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'currentColor', opacity: 0.6 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ backgroundColor: 'var(--background, #fff)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', fontSize: '12px' }}
          formatter={(val: number, name: string) => [`${val.toFixed(1)} kg CO₂`, CATEGORY_LABELS[name] ?? name]}
        />
        <Legend formatter={(v) => CATEGORY_LABELS[v] ?? v} iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
        <Area type="monotone" dataKey="transportation" stroke={CATEGORY_COLORS.transportation} strokeWidth={2} fill="url(#trendGradientT)" dot={false} stackId="1" />
        <Area type="monotone" dataKey="energy" stroke={CATEGORY_COLORS.energy} strokeWidth={2} fill="url(#trendGradientE)" dot={false} stackId="1" />
        <Area type="monotone" dataKey="food" stroke={CATEGORY_COLORS.food} strokeWidth={2} fill="none" dot={false} stackId="1" />
        <Area type="monotone" dataKey="shopping" stroke={CATEGORY_COLORS.shopping} strokeWidth={2} fill="none" dot={false} stackId="1" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
