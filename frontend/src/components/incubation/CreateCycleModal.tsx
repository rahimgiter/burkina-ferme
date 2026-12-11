'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Loader2 } from 'lucide-react';
import { INCUBABLE_SPECIES, INCUBATION_DAYS } from '@/lib/incubation-types';

interface Incubator {
  id: string;
  name: string;
  code: string;
  capacity: number;
}

export default function CreateCycleModal({
  open, onClose, incubators, exploitationId,
}: {
  open: boolean;
  onClose: () => void;
  incubators: Incubator[];
  exploitationId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    incubatorId: incubators[0]?.id || '',
    species: 'poule_pondeuse',
    eggCount: 100,
    startedAt: new Date().toISOString().split('T')[0],
    incubationDays: 21,
    eggOrigin: '',
    notes: '',
  });

  if (!open) return null;

  const handleClose = () => {
    setForm({
      incubatorId: incubators[0]?.id || '',
      species: 'poule_pondeuse',
      eggCount: 100,
      startedAt: new Date().toISOString().split('T')[0],
      incubationDays: 21,
      eggOrigin: '',
      notes: '',
    });
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exploitationId) return;
    if (!form.incubatorId) {
      setError('Selectionnez une couveuse');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/proxy/incubation/cycles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exploitationId,
          incubatorId: form.incubatorId,
          species: form.species,
          eggCount: form.eggCount,
          startedAt: form.startedAt,
          incubationDays: form.incubationDays,
          eggOrigin: form.eggOrigin || undefined,
          notes: form.notes || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      router.refresh();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <h3 className="text-lg font-bold text-stone-900">Nouveau cycle d&apos;incubation</h3>
          <button onClick={handleClose} className="p-1 rounded hover:bg-stone-100">
            <X size={20} className="text-stone-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Couveuse *</label>
            <select value={form.incubatorId} onChange={(e) => setForm({ ...form, incubatorId: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
              {incubators.map((i) => (
                <option key={i.id} value={i.id}>{i.name} ({i.capacity} oeufs)</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Espece *</label>
              <select value={form.species}
                onChange={(e) => {
                  const sp = e.target.value;
                  setForm({ ...form, species: sp, incubationDays: INCUBATION_DAYS[sp] || 21 });
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                {INCUBABLE_SPECIES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Nb oeufs *</label>
              <input required type="number" min={1} value={form.eggCount}
                onChange={(e) => setForm({ ...form, eggCount: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Date mise en incubation *</label>
              <input required type="date" value={form.startedAt}
                onChange={(e) => setForm({ ...form, startedAt: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Duree (jours) *</label>
              <input required type="number" min={1} max={40} value={form.incubationDays}
                onChange={(e) => setForm({ ...form, incubationDays: parseInt(e.target.value) || 21 })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Origine des oeufs</label>
            <input type="text" placeholder="Ex: Bande A - Pondeuses 2026" value={form.eggOrigin}
              onChange={(e) => setForm({ ...form, eggOrigin: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Notes</label>
            <textarea rows={2} value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none resize-none" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50">
              Annuler
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800 disabled:opacity-50 inline-flex items-center justify-center gap-2">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Creation...</> : 'Demarrer le cycle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}