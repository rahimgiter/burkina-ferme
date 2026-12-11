'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Egg, Calendar, TrendingUp, ArrowRight, Clock } from 'lucide-react';
import {
  getCycleStatusMeta, getSpeciesLabel, formatDate, computeProgress, computeRates,
} from '@/lib/incubation-types';

interface Cycle {
  id: string;
  code: string;
  species: string;
  eggCount: number;
  incubationDays: number;
  startedAt: string;
  expectedHatchDate: string;
  status: string;
  mirageDate: string | null;
  fertileEggs: number | null;
  discardedEggs: number | null;
  hatchedAt: string | null;
  hatchedCount: number | null;
  weakCount: number | null;
  deadInShell: number | null;
  incubator: { id: string; code: string; name: string };
}

export default function CyclesList({ cycles }: { cycles: Cycle[] }) {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? cycles : cycles.filter((c) => c.status === filter);

  if (cycles.length === 0) {
    return (
      <div className="bg-white rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center">
        <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Egg size={28} className="text-stone-400" />
        </div>
        <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucun cycle d&apos;incubation</h3>
        <p className="text-sm text-stone-500">Demarrez votre premier cycle depuis une couveuse.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <h2 className="text-lg font-bold text-stone-900">
          Cycles ({cycles.length})
        </h2>
        <div className="flex gap-1.5 overflow-x-auto">
          {['all', 'incubating', 'completed'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                filter === f
                  ? 'bg-emerald-700 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {f === 'all' ? 'Tous' : f === 'incubating' ? 'En cours' : 'Termines'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((cycle) => {
          const statusMeta = getCycleStatusMeta(cycle.status);
          const isIncubating = cycle.status === 'incubating';
          const progress = isIncubating
            ? computeProgress(cycle.startedAt, cycle.expectedHatchDate)
            : null;
          const rates = cycle.hatchedCount !== null ? computeRates(cycle) : null;

          return (
            <Link
              key={cycle.id}
              href={`/dashboard/incubation/${cycle.id}`}
              className="bg-white rounded-2xl border border-stone-200 p-5 hover:border-emerald-300 hover:shadow-lg transition-all group"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0">
                    <Egg size={20} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-stone-500">{cycle.code}</p>
                    <h3 className="text-base font-bold text-stone-900 truncate group-hover:text-emerald-700 transition-colors">
                      {getSpeciesLabel(cycle.species)}
                    </h3>
                    <p className="text-xs text-stone-500">
                      {cycle.eggCount} oeufs · {cycle.incubator.name}
                    </p>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold shrink-0 ${statusMeta.color}`}>
                  {statusMeta.label}
                </span>
              </div>

              {isIncubating && progress && (
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-stone-600 font-medium flex items-center gap-1">
                      <Clock size={12} />
                      J+{progress.daysElapsed} / {progress.totalDays}
                    </span>
                    <span className="text-emerald-700 font-bold">
                      {progress.daysRemaining > 0
                        ? `${progress.daysRemaining}j restants`
                        : 'Eclosion imminente'}
                    </span>
                  </div>
                  <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-orange-600 rounded-full transition-all"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="text-stone-500">
                      Eclosion: {formatDate(cycle.expectedHatchDate)}
                    </span>
                    {cycle.mirageDate ? (
                      <span className="text-emerald-700 font-medium">
                        Mirage: {cycle.fertileEggs} fecondes
                      </span>
                    ) : (
                      <span className="text-amber-600 font-medium">Mirage a faire</span>
                    )}
                  </div>
                </div>
              )}

              {rates && (
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-stone-100">
                  <div>
                    <p className="text-[10px] text-stone-500 uppercase font-medium">Fertilite</p>
                    <p className="text-sm font-bold text-stone-900">{rates.fertilityRate}%</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-500 uppercase font-medium">Eclosion/oeufs</p>
                    <p className="text-sm font-bold text-stone-900">{rates.hatchRateOnSet}%</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-500 uppercase font-medium">Poussins</p>
                    <p className="text-sm font-bold text-emerald-700">{cycle.hatchedCount}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end mt-3 text-xs text-emerald-700 font-medium group-hover:underline">
                Voir le detail <ArrowRight size={12} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}