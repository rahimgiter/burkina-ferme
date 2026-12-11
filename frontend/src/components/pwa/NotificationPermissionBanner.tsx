'use client';

import { useEffect, useState } from 'react';
import { Bell, X, Check } from 'lucide-react';

const STORAGE_KEY = 'bf-notif-banner-dismissed';
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 jours

export default function NotificationPermissionBanner() {
  const [visible, setVisible] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('Notification' in window)) return;

    // Verifier si deja accordee ou refusee
    if (Notification.permission === 'granted' || Notification.permission === 'denied') {
      return;
    }

    setPermission(Notification.permission);

    // Verifier si rejetee recemment (7j)
    const dismissedAt = localStorage.getItem(STORAGE_KEY);
    if (dismissedAt) {
      const elapsed = Date.now() - parseInt(dismissedAt, 10);
      if (elapsed < DISMISS_DURATION_MS) {
        return;
      }
      localStorage.removeItem(STORAGE_KEY);
    }

    // Afficher apres 5s (pour ne pas etre trop intrusif)
    const timer = setTimeout(() => setVisible(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleRequest = async () => {
    if (!('Notification' in window)) return;
    setRequesting(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        // Notification de confirmation
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          reg.showNotification('Notifications activees !', {
            body: 'Vous recevrez les alertes importantes de votre ferme.',
            icon: '/icons/icon-192.png',
            badge: '/icons/icon-192.png',
            tag: 'welcome',
          });
        }
        setTimeout(() => setVisible(false), 2000);
      } else {
        setVisible(false);
      }
    } finally {
      setRequesting(false);
    }
  };

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  };

  if (!visible || permission === 'granted' || permission === 'denied') {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-emerald-50 to-amber-50 border border-emerald-200 rounded-2xl p-4 mb-4 relative overflow-hidden animate-fade-in-up">
      <div className="absolute -top-6 -right-6 w-24 h-24 bg-amber-200/30 rounded-full blur-2xl" />

      <button
        onClick={handleDismiss}
        className="absolute top-2 right-2 p-1 rounded-lg hover:bg-white/60 transition-colors z-10"
        aria-label="Fermer"
      >
        <X size={16} className="text-stone-500" />
      </button>

      <div className="relative flex items-start gap-3 pr-6">
        <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-600/30">
          <Bell size={18} className="text-white" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-stone-900 mb-1">
            Activez les notifications
          </p>
          <p className="text-xs text-stone-600 mb-3 leading-relaxed">
            Ne ratez plus les vaccinations, stocks bas, eclosions et factures impayees.
            Les alertes s&apos;afficheront directement sur votre ecran.
          </p>

          <div className="flex gap-2">
            <button
              onClick={handleRequest}
              disabled={requesting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors disabled:opacity-50"
            >
              {requesting ? (
                'Activation...'
              ) : (
                <>
                  <Check size={14} />
                  Activer les notifications
                </>
              )}
            </button>
            <button
              onClick={handleDismiss}
              className="px-3 py-2 rounded-lg border border-stone-300 text-stone-600 text-xs font-medium hover:bg-white transition-colors"
            >
              Plus tard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}