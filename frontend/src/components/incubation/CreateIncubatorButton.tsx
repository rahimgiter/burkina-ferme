'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import CreateIncubatorModal from './CreateIncubatorModal';

export default function CreateIncubatorButton({ exploitationId }: { exploitationId?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={!exploitationId}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-stone-300 hover:border-emerald-400 hover:bg-emerald-50 text-stone-700 text-sm font-semibold transition-all disabled:opacity-50"
      >
        <Plus size={16} />
        Couveuse
      </button>
      <CreateIncubatorModal open={open} onClose={() => setOpen(false)} exploitationId={exploitationId} />
    </>
  );
}