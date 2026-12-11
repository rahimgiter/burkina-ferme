'use client';

import { useEffect } from 'react';
import { processQueue } from '@/lib/offline/sync';

/**
 * Provider qui lance le sync engine en arriere-plan :
 * - Au montage
 * - Toutes les 30 secondes si en ligne et operations en attente
 * - A chaque retour online
 */
export default function SyncEngineProvider() {
  useEffect(() => {
    // Sync au montage
    processQueue().catch(() => {
      // ignore
    });

    // Sync toutes les 30s
    const interval = setInterval(() => {
      if (navigator.onLine) {
        processQueue().catch(() => {
          // ignore
        });
      }
    }, 30000);

    // Sync a chaque retour online
    const onOnline = () => {
      processQueue().catch(() => {
        // ignore
      });
    };
    window.addEventListener('online', onOnline);

    return () => {
      clearInterval(interval);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  return null;
}