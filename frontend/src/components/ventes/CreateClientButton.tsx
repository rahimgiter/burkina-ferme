'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import CreateClientModal from './CreateClientModal';

export default function CreateClientButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-700/20 self-start"
      >
        <Plus size={16} />
        Nouveau client
      </button>
      <CreateClientModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}