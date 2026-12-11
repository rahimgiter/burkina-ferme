'use client';

import * as Icons from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { getSpeciesMeta, getProductionTypeLabel } from '@/lib/species';
import DeclareMortalityModal from './DeclareMortalityModal';

interface Lot {
  id: string;
  code: string;
  name: string;
  species: string;
  productionType: string;
  breed: string | null;
  initialCount: number;
  currentCount: number;
  arrivalDate: string;
  isActive: boolean;
  site: { id: string; name: string; type: string } | null;
}

export default function LotCard({ lot }: { lot: Lot }) {
  const [mortalityOpen, setMortalityOpen] = useState(false);
  const meta = getSpeciesMeta(lot.species);
  const Icon = (Icons[meta.icon as keyof typeof Icons] || Icons.Bird) as React.ComponentType<{
    size?: number;
    className?: string;
  }>;

  const lost = lot.initialCount - lot.currentCount;
  const mortalityRate = lot.initialCount > 0 ? (lost / lot.initialCount) * 100 : 0;
  const isAlive = lot.isActive;

  return (
    <>
      <div
        data-species={lot.species}
        data-name={lot.name}
        className="group bg-white rounded-2xl border border-stone-200 p-5 hover:border-emerald-300 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
      >
        <div className="flex items-start justify-between mb-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
            <Icon size={24} className="text-white" />
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
              isAlive
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-stone-100 text-stone-500'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isAlive ? 'bg-emerald-500 animate-pulse' : 'bg-stone-400'
              }`}
            />
            {isAlive ? 'Actif' : 'Cloture'}
          </span>
        </div>

        <Link href={`/dashboard/elevage/${lot.id}`} className="block">
          <h3 className="font-bold text-stone-900 group-hover:text-emerald-700 transition-colors">
            {lot.name}
          </h3>
          <p className="text-xs font-mono text-stone-500 mb-2">{lot.code}</p>
        </Link>

        <div className="flex flex-wrap gap-1.5 mb-4">
          <span className="inline-block px-2 py-0.5 bg-stone-100 text-stone-700 text-[10px] font-semibold rounded">
            {meta.label}
          </span>
          <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-semibold rounded">
            {getProductionTypeLabel(lot.productionType)}
          </span>
          {lot.breed && (
            <span className="inline-block px-2 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-semibold rounded">
              {lot.breed}
            </span>
          )}
        </div>

        {lot.site && (
          <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-3">
            <Icons.MapPin size={12} />
            <span>{lot.site.name}</span>
          </div>
        )}

        <div className="pt-3 border-t border-stone-100">
          <div className="flex items-end justify-between mb-1">
            <div>
              <p className="text-[10px] font-medium text-stone-500 uppercase tracking-wide">
                Effectif actuel
              </p>
              <p className="text-2xl font-bold text-stone-900">
                {lot.currentCount.toLocaleString('fr-FR')}
                <span className="text-xs font-normal text-stone-500">
                  {' '}
                  / {lot.initialCount.toLocaleString('fr-FR')}
                </span>
              </p>
            </div>
            {lost > 0 && (
              <div className="text-right">
                <p className="text-[10px] font-medium text-stone-500 uppercase tracking-wide">
                  Mortalite
                </p>
                <p className="text-sm font-bold text-rose-600">
                  {lost} ({mortalityRate.toFixed(1)}%)
                </p>
              </div>
            )}
          </div>

          <div className="mt-2 h-1.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                mortalityRate < 5
                  ? 'bg-emerald-500'
                  : mortalityRate < 15
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              style={{
                width: `${Math.max(0, Math.min(100, (lot.currentCount / lot.initialCount) * 100))}%`,
              }}
            />
          </div>
        </div>

        <button
          onClick={() => setMortalityOpen(true)}
          className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 transition-colors"
        >
          <Icons.AlertTriangle size={14} />
          Declarer une mortalite
        </button>
      </div>

      <DeclareMortalityModal
        lot={lot}
        open={mortalityOpen}
        onClose={() => setMortalityOpen(false)}
      />
    </>
  );
}