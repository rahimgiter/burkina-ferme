'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Check, X, Ban } from 'lucide-react';
import { formatXOF, PAYMENT_METHODS } from '@/lib/ventes-types';

interface Sale {
  id: string;
  total: number;
  paidAmount: number;
  status: string;
}

export default function PaymentPanel({ sale }: { sale: Sale }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    amount: 0,
    method: 'cash',
    reference: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const remaining = sale.total - sale.paidAmount;
  const isCancelled = sale.status === 'cancelled';
  const isPaid = sale.status === 'paid';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.amount <= 0) {
      setError('Montant invalide');
      return;
    }
    if (form.amount > remaining) {
      setError(`Le montant depasse le reste a payer (${formatXOF(remaining)})`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/proxy/ventes/${sale.id}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      router.refresh();
      setOpen(false);
      setForm({
        amount: 0,
        method: 'cash',
        reference: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Annuler cette vente ? Cette action est irreversible.')) return;
    setCancelLoading(true);
    try {
      const res = await fetch(`/api/proxy/ventes/${sale.id}/cancel`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      alert('Erreur lors de l\'annulation');
    } finally {
      setCancelLoading(false);
    }
  };

  if (isCancelled) {
    return (
      <div className="bg-stone-50 rounded-2xl border border-stone-200 p-5 text-center">
        <Ban size={32} className="text-stone-400 mx-auto mb-2" />
        <p className="text-sm font-medium text-stone-600">Vente annulee</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-3">
        <div>
          <p className="text-xs text-stone-500 font-medium mb-1">Reste a payer</p>
          <p className={`text-2xl font-bold ${remaining > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {formatXOF(remaining)}
          </p>
        </div>

        {isPaid ? (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-center text-sm font-medium text-emerald-700 flex items-center justify-center gap-2">
            <Check size={16} />
            Vente entierement payee
          </div>
        ) : (
          <button
            onClick={() => {
              setForm({ ...form, amount: remaining });
              setOpen(true);
            }}
            className="w-full px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
          >
            Enregistrer un reglement
          </button>
        )}

        <button
          onClick={handleCancel}
          disabled={cancelLoading}
          className="w-full px-4 py-2 rounded-lg border border-stone-300 text-stone-600 text-xs font-medium hover:bg-stone-50 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
        >
          {cancelLoading ? <Loader2 size={12} className="animate-spin" /> : <X size={12} />}
          Annuler la vente
        </button>

        <p className="text-[10px] text-stone-400 text-center leading-relaxed pt-2 border-t border-stone-100">
          Rappel : ceci est un statut de suivi. Aucun paiement en ligne n&apos;est effectue sur la plateforme.
        </p>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-stone-900">Enregistrer un reglement</h3>
              <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-stone-100">
                <X size={20} className="text-stone-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
                Montant encaisse <strong>hors plateforme</strong>. Enregistrez ici le statut de suivi.
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">
                  Montant recu (FCFA) *
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={remaining}
                  value={form.amount || ''}
                  onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-3 text-lg font-bold rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">
                  Moyen de paiement *
                </label>
                <select
                  value={form.method}
                  onChange={(e) => setForm({ ...form, method: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                  <label className="block text-sm font-semibold text-stone-700 mb-2">Reference</label>
                  <input
                    type="text"
                    placeholder="Ex: MM-2026-1122"
                    value={form.reference}
                    onChange={(e) => setForm({ ...form, reference: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800 disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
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