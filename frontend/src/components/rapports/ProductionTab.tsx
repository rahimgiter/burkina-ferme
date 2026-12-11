'use client';

import { Egg, Package, ShoppingCart, FlaskConical } from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

export default function ProductionTab({ data }: { data: any }) {
  const summary = data.summary;
  const kpis = [
    { label: 'Total oeufs', value: summary.totalEggs.toLocaleString('fr-FR'), icon: Egg, bg: 'bg-amber-100', color: 'text-amber-700' },
    { label: 'Commercialisables', value: summary.commercializable.toLocaleString('fr-FR'), icon: Package, bg: 'bg-emerald-100', color: 'text-emerald-700' },
    { label: 'Vendus', value: summary.sold.toLocaleString('fr-FR'), icon: ShoppingCart, bg: 'bg-blue-100', color: 'text-blue-700' },
    { label: 'Pour incubation', value: summary.forIncubation.toLocaleString('fr-FR'), icon: FlaskConical, bg: 'bg-violet-100', color: 'text-violet-700' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm">
              <div className={`w-10 h-10 rounded-xl ${k.bg} flex items-center justify-center mb-3`}>
                <Icon size={20} className={k.color} />
              </div>
              <p className="text-xs text-stone-500 font-medium">{k.label}</p>
              <p className="text-lg font-bold text-stone-900">{k.value}</p>
            </div>
          );
        })}
      </div>

      {data.daily && data.daily.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
          <h2 className="text-lg font-bold text-stone-900 mb-4">Production quotidienne</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.daily}>
                <defs>
                  <linearGradient id="colorEggs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d97706" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 11 }} width={40} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e7e5e4', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="eggs" stroke="#d97706" strokeWidth={2} fill="url(#colorEggs)" name="Oeufs" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {data.byLot && data.byLot.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
          <h2 className="text-base font-bold text-stone-900 mb-3">Production par lot</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-stone-500 text-xs uppercase border-b border-stone-100">
                <tr>
                  <th className="text-left py-2">Lot</th>
                  <th className="text-right py-2">Total</th>
                  <th className="text-right py-2">Moy/jour</th>
                  <th className="text-right py-2">Taux ponte</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {data.byLot.map((l: any) => (
                  <tr key={l.lotId}>
                    <td className="py-2 font-medium text-stone-900">{l.lotName}</td>
                    <td className="py-2 text-right text-stone-700">{l.total.toLocaleString('fr-FR')}</td>
                    <td className="py-2 text-right text-stone-700">{l.avgPerDay}</td>
                    <td className="py-2 text-right font-semibold text-emerald-700">{l.layingRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}