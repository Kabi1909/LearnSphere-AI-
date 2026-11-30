import { BarChart3 } from 'lucide-react';
import { memo, useId, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatShortDate } from '../../utils/formatters';

const PIE_COLORS = ['#4f46e5', '#10b981', '#0ea5e9', '#8b5cf6', '#f59e0b'];

function ChartEmptyState({ message = 'No analytics data yet' }) {
  return (
    <div className="flex h-72 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-slate-200/90 bg-slate-50/70 px-4 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 ring-1 ring-inset ring-slate-200/80 shadow-2xs">
        <BarChart3 className="w-5 h-5" />
      </div>
      <p className="text-xs font-medium text-slate-500 max-w-[240px]">{message}</p>
    </div>
  );
}

function ChartTooltip({ active, payload, label, colorMap = {} }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 backdrop-blur-sm px-3.5 py-2.5 shadow-lg text-xs min-w-[160px]">
      {label && (
        <p className="font-semibold text-slate-900 mb-2 pb-1.5 border-b border-slate-100">
          {label}
        </p>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => {
          const fallbackColor =
            typeof entry.color === 'string' && !entry.color.startsWith('url(')
              ? entry.color
              : null;
          const dotColor =
            colorMap[entry.dataKey] ||
            colorMap[entry.name] ||
            fallbackColor ||
            entry.payload?.fill ||
            '#4f46e5';
          const formattedValue =
            typeof entry.value === 'number'
              ? entry.value.toLocaleString()
              : entry.value;
          const sharePercent = entry.payload?.sharePercent;

          return (
            <div key={idx} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-slate-600">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: dotColor }}
                />
                <span>{entry.name}</span>
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formattedValue}
                {sharePercent !== undefined && (
                  <span className="ml-1 text-[11px] font-medium text-slate-400">
                    ({sharePercent}%)
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function renderActivePieShape({
  cx,
  cy,
  innerRadius,
  outerRadius,
  startAngle,
  endAngle,
  fill,
}) {
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        cornerRadius={6}
        style={{
          filter: 'drop-shadow(0 6px 12px rgba(15, 23, 42, 0.18))',
          transition: 'all 180ms ease-out',
        }}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 9}
        outerRadius={outerRadius + 11}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        fillOpacity={0.28}
      />
    </g>
  );
}

export const ActivityAreaChart = memo(function ActivityAreaChart({
  data = [],
  series = [],
  emptyMessage = 'No activity data available yet',
}) {
  const chartId = useId().replace(/:/g, '');

  const formatted = useMemo(
    () =>
      (data || []).map((d) => ({
        ...d,
        label: formatShortDate(d.date),
      })),
    [data]
  );

  const colorMap = useMemo(
    () =>
      series.reduce((acc, s) => {
        acc[s.key] = s.color;
        acc[s.label] = s.color;
        return acc;
      }, {}),
    [series]
  );

  if (formatted.length === 0) {
    return <ChartEmptyState message={emptyMessage} />;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={formatted} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
          <defs>
            {series.map((s) => (
              <linearGradient
                key={s.key}
                id={`${chartId}-area-${s.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor={s.color} stopOpacity={0.42} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0.08} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#64748b' }}
            dy={8}
            minTickGap={16}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#64748b' }}
          />
          <Tooltip
            content={<ChartTooltip colorMap={colorMap} />}
            cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', paddingTop: '12px', color: '#475569' }}
          />
          {series.map((s, idx) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 6,
                strokeWidth: 3,
                stroke: '#ffffff',
                fill: s.color,
              }}
              fill={`url(#${chartId}-area-${s.key})`}
              isAnimationActive={true}
              animationBegin={idx * 150}
              animationDuration={1100}
              animationEasing="ease-out"
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});

export const MetricsBarChart = memo(function MetricsBarChart({
  data = [],
  xKey,
  bars = [],
  emptyMessage = 'No metrics data available yet',
}) {
  const colorMap = useMemo(
    () =>
      bars.reduce((acc, b) => {
        acc[b.key] = b.color;
        acc[b.label] = b.color;
        return acc;
      }, {}),
    [bars]
  );

  if (!data || data.length === 0) {
    return <ChartEmptyState message={emptyMessage} />;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
          barGap={6}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey={xKey}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#64748b' }}
            dy={8}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#64748b' }}
          />
          <Tooltip
            content={<ChartTooltip colorMap={colorMap} />}
            cursor={{ fill: 'rgba(241, 245, 249, 0.75)', radius: 6 }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', paddingTop: '12px', color: '#475569' }}
          />
          {bars.map((b, idx) => (
            <Bar
              key={b.key}
              dataKey={b.key}
              name={b.label}
              fill={b.color}
              radius={[6, 6, 0, 0]}
              maxBarSize={26}
              isAnimationActive={true}
              animationBegin={idx * 150}
              animationDuration={1100}
              animationEasing="ease-out"
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});

export const DistributionPieChart = memo(function DistributionPieChart({
  data = [],
  totalLabel = 'Total',
  emptyMessage = 'No distribution data yet',
}) {
  const [activeIndex, setActiveIndex] = useState(-1);

  const { enriched, total } = useMemo(() => {
    const nonEmpty = (data || []).filter((d) => Number(d.value) > 0);
    const sum = nonEmpty.reduce((acc, item) => acc + Number(item.value), 0);
    const items = nonEmpty.map((item, idx) => ({
      ...item,
      fill: PIE_COLORS[idx % PIE_COLORS.length],
      sharePercent: sum > 0 ? Math.round((Number(item.value) / sum) * 100) : 0,
    }));
    return { enriched: items, total: sum };
  }, [data]);

  if (enriched.length === 0) {
    return <ChartEmptyState message={emptyMessage} />;
  }

  return (
    <div className="relative h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={enriched}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="45%"
            innerRadius={56}
            outerRadius={86}
            paddingAngle={3}
            cornerRadius={5}
            stroke="none"
            activeIndex={activeIndex >= 0 ? activeIndex : undefined}
            activeShape={renderActivePieShape}
            onMouseEnter={(_, idx) => setActiveIndex(idx)}
            onMouseLeave={() => setActiveIndex(-1)}
            isAnimationActive={true}
            animationBegin={0}
            animationDuration={1100}
            animationEasing="ease-out"
          >
            {enriched.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', color: '#475569' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 top-[45%] -translate-y-1/2 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">
          {total.toLocaleString()}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {totalLabel}
        </span>
      </div>
    </div>
  );
});
