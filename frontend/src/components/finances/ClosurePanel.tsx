'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Lock, Unlock, Calendar, Check } from 'lucide-react';
import { MONTHS_FR } from '@/lib/finances-types';

interface Closure {
  id: string;
  year: number;
  month: number;
  closedAt: string;
  notes: string | null;
}

export default function ClosurePanel({
  exploitationId, closures,
}: {
  exploitationId?: string;
  closures: Closure[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [notes, setNotes] = useState('');

  const currentIsClosed = closures.some(
    (c) => c.year === now.getFullYear() && c.month === now.getMonth() + 1,
  );

  const handleClose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exploitationId) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/proxy/finances/closures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exploitationId, year, month, notes: notes || undefined }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      router.refresh();
      setShowForm(false);
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-5 py-3 border-b border-stone-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
          <Lock size={16} />
          Cloture de periode
        </h2>
        {!currentIsClosed && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="text-xs font-medium text-emerald-700 hover:underline"
          >
            {showForm ? 'Annuler' : 'Cloturer'}
          </button>
        )}
      </div>

      <div className="p-4">
        <div className={`p-3 rounded-lg ${currentIsClosed ? 'bg-emerald-50 border border-emerald-200' : 'bg-amber-50 border border-amber-200'} mb-3`}>
          <div className="flex items-center gap-2">
            {currentIsClosed ? (
              <>
                <Check size={16} className="text-emerald-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900">Mois en cours cloture</p>
                  <p className="text-xs text-emerald-700">{MONTHS_FR[now.getMonth()]} {now.getFullYear()}</p>
                </div>
              </>
            ) : (
              <>
                <Unlock size={16} className="text-amber-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-amber-900">Mois en cours ouvert</p>
                  <p className="text-xs text-amber-700">{MONTHS_FR[now.getMonth()]} {now.getFullYear()}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {showForm && !currentIsClosed && (
          <form onSubmit={handleClose} className="space-y-3 pb-3 border-b border-stone-100 mb-3">
            {error && (
              <div className="p-2 bg-red-50 border border-red-200 text-red-700 rounded text-xs">
                {error}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <select
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value))}
                className="w-full px-2 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-sm"
              >
                {MONTHS_FR.map((m, i) => (
                  <option key={i} value={i + 1}>{m}</option>
                ))}
              </select>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="w-full px-2 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-sm"
              >
                {[now.getFullYear(), now.getFullYear() - 1].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              placeholder="Notes (optionnel)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-2 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 size={14} className="animate-spin" /> Cloture...</> : <><Lock size={14} /> Confirmer la cloture</>}
            </button>
          </form>
        )}

        <div>
          <p className="text-xs font-medium text-stone-500 mb-2 uppercase tracking-wider">
            Periodes cloturees ({closures.length})
          </p>
          {closures.length === 0 ? (
            <p className="text-xs text-stone-400 py-2">Aucune periode cloturee</p>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {closures.map((c) => (
                <div key={c.id} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-stone-50 border border-stone-100">
                  <Calendar size={12} className="text-stone-500 shrink-0" />
                  <span className="font-medium text-stone-900">
                    {MONTHS_FR[c.month - 1]} {c.year}
                  </span>
                  <span className="text-stone-400 ml-auto">
                    {new Date(c.closedAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-[10px] text-stone-400 leading-relaxed mt-3 pt-3 border-t border-stone-100">
          Une periode cloturee ne peut plus etre modifiee. Les corrections doivent passer par une ecriture de regularisation datee du mois en cours.
        </p>
      </div>
    </div>
  );
}