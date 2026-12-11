'use client';

import { useState } from 'react';
import {
  Cloud, CloudOff, RefreshCw, CheckCircle2, AlertTriangle, Loader2, Trash2,
} from 'lucide-react';
import { usePendingCount } from '@/lib/offline/hooks';
import { clearQueue, getPendingOperations } from '@/lib/offline/queue';

export default function SyncStatusBadge() {
  const { pendingCount, isSyncing, isOnline, forceSync } = usePendingCount();
  const [open, setOpen] = useState(false);
  const [pendingOps, setPendingOps] = useState<any[]>([]);

  const openPopover = async () => {
    const ops = await getPendingOperations();
    setPendingOps(ops);
    setOpen(true);
  };

  const handleForceSync = async () => {
    await forceSync();
    const ops = await getPendingOperations();
    setPendingOps(ops);
  };

  const handleClear = async () => {
    if (!confirm(`Supprimer ${pendingCount} operation(s) en attente ? Les donnees seront perdues.`)) return;
    await clearQueue();
    setPendingOps([]);
    setOpen(false);
    window.location.reload();
  };

  // Determine l'etat visuel
  const state = !isOnline
    ? 'offline'
    : isSyncing
    ? 'syncing'
    : pendingCount > 0
    ? 'pending'
    : 'online';

  const config = {
    online: {
      icon: Cloud,
      label: 'En ligne',
      bg: 'bg-emerald-100',
      color: 'text-emerald-700',
    },
    offline: {
      icon: CloudOff,
      label: 'Hors ligne',
      bg: 'bg-rose-100',
      color: 'text-rose-700',
    },
    syncing: {
      icon: RefreshCw,
      label: 'Sync...',
      bg: 'bg-blue-100',
      color: 'text-blue-700',
    },
    pending: {
      icon: AlertTriangle,
      label: `${pendingCount} en attente`,
      bg: 'bg-amber-100',
      color: 'text-amber-700',
    },
  }[state];

  const Icon = config.icon;

  return (
    <div data-tour="sync-status" className="relative">
      <button
        onClick={openPopover}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${config.bg} ${config.color} hover:opacity-80`}
        title={config.label}
      >
        {state === 'syncing' ? (
          <Loader2 size={12} className="animate-spin" />
        ) : (
          <Icon size={12} />
        )}
        <span className="hidden sm:inline">{config.label}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-stone-200 overflow-hidden z-20">
            <div className="px-4 py-3 border-b border-stone-100">
              <p className="font-semibold text-stone-900 text-sm">Synchronisation</p>
              <p className="text-xs text-stone-500 mt-0.5">
                {isOnline ? 'Connecte' : 'Hors ligne'} ·{' '}
                {pendingCount > 0 ? `${pendingCount} operation(s) en attente` : 'Aucune operation en attente'}
              </p>
            </div>

            <div className="max-h-64 overflow-y-auto">
              {pendingOps.length === 0 ? (
                <div className="p-6 text-center">
                  <CheckCircle2 size={32} className="text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm text-stone-600">Tout est synchronise</p>
                </div>
              ) : (
                pendingOps.map((op) => (
                  <div key={op.id} className="px-4 py-2.5 border-b border-stone-50 last:border-0">
                    <p className="text-xs font-medium text-stone-900">
                      {op.type === 'egg_collection' ? 'Collecte d oeufs' : 'Mouvement animal'}
                    </p>
                    <p className="text-[10px] text-stone-500">
                      {new Date(op.createdAt).toLocaleString('fr-FR')}
                    </p>
                    {op.lastError && (
                      <p className="text-[10px] text-rose-600 mt-0.5">
                        Erreur: {op.lastError}
                        {op.retries > 0 && ` (${op.retries} tentative(s))`}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="p-3 border-t border-stone-100 flex gap-2">
              <button
                onClick={handleForceSync}
                disabled={isSyncing || !isOnline || pendingCount === 0}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSyncing ? (
                  <><Loader2 size={12} className="animate-spin" /> Sync...</>
                ) : (
                  <><RefreshCw size={12} /> Synchroniser</>
                )}
              </button>
              {pendingOps.length > 0 && (
                <button
                  onClick={handleClear}
                  className="px-3 py-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-medium transition-colors"
                  title="Supprimer les operations en attente"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}