'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Loader2 } from 'lucide-react';
import { SPECIES, PRODUCTION_TYPES, getSpeciesMeta } from '@/lib/species';

interface Site {
  id: string;
  name: string;
  type: string;
}

interface Exploitation {
  id: string;
  name: string;
}

export default function CreateLotModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sites, setSites] = useState<Site[]>([]);
  const [exploitation, setExploitation] = useState<Exploitation | null>(null);
  const [form, setForm] = useState({
    name: '',
    species: 'poule_pondeuse',
    productionType: 'ponte',
    breed: '',
    siteId: '',
    initialCount: 100,
    notes: '',
  });

  useEffect(() => {
    if (!open) return;

    (async () => {
      try {
        const expRes = await fetch('/api/proxy/exploitations');
        if (!expRes.ok) return;
        const exps = await expRes.json();
        if (exps.length === 0) return;

        setExploitation({ id: exps[0].id, name: exps[0].name });
        const sitesRes = await fetch(`/api/proxy/exploitations/${exps[0].id}/sites`);
        if (sitesRes.ok) {
          setSites(await sitesRes.json());
        }
      } catch {
        // ignore
      }
    })();
  }, [open]);

  if (!open) return null;

  const handleClose = () => {
    setForm({
      name: '',
      species: 'poule_pondeuse',
      productionType: 'ponte',
      breed: '',
      siteId: '',
      initialCount: 100,
      notes: '',
    });
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exploitation) {
      setError('Aucune exploitation trouvée');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/proxy/lots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exploitationId: exploitation.id,
          siteId: form.siteId || undefined,
          name: form.name,
          species: form.species,
          productionType: form.productionType,
          breed: form.breed || undefined,
          initialCount: form.initialCount,
          notes: form.notes || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur lors de la création');
      }

      router.refresh();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const compatibleSites = sites.filter((s) => {
    const speciesMeta = getSpeciesMeta(form.species);
    if (speciesMeta.category === 'volaille') return s.type === 'poultry';
    if (speciesMeta.category === 'aquatique') return s.type === 'pond';
    if (speciesMeta.category === 'insecte') return s.type === 'apiary';
    return s.type === 'building' || s.type === 'warehouse';
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <h3 className="text-lg font-bold text-stone-900">Nouveau lot d&apos;animaux</h3>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg hover:bg-stone-100 transition-colors"
          >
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
            <label className="block text-sm font-semibold text-stone-700 mb-2">
              Espèce *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SPECIES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      species: s.value,
                      siteId: '',
                      productionType: s.category === 'volaille' ? 'ponte' : 'mixte',
                    })
                  }
                  className={`p-2.5 rounded-lg border-2 text-xs font-medium transition-all text-left ${
                    form.species === s.value
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-stone-200 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">
                Type de production *
              </label>
              <select
                value={form.productionType}
                onChange={(e) => setForm({ ...form, productionType: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
              >
                {PRODUCTION_TYPES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">
                Effectif initial *
              </label>
              <input
                required
                type="number"
                min={1}
                value={form.initialCount}
                onChange={(e) =>
                  setForm({ ...form, initialCount: parseInt(e.target.value) || 1 })
                }
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">
              Nom du lot *
            </label>
            <input
              required
              type="text"
              placeholder="Ex: Bande A - Pondeuses 2026"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">
                Race / souche
              </label>
              <input
                type="text"
                placeholder="Ex: Isa Brown, Cobb 500..."
                value={form.breed}
                onChange={(e) => setForm({ ...form, breed: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">
                Site
              </label>
              <select
                value={form.siteId}
                onChange={(e) => setForm({ ...form, siteId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
              >
                <option value="">Aucun site spécifique</option>
                {compatibleSites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">
              Notes
            </label>
            <textarea
              rows={3}
              placeholder="Informations complémentaires..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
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
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Création...
                </>
              ) : (
                'Créer le lot'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}