'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';

export default function DownloadPdfButton({ saleId, variant = 'primary' }: { saleId: string; variant?: 'primary' | 'ghost' }) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/invoice/${saleId}`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `facture-${saleId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert('Erreur lors du telechargement du PDF');
    } finally {
      setLoading(false);
    }
  };

  const baseClass =
    variant === 'primary'
      ? 'inline-flex items-center gap-2 px-4 py-2.5 bg-white text-emerald-900 font-semibold rounded-lg hover:bg-emerald-50 transition-colors'
      : 'inline-flex items-center gap-2 px-3 py-2 text-sm text-stone-600 hover:text-emerald-700 font-medium rounded-lg hover:bg-stone-50 transition-colors';

  return (
    <button onClick={handleDownload} disabled={loading} className={baseClass}>
      {loading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
      {loading ? 'Generation...' : 'Telecharger PDF'}
    </button>
  );
}