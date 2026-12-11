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

export default function ItemMovementButton({ item }: { item: Item }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-lg text-sm font-medium transition-all"
      >
        <ArrowDownUp size={16} />
        Nouveau mouvement
      </button>
      <MovementModal open={open} onClose={() => setOpen(false)} items={[item]} preselectedId={item.id} />
    </>
  );
}