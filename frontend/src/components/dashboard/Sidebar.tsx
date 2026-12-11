'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Sprout,
  Bird,
  Egg,
  HeartPulse,
  Package,
  Truck,
  ShoppingCart,
  Wallet,
  ClipboardList,
  Wrench,
  BarChart3,
  Settings,
  LogOut,
  X,
  Thermometer,
  Upload,
  Bell,
  Building2,
} from 'lucide-react';
import type { User, ExploitationInfo } from './DashboardShell';

const NAV_ITEMS = [
  { label: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Exploitations', href: '/dashboard/exploitations', icon: Sprout },
  { label: 'Élevage', href: '/dashboard/elevage', icon: Bird },
  { label: 'Aviculture', href: '/dashboard/aviculture', icon: Egg },
  { label: 'Incubation', href: '/dashboard/incubation', icon: Thermometer },
  { label: 'Santé animale', href: '/dashboard/sante', icon: HeartPulse },
  { label: 'Stocks', href: '/dashboard/stocks', icon: Package },
  { label: 'Achats', href: '/dashboard/achats', icon: Truck },
  { label: 'Ventes & Clients', href: '/dashboard/ventes', icon: ShoppingCart },
  { label: 'Finances', href: '/dashboard/finances', icon: Wallet },
  { label: 'Personnel & Tâches', href: '/dashboard/personnel', icon: ClipboardList },
  { label: 'Équipements', href: '/dashboard/equipements', icon: Wrench },
  { label: 'Rapports', href: '/dashboard/rapports', icon: BarChart3 },
  { label: 'Import / Export', href: '/dashboard/import-export', icon: Upload },
  { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
  { label: 'Paramètres', href: '/dashboard/parametres', icon: Settings },
];

export default function Sidebar({
  user,
  exploitation,
  mobileOpen,
  onCloseMobile,
}: {
  user: User;
  exploitation: ExploitationInfo | null;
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

  const displayName = exploitation?.name || 'Burkina Ferme';
  const displayLogo = exploitation?.logoUrl || '/logo_ferme.png';
  const isCustomLogo = !!exploitation?.logoUrl;

  return (
    <>
      {/* Overlay mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-[260px] z-50 bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 text-emerald-50 flex flex-col ${
          mobileOpen ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {/* Header : logo + nom de l'exploitation */}
        <div data-tour="sidebar-logo" className="flex items-center gap-3 px-4 h-20 border-b border-emerald-800/50 shrink-0">
          <div
            className={`rounded-xl overflow-hidden flex items-center justify-center shrink-0 ring-1 ${
              isCustomLogo
                ? 'w-11 h-11 bg-white ring-emerald-400/40 shadow-lg shadow-emerald-950/40'
                : 'w-10 h-10 bg-white/10 ring-emerald-400/30'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayLogo}
              alt={displayName}
              className={`object-cover ${isCustomLogo ? 'w-full h-full' : 'w-10 h-10'}`}
            />
          </div>
          <div className="overflow-hidden flex-1 min-w-0">
            <p
              className="font-bold text-white leading-tight truncate"
              title={displayName}
            >
              {displayName}
            </p>
            <p className="text-[10px] text-emerald-300/70 uppercase tracking-wider flex items-center gap-1">
              <Building2 size={9} />
              {isCustomLogo ? 'Mon exploitation' : 'SaaS Agricole'}
            </p>
          </div>
          <button
            onClick={onCloseMobile}
            className="ml-auto lg:hidden text-emerald-200 hover:text-white shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav data-tour="sidebar-nav" className="flex-1 overflow-y-auto py-4 px-3 space-y-1 sidebar-scroll">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-emerald-700/60 text-white shadow-lg shadow-emerald-900/30 ring-1 ring-emerald-500/30'
                    : 'text-emerald-100/80 hover:bg-emerald-800/40 hover:text-white'
                }`}
              >
                <Icon
                  size={20}
                  className={`shrink-0 ${isActive ? 'text-emerald-300' : ''}`}
                />
                <span className="truncate">{item.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-300" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="border-t border-emerald-800/50 p-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-emerald-950 font-bold flex items-center justify-center shrink-0 ring-2 ring-emerald-300/40">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-emerald-300/70 truncate capitalize">
                {user.role.replace('_', ' ')}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-emerald-800/40 hover:bg-red-600/80 text-emerald-100 text-sm font-medium"
          >
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
}