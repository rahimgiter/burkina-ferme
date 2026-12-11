import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Bird, Egg, Beef, Fish, Hexagon, PiggyBank, Rabbit } from 'lucide-react';
import * as Icons from 'lucide-react';
import ElevageStats from '@/components/elevage/ElevageStats';
import LotsFilters from '@/components/elevage/LotsFilters';
import CreateLotButton from '@/components/elevage/CreateLotButton';
import LotCard from '@/components/elevage/LotCard';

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

async function getLots(): Promise<Lot[]> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return [];

  try {
    const res = await fetch((process.env.BACKEND_URL || 'http://localhost:3001/api') + '/lots', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function ElevagePage() {
  const lots = await getLots();

  const totalCurrent = lots.reduce((sum, l) => sum + l.currentCount, 0);
  const totalInitial = lots.reduce((sum, l) => sum + l.initialCount, 0);
  const mortality = totalInitial - totalCurrent;
  const survivalRate = totalInitial > 0 ? ((totalCurrent / totalInitial) * 100) : 100;
  const activeLots = lots.filter((l) => l.isActive).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-3 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Retour au tableau de bord
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Élevage</h1>
            <p className="text-stone-500 mt-1">
              Suivez vos lots d&apos;animaux, effectifs et mouvements
            </p>
          </div>
          <CreateLotButton />
        </div>
      </div>

      <ElevageStats
        totalCurrent={totalCurrent}
        mortality={mortality}
        survivalRate={survivalRate}
        activeLots={activeLots}
      />

      <LotsFilters lots={lots} />

      {lots.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bird size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">
            Aucun lot enregistré
          </h3>
          <p className="text-sm text-stone-500 max-w-md mx-auto">
            Commencez par créer votre premier lot d&apos;animaux pour suivre vos effectifs.
          </p>
        </div>
      ) : (
        <div
          id="lots-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {lots.map((lot) => (
            <LotCard key={lot.id} lot={lot} />
          ))}
        </div>
      )}
    </div>
  );
}