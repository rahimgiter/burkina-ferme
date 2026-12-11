'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface SeriesPoint {
  date: string;
  eggs: number;
}

export default function ProductionChartAviculture({ series }: { series: SeriesPoint[] }) {
  const data = series.map((point) => {
    const d = new Date(point.date);
    const day = d.toLocaleDateString('fr-FR', { weekday: 'short' });
    return {
      day: day.charAt(0).toUpperCase() + day.slice(1).replace('.', ''),
      oeufs: point.eggs,
    };
  });

  return (
    <div className="h-[280px] w-full -ml-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorOeufsAvi" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#059669" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#78716c', fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#78716c', fontSize: 12 }}
            width={40}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e7e5e4',
              borderRadius: '8px',
              fontSize: '12px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
          />
          <Area
            type="monotone"
            dataKey="oeufs"
            stroke="#059669"
            strokeWidth={2.5}
            fill="url(#colorOeufsAvi)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}