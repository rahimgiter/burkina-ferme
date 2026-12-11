'use client';

import { useState } from 'react';
import { Download, CheckCircle2, Loader2, FileJson } from 'lucide-react';

export default function ExportPanel() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleExport = async () => {
    setLoading(true);
    setError('');
    setDone(false);
    try {
      const res = await fetch('/api/proxy/import-export/export/full');
      if (!res.ok) throw new Error('Erreur lors de l\'export');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `burkina-ferme-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
      <h2 className="text-lg font-bold text-stone-900 mb-1">Exporter vos donnees</h2>
      <p className="text-sm text-stone-500 mb-6">
        Telechargez une archive JSON complete de vos donnees. Utilisez-la pour une sauvegarde
        ou pour migrer vers un autre outil.
      </p>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl mb-6">
        <div className="flex items-start gap-3">
          <FileJson size={20} className="text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-900">Contenu de l&apos;export</p>
            <ul className="text-xs text-blue-700 mt-2 space-y-1 list-disc list-inside">
              <li>Articles de stock</li>
              <li>Clients et fournisseurs</li>
              <li>Employes</li>
              <li>Lots d&apos;animaux</li>
              <li>Ventes et paiements</li>
              <li>Depenses et recettes</li>
            </ul>
          </div>
        </div>
      </div>

      {done && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl mb-4 flex items-center gap-2">
          <CheckCircle2 size={20} className="text-emerald-600" />
          <p className="text-sm font-semibold text-emerald-900">Export telecharge avec succes</p>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      <button onClick={handleExport} disabled={loading}
        className="w-full px-4 py-3 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-700/20">
        {loading ? <><Loader2 size={18} className="animate-spin" /> Export en cours...</> : <><Download size={18} /> Telecharger l&apos;export complet</>}
      </button>

      <p className="text-[10px] text-stone-400 leading-relaxed mt-4 pt-4 border-t border-stone-100">
        L&apos;export peut prendre quelques secondes selon le volume de donnees. Le fichier sera
        telecharge au format JSON, lisible par tout outil moderne.
      </p>
    </div>
  );
}