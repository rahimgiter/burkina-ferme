'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Menu, Search, Bell, ChevronDown, User as UserIcon, Settings, LogOut, Check,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { User } from './DashboardShell';
import { getPriorityMeta, formatRelativeTime } from '@/lib/notifications-types';
import ConnectionIndicator from '@/components/pwa/ConnectionIndicator';
import SyncStatusBadge from '@/components/offline/SyncStatusBadge';
import { usePwaInstall } from '@/lib/use-pwa-install';
import { Download } from 'lucide-react';
import { showSystemNotification } from '@/lib/show-system-notification';

interface Notification {
  id: string;
  type: string;
  priority: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function Header({
  user,
  onOpenMobile,
}: {
  user: User;
  onOpenMobile: () => void;
}) {
  const router = useRouter();
  const { installed: pwaInstalled, prompt: pwaPrompt } = usePwaInstall();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  // Ref pour tracker les notifications deja vues (pour eviter doublons)
  const seenIdsRef = useRef<Set<string>>(new Set());
  const initialLoadRef = useRef(true);

  const initials = `${user.firstName[0] || ''}${user.lastName[0] || ''}`.toUpperCase();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/proxy/notifications?unread=false');
      if (!res.ok) return;

      const data: Notification[] = await res.json();
      const unread = data.filter((n) => !n.isRead);

      // Detecter les nouvelles notifications (uniquement apres le premier chargement)
      if (!initialLoadRef.current) {
        const newOnes = unread.filter((n) => !seenIdsRef.current.has(n.id));
        for (const n of newOnes) {
          // Afficher une notification systeme pour chaque nouvelle
          showSystemNotification({
            id: n.id,
            title: n.title,
            message: n.message,
            priority: n.priority,
            link: n.link,
          });
        }
      } else {
        initialLoadRef.current = false;
      }

      // Mettre a jour la liste des IDs vus
      const currentIds = new Set(unread.map((n) => n.id));
      seenIdsRef.current = currentIds;

      setNotifications(data.slice(0, 5));
      setUnreadCount(unread.length);
    } catch {
      // ignore
    }
  }, []);

  // Charger au montage + polling toutes les 60s
  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 60000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  // Charger au clic sur la cloche
  useEffect(() => {
    if (notifOpen) {
      setLoadingNotifs(true);
      loadNotifications().finally(() => setLoadingNotifs(false));
    }
  }, [notifOpen, loadNotifications]);

  const handleLogout = () => {
    // Redirection directe vers la route API qui supprime les cookies et redirige
    window.location.href = '/api/auth/logout';
  };

  const handleScan = async () => {
    try {
      await fetch('/api/proxy/notifications/scan', { method: 'POST' });
      await loadNotifications();
    } catch {
      // ignore
    }
  };

  const markRead = async (id: string) => {
    try {
      await fetch(`/api/proxy/notifications/${id}/read`, { method: 'PATCH' });
      await loadNotifications();
      router.refresh();
    } catch {
      // ignore
    }
  };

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
          <div className="hidden sm:block">
            <p className="text-sm text-stone-500">{greeting},</p>
            <p className="text-base font-semibold text-stone-900">
              {user.firstName} {user.lastName}
            </p>
          </div>
        </div>

        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="search"
              placeholder="Rechercher un animal, un lot, un client..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-stone-100 border border-transparent focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-stone-900 transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SyncStatusBadge />
          <ConnectionIndicator />

          {/* Bouton installation PWA */}
          {!pwaInstalled && (
            <button
              onClick={async () => {
                const result = await pwaPrompt();
                if (result === 'unavailable') {
                  // Fallback : ouvrir une alerte avec instructions
                  alert('Ouvrez le menu de votre navigateur et choisissez "Installer Burkina Ferme"');
                }
              }}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              title="Installer l'application"
            >
              <Download size={12} />
              <span>Installer</span>
            </button>
          )}

          <div data-tour="notifications" className="relative">
            <button
              onClick={() => {
                setNotifOpen(!notifOpen);
                setUserMenuOpen(false);
              }}
              className="p-2 rounded-lg hover:bg-stone-100 transition-colors relative"
            >
              <Bell size={20} className="text-stone-700" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 mt-2 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-xl border border-stone-200 overflow-hidden z-20 animate-fade-in-up">
                  <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-stone-900 text-sm">Notifications</p>
                      <p className="text-[10px] text-stone-500">
                        {unreadCount} non lue(s) sur {notifications.length} affichee(s)
                      </p>
                    </div>
                    <button
                      onClick={handleScan}
                      className="text-xs text-emerald-600 font-medium hover:underline"
                    >
                      Actualiser
                    </button>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {loadingNotifs ? (
                      <p className="p-4 text-center text-xs text-stone-500">Chargement...</p>
                    ) : notifications.length === 0 ? (
                      <p className="p-6 text-center text-sm text-stone-500">
                        Aucune notification
                      </p>
                    ) : (
                      notifications.map((n) => {
                        const priority = getPriorityMeta(n.priority);
                        return (
                          <div
                            key={n.id}
                            className={`px-4 py-3 border-b border-stone-50 hover:bg-stone-50 transition-colors ${
                              !n.isRead ? 'bg-emerald-50/30' : ''
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {!n.isRead && (
                                <span
                                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${priority.dot}`}
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-stone-900 truncate">
                                  {n.title}
                                </p>
                                <p className="text-xs text-stone-500 mt-0.5 line-clamp-2">
                                  {n.message}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <p className="text-[10px] text-stone-400">
                                    {formatRelativeTime(n.createdAt)}
                                  </p>
                                  {n.link && (
                                    <Link
                                      href={n.link}
                                      onClick={() => setNotifOpen(false)}
                                      className="text-[10px] font-medium text-emerald-600 hover:underline"
                                    >
                                      Voir
                                    </Link>
                                  )}
                                  {!n.isRead && (
                                    <button
                                      onClick={() => markRead(n.id)}
                                      className="text-[10px] font-medium text-stone-500 hover:text-emerald-700 inline-flex items-center gap-0.5"
                                    >
                                      <Check size={10} /> Marquer lu
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="px-4 py-2.5 text-center border-t border-stone-100 bg-stone-50">
                    <Link
                      href="/dashboard/notifications"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Voir toutes les notifications
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setUserMenuOpen(!userMenuOpen);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg hover:bg-stone-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white font-bold text-xs flex items-center justify-center ring-2 ring-emerald-200">
                {initials}
              </div>
              <ChevronDown size={16} className="text-stone-500 hidden sm:block" />
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-stone-200 overflow-hidden z-20 animate-fade-in-up">
                  <div className="px-4 py-3 border-b border-stone-100">
                    <p className="text-sm font-semibold text-stone-900 truncate">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-xs text-stone-500 truncate">{user.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/dashboard/parametres"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-stone-700 hover:bg-stone-50 transition-colors"
                    >
                      <UserIcon size={16} /> Mon profil
                    </Link>
                    <Link
                      href="/dashboard/parametres"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-stone-700 hover:bg-stone-50 transition-colors"
                    >
                      <Settings size={16} /> Paramètres
                    </Link>
                  </div>
                  <div className="border-t border-stone-100 py-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} /> Déconnexion
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}