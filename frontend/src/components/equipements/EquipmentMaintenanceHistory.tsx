'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Wrench, Plus, Calendar, Loader2, X } from 'lucide-react';
import { getMaintenanceTypeLabel, formatDate, formatXOF, daysUntil } from '@/lib/equipements-types';

interface Maintenance {
  id: string;
  type: string;
  date: string;
  description: string;
  cost: number | null;
  performedBy: string | null;
  partsUsed: string | null;
  nextDueDate: string | null;
  status: string;
  notes: string | null;
}

export default function EquipmentMaintenanceHistory({
  equipmentId,
  maintenances,
}: {
  equipmentId: string;
  maintenances: Maintenance[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-stone-900">Historique des maintenances</h2>
            <p className="text-xs text-stone-500 mt-0.5">{maintenances.length} intervention(s)</p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Nouvelle maintenance</span>
          </button>
        </div>

        {maintenances.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wrench size={28} className="text-stone-400" />
            </div>
            <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucune maintenance</h3>
            <p className="text-sm text-stone-500">Aucune intervention n&apos;a ete enregistree.</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {maintenances.map((m) => {
              const nextDays = m.nextDueDate ? daysUntil(m.nextDueDate) : null;
              const isUrgent = nextDays !== null && nextDays <= 7 && nextDays >= 0;
              const isOverdue = nextDays !== null && nextDays < 0;

              return (
                <div key={m.id} className="p-4 hover:bg-stone-50">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                      <Wrench size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-sm font-bold text-stone-900">{m.description}</p>
                        <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-stone-600">
                          {getMaintenanceTypeLabel(m.type)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500">
                        <Calendar size={10} className="inline mr-1" />
                        {formatDate(m.date)}
                        {m.performedBy && ` · ${m.performedBy}`}
                      </p>
                      {m.partsUsed && (
                        <p className="text-xs text-stone-500 mt-1">Pieces : {m.partsUsed}</p>
                      )}
                      {m.notes && (
                        <p className="text-xs text-stone-600 mt-1 italic">&ldquo;{m.notes}&rdquo;</p>
                      )}
                      {m.nextDueDate && (
                        <p className={`text-xs mt-2 font-medium ${
                          isOverdue ? 'text-rose-600' : isUrgent ? 'text-amber-700' : 'text-stone-500'
                        }`}>
                          Prochaine : {formatDate(m.nextDueDate)}
                          {isOverdue && ' (en retard)'}
                          {isUrgent && ` (dans ${nextDays}j)`}
                        </p>
                      )}
                    </div>
                    {m.cost !== null && (
                      <p className="text-sm font-bold text-stone-900 shrink-0">{formatXOF(m.cost)}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {open && <CreateMaintenanceModal equipmentId={equipmentId} onClose={() => setOpen(false)} />}
    </>
  );
}

function CreateMaintenanceModal({
  equipmentId,
  onClose,
}: {
  equipmentId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    type: 'preventive',
    date: new Date().toISOString().split('T')[0],
    description: '',
    cost: 0,
    performedBy: '',
    partsUsed: '',
    nextDueDate: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/proxy/equipements/maintenances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipmentId,
          type: form.type,
          date: form.date,
          description: form.description,
          cost: form.cost || undefined,
          performedBy: form.performedBy || undefined,
          partsUsed: form.partsUsed || undefined,
          nextDueDate: form.nextDueDate || undefined,
          notes: form.notes || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      router.refresh();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <h3 className="text-lg font-bold text-stone-900">Nouvelle maintenance</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-stone-100">
            <X size={20} className="text-stone-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Type *</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
              >
                <option value="preventive">Preventive</option>
                <option value="corrective">Corrective (panne)</option>
                <option value="inspection">Inspection</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Date *</label>
              <input
                required
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Description *</label>
            <input
              required
              type="text"
              placeholder="Ex: Vidange moteur et filtre"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Cout (FCFA)</label>
              <input
                type="number"
                min={0}
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Prochaine maintenance</label>
              <input
                type="date"
                value={form.nextDueDate}
                onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Effectue par</label>
            <input
              type="text"
              placeholder="Nom du technicien"
              value={form.performedBy}
              onChange={(e) => setForm({ ...form, performedBy: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Pieces utilisees</label>
            <input
              type="text"
              placeholder="Ex: Filtre a huile, huile 15W40"
              value={form.partsUsed}
              onChange={(e) => setForm({ ...form, partsUsed: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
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