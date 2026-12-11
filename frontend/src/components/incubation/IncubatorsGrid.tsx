import { Egg, MapPin } from 'lucide-react';
import { getIncubatorStatusMeta } from '@/lib/incubation-types';

interface Incubator {
  id: string;
  code: string;
  name: string;
  capacity: number;
  location: string | null;
  status: string;
  notes: string | null;
  _count: { cycles: number };
}

export default function IncubatorsGrid({ incubators }: { incubators: Incubator[] }) {
  if (incubators.length === 0) return null;
  return (
    <div>
      <h2 className="text-lg font-bold text-stone-900 mb-3">
        Couveuses ({incubators.length})
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {incubators.map((inc) => {
          const statusMeta = getIncubatorStatusMeta(inc.status);
          return (
            <div
              key={inc.id}
              className="bg-white rounded-2xl border border-stone-200 p-5 hover:border-emerald-300 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                  <Egg size={20} className="text-amber-700" />
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold ${statusMeta.color}`}>
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-xs font-mono text-stone-500 mb-1">{inc.code}</p>
              <h3 className="text-base font-bold text-stone-900 mb-1">{inc.name}</h3>
              <div className="flex items-center gap-2 text-xs text-stone-500 mb-2">
                <span>Capacite: <strong>{inc.capacity}</strong> oeufs</span>
                {inc._count.cycles > 0 && (
                  <span className="text-amber-700 font-semibold">
                    · {inc._count.cycles} cycle(s)
                  </span>
                )}
              </div>
              {inc.location && (
                <p className="flex items-center gap-1 text-xs text-stone-500">
                  <MapPin size={12} />
                  {inc.location}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}