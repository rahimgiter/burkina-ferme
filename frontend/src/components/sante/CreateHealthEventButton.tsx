'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import CreateHealthEventModal from './CreateHealthEventModal';

interface Lot {
  id: string;
  name: string;
  code: string;
  species: string;
  isActive: boolean;
}

export default function CreateHealthEventButton({
  lots, exploitationId,
}: {
  lots: Lot[];
  exploitationId?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={!exploitationId || lots.length === 0}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-700/20 disabled:opacity-50 self-start"
      >
        <Plus size={16} />
        Nouvel evenement
      </button>
      <CreateHealthEventModal
        open={open}
        onClose={() => setOpen(false)}
        lots={lots}
        exploitationId={exploitationId}
      />
    </>
  );
}