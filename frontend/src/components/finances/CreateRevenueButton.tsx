'use client';

import { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import CreateTransactionModal from './CreateTransactionModal';

export default function CreateRevenueButton({ exploitationId }: { exploitationId?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={!exploitationId}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-700/20 disabled:opacity-50"
      >
        <TrendingUp size={16} />
        Recette
      </button>
      <CreateTransactionModal
        open={open}
        onClose={() => setOpen(false)}
        exploitationId={exploitationId}
        kind="revenue"
      />
    </>
  );
}