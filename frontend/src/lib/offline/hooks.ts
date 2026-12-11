'use client';

import { useEffect, useState } from 'react';
import { getPendingCount, getLastSyncAt } from './db';
import { processQueue, onSyncUpdate } from './sync';

export function usePendingCount() {
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const refresh = async () => {
      try {
        const count = await getPendingCount();
        const last = await getLastSyncAt();
        if (mounted) {
          setPendingCount(count);
          setLastSyncAt(last);
        }
      } catch {
        // IndexedDB peut ne pas etre dispo
      }
    };

    const updateOnline = () => {
      if (mounted) setIsOnline(navigator.onLine);
    };

    refresh();
    updateOnline();

    const unsubscribe = onSyncUpdate((state) => {
      if (mounted) {
        setPendingCount(state.pendingCount);
        setIsSyncing(state.isSyncing);
        setIsOnline(state.isOnline);
      }
    });

    const onOnline = () => {
      updateOnline();
      processQueue().then(refresh);
    };
    const onOffline = () => updateOnline();

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const interval = setInterval(refresh, 5000);

    return () => {
      mounted = false;
      unsubscribe();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      clearInterval(interval);
    };
  }, []);

  return {
    pendingCount,
    isSyncing,
    isOnline,
    lastSyncAt,
    forceSync: () => processQueue(),
  };
}