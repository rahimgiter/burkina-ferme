'use client';

import { Package, Wallet, AlertTriangle, Activity } from 'lucide-react';
import { formatXOF } from '@/lib/rapports-types';

export default function StocksTab({ data }: { data: any }) {
  const summary = data.summary;
  const kpis = [
    { label: 'Articles', value: summary.totalItems.toString(), icon: Package, bg: 'bg-blue-100', color: 'text-blue-700' },
    { label: 'Valeur du stock', value: formatXOF(summary.totalValue), icon: Wallet, bg: 'bg-emerald-100', color: 'text-emerald-700' },
    { label: 'En alerte', value: summary.lowStockCount.toString(), icon: AlertTriangle, bg: summary.lowStockCount > 0 ? 'bg-rose-100' : 'bg-emerald-100', color: summary.lowStockCount > 0 ? 'text-rose-700' : 'text-emerald-700' },
    { label: 'Mouvements', value: summary.totalMovements.toString(), icon: Activity, bg: 'bg-amber-100', color: 'text-amber-700' },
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

      {data.alerts && data.alerts.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
          <h2 className="text-base font-bold text-stone-900 mb-3 flex items-center gap-2">
            <AlertTriangle size={18} className="text-rose-600" />
            Articles en alerte ({data.alerts.length})
          </h2>
          <div className="space-y-2">
            {data.alerts.map((a: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-rose-50 border border-rose-100">
                <span className="text-sm font-medium text-stone-900">{a.name}</span>
                <span className="text-sm font-semibold text-rose-700">
                  {a.stock} {a.unit} (seuil: {a.minStock})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
        <h2 className="text-base font-bold text-stone-900 mb-3">Mouvements de la periode</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
            <p className="text-xs text-emerald-700 font-medium">Entrees</p>
            <p className="text-xl font-bold text-emerald-700">{summary.entriesCount}</p>
          </div>
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-100">
            <p className="text-xs text-rose-700 font-medium">Sorties</p>
            <p className="text-xl font-bold text-rose-700">{summary.exitsCount}</p>
          </div>
        </div>
      </div>
    </div>
  );
}