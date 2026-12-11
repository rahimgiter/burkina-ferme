'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, Loader2, Check } from 'lucide-react';

export default function ScanButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleScan = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/proxy/notifications/scan', {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        setResult(
          data.created > 0
            ? `${data.created} nouvelle(s) alerte(s)`
            : 'Aucune nouvelle alerte',
        );
        router.refresh();
        setTimeout(() => setResult(null), 3000);
      }
    } catch {
      setResult('Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2 self-start">
      {result && (
        <span className="text-xs font-medium text-emerald-700 flex items-center gap-1">
          <Check size={12} /> {result}
        </span>
      )}
      <button
        onClick={handleScan}
        disabled={loading}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all disabled:opacity-50 shadow-lg shadow-emerald-700/20"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Analyse...
          </>
        ) : (
          <>
            <RefreshCw size={16} /> Actualiser les alertes
          </>
        )}
      </button>
    </div>
  );
}