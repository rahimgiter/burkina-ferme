'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlayCircle, Loader2, Sparkles } from 'lucide-react';

export default function TutorialPanel() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleReplay = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/proxy/onboarding/tour-reset', { method: 'POST' });
      if (res.ok) {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      alert('Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-stone-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-purple-600 flex items-center justify-center">
          <Sparkles size={20} className="text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-bold text-stone-900">Visite guidée</h3>
          <p className="text-xs text-stone-500">
            Revoir le tutoriel interactif du tableau de bord
          </p>
        </div>
      </div>
      <div className="p-6">
        <p className="text-sm text-stone-600 mb-4">
          Vous pouvez rejouer le tutoriel à tout moment pour vous rafraîchir la mémoire
          sur les principales fonctionnalités.
        </p>
        <button
          onClick={handleReplay}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors disabled:opacity-50"
        >
          {loading ? (
            <><Loader2 size={16} className="animate-spin" /> Redirection...</>
          ) : (
            <><PlayCircle size={16} /> Revoir le tutoriel</>
          )}
        </button>
      </div>
    </div>
  );
}