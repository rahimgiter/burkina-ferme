'use client';

import { ShoppingCart, TrendingUp, DollarSign, Users } from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { formatXOF } from '@/lib/rapports-types';

export default function VentesTab({ data }: { data: any }) {
  const summary = data.summary;
  const kpis = [
    { label: 'Total facture', value: formatXOF(summary.total), icon: TrendingUp, bg: 'bg-blue-100', color: 'text-blue-700' },
    { label: 'Encaisse', value: formatXOF(summary.paid), icon: DollarSign, bg: 'bg-emerald-100', color: 'text-emerald-700' },
    { label: 'Impaye', value: formatXOF(summary.unpaid), icon: ShoppingCart, bg: 'bg-rose-100', color: 'text-rose-700' },
    { label: 'Panier moyen', value: formatXOF(summary.avgTicket), icon: Users, bg: 'bg-violet-100', color: 'text-violet-700' },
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
          <h2 className="text-lg font-bold text-stone-900 mb-4">Evolution du chiffre d&apos;affaires</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 11 }} width={50} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e7e5e4', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: any) => formatXOF(v)}
                />
                <Bar dataKey="amount" fill="#059669" radius={[4, 4, 0, 0]} name="CA" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {data.topClients && data.topClients.length > 0 && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
            <h2 className="text-base font-bold text-stone-900 mb-3">Top clients</h2>
            <div className="space-y-2">
              {data.topClients.map((c: any, i: number) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-stone-50">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-900 truncate">{c.name}</p>
                    <p className="text-xs text-stone-500">{c.count} vente(s)</p>
                  </div>
                  <p className="text-sm font-bold text-stone-900">{formatXOF(c.total)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.topProducts && data.topProducts.length > 0 && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
            <h2 className="text-base font-bold text-stone-900 mb-3">Top produits</h2>
            <div className="space-y-2">
              {data.topProducts.map((p: any, i: number) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-stone-50">
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-900 truncate">{p.description}</p>
                    <p className="text-xs text-stone-500">Qte: {p.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-stone-900">{formatXOF(p.total)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}