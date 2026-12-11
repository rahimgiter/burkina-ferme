'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import CreateTenantModal from './CreateTenantModal';

export default function CreateTenantButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-amber-500/30 self-start"
      >
        <Plus size={16} />
        Nouveau client
      </button>
      <CreateTenantModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}