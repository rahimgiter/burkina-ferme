'use client';

import { useState } from 'react';
import { TrendingDown } from 'lucide-react';
import CreateTransactionModal from './CreateTransactionModal';

export default function CreateExpenseButton({ exploitationId }: { exploitationId?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={!exploitationId}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-sm font-semibold transition-all disabled:opacity-50"
      >
        <TrendingDown size={16} />
        Depense
      </button>
      <CreateTransactionModal
        open={open}
        onClose={() => setOpen(false)}
        exploitationId={exploitationId}
        kind="expense"
      />
    </>
  );
}