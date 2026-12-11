'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Loader2, ArrowDownRight, ArrowUpRight } from 'lucide-react';

interface Item {
  id: string;
  name: string;
  reference: string;
  unit: string;
  stock: number;
}

export default function MovementModal({
  open,
  onClose,
  items,
  preselectedId,
}: {
  open: boolean;
  onClose: () => void;
  items: Item[];
  preselectedId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    itemId: preselectedId || items[0]?.id || '',
    type: 'entry' as 'entry' | 'exit',
    quantity: 0,
    unitCost: 0,
    date: new Date().toISOString().split('T')[0],
    reason: '',
    reference: '',
  });

  if (!open) return null;

  const selectedItem = items.find((i) => i.id === form.itemId);
  const needsCost = form.type === 'entry';

  const handleClose = () => {
    setForm({
      itemId: preselectedId || items[0]?.id || '',
      type: 'entry',
      quantity: 0,
      unitCost: 0,
      date: new Date().toISOString().split('T')[0],
      reason: '',
      reference: '',
    });
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.quantity <= 0) {
      setError('Quantité invalide');
      return;
    }
    if (needsCost && form.unitCost <= 0) {
      setError('Le coût unitaire est obligatoire pour une entrée');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/proxy/stocks/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId: form.itemId,
          type: form.type,
          quantity: form.quantity,
          unitCost: needsCost ? form.unitCost : undefined,
          date: form.date,
          reason: form.reason || undefined,
          reference: form.reference || undefined,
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
          <h3 className="text-lg font-bold text-stone-900">Nouveau mouvement</h3>
          <button onClick={handleClose} className="p-1 rounded-lg hover:bg-stone-100">
            <X size={20} className="text-stone-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Article *</label>
            <select
              value={form.itemId}
              onChange={(e) => setForm({ ...form, itemId: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} (stock: {item.stock} {item.unit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Type *</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, type: 'entry' })}
                className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                  form.type === 'entry'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-stone-200 text-stone-600 hover:border-stone-300'
                }`}
              >
                <ArrowDownRight size={16} />
                Entrée
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, type: 'exit' })}
                className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                  form.type === 'exit'
                    ? 'border-rose-500 bg-rose-50 text-rose-700'
                    : 'border-stone-200 text-stone-600 hover:border-stone-300'
                }`}
              >
                <ArrowUpRight size={16} />
                Sortie
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">
                Quantité ({selectedItem?.unit}) *
              </label>
              <input
                required
                type="number"
                min={0.01}
                step="0.01"
                value={form.quantity || ''}
                onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            {needsCost && (
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">
                  Coût unitaire (FCFA) *
                </label>
                <input
                  required
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={form.unitCost || ''}
                  onChange={(e) => setForm({ ...form, unitCost: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Motif</label>
            <input
              type="text"
              placeholder="Ex: Distribution bande A"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 size={16} className="animate-spin" /> Enregistrement...</> : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}