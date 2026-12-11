'use client';

import { TrendingUp, TrendingDown, Wallet, Percent } from 'lucide-react';
import {
  Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend,
} from 'recharts';
import { formatXOF } from '@/lib/rapports-types';

const COLORS = ['#047857', '#0d9488', '#0284c7', '#7c3aed', '#db2777', '#ea580c', '#ca8a04', '#475569'];

const CATEGORY_LABELS: Record<string, string> = {
  aliment: 'Aliment',
  intrant: 'Intrant',
  salaire: 'Salaire',
  sante: 'Sante',
  transport: 'Transport',
  eau_electricite: 'Eau / Electricite',
  entretien: 'Entretien',
  materiel: 'Materiel',
  divers: 'Divers',
};

export default function FinancesTab({ data }: { data: any }) {
  const summary = data.summary;
  const kpis = [
    { label: 'Total recettes', value: formatXOF(summary.totalRevenue), icon: TrendingUp, bg: 'bg-emerald-100', color: 'text-emerald-700' },
    { label: 'Depenses', value: formatXOF(summary.expensesTotal), icon: TrendingDown, bg: 'bg-rose-100', color: 'text-rose-700' },
    { label: 'Marge', value: formatXOF(summary.margin), icon: Wallet, bg: summary.margin >= 0 ? 'bg-emerald-100' : 'bg-rose-100', color: summary.margin >= 0 ? 'text-emerald-700' : 'text-rose-700' },
    { label: 'Taux de marge', value: `${summary.marginRate}%`, icon: Percent, bg: 'bg-blue-100', color: 'text-blue-700' },
  ];

  const pieData = data.expensesByCategory.map((e: any) => ({
    name: CATEGORY_LABELS[e.category] || e.category,
    value: e.amount,
  }));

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

      <div className="grid md:grid-cols-2 gap-4">
        {pieData.length > 0 && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
            <h2 className="text-base font-bold text-stone-900 mb-3">Repartition des depenses</h2>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e: any) => e.name}>
                    {pieData.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => formatXOF(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {data.expensesByCategory && data.expensesByCategory.length > 0 && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
            <h2 className="text-base font-bold text-stone-900 mb-3">Detail par categorie</h2>
            <div className="space-y-2">
              {data.expensesByCategory.map((e: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-stone-50">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-sm text-stone-700">{CATEGORY_LABELS[e.category] || e.category}</span>
                  </div>
                  <span className="text-sm font-semibold text-stone-900">{formatXOF(e.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}