/**
 * Affiche une notification systeme via le Service Worker.
 * Ne fait rien si la permission n'est pas accordee.
 */
export async function showSystemNotification(notif: {
  id: string;
  title: string;
  message: string;
  priority: string;
  link: string | null;
}) {
  if (typeof window === 'undefined') return;
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  if (!('serviceWorker' in navigator)) return;

  try {
    const reg = await navigator.serviceWorker.ready;

    // ✅ Cast en any pour autoriser les options non-standard (vibrate, etc.)
    const options = {
      body: notif.message,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: notif.id,
      data: { url: notif.link || '/dashboard/notifications' },
      vibrate: notif.priority === 'danger' ? [200, 100, 200] : [100],
      requireInteraction: notif.priority === 'danger',
    } as any;

    await reg.showNotification(notif.title, options);
  } catch (err) {
    console.error('[Notification] Erreur:', err);
  }
}
