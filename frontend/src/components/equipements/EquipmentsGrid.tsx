'use client';

import { useState } from 'react';
import Link from 'next/link';
import * as Icons from 'lucide-react';
import { MapPin, Calendar, Plus, Wrench, Search, ArrowRight } from 'lucide-react';
import { getCategoryMeta, getStatusMeta, formatDate, formatXOF, daysUntil } from '@/lib/equipements-types';

interface Equipment {
  id: string;
  code: string;
  name: string;
  category: string;
  brand: string | null;
  model: string | null;
  location: string | null;
  status: string;
  acquisitionDate: string | null;
  acquisitionCost: number | null;
  site: { id: string; name: string; type: string } | null;
  maintenances: { id: string; nextDueDate: string | null }[];
  _count: { maintenances: number };
}

export default function EquipmentsGrid({ equipments }: { equipments: Equipment[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = equipments.filter((e) => {
    const matchCat = category === 'all' || e.category === category;
    const matchQuery =
      query === '' ||
      e.name.toLowerCase().includes(query.toLowerCase()) ||
      e.code.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQuery;
  });

  const categories = Array.from(new Set(equipments.map((e) => e.category)));

  if (equipments.length === 0) {
    return (
      <div className="bg-white rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center">
        <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Wrench size={28} className="text-stone-400" />
        </div>
        <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucun equipement</h3>
        <p className="text-sm text-stone-500">
          Ajoutez vos tracteurs, pompes, couveuses et autres equipements pour suivre leur maintenance.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          <button
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              category === 'all'
                ? 'bg-emerald-700 text-white'
                : 'bg-white border border-stone-200 text-stone-600 hover:border-emerald-300'
            }`}
          >
            Tous ({equipments.length})
          </button>
          {categories.map((c) => {
            const meta = getCategoryMeta(c);
            const count = equipments.filter((e) => e.category === c).length;
            return (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  category === c
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white border border-stone-200 text-stone-600 hover:border-emerald-300'
                }`}
              >
                {meta.label} ({count})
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((eq) => {
          const catMeta = getCategoryMeta(eq.category);
          const statusMeta = getStatusMeta(eq.status);
          const Icon = (Icons[catMeta.icon as keyof typeof Icons] || Icons.Wrench) as React.ComponentType<{ size?: number; className?: string }>;

          const nextMaintenance = eq.maintenances.find((m) => m.nextDueDate);
          const daysToNext = nextMaintenance?.nextDueDate ? daysUntil(nextMaintenance.nextDueDate) : null;
          const isOverdue = daysToNext !== null && daysToNext < 0;

          return (
            <Link
              key={eq.id}
              href={`/dashboard/equipements/${eq.id}`}
              className="bg-white rounded-2xl border border-stone-200 p-5 hover:border-emerald-300 hover:shadow-md transition-all block group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
                  <Icon size={22} className="text-white" />
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold ${statusMeta.color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                  {statusMeta.label}
                </span>
              </div>

              <p className="text-xs font-mono text-stone-500 mb-1">{eq.code}</p>
              <h3 className="text-base font-bold text-stone-900 mb-1 group-hover:text-emerald-700 transition-colors">
                {eq.name}
              </h3>
              <p className="text-xs text-stone-500 mb-2">
                {catMeta.label}
                {eq.brand && ` · ${eq.brand}`}
                {eq.model && ` ${eq.model}`}
              </p>

              {eq.site && (
                <p className="flex items-center gap-1 text-xs text-stone-500 mb-1">
                  <MapPin size={12} />
                  {eq.site.name}
                </p>
              )}

              {eq.acquisitionCost && (
                <p className="text-xs text-stone-500 mb-1">Valeur : {formatXOF(eq.acquisitionCost)}</p>
              )}

              <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-stone-500 uppercase font-medium">Maintenances</p>
                  <p className="text-sm font-bold text-stone-900">{eq._count.maintenances}</p>
                </div>
                {nextMaintenance?.nextDueDate && (
                  <div className={`text-right px-2 py-1 rounded-lg ${
                    isOverdue ? 'bg-rose-50' : 'bg-amber-50'
                  }`}>
                    <p className={`text-[10px] uppercase font-medium ${
                      isOverdue ? 'text-rose-700' : 'text-amber-700'
                    }`}>
                      {isOverdue ? 'En retard' : 'A venir'}
                    </p>
                    <p className={`text-xs font-bold flex items-center gap-1 ${
                      isOverdue ? 'text-rose-700' : 'text-amber-700'
                    }`}>
                      <Calendar size={10} />
                      {formatDate(nextMaintenance.nextDueDate)}
                    </p>
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}