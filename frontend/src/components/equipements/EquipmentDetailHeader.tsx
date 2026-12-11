'use client';

import * as Icons from 'lucide-react';
import { MapPin, Calendar, Hash, Wallet } from 'lucide-react';
import { getCategoryMeta, getStatusMeta, formatDate, formatXOF } from '@/lib/equipements-types';

interface Equipment {
  id: string;
  code: string;
  name: string;
  category: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  location: string | null;
  status: string;
  acquisitionDate: string | null;
  acquisitionCost: number | null;
  notes: string | null;
  site: { id: string; name: string; type: string } | null;
}

export default function EquipmentDetailHeader({ equipment }: { equipment: Equipment }) {
  const catMeta = getCategoryMeta(equipment.category);
  const statusMeta = getStatusMeta(equipment.status);
  const Icon = (Icons[catMeta.icon as keyof typeof Icons] || Icons.Wrench) as React.ComponentType<{ size?: number; className?: string }>;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-900 p-6 sm:p-8 text-white">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40" />
      </div>

      <div className="relative flex flex-col sm:flex-row items-start gap-4">
        <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
          <Icon size={28} className="text-white" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono text-blue-200 mb-1">{equipment.code}</p>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold">{equipment.name}</h1>
            <span className={`px-3 py-1 rounded-full text-xs font-bold bg-white/90 ${statusMeta.color}`}>
              {statusMeta.label}
            </span>
          </div>

          <p className="text-blue-100 font-medium mt-1">
            {catMeta.label}
            {equipment.brand && ` · ${equipment.brand}`}
            {equipment.model && ` ${equipment.model}`}
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-blue-100/80">
            {equipment.serialNumber && (
              <span className="inline-flex items-center gap-1.5">
                <Hash size={14} />
                {equipment.serialNumber}
              </span>
            )}
            {equipment.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} />
                {equipment.location}
              </span>
            )}
            {equipment.acquisitionDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={14} />
                Acquis le {formatDate(equipment.acquisitionDate)}
              </span>
            )}
          </div>

          {equipment.acquisitionCost && (
            <p className="text-sm text-blue-100/80 mt-2 inline-flex items-center gap-1.5">
              <Wallet size={14} />
              Valeur d&apos;acquisition : {formatXOF(equipment.acquisitionCost)}
            </p>
          )}

          {equipment.notes && (
            <p className="text-sm text-blue-100/70 mt-2 max-w-2xl italic">
              &ldquo;{equipment.notes}&rdquo;
            </p>
          )}
        </div>
      </div>
    </div>
  );
}