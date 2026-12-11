'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Loader2, Check } from 'lucide-react';
import { formatXOF } from '@/lib/ventes-types';

interface Client {
  id: string;
  name: string;
  phone: string | null;
}

interface Item {
  id: string;
  name: string;
  unit: string;
  referencePrice: number | null;
}

interface Exploitation {
  id: string;
}

interface Line {
  itemId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export default function NewSaleForm({
  clients,
  items,
  exploitation,
}: {
  clients: Client[];
  items: Item[];
  exploitation: Exploitation | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    clientId: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    discount: 0,
    taxRate: 0,
    notes: '',
  });
  const [lines, setLines] = useState<Line[]>([
    { description: '', quantity: 1, unitPrice: 0 },
  ]);

  const updateLine = (idx: number, updates: Partial<Line>) => {
    setLines((ls) => ls.map((l, i) => (i === idx ? { ...l, ...updates } : l)));
  };

  const addLine = () => {
    setLines((ls) => [...ls, { description: '', quantity: 1, unitPrice: 0 }]);
  };

  const removeLine = (idx: number) => {
    if (lines.length === 1) return;
    setLines((ls) => ls.filter((_, i) => i !== idx));
  };

  const subtotal = lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0);
  const afterDiscount = Math.max(0, subtotal - form.discount);
  const taxAmount = Math.round((afterDiscount * form.taxRate) / 100);
  const total = afterDiscount + taxAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!exploitation) {
      setError('Aucune exploitation trouvee');
      return;
    }
    if (lines.some((l) => !l.description || l.quantity <= 0)) {
      setError('Remplissez toutes les lignes correctement');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/proxy/ventes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exploitationId: exploitation.id,
          clientId: form.clientId || undefined,
          date: form.date,
          dueDate: form.dueDate || undefined,
          discount: form.discount,
          taxRate: form.taxRate,
          notes: form.notes || undefined,
          lines: lines.map((l) => ({
            itemId: l.itemId || undefined,
            description: l.description,
            quantity: l.quantity,
            unitPrice: l.unitPrice,
          })),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur lors de la creation');
      }

      const sale = await res.json();
      router.push(`/dashboard/ventes/${sale.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-stone-700 mb-2">Client</label>
          <select
            value={form.clientId}
            onChange={(e) => setForm({ ...form, clientId: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
          >
            <option value="">Client anonyme</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.phone ? `(${c.phone})` : ''}
              </option>
            ))}
          </select>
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
      </div>

      <div>
        <label className="block text-sm font-semibold text-stone-700 mb-2">
          Date d&apos;echeance (si credit)
        </label>
        <input
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          className="w-full sm:w-64 px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
        />
      </div>

      {/* Lignes */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold text-stone-700">Articles / produits</label>
          <button
            type="button"
            onClick={addLine}
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
          >
            <Plus size={14} />
            Ajouter une ligne
          </button>
        </div>

        <div className="space-y-2">
          {lines.map((line, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 p-3 rounded-lg bg-stone-50 border border-stone-200">
              <div className="col-span-12 sm:col-span-3">
                <select
                  value={line.itemId || ''}
                  onChange={(e) => {
                    const itemId = e.target.value;
                    const item = items.find((i) => i.id === itemId);
                    updateLine(idx, {
                      itemId: itemId || undefined,
                      description: item ? item.name : line.description,
                      unitPrice: item?.referencePrice || line.unitPrice,
                    });
                  }}
                  className="w-full px-2 py-1.5 text-xs rounded border border-stone-300 focus:border-emerald-500 outline-none bg-white"
                >
                  <option value="">Article libre</option>
                  {items.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-12 sm:col-span-4">
                <input
                  required
                  type="text"
                  placeholder="Description"
                  value={line.description}
                  onChange={(e) => updateLine(idx, { description: e.target.value })}
                  className="w-full px-2 py-1.5 text-sm rounded border border-stone-300 focus:border-emerald-500 outline-none"
                />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <input
                  required
                  type="number"
                  step="0.01"
                  min={0.01}
                  placeholder="Qte"
                  value={line.quantity}
                  onChange={(e) => updateLine(idx, { quantity: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2 py-1.5 text-sm rounded border border-stone-300 focus:border-emerald-500 outline-none text-right"
                />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <input
                  required
                  type="number"
                  min={0}
                  placeholder="PU"
                  value={line.unitPrice}
                  onChange={(e) => updateLine(idx, { unitPrice: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2 py-1.5 text-sm rounded border border-stone-300 focus:border-emerald-500 outline-none text-right"
                />
              </div>
              <div className="col-span-4 sm:col-span-1 flex items-center justify-end gap-1">
                <span className="text-xs font-semibold text-stone-700 hidden sm:inline">
                  {formatXOF(Math.round(line.quantity * line.unitPrice))}
                </span>
                <button
                  type="button"
                  onClick={() => removeLine(idx)}
                  disabled={lines.length === 1}
                  className="p-1 rounded text-rose-600 hover:bg-rose-50 disabled:opacity-30"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">Remise (FCFA)</label>
          <input
            type="number"
            min={0}
            value={form.discount}
            onChange={(e) => setForm({ ...form, discount: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">TVA (%)</label>
          <input
            type="number"
            min={0}
            max={30}
            step="0.1"
            value={form.taxRate}
            onChange={(e) => setForm({ ...form, taxRate: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-stone-700 mb-2">Notes</label>
        <textarea
          rows={2}
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
        />
      </div>

      {/* Recapitulatif */}
      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
        <div className="flex justify-between text-sm text-emerald-900">
          <span>Sous-total</span>
          <span className="font-medium">{formatXOF(subtotal)}</span>
        </div>
        {form.discount > 0 && (
          <div className="flex justify-between text-sm text-emerald-900">
            <span>Remise</span>
            <span className="font-medium">-{formatXOF(form.discount)}</span>
          </div>
        )}
        {form.taxRate > 0 && (
          <div className="flex justify-between text-sm text-emerald-900">
            <span>TVA ({form.taxRate}%)</span>
            <span className="font-medium">{formatXOF(taxAmount)}</span>
          </div>
        )}
        <div className="flex justify-between text-lg font-bold text-emerald-900 pt-2 border-t border-emerald-200">
          <span>Total</span>
          <span>{formatXOF(total)}</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50 transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading || total === 0}
          className="flex-1 px-4 py-3 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-700/20"
        >
          {loading ? (
            <><Loader2 size={18} className="animate-spin" /> Creation...</>
          ) : (
            <><Check size={18} /> Creer la vente</>
          )}
        </button>
      </div>
    </form>
  );
}