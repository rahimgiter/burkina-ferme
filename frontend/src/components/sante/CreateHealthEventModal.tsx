'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Loader2 } from 'lucide-react';
import {
  HEALTH_EVENT_TYPES, ADMINISTRATION_ROUTES,
} from '@/lib/sante-types';

interface Lot {
  id: string;
  name: string;
  code: string;
  species: string;
  isActive: boolean;
}

export default function CreateHealthEventModal({
  open, onClose, lots, exploitationId,
}: {
  open: boolean;
  onClose: () => void;
  lots: Lot[];
  exploitationId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const activeLots = lots.filter((l) => l.isActive);

  const [form, setForm] = useState({
    lotId: activeLots[0]?.id || '',
    type: 'vaccination',
    date: new Date().toISOString().split('T')[0],
    productName: '',
    productBatch: '',
    dose: '',
    route: 'oral',
    responsibleName: '',
    withdrawalDays: 0,
    nextDueDate: '',
    observations: '',
    notes: '',
  });

  useEffect(() => {
    if (open && !form.lotId && activeLots.length > 0) {
      setForm((f) => ({ ...f, lotId: activeLots[0].id }));
    }
  }, [open, activeLots, form.lotId]);

  if (!open) return null;

  const showProduct = form.type === 'vaccination' || form.type === 'treatment';
  const showWithdrawal = form.type === 'treatment';
  const showNextDue = form.type === 'vaccination';
  const showDose = showProduct || form.type === 'disinfection';

  const handleClose = () => {
    setForm({
      lotId: activeLots[0]?.id || '',
      type: 'vaccination',
      date: new Date().toISOString().split('T')[0],
      productName: '',
      productBatch: '',
      dose: '',
      route: 'oral',
      responsibleName: '',
      withdrawalDays: 0,
      nextDueDate: '',
      observations: '',
      notes: '',
    });
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exploitationId) {
      setError('Aucune exploitation');
      return;
    }
    if (!form.lotId) {
      setError('Selectionnez un lot');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/proxy/sante/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exploitationId,
          lotId: form.lotId,
          type: form.type,
          date: form.date,
          productName: form.productName || undefined,
          productBatch: form.productBatch || undefined,
          dose: form.dose || undefined,
          route: form.route || undefined,
          responsibleName: form.responsibleName || undefined,
          withdrawalDays: showWithdrawal && form.withdrawalDays > 0 ? form.withdrawalDays : undefined,
          nextDueDate: form.nextDueDate || undefined,
          observations: form.observations || undefined,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <h3 className="text-lg font-bold text-stone-900">Nouvel evenement sanitaire</h3>
          <button onClick={handleClose} className="p-1 rounded hover:bg-stone-100">
            <X size={20} className="text-stone-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Type *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {HEALTH_EVENT_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setForm({ ...form, type: t.value })}
                  className={`p-2.5 rounded-lg border-2 text-xs font-medium transition-all ${
                    form.type === t.value
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-stone-200 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Lot *</label>
              <select
                value={form.lotId}
                onChange={(e) => setForm({ ...form, lotId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
              >
                {activeLots.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Date *</label>
              <input
                required
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          {showProduct && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Produit *</label>
                <input
                  required
                  type="text"
                  placeholder="Ex: Vaccin Newcastle"
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Lot du produit</label>
                <input
                  type="text"
                  placeholder="Ex: LOT-NC-2026-11"
                  value={form.productBatch}
                  onChange={(e) => setForm({ ...form, productBatch: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                />
              </div>
            </div>
          )}

          {showDose && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Dose</label>
                <input
                  type="text"
                  placeholder="Ex: 1 dose/sujet"
                  value={form.dose}
                  onChange={(e) => setForm({ ...form, dose: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Voie</label>
                <select
                  value={form.route}
                  onChange={(e) => setForm({ ...form, route: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
                >
                  {ADMINISTRATION_ROUTES.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {showWithdrawal && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
              <label className="block text-sm font-semibold text-rose-900 mb-2">
                Delai d&apos;attente avant vente (jours)
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={form.withdrawalDays}
                onChange={(e) => setForm({ ...form, withdrawalDays: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 rounded-lg border border-rose-300 focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none"
              />
              <p className="text-xs text-rose-700 mt-1">
                Empeche la vente des animaux de ce lot avant la fin du delai.
              </p>
            </div>
          )}

          {showNextDue && (
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">
                Prochain rappel (optionnel)
              </label>
              <input
                type="date"
                value={form.nextDueDate}
                onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Responsable</label>
            <input
              type="text"
              placeholder="Nom du veterinaire ou de l'employe"
              value={form.responsibleName}
              onChange={(e) => setForm({ ...form, responsibleName: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Observations</label>
            <textarea
              rows={3}
              placeholder="Symptomes, reactions, remarques..."
              value={form.observations}
              onChange={(e) => setForm({ ...form, observations: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800 disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 size={16} className="animate-spin" /> Enregistrement...</> : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}