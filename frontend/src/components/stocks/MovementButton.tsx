'use client';

import { useState } from 'react';
import { ArrowDownUp } from 'lucide-react';
import MovementModal from './MovementModal';

interface Item {
  id: string;
  name: string;
  reference: string;
  unit: string;
  stock: number;
}

export default function MovementButton({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={items.length === 0}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 shadow-lg shadow-emerald-700/20"
      >
        <ArrowDownUp size={16} />
        Mouvement
      </button>
      <MovementModal open={open} onClose={() => setOpen(false)} items={items} />
    </>
  );
}