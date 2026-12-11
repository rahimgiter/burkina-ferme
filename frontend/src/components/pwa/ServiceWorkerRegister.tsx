'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegister() {
  useEffect(() => {
    // DESACTIVE EN DEV : le SW cause des bugs (Failed to convert value to Response)
    // Il sera actif en production uniquement
    if (process.env.NODE_ENV !== 'production') {
      console.log('[PWA] Service Worker desactive en developpement');
      // Desinscrire les SW existants (nettoyage)
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((regs) => {
          regs.forEach((reg) => {
            reg.unregister();
            console.log('[PWA] Ancien SW desinscrit');
          });
        });
      }
      return;
    }

    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('[PWA] Service Worker enregistre:', registration.scope);
      })
      .catch((err) => {
        console.log('[PWA] Erreur enregistrement SW:', err);
      });
  }, []);

  return null;
}