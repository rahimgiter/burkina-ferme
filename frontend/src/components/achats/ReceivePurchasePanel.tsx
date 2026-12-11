'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Check, X, Send, Truck, Package } from 'lucide-react';

interface Line {
  id: string;
  description: string;
  quantity: number;
  receivedQty: number;
}

interface PurchaseDetail {
  id: string;
  number: string;
  status: string;
  lines: Line[];
}

export default function ReceivePurchasePanel({ order }: { order: PurchaseDetail }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sendLoading, setSendLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    notes: '',
    lines: order.lines.map((l) => ({
      lineId: l.id,
      receivedQty: 0,
    })),
  });

  const handleSend = async () => {
    setSendLoading(true);
    try {
      const res = await fetch(`/api/proxy/achats/${order.id}/send`, { method: 'POST' });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      alert('Erreur lors de l\'envoi');
    } finally {
      setSendLoading(false);
    }
  };

  const updateLineQty = (idx: number, qty: number) => {
    setForm((f) => ({
      ...f,
      lines: f.lines.map((l, i) => (i === idx ? { ...l, receivedQty: qty } : l)),
    }));
  };

  const fillAll = () => {
    setForm((f) => ({
      ...f,
      lines: f.lines.map((l, i) => ({
        ...l,
        receivedQty: order.lines[i].quantity - order.lines[i].receivedQty,
      })),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const lines = form.lines.filter((l) => l.receivedQty > 0);
      if (lines.length === 0) {
        setError('Saisissez au moins une quantite recue');
        return;
      }
      const res = await fetch(`/api/proxy/achats/${order.id}/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: form.date, notes: form.notes, lines }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      router.refresh();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  if (order.status === 'draft') {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-3">
        <div className="text-center mb-2">
          <Send size={28} className="text-blue-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-stone-900">Commande en brouillon</p>
          <p className="text-xs text-stone-500 mt-1">Envoyez la commande au fournisseur pour pouvoir receptionner.</p>
        </div>
        <button onClick={handleSend} disabled={sendLoading}
          className="w-full px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2">
          {sendLoading ? <><Loader2 size={16} className="animate-spin" /> Envoi...</> : <><Send size={16} /> Envoyer au fournisseur</>}
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-3">
        <div>
          <p className="text-xs text-stone-500 font-medium mb-1">Statut</p>
          <p className="text-sm font-bold text-amber-700">En attente de reception</p>
        </div>
        <button onClick={() => setOpen(true)}
          className="w-full px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2">
          <Truck size={16} />
          Receptionner
        </button>
        <p className="text-[10px] text-stone-400 leading-relaxed pt-2 border-t border-stone-100">
          La reception cree automatiquement les mouvements de stock et la depense associee.
        </p>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <Package size={18} className="text-emerald-600" />
                Receptionner la commande
              </h3>
              <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-stone-100">
                <X size={20} className="text-stone-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

              <div className="flex items-center justify-between">
                <button type="button" onClick={fillAll}
                  className="text-sm font-medium text-emerald-700 hover:underline inline-flex items-center gap-1">
                  <Check size={14} /> Tout receptionner
                </button>
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Date de reception</label>
                <input type="date" value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>

              <div className="space-y-2">
                {order.lines.map((line, idx) => {
                  const remaining = line.quantity - line.receivedQty;
                  return (
                    <div key={line.id} className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-stone-900">{line.description}</p>
                        <p className="text-xs text-stone-500">
                          Reste : <strong>{remaining}</strong> / {line.quantity}
                        </p>
                      </div>
                      <input type="number" min={0} max={remaining}
                        value={form.lines[idx].receivedQty || ''}
                        onChange={(e) => updateLineQty(idx, parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none text-sm" />
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Notes</label>
                <textarea rows={2} value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none resize-none" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50">
                  Annuler
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                  {loading ? <><Loader2 size={16} className="animate-spin" /> Reception...</> : <><Check size={16} /> Confirmer la reception</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}