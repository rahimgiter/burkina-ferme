'use client';

import Link from 'next/link';
import * as Icons from 'lucide-react';
import { MapPin, Calendar, Plus, AlertTriangle } from 'lucide-react';
import { getSpeciesMeta, getProductionTypeLabel } from '@/lib/species';

interface Lot {
  id: string;
  code: string;
  name: string;
  species: string;
  productionType: string;
  breed: string | null;
  arrivalDate: string;
  isActive: boolean;
  notes: string | null;
  site: { id: string; name: string; type: string } | null;
}

export default function LotDetailHeader({ lot }: { lot: Lot }) {
  const speciesMeta = getSpeciesMeta(lot.species);
  const Icon = (Icons[speciesMeta.icon as keyof typeof Icons] || Icons.Bird) as React.ComponentType<{ size?: number; className?: string }>;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 p-6 sm:p-8 text-white">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40" />
      </div>

      <div className="relative flex flex-col sm:flex-row items-start gap-4">
        <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
          <Icon size={28} className="text-white" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono text-emerald-200 mb-1">{lot.code}</p>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold">{lot.name}</h1>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              lot.isActive ? 'bg-white/90 text-emerald-700' : 'bg-stone-500/80 text-white'
            }`}>
              {lot.isActive ? 'Actif' : 'Cloture'}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 mt-2">
            <span className="inline-block px-2.5 py-1 bg-white/10 rounded-lg text-xs font-medium">
              {speciesMeta.label}
            </span>
            <span className="inline-block px-2.5 py-1 bg-white/10 rounded-lg text-xs font-medium">
              {getProductionTypeLabel(lot.productionType)}
            </span>
            {lot.breed && (
              <span className="inline-block px-2.5 py-1 bg-white/10 rounded-lg text-xs font-medium">
                {lot.breed}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-emerald-100/80">
            {lot.site && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} />
                {lot.site.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={14} />
              Arrive le{' '}
              {new Date(lot.arrivalDate).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>

          {lot.notes && (
            <p className="text-sm text-emerald-100/70 mt-2 max-w-2xl italic">
              &ldquo;{lot.notes}&rdquo;
            </p>
          )}
        </div>

        <Link
          href="/dashboard/aviculture/ponte"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-emerald-900 font-semibold rounded-lg hover:bg-emerald-50 transition-colors self-start sm:self-auto shrink-0"
        >
          <Plus size={16} />
          Saisir ponte
        </Link>
      </div>
    </div>
  );
}