'use client';

import { useState } from 'react';
import Link from 'next/link';
import * as Icons from 'lucide-react';
import { Search, ArrowRight, AlertCircle } from 'lucide-react';
import { getHealthTypeMeta, getRouteLabel, formatDate } from '@/lib/sante-types';

interface HealthEvent {
  id: string;
  type: string;
  date: string;
  productName: string | null;
  dose: string | null;
  route: string | null;
  responsibleName: string | null;
  withdrawalDays: number | null;
  nextDueDate: string | null;
  observations: string | null;
  lot: { id: string; name: string; code: string; species: string };
}

export default function HealthEventsList({ events }: { events: HealthEvent[] }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');

  const filtered = events.filter((e) => {
    const matchType = type === 'all' || e.type === type;
    const matchQuery =
      query === '' ||
      (e.productName || '').toLowerCase().includes(query.toLowerCase()) ||
      e.lot.name.toLowerCase().includes(query.toLowerCase());
    return matchType && matchQuery;
  });

  const types = ['all', 'vaccination', 'treatment', 'observation', 'visit', 'disinfection'];

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {types.map((t) => {
            const count = t === 'all' ? events.length : events.filter((e) => e.type === t).length;
            const label = t === 'all' ? 'Tous' : getHealthTypeMeta(t).label;
            return (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  type === t
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            placeholder="Rechercher..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm bg-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icons.Syringe size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucun evenement</h3>
          <p className="text-sm text-stone-500">
            {events.length === 0
              ? 'Enregistrez votre premier evenement sanitaire.'
              : 'Essayez un autre filtre.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {filtered.map((e) => {
            const meta = getHealthTypeMeta(e.type);
            const Icon = (Icons[meta.icon as keyof typeof Icons] || Icons.Activity) as React.ComponentType<{ size?: number }>;
            return (
              <div key={e.id} className="flex items-start gap-4 p-4 hover:bg-stone-50 transition-colors">
                <div className={`w-11 h-11 rounded-xl ${meta.color} border flex items-center justify-center shrink-0`}>
                  <Icon size={20} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-sm font-bold text-stone-900">
                      {meta.label}
                      {e.productName && <span className="font-normal text-stone-600"> · {e.productName}</span>}
                    </p>
                    {e.withdrawalDays && e.withdrawalDays > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                        <AlertCircle size={10} />
                        Delai {e.withdrawalDays}j
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500 mb-1">
                    <Link
                      href={`/dashboard/elevage`}
                      className="font-medium text-emerald-700 hover:underline"
                    >
                      {e.lot.name}
                    </Link>
                    {' · '}
                    {formatDate(e.date)}
                    {e.responsibleName && ` · ${e.responsibleName}`}
                  </p>
                  {(e.dose || e.route) && (
                    <p className="text-xs text-stone-400">
                      {e.dose}
                      {e.dose && e.route && ' · '}
                      {getRouteLabel(e.route)}
                    </p>
                  )}
                  {e.observations && (
                    <p className="text-xs text-stone-600 mt-1 line-clamp-2">{e.observations}</p>
                  )}
                  {e.nextDueDate && (
                    <p className="text-xs text-amber-700 font-medium mt-1.5 flex items-center gap-1">
                      <Icons.Calendar size={12} />
                      Prochain rappel : {formatDate(e.nextDueDate)}
                    </p>
                  )}
                </div>

                <Link
                  href={`/dashboard/sante/lots/${e.lot.id}`}
                  className="text-stone-400 hover:text-emerald-600 shrink-0 p-1"
                >
                  <ArrowRight size={16} />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}