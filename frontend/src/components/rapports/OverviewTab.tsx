'use client';

import { TrendingUp, TrendingDown, Wallet, Egg, DollarSign, Receipt } from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from 'recharts';
import { formatXOF, getVariationColor } from '@/lib/rapports-types';

export default function OverviewTab({ data, period }: { data: any; period: any }) {
  const kpis = [
    {
      label: 'Recettes',
      value: formatXOF(data.kpis.revenue.value),
      variation: data.kpis.revenue.variation,
      icon: TrendingUp,
      bg: 'bg-emerald-100',
      color: 'text-emerald-700',
    },
    {
      label: 'Depenses',
      value: formatXOF(data.kpis.expenses.value),
      variation: data.kpis.expenses.variation,
      icon: TrendingDown,
      bg: 'bg-rose-100',
      color: 'text-rose-700',
      invert: true,
    },
    {
      label: 'Marge',
      value: formatXOF(data.kpis.margin.value),
      variation: data.kpis.margin.variation,
      icon: Wallet,
      bg: data.kpis.margin.value >= 0 ? 'bg-emerald-100' : 'bg-rose-100',
      color: data.kpis.margin.value >= 0 ? 'text-emerald-700' : 'text-rose-700',
    },
    {
      label: 'Oeufs collectes',
      value: data.kpis.eggsCollected.value.toLocaleString('fr-FR'),
      variation: data.kpis.eggsCollected.variation,
      icon: Egg,
      bg: 'bg-amber-100',
      color: 'text-amber-700',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
        <p className="text-xs text-stone-500">
          Periode : <strong className="text-stone-700">{data.period.label}</strong>
          {' '}· Comparee a : {data.period.previousLabel}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => {
          const Icon = k.icon;
          const variationColor = getVariationColor(k.variation, !!k.invert);
          const TrendIcon = k.variation >= 0 ? TrendingUp : TrendingDown;
          return (
            <div key={k.label} className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm">
              <div className={`w-10 h-10 rounded-xl ${k.bg} flex items-center justify-center mb-3`}>
                <Icon size={20} className={k.color} />
              </div>
              <p className="text-xs text-stone-500 font-medium">{k.label}</p>
              <p className="text-xl font-bold text-stone-900">{k.value}</p>
              <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${variationColor}`}>
                <TrendIcon size={12} />
                <span>{Math.abs(k.variation)}% vs periode prec.</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
        <h2 className="text-lg font-bold text-stone-900 mb-4">Evolution recettes / depenses</h2>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRecettes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorDepenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e11d48" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 11 }} width={50} />
              <Tooltip
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e7e5e4', borderRadius: '8px', fontSize: '12px' }}
                formatter={(v: any) => formatXOF(v)}
              />
              <Legend />
              <Area type="monotone" dataKey="recettes" stroke="#059669" strokeWidth={2} fill="url(#colorRecettes)" name="Recettes" />
              <Area type="monotone" dataKey="depenses" stroke="#e11d48" strokeWidth={2} fill="url(#colorDepenses)" name="Depenses" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}