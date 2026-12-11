'use client';

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const data = [
  { day: 'Lun', oeufs: 320, attendu: 300 },
  { day: 'Mar', oeufs: 342, attendu: 310 },
  { day: 'Mer', oeufs: 328, attendu: 315 },
  { day: 'Jeu', oeufs: 365, attendu: 320 },
  { day: 'Ven', oeufs: 388, attendu: 325 },
  { day: 'Sam', oeufs: 402, attendu: 330 },
  { day: 'Dim', oeufs: 415, attendu: 335 },
];

export default function ProductionChart() {
  return (
    <div className="h-[280px] w-full -ml-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorOeufs" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#059669" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorAttendu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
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
            dataKey="attendu"
            stroke="#f59e0b"
            strokeWidth={2}
            strokeDasharray="4 4"
            fill="url(#colorAttendu)"
          />
          <Area
            type="monotone"
            dataKey="oeufs"
            stroke="#059669"
            strokeWidth={2.5}
            fill="url(#colorOeufs)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}