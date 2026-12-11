'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  MessageSquare,
  BarChart3,
  LogOut,
  X,
  Shield,
} from 'lucide-react';
import type { AdminUser } from './AdminShell';

const NAV_ITEMS = [
  { label: 'Vue d\'ensemble', href: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Clients (Tenants)', href: '/admin/tenants', icon: Building2 },
  { label: 'Demandes de démo', href: '/admin/demo-requests', icon: MessageSquare },
  { label: 'Statistiques', href: '/admin/stats', icon: BarChart3 },
];

export default function AdminSidebar({
  user,
  mobileOpen,
  onCloseMobile,
}: {
  user: AdminUser;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    // Redirection directe vers la route API qui supprime les cookies et redirige
    window.location.href = '/api/auth/logout';
  };

  const initials = `${user.firstName[0] || ''}${user.lastName[0] || ''}`.toUpperCase();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen z-50 w-[260px] bg-gradient-to-b from-stone-950 via-stone-900 to-black text-stone-100 flex flex-col transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo + badge admin */}
        <div className="flex items-center gap-3 px-4 h-20 border-b border-amber-500/20 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/30">
            <Shield size={20} className="text-stone-950" />
          </div>
          <div className="overflow-hidden flex-1">
            <p className="font-bold text-white leading-tight">Burkina Ferme</p>
            <p className="text-[10px] text-amber-400 uppercase tracking-wider font-bold">
              Super Admin
            </p>
          </div>
          <button
            onClick={onCloseMobile}
            className="lg:hidden text-stone-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-amber-500/20 text-amber-300 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/30'
                    : 'text-stone-300 hover:bg-stone-800/60 hover:text-white'
                }`}
                style={{ animationDelay: `${idx * 30}ms` }}
              >
                <Icon
                  size={20}
                  className={`shrink-0 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-amber-400' : ''
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-amber-500/20 p-3 shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950 font-bold flex items-center justify-center shrink-0 ring-2 ring-amber-500/40">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-amber-400/80 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-stone-800/60 hover:bg-red-600 text-stone-200 text-sm font-medium transition-all"
          >
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
}