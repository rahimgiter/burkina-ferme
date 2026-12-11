import Link from 'next/link';
import { Egg, ArrowRight, Plus } from 'lucide-react';

interface Lot {
  id: string;
  code: string;
  name: string;
  species: string;
  productionType: string;
  currentCount: number;
  initialCount: number;
  isActive: boolean;
  site: { id: string; name: string } | null;
}

const SPECIES_LABELS: Record<string, string> = {
  poule_pondeuse: 'Poule pondeuse',
  poulet_chair: 'Poulet de chair',
  pintade: 'Pintade',
  canard: 'Canard',
  dinde: 'Dinde',
};

export default function PoultryLotsList({ lots }: { lots: Lot[] }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-stone-900">Lots avicoles</h2>
          <p className="text-sm text-stone-500">{lots.length} lot(s)</p>
        </div>
        <Link
          href="/dashboard/elevage"
          className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
        >
          Gérer <ArrowRight size={12} />
        </Link>
      </div>

      {lots.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Egg size={24} className="text-stone-400" />
          </div>
          <p className="text-sm text-stone-500 mb-3">Aucun lot avicole</p>
          <Link
            href="/dashboard/elevage"
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
          >
            <Plus size={14} /> Créer un lot
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {lots.map((lot) => (
            <div
              key={lot.id}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-stone-50 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0">
                <Egg size={18} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-stone-900 truncate">{lot.name}</p>
                <p className="text-xs text-stone-500">
                  {SPECIES_LABELS[lot.species] || lot.species}
                  {lot.site && ` · ${lot.site.name}`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-stone-900">{lot.currentCount}</p>
                <p className="text-[10px] text-stone-500">sujets</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}