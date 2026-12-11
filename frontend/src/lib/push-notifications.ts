'use client';

export interface PushSubscriptionState {
  supported: boolean;
  permission: NotificationPermission;
  subscribed: boolean;
}

export async function isPushSupported(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!('serviceWorker' in navigator)) return false;
  if (!('PushManager' in window)) return false;
  if (!('Notification' in window)) return false;
  return true;
}

export async function getCurrentState(): Promise<PushSubscriptionState> {
  const supported = await isPushSupported();
  if (!supported) {
    return { supported: false, permission: 'denied', subscribed: false };
  }

  const permission = Notification.permission;
  let subscribed = false;

  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    subscribed = !!sub;
  } catch {
    // ignore
  }

  return { supported, permission, subscribed };
}

export async function subscribeToPush(
  fetchPublicKey: () => Promise<string>,
  sendToServer: (sub: PushSubscriptionJSON) => Promise<void>,
): Promise<{ success: boolean; error?: string }> {
  if (!(await isPushSupported())) {
    return { success: false, error: 'Push non supporte par ce navigateur' };
  }

  try {
    // 1. Demander la permission
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return { success: false, error: 'Permission refusee' };
    }

    // 2. Recuperer la cle publique VAPID
    const publicKey = await fetchPublicKey();
    if (!publicKey) {
      return { success: false, error: 'Cle VAPID manquante' };
    }

    // 3. Attendre que le SW soit pret
    const reg = await navigator.serviceWorker.ready;

    // 4. Verifier si deja souscrit
    let subscription = await reg.pushManager.getSubscription();

    if (!subscription) {
      // Convertir la cle base64 en Uint8Array
      const urlBase64ToUint8Array = (base64String: string) => {
        const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
        const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
        const rawData = atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) {
          outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
      };

      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
    }

    // 5. Envoyer la subscription au serveur
    const subJson = subscription.toJSON();
    await sendToServer(subJson);

    return { success: true };
  } catch (err: any) {
    console.error('[Push] Erreur:', err);
    return { success: false, error: err?.message || 'Erreur inconnue' };
  }
}

export async function unsubscribeFromPush(
  sendToServer: (endpoint: string) => Promise<void>,
): Promise<{ success: boolean }> {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();

    if (sub) {
      const endpoint = sub.endpoint;
      await sub.unsubscribe();
      await sendToServer(endpoint);
    }

    return { success: true };
  } catch {
    return { success: false };
  }
}

export async function sendTestPush(): Promise<void> {
  // Simule un push local (via le SW) pour tester le son
  if (!('serviceWorker' in navigator)) return;

  const reg = await navigator.serviceWorker.ready;
  await reg.showNotification('Test de notification', {
    body: 'Ceci est un test avec son et vibration.',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: 'test-' + Date.now(),
    vibrate: [300, 150, 300, 150, 300],
    requireInteraction: true,
    silent: false,
    data: { url: '/dashboard/notifications' },
  } as NotificationOptions);
}