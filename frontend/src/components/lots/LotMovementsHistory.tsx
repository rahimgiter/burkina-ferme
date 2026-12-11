'use client';

import { Activity, ArrowDownRight, ArrowUpRight, Skull } from 'lucide-react';

interface Movement {
  id: string;
  type: string;
  quantity: number;
  date: string;
  reason: string | null;
}

export default function LotMovementsHistory({ movements }: { movements: Movement[] }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-100">
        <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
          <Activity size={16} />
          Mouvements
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">{movements.length} operation(s)</p>
      </div>

      {movements.length === 0 ? (
        <div className="p-8 text-center text-sm text-stone-500">Aucun mouvement</div>
      ) : (
        <div className="divide-y divide-stone-100 max-h-[400px] overflow-y-auto">
          {movements.map((m) => {
            const isEntry = m.type === 'entry';
            const isDeath = m.type === 'death';
            const Icon = isDeath ? Skull : isEntry ? ArrowDownRight : ArrowUpRight;
            const color = isDeath ? 'bg-rose-100 text-rose-700' : isEntry ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700';
            const sign = isEntry ? '+' : '';

            return (
              <div key={m.id} className="flex items-center gap-3 p-3 hover:bg-stone-50">
                <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center shrink-0`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-900">
                    {isDeath ? 'Deces' : isEntry ? 'Entree' : 'Sortie'}
                    {m.reason && <span className="font-normal text-stone-600"> · {m.reason}</span>}
                  </p>
                  <p className="text-xs text-stone-500">
                    {new Date(m.date).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <p className={`text-sm font-bold ${
                  isDeath ? 'text-rose-700' : isEntry ? 'text-emerald-700' : 'text-amber-700'
                }`}>
                  {sign}{Math.abs(m.quantity)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}