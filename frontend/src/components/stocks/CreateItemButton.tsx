'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import CreateItemModal from './CreateItemModal';

export default function CreateItemButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-stone-300 hover:border-emerald-400 hover:bg-emerald-50 text-stone-700 text-sm font-semibold transition-all hover:scale-105 active:scale-95"
      >
        <Plus size={16} />
        Nouvel article
      </button>
      <CreateItemModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}