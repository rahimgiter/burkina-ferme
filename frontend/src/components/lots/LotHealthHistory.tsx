'use client';

import * as Icons from 'lucide-react';
import { HeartPulse, AlertTriangle } from 'lucide-react';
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
}

interface Withdrawal {
  isUnderWithdrawal: boolean;
  withdrawalEndsAt: string | null;
  withdrawalDays: number | null;
}

export default function LotHealthHistory({
  events,
  withdrawal,
}: {
  events: HealthEvent[];
  withdrawal: Withdrawal | null;
}) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-100">
        <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
          <HeartPulse size={16} />
          Sante
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">{events.length} evenement(s)</p>
      </div>

      {withdrawal?.isUnderWithdrawal && (
        <div className="mx-4 mt-3 p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2">
          <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-rose-900">Delai d&apos;attente en cours</p>
            <p className="text-rose-700">
              Ne pas vendre avant le {withdrawal.withdrawalEndsAt ? formatDate(withdrawal.withdrawalEndsAt) : '—'}
            </p>
          </div>
        </div>
      )}

      {events.length === 0 ? (
        <div className="p-8 text-center text-sm text-stone-500">Aucun evenement sante</div>
      ) : (
        <div className="divide-y divide-stone-100 max-h-[400px] overflow-y-auto">
          {events.map((e) => {
            const meta = getHealthTypeMeta(e.type);
            const Icon = (Icons[meta.icon as keyof typeof Icons] || Icons.Activity) as React.ComponentType<{ size?: number }>;
            return (
              <div key={e.id} className="flex items-start gap-3 p-3 hover:bg-stone-50">
                <div className={`w-9 h-9 rounded-lg ${meta.color} border flex items-center justify-center shrink-0`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <p className="text-sm font-bold text-stone-900">{meta.label}</p>
                    {e.withdrawalDays && e.withdrawalDays > 0 && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                        <AlertTriangle size={8} />
                        Delai {e.withdrawalDays}j
                      </span>
                    )}
                  </div>
                  {e.productName && (
                    <p className="text-xs text-stone-600">{e.productName}</p>
                  )}
                  <p className="text-[10px] text-stone-500">
                    {formatDate(e.date)}
                    {e.responsibleName && ` · ${e.responsibleName}`}
                    {e.route && ` · ${getRouteLabel(e.route)}`}
                  </p>
                  {e.observations && (
                    <p className="text-xs text-stone-600 mt-1 line-clamp-2">{e.observations}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}