'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import CreateCycleModal from './CreateCycleModal';

interface Incubator {
  id: string;
  name: string;
  code: string;
  capacity: number;
  status: string;
}

export default function CreateCycleButton({
  incubators, exploitationId,
}: {
  incubators: Incubator[];
  exploitationId?: string;
}) {
  const [open, setOpen] = useState(false);
  const activeIncubators = incubators.filter((i) => i.status === 'active');
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={!exploitationId || activeIncubators.length === 0}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-700/20 disabled:opacity-50"
      >
        <Plus size={16} />
        Nouveau cycle
      </button>
      <CreateCycleModal open={open} onClose={() => setOpen(false)} incubators={activeIncubators} exploitationId={exploitationId} />
    </>
  );
}