'use client';

import { Bird, ArrowDown, ArrowUp, TrendingDown } from 'lucide-react';

export default function ElevageTab({ data }: { data: any }) {
  const summary = data.summary;
  const kpis = [
    { label: 'Effectif total', value: summary.totalAnimals.toLocaleString('fr-FR'), icon: Bird, bg: 'bg-emerald-100', color: 'text-emerald-700' },
    { label: 'Deces (periode)', value: summary.totalDeaths.toLocaleString('fr-FR'), icon: TrendingDown, bg: 'bg-rose-100', color: 'text-rose-700' },
    { label: 'Entrees', value: summary.totalEntries.toLocaleString('fr-FR'), icon: ArrowDown, bg: 'bg-blue-100', color: 'text-blue-700' },
    { label: 'Sorties', value: summary.totalExits.toLocaleString('fr-FR'), icon: ArrowUp, bg: 'bg-amber-100', color: 'text-amber-700' },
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

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-stone-900">Mortalite par lot</h2>
          <span className="text-xs text-stone-500">
            Taux global : <strong className={summary.globalMortalityRate > 10 ? 'text-rose-600' : 'text-emerald-600'}>{summary.globalMortalityRate}%</strong>
          </span>
        </div>
        {data.byLot && data.byLot.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-stone-500 text-xs uppercase border-b border-stone-100">
                <tr>
                  <th className="text-left py-2">Lot</th>
                  <th className="text-right py-2">Deces</th>
                  <th className="text-right py-2">Effectif</th>
                  <th className="text-right py-2">Taux</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {data.byLot.map((l: any) => (
                  <tr key={l.lotId}>
                    <td className="py-2 font-medium text-stone-900">{l.lotName}</td>
                    <td className="py-2 text-right text-stone-700">{l.deaths}</td>
                    <td className="py-2 text-right text-stone-700">{l.current}</td>
                    <td className={`py-2 text-right font-semibold ${l.mortalityRate > 10 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {l.mortalityRate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-stone-500 py-4 text-center">Aucun mouvement sur cette periode</p>
        )}
      </div>
    </div>
  );
}