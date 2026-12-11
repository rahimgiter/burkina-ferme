import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, Egg, TrendingUp } from 'lucide-react';
import {
  getSpeciesLabel, getCycleStatusMeta, formatDate, computeProgress, computeRates,
} from '@/lib/incubation-types';
import CycleActions from '@/components/incubation/CycleActions';

interface CycleDetail {
  id: string;
  code: string;
  species: string;
  eggOrigin: string | null;
  eggCount: number;
  incubationDays: number;
  startedAt: string;
  expectedHatchDate: string;
  status: string;
  mirageDate: string | null;
  fertileEggs: number | null;
  discardedEggs: number | null;
  mirageNotes: string | null;
  hatchedAt: string | null;
  hatchedCount: number | null;
  weakCount: number | null;
  deadInShell: number | null;
  hatchNotes: string | null;
  createdLotId: string | null;
  notes: string | null;
  incubator: { code: string; name: string };
}

async function getCycle(id: string): Promise<CycleDetail | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;
  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/incubation/cycles/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function CycleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cycle = await getCycle(id);
  if (!cycle) redirect('/dashboard/incubation');

  const statusMeta = getCycleStatusMeta(cycle.status);
  const isIncubating = cycle.status === 'incubating';
  const progress = isIncubating ? computeProgress(cycle.startedAt, cycle.expectedHatchDate) : null;
  const rates = cycle.hatchedCount !== null ? computeRates(cycle) : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link href="/dashboard/incubation"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 group">
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour a l&apos;incubation
      </Link>

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-700 via-orange-600 to-amber-800 p-6 sm:p-8 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40" />
        </div>
        <div className="relative">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                <Egg size={28} className="text-amber-100" />
              </div>
              <div>
                <p className="text-xs font-mono text-amber-100">{cycle.code}</p>
                <h1 className="text-2xl sm:text-3xl font-bold mt-1">
                  {getSpeciesLabel(cycle.species)}
                </h1>
                <p className="text-amber-100/80 text-sm mt-1">
                  {cycle.eggCount} oeufs · {cycle.incubator.name}
                </p>
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold mt-2 bg-white/90 ${statusMeta.color}`}>
                  {statusMeta.label}
                </span>
              </div>
            </div>
          </div>

          {progress && (
            <div className="mt-6 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span>J+{progress.daysElapsed} sur {progress.totalDays}</span>
                <span className="font-bold">
                  {progress.daysRemaining > 0 ? `${progress.daysRemaining}j restants` : 'Eclosion imminente'}
                </span>
              </div>
              <div className="h-2 bg-black/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full" style={{ width: `${progress.percent}%` }} />
              </div>
              <p className="text-xs text-amber-100/70 mt-2">
                Eclosion prevue : {formatDate(cycle.expectedHatchDate)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Grille d'infos */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <p className="text-xs text-stone-500 mb-1">Mise en incubation</p>
          <p className="text-sm font-bold text-stone-900">{formatDate(cycle.startedAt)}</p>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <p className="text-xs text-stone-500 mb-1">Eclosion prevue</p>
          <p className="text-sm font-bold text-stone-900">{formatDate(cycle.expectedHatchDate)}</p>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <p className="text-xs text-stone-500 mb-1">Origine</p>
          <p className="text-sm font-bold text-stone-900">{cycle.eggOrigin || '—'}</p>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <p className="text-xs text-stone-500 mb-1">Duree</p>
          <p className="text-sm font-bold text-stone-900">{cycle.incubationDays} jours</p>
        </div>
      </div>

      {/* Mirage */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-stone-100">
          <h2 className="text-base font-bold text-stone-900">Mirage</h2>
        </div>
        <div className="p-5">
          {cycle.mirageDate ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <p className="text-xs text-stone-500 mb-1">Date</p>
                <p className="text-sm font-bold text-stone-900">{formatDate(cycle.mirageDate)}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 mb-1">Fecondes</p>
                <p className="text-sm font-bold text-emerald-700">{cycle.fertileEggs}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 mb-1">Ecartes</p>
                <p className="text-sm font-bold text-rose-700">{cycle.discardedEggs}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 mb-1">Fertilite</p>
                <p className="text-sm font-bold text-emerald-700">
                  {cycle.fertileEggs && cycle.eggCount > 0
                    ? `${Math.round((cycle.fertileEggs / cycle.eggCount) * 1000) / 10}%`
                    : '—'}
                </p>
              </div>
              {cycle.mirageNotes && (
                <div className="col-span-full">
                  <p className="text-xs text-stone-500 mb-1">Notes</p>
                  <p className="text-sm text-stone-700">{cycle.mirageNotes}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-stone-500">Le mirage n&apos;a pas encore ete enregistre.</p>
          )}
        </div>
      </div>

      {/* Eclosion */}
      {cycle.hatchedAt && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-stone-100">
            <h2 className="text-base font-bold text-stone-900">Eclosion</h2>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
              <div>
                <p className="text-xs text-stone-500 mb-1">Date</p>
                <p className="text-sm font-bold text-stone-900">{formatDate(cycle.hatchedAt)}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 mb-1">Poussins</p>
                <p className="text-sm font-bold text-emerald-700">{cycle.hatchedCount}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 mb-1">Faibles</p>
                <p className="text-sm font-bold text-amber-700">{cycle.weakCount}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 mb-1">Morts coque</p>
                <p className="text-sm font-bold text-rose-700">{cycle.deadInShell}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500 mb-1">Taux eclosion</p>
                <p className="text-sm font-bold text-emerald-700">
                  {rates ? `${rates.hatchRateOnSet}%` : '—'}
                </p>
              </div>
            </div>
            {rates && (
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-stone-100">
                <div>
                  <p className="text-[10px] text-stone-500 uppercase">Fertilite</p>
                  <p className="text-sm font-bold text-stone-900">{rates.fertilityRate}%</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-500 uppercase">Eclosion/oeufs mis</p>
                  <p className="text-sm font-bold text-stone-900">{rates.hatchRateOnSet}%</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-500 uppercase">Eclosion/fecondes</p>
                  <p className="text-sm font-bold text-stone-900">{rates.hatchRateOnFertile}%</p>
                </div>
              </div>
            )}
            {cycle.createdLotId && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm">
                <span className="text-emerald-900">
                  Un lot de poussins a ete cree automatiquement.
                </span>
                <Link href="/dashboard/elevage" className="ml-2 text-emerald-700 font-semibold hover:underline">
                  Voir les lots →
                </Link>
              </div>
            )}
            {cycle.hatchNotes && (
              <div className="mt-3">
                <p className="text-xs text-stone-500 mb-1">Notes</p>
                <p className="text-sm text-stone-700">{cycle.hatchNotes}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      {isIncubating && (
        <CycleActions cycle={cycle} />
      )}
    </div>
  );
}