'use client';

import { CreditCard, CheckCircle2, Clock, Users, Building2 } from 'lucide-react';
import { formatDate } from '@/lib/settings-types';

interface Subscription {
  plan: string;
  planLabel: string;
  status: string;
  since: string | null;
  limits: {
    users: { used: number; max: number };
    exploitations: { used: number; max: number };
  };
}

export default function SubscriptionTab({ subscription }: { subscription: Subscription | null }) {
  if (!subscription) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center">
        <p className="text-stone-500">Aucune information d&apos;abonnement.</p>
      </div>
    );
  }

  const statusMeta =
    subscription.status === 'active'
      ? { label: 'Actif', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle2 }
      : subscription.status === 'suspended'
      ? { label: 'Suspendu', color: 'bg-rose-100 text-rose-700 border-rose-200', icon: Clock }
      : { label: subscription.status, color: 'bg-stone-100 text-stone-600 border-stone-200', icon: Clock };

  const StatusIcon = statusMeta.icon;
  const usersPercent = (subscription.limits.users.used / subscription.limits.users.max) * 100;
  const explPercent = (subscription.limits.exploitations.used / subscription.limits.exploitations.max) * 100;

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="relative">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <p className="text-emerald-200 text-xs uppercase tracking-wider mb-1">Offre actuelle</p>
              <h2 className="text-2xl font-bold">{subscription.planLabel}</h2>
              <p className="text-emerald-100/80 text-sm mt-1">
                Membre depuis {formatDate(subscription.since)}
              </p>
            </div>
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border bg-white/90 ${statusMeta.color}`}>
              <StatusIcon size={12} />
              {statusMeta.label}
            </span>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <Users size={20} className="text-blue-700" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Utilisateurs</p>
              <p className="text-lg font-bold text-stone-900">
                {subscription.limits.users.used} <span className="text-sm font-normal text-stone-500">/ {subscription.limits.users.max}</span>
              </p>
            </div>
          </div>
          <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                usersPercent >= 80 ? 'bg-rose-500' : usersPercent >= 60 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, usersPercent)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
              <Building2 size={20} className="text-violet-700" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Exploitations</p>
              <p className="text-lg font-bold text-stone-900">
                {subscription.limits.exploitations.used} <span className="text-sm font-normal text-stone-500">/ {subscription.limits.exploitations.max}</span>
              </p>
            </div>
          </div>
          <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                explPercent >= 80 ? 'bg-rose-500' : explPercent >= 60 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, explPercent)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
        <h3 className="text-base font-bold text-stone-900 mb-3 flex items-center gap-2">
          <CreditCard size={16} /> Details de l&apos;abonnement
        </h3>
        <p className="text-sm text-stone-600 leading-relaxed">
          Votre compte est actuellement en <strong>phase de demonstration</strong>.
          Aucun paiement en ligne n&apos;est effectue sur la plateforme.
          Les abonnements sont encaisses hors plateforme par l&apos;equipe Burkina Ferme,
          puis enregistres manuellement par l&apos;administrateur.
        </p>
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
          Pour passer a une offre payante ou modifier votre abonnement, contactez
          <strong> contact@burkinaferme.bf</strong> ou appelez le <strong>+226 70 00 00 00</strong>.
        </div>
      </div>
    </div>
  );
}