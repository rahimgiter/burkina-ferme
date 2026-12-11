'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FlaskConical, Trash2, Loader2, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';

interface OnboardingStatus {
  completed: boolean;
  hasDemo: boolean;
  exploitations: { id: string; name: string; isDemo: boolean }[];
}

export default function DemoModePanel() {
  const router = useRouter();
  const [status, setStatus] = useState<OnboardingStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const refresh = async () => {
    try {
      const res = await fetch('/api/proxy/onboarding/status');
      if (res.ok) {
        setStatus(await res.json());
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const createDemo = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/proxy/onboarding/demo', { method: 'POST' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      setSuccess('Exploitation de démonstration créée !');
      await refresh();
      router.refresh();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const deleteDemo = async () => {
    if (!confirm('Supprimer toutes les données de démonstration ? Cette action est irréversible.')) {
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/proxy/onboarding/demo', { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      setSuccess('Données de démonstration supprimées');
      await refresh();
      router.refresh();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  if (!status) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center">
        <Loader2 size={24} className="animate-spin text-stone-400 mx-auto" />
      </div>
    );
  }

  const demoExpl = status.exploitations.find((e) => e.isDemo);

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-stone-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
          <FlaskConical size={20} className="text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-bold text-stone-900">Mode démonstration</h3>
          <p className="text-xs text-stone-500">
            Explorez la plateforme avec des données d&apos;exemple
          </p>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start gap-2">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm flex items-center gap-2">
            <CheckCircle2 size={16} />
            {success}
          </div>
        )}

        {demoExpl ? (
          <div>
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl mb-4">
              <div className="flex items-start gap-2">
                <Sparkles size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-amber-900">
                    Mode démo actif
                  </p>
                  <p className="text-xs text-amber-800 mt-1">
                    L&apos;exploitation <strong>{demoExpl.name}</strong> contient des données de démonstration
                    (sites, lots, ponte, ventes, stock, etc.). Vous pouvez la consulter librement.
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={deleteDemo}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? (
                <><Loader2 size={16} className="animate-spin" /> Suppression...</>
              ) : (
                <><Trash2 size={16} /> Supprimer la démo</>
              )}
            </button>
          </div>
        ) : (
          <div>
            <p className="text-sm text-stone-600 mb-4">
              Créez une exploitation fictive avec 30 jours de données réalistes
              (500 pondeuses, ventes, stock, santé, tâches) pour découvrir toutes les
              fonctionnalités sans risque. Vous pourrez la supprimer en 1 clic.
            </p>
            <button
              onClick={createDemo}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-sm font-bold transition-colors disabled:opacity-50 shadow-lg shadow-amber-500/20"
            >
              {loading ? (
                <><Loader2 size={16} className="animate-spin" /> Création...</>
              ) : (
                <><FlaskConical size={16} /> Créer la démo</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}