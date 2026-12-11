'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Egg, Check, Loader2, Minus, Plus, AlertCircle, Info, CloudOff, RefreshCw } from 'lucide-react';
import { queueOperation } from '@/lib/offline/queue';
import { processQueue } from '@/lib/offline/sync';

interface Lot {
  id: string;
  code: string;
  name: string;
  species: string;
  currentCount: number;
  isActive: boolean;
  site: { id: string; name: string } | null;
}

interface Collection {
  id: string;
  lotId: string;
  date: string;
  totalCollected: number;
  broken: number;
  dirty: number;
  cracked: number;
  forIncubation: number;
  sold: number;
}

interface FormState {
  totalCollected: number;
  broken: number;
  dirty: number;
  cracked: number;
  forIncubation: number;
  sold: number;
  notes: string;
}

const EMPTY_FORM: FormState = {
  totalCollected: 0,
  broken: 0,
  dirty: 0,
  cracked: 0,
  forIncubation: 0,
  sold: 0,
  notes: '',
};

export default function EggCollectionForm({
  lots,
  collections,
}: {
  lots: Lot[];
  collections: Collection[];
}) {
  const router = useRouter();
  const today = new Date().toISOString().split('T')[0];

  const activeLots = lots.filter((l) => l.isActive && l.species === 'poule_pondeuse');

  // Determiner le lot a preselect : dernier utilise, sinon premier lot actif
  const defaultLotId = useMemo(() => {
    if (activeLots.length === 0) return '';
    // Chercher dans les collections la plus recente
    for (const c of collections) {
      if (activeLots.some((l) => l.id === c.lotId)) {
        return c.lotId;
      }
    }
    return activeLots[0].id;
  }, [activeLots, collections]);

  const [lotId, setLotId] = useState(defaultLotId);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isQueued, setIsQueued] = useState(false);
  const [error, setError] = useState('');

  const selectedLot = activeLots.find((l) => l.id === lotId);

  // Charger les valeurs par defaut au changement de lot (collecte du jour ou de la veille)
  useEffect(() => {
    if (!lotId) {
      setForm(EMPTY_FORM);
      return;
    }
    // 1. Collecte du jour
    const todayCol = collections.find(
      (c) => c.lotId === lotId && c.date.startsWith(today),
    );
    if (todayCol) {
      setForm({
        totalCollected: todayCol.totalCollected,
        broken: todayCol.broken,
        dirty: todayCol.dirty,
        cracked: todayCol.cracked,
        forIncubation: todayCol.forIncubation,
        sold: todayCol.sold,
        notes: '',
      });
      return;
    }
    // 2. Collecte de la veille
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    const yesterdayCol = collections.find(
      (c) => c.lotId === lotId && c.date.startsWith(yesterdayStr),
    );
    if (yesterdayCol) {
      setForm({
        ...EMPTY_FORM,
        totalCollected: yesterdayCol.totalCollected,
      });
      return;
    }
    setForm(EMPTY_FORM);
  }, [lotId, collections, today]);

  const categorized = form.broken + form.dirty + form.cracked + form.forIncubation + form.sold;
  const commercializable = form.totalCollected - form.broken - form.cracked - form.dirty;
  const errorCategorized = categorized > form.totalCollected;

  const handleIncrement = (field: keyof FormState, delta: number) => {
    if (field === 'notes') return;
    const current = form[field] as number;
    const newValue = Math.max(0, current + delta);
    setForm({ ...form, [field]: newValue });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsQueued(false);

    if (!lotId) {
      setError('Sélectionnez un lot');
      return;
    }
    if (form.totalCollected <= 0) {
      setError('Saisissez au moins 1 œuf collecté');
      return;
    }
    if (errorCategorized) {
      setError('Le total des catégories dépasse les œufs collectés');
      return;
    }

    setLoading(true);
    try {
      const data = {
        lotId,
        date: today,
        totalCollected: form.totalCollected,
        broken: form.broken,
        dirty: form.dirty,
        cracked: form.cracked,
        forIncubation: form.forIncubation,
        sold: form.sold,
        notes: form.notes,
      };

      // 1. Si hors ligne : mettre en queue directement
      if (!navigator.onLine) {
        await queueOperation('egg_collection', data);
        setIsQueued(true);
        setSuccess(true);
        setTimeout(() => {
          router.push('/dashboard/aviculture');
          router.refresh();
        }, 1500);
        return;
      }

      // 2. Essayer d'envoyer directement via le sync endpoint
      try {
        const localId = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
        const res = await fetch('/api/proxy/sync/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            operations: [
              {
                id: localId,
                type: 'egg_collection',
                data,
                createdAt: new Date().toISOString(),
              },
            ],
          }),
        });

        if (!res.ok) {
          throw new Error('Sync failed');
        }

        const result = await res.json();
        const r = result.results?.[0];
        if (r?.status === 'error') {
          throw new Error(r.error);
        }

        setSuccess(true);
        setTimeout(() => {
          router.push('/dashboard/aviculture');
          router.refresh();
        }, 1200);
      } catch (networkErr) {
        // 3. Echec reseau : mettre en queue
        await queueOperation('egg_collection', data);
        setIsQueued(true);
        setSuccess(true);
        setTimeout(() => {
          router.push('/dashboard/aviculture');
          router.refresh();
        }, 1500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  if (activeLots.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center">
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={28} className="text-amber-600" />
        </div>
        <h3 className="text-lg font-semibold text-stone-900 mb-2">
          Aucun lot de poules pondeuses
        </h3>
        <p className="text-sm text-stone-500 mb-4 max-w-md mx-auto">
          Vous devez d&apos;abord créer un lot de poules pondeuses dans le module Élevage.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
    >
      {success && (
        <div className="p-6 bg-emerald-50 border-b border-emerald-200 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
            <Check size={28} className="text-emerald-600" />
          </div>
          <p className="font-bold text-emerald-900">
            {isQueued ? 'Ponte enregistrée hors ligne' : 'Ponte enregistrée !'}
          </p>
          <p className="text-sm text-emerald-700 mt-1">
            {isQueued
              ? 'Sera synchronisée automatiquement au retour du réseau'
              : 'Redirection en cours...'}
          </p>
          {isQueued && (
            <p className="text-xs text-emerald-600 mt-2 inline-flex items-center gap-1">
              <CloudOff size={12} /> En attente de synchronisation
            </p>
          )}
        </div>
      )}

      <div className="p-6 space-y-6">
        {/* Selection du lot */}
        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">
            Lot
          </label>
          <select
            value={lotId}
            onChange={(e) => setLotId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white text-base font-medium"
          >
            {activeLots.map((lot) => (
              <option key={lot.id} value={lot.id}>
                {lot.name} ({lot.currentCount} poules)
                {lot.site ? ` · ${lot.site.name}` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Total collecte */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200">
          <label className="block text-sm font-semibold text-amber-900 mb-3 flex items-center gap-2">
            <Egg size={16} />
            Œufs collectés aujourd&apos;hui *
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleIncrement('totalCollected', -10)}
              className="w-12 h-12 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 flex items-center justify-center font-bold text-stone-700"
            >
              <Minus size={18} />
            </button>
            <input
              type="number"
              min={0}
              value={form.totalCollected}
              onChange={(e) =>
                setForm({ ...form, totalCollected: parseInt(e.target.value) || 0 })
              }
              className="flex-1 px-3 py-3 text-3xl font-bold text-center rounded-xl border-2 border-amber-300 focus:border-amber-500 outline-none bg-white"
            />
            <button
              type="button"
              onClick={() => handleIncrement('totalCollected', 10)}
              className="w-12 h-12 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 flex items-center justify-center font-bold text-stone-700"
            >
              <Plus size={18} />
            </button>
          </div>
          {selectedLot && (
            <p className="text-xs text-amber-800 mt-2 text-center">
              ≈{' '}
              {selectedLot.currentCount > 0
                ? ((form.totalCollected / selectedLot.currentCount) * 100).toFixed(1)
                : '0'}
              % de taux de ponte sur {selectedLot.currentCount} poules
            </p>
          )}
        </div>

        {/* Categories */}
        <div>
          <p className="text-sm font-semibold text-stone-700 mb-3">Détail (optionnel)</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { key: 'broken', label: 'Cassés', color: 'rose' },
              { key: 'dirty', label: 'Sales', color: 'stone' },
              { key: 'cracked', label: 'Fêlés', color: 'amber' },
              { key: 'forIncubation', label: 'Incubation', color: 'blue' },
              { key: 'sold', label: 'Vendus', color: 'emerald' },
            ].map((f) => (
              <div key={f.key} className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  {f.label}
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleIncrement(f.key as keyof FormState, -1)}
                    className="w-7 h-7 rounded-md bg-white border border-stone-300 hover:bg-stone-100 flex items-center justify-center"
                  >
                    <Minus size={12} />
                  </button>
                  <input
                    type="number"
                    min={0}
                    value={form[f.key as keyof FormState] as number}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        [f.key]: parseInt(e.target.value) || 0,
                      })
                    }
                    className="flex-1 min-w-0 px-1 py-1.5 text-center font-semibold rounded-md border border-stone-300 focus:border-emerald-500 outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleIncrement(f.key as keyof FormState, 1)}
                    className="w-7 h-7 rounded-md bg-white border border-stone-300 hover:bg-stone-100 flex items-center justify-center"
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Resume */}
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-emerald-800 font-medium">Œufs commercialisables</span>
            <span className="text-2xl font-bold text-emerald-700">
              {commercializable}
            </span>
          </div>
          <p className="text-xs text-emerald-700 mt-1 flex items-center gap-1">
            <Info size={12} />
            = collectés − cassés − sales − fêlés
          </p>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">
            Notes (optionnel)
          </label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Observation, incident..."
            className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none text-sm"
          />
        </div>

        {errorCategorized && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            Le total des catégories ({categorized}) dépasse les œufs collectés ({form.totalCollected}).
          </div>
        )}

        {error && !errorCategorized && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || errorCategorized || success}
          className="w-full py-4 rounded-xl bg-emerald-700 text-white font-bold text-base hover:bg-emerald-800 transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-50 inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-700/20"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Enregistrement...
            </>
          ) : success ? (
            <>
              <Check size={18} />
              Enregistré
            </>
          ) : (
            <>
              <Check size={18} />
              Enregistrer la ponte du jour
            </>
          )}
        </button>
      </div>
    </form>
  );
}