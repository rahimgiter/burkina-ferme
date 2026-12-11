import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import * as Icons from 'lucide-react';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { getHealthTypeMeta, getRouteLabel, formatDate } from '@/lib/sante-types';

interface HealthEvent {
  id: string;
  type: string;
  date: string;
  productName: string | null;
  productBatch: string | null;
  dose: string | null;
  route: string | null;
  responsibleName: string | null;
  withdrawalDays: number | null;
  nextDueDate: string | null;
  observations: string | null;
}

interface Lot {
  id: string;
  code: string;
  name: string;
  species: string;
  currentCount: number;
  initialCount: number;
  isActive: boolean;
}

interface Withdrawal {
  isUnderWithdrawal: boolean;
  withdrawalEndsAt: string | null;
  lastTreatmentDate: string | null;
  withdrawalDays: number | null;
}

async function getData(lotId: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/sante/lots/${lotId}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function LotSantePage({
  params,
}: {
  params: Promise<{ lotId: string }>;
}) {
  const { lotId } = await params;
  const data = await getData(lotId);
  if (!data) redirect('/dashboard/sante');

  const { lot, events, withdrawal } = data as {
    lot: Lot;
    events: HealthEvent[];
    withdrawal: Withdrawal | null;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        href="/dashboard/sante"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour a la sante animale
      </Link>

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 p-6 sm:p-8 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40" />
        </div>
        <div className="relative">
          <p className="text-xs font-mono text-emerald-200 mb-1">{lot.code}</p>
          <h1 className="text-2xl sm:text-3xl font-bold">{lot.name}</h1>
          <p className="text-emerald-100/80 text-sm mt-2">
            {lot.currentCount} / {lot.initialCount} sujets · {lot.isActive ? 'Actif' : 'Cloture'}
          </p>

          {withdrawal?.isUnderWithdrawal && withdrawal.withdrawalEndsAt && (
            <div className="mt-4 p-3 bg-rose-500/20 border border-rose-300/40 rounded-lg flex items-start gap-2">
              <AlertTriangle size={18} className="text-rose-200 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-rose-100">Delai d&apos;attente en cours</p>
                <p className="text-xs text-rose-100/80">
                  Ne pas vendre avant le {formatDate(withdrawal.withdrawalEndsAt)} ({withdrawal.withdrawalDays}j apres le traitement du {withdrawal.lastTreatmentDate ? formatDate(withdrawal.lastTreatmentDate) : ''})
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100">
          <h2 className="text-lg font-bold text-stone-900">Historique sanitaire</h2>
          <p className="text-sm text-stone-500">{events.length} evenement(s)</p>
        </div>

        {events.length === 0 ? (
          <div className="p-12 text-center">
            <Icons.Syringe size={32} className="text-stone-400 mx-auto mb-3" />
            <p className="text-sm text-stone-500">Aucun evenement pour ce lot.</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {events.map((e) => {
              const meta = getHealthTypeMeta(e.type);
              const Icon = (Icons[meta.icon as keyof typeof Icons] || Icons.Activity) as React.ComponentType<{ size?: number }>;
              return (
                <div key={e.id} className="p-4 hover:bg-stone-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg ${meta.color} border flex items-center justify-center shrink-0`}>
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-sm font-bold text-stone-900">{meta.label}</p>
                        {e.productName && (
                          <span className="text-sm text-stone-600">· {e.productName}</span>
                        )}
                        {e.withdrawalDays && e.withdrawalDays > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                            <AlertTriangle size={10} />
                            Delai {e.withdrawalDays}j
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500">
                        {formatDate(e.date)}
                        {e.responsibleName && ` · ${e.responsibleName}`}
                      </p>
                      {(e.dose || e.route || e.productBatch) && (
                        <p className="text-xs text-stone-500 mt-1">
                          {e.dose}
                          {e.dose && (e.route || e.productBatch) && ' · '}
                          {getRouteLabel(e.route)}
                          {e.productBatch && ` · Lot ${e.productBatch}`}
                        </p>
                      )}
                      {e.observations && (
                        <p className="text-sm text-stone-700 mt-2 leading-relaxed">{e.observations}</p>
                      )}
                      {e.nextDueDate && (
                        <p className="text-xs text-amber-700 font-medium mt-2 flex items-center gap-1">
                          <Icons.Calendar size={12} />
                          Prochain rappel : {formatDate(e.nextDueDate)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}