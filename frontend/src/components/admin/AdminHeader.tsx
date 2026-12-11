'use client';

import { Menu, Shield } from 'lucide-react';
import type { AdminUser } from './AdminShell';

export default function AdminHeader({
  user,
  onOpenMobile,
}: {
  user: AdminUser;
  onOpenMobile: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobile}
            className="lg:hidden p-2 rounded-lg hover:bg-stone-100 transition-colors"
          >
            <Menu size={22} className="text-stone-700" />
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-full">
            <Shield size={14} className="text-amber-700" />
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
              Espace Administrateur
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-stone-900">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-stone-500">{user.email}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950 font-bold text-xs flex items-center justify-center ring-2 ring-amber-200">
            {user.firstName[0]}{user.lastName[0]}
          </div>
        </div>
      </div>
    </header>
  );
}