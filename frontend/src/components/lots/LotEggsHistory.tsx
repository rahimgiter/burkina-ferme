'use client';

import { Egg, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface EggCollection {
  id: string;
  date: string;
  totalCollected: number;
  broken: number;
  dirty: number;
  cracked: number;
  sold: number;
}

export default function LotEggsHistory({ eggs }: { eggs: EggCollection[] }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
            <Egg size={16} />
            Ponte recente
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">{eggs.length} collecte(s)</p>
        </div>
        <Link
          href="/dashboard/aviculture/ponte"
          className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
        >
          Saisir <ArrowRight size={12} />
        </Link>
      </div>

      {eggs.length === 0 ? (
        <div className="p-8 text-center text-sm text-stone-500">Aucune collecte enregistree</div>
      ) : (
        <div className="divide-y divide-stone-100 max-h-[400px] overflow-y-auto">
          {eggs.slice(0, 15).map((e) => {
            const commercial = e.totalCollected - e.broken - e.dirty - e.cracked;
            return (
              <div key={e.id} className="flex items-center gap-3 p-3 hover:bg-stone-50">
                <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Egg size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-stone-900">{e.totalCollected} oeufs</p>
                  <p className="text-xs text-stone-500">
                    {commercial} commercialisables
                    {e.sold > 0 && ` · ${e.sold} vendus`}
                  </p>
                </div>
                <p className="text-xs text-stone-400">
                  {new Date(e.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}