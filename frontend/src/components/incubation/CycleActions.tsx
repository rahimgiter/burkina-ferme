'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Egg, Eye, Loader2, X, CheckCircle2 } from 'lucide-react';

interface Cycle {
  id: string;
  code: string;
  eggCount: number;
  species: string;
  mirageDate: string | null;
  fertileEggs: number | null;
}

export default function CycleActions({ cycle }: { cycle: Cycle }) {
  const router = useRouter();
  const [mirageOpen, setMirageOpen] = useState(false);
  const [hatchOpen, setHatchOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mirage, setMirage] = useState({
    mirageDate: new Date().toISOString().split('T')[0],
    fertileEggs: 0,
    discardedEggs: 0,
    notes: '',
  });
  const [hatch, setHatch] = useState({
    hatchedAt: new Date().toISOString().split('T')[0],
    hatchedCount: 0,
    weakCount: 0,
    deadInShell: 0,
    createLot: true,
    lotName: '',
    notes: '',
  });

  const handleMirage = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/proxy/incubation/cycles/${cycle.id}/mirage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mirage),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      router.refresh();
      setMirageOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleHatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/proxy/incubation/cycles/${cycle.id}/hatch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...hatch,
          lotName: hatch.lotName || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      router.refresh();
      setHatchOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
        <h2 className="text-base font-bold text-stone-900 mb-3">Actions</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          {!cycle.mirageDate && (
            <button
              onClick={() => setMirageOpen(true)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-colors"
            >
              <Eye size={18} />
              Enregistrer le mirage
            </button>
          )}
          <button
            onClick={() => setHatchOpen(true)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors"
          >
            <CheckCircle2 size={18} />
            Enregistrer l&apos;eclosion
          </button>
        </div>
      </div>

      {/* Modal Mirage */}
      {mirageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <Eye size={18} className="text-violet-600" />
                Enregistrer le mirage
              </h3>
              <button onClick={() => setMirageOpen(false)} className="p-1 rounded hover:bg-stone-100">
                <X size={20} className="text-stone-500" />
              </button>
            </div>
            <form onSubmit={handleMirage} className="p-6 space-y-4">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

              <div className="p-3 bg-stone-50 rounded-lg">
                <p className="text-sm font-semibold text-stone-900">{cycle.code}</p>
                <p className="text-xs text-stone-500">{cycle.eggCount} oeufs mis en incubation</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Date du mirage</label>
                <input type="date" required value={mirage.mirageDate}
                  onChange={(e) => setMirage({ ...mirage, mirageDate: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-violet-500 outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-emerald-700 mb-2">Fecondes *</label>
                  <input required type="number" min={0} max={cycle.eggCount} value={mirage.fertileEggs}
                    onChange={(e) => setMirage({ ...mirage, fertileEggs: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-rose-700 mb-2">Ecartes *</label>
                  <input required type="number" min={0} max={cycle.eggCount} value={mirage.discardedEggs}
                    onChange={(e) => setMirage({ ...mirage, discardedEggs: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-rose-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Notes</label>
                <textarea rows={2} value={mirage.notes}
                  onChange={(e) => setMirage({ ...mirage, notes: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-violet-500 outline-none resize-none" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setMirageOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50">
                  Annuler
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                  {loading ? <><Loader2 size={16} className="animate-spin" /> Enregistrement...</> : 'Confirmer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Hatch */}
      {hatchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-600" />
                Enregistrer l&apos;eclosion
              </h3>
              <button onClick={() => setHatchOpen(false)} className="p-1 rounded hover:bg-stone-100">
                <X size={20} className="text-stone-500" />
              </button>
            </div>
            <form onSubmit={handleHatch} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

              <div className="p-3 bg-stone-50 rounded-lg">
                <p className="text-sm font-semibold text-stone-900">{cycle.code}</p>
                <p className="text-xs text-stone-500">{cycle.eggCount} oeufs · {cycle.fertileEggs || 0} fecondes</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Date d&apos;eclosion</label>
                <input type="date" required value={hatch.hatchedAt}
                  onChange={(e) => setHatch({ ...hatch, hatchedAt: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-emerald-700 mb-2">Poussins *</label>
                  <input required type="number" min={0} value={hatch.hatchedCount}
                    onChange={(e) => setHatch({ ...hatch, hatchedCount: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-amber-700 mb-2">Faibles *</label>
                  <input required type="number" min={0} value={hatch.weakCount}
                    onChange={(e) => setHatch({ ...hatch, weakCount: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-rose-700 mb-2">Morts coque *</label>
                  <input required type="number" min={0} value={hatch.deadInShell}
                    onChange={(e) => setHatch({ ...hatch, deadInShell: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-rose-500 outline-none" />
                </div>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input type="checkbox" checked={hatch.createLot}
                    onChange={(e) => setHatch({ ...hatch, createLot: e.target.checked })}
                    className="mt-1 rounded border-stone-300 text-emerald-600 focus:ring-emerald-500" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-900">Creer un lot de poussins</p>
                    <p className="text-xs text-emerald-700">
                      Les {hatch.hatchedCount} poussins seront ajoutes comme nouveau lot d&apos;elevage.
                    </p>
                  </div>
                </label>
                {hatch.createLot && (
                  <input type="text" placeholder="Nom du lot (optionnel)" value={hatch.lotName}
                    onChange={(e) => setHatch({ ...hatch, lotName: e.target.value })}
                    className="mt-3 w-full px-3 py-2 rounded-lg border border-emerald-300 focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white" />
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Notes</label>
                <textarea rows={2} value={hatch.notes}
                  onChange={(e) => setHatch({ ...hatch, notes: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none resize-none" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setHatchOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50">
                  Annuler
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                  {loading ? <><Loader2 size={16} className="animate-spin" /> Enregistrement...</> : 'Confirmer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}