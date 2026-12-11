'use client';

import { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

export default function ConnectionIndicator() {
  const [isOnline, setIsOnline] = useState(true);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      setShowBanner(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setShowBanner(true);
    };

    setIsOnline(navigator.onLine);
    if (!navigator.onLine) setShowBanner(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showBanner) {
    return null;
  }

  return (
    <>
      {/* Badge dans le header */}
      <div
        className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
          isOnline
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-rose-100 text-rose-700 animate-pulse'
        }`}
        title={isOnline ? 'Connecte' : 'Hors ligne'}
      >
        {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
        <span>{isOnline ? 'En ligne' : 'Hors ligne'}</span>
      </div>

      {/* Bandeau offline full-width (mobile) */}
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 z-[60] bg-rose-600 text-white text-center py-2 text-sm font-medium lg:hidden">
          <WifiOff size={14} className="inline mr-2" />
          Vous etes hors ligne
        </div>
      )}
    </>
  );
}