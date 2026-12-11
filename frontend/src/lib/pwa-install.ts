// ============================================
// PWA Install — gère beforeinstallprompt + iOS + fallback
// ============================================

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

export type PromptResult = 'accepted' | 'dismissed' | 'unavailable';

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let listenersSetup = false;

function getDeferredFromWindow(): BeforeInstallPromptEvent | null {
  if (typeof window === 'undefined') return null;
  return (window as any).__deferredPrompt || null;
}

export function setupPwaListeners() {
  if (listenersSetup || typeof window === 'undefined') return;
  listenersSetup = true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // ⚠️ CRUCIAL : supprime le mini-infobar natif Chrome
    deferredPrompt = e as BeforeInstallPromptEvent;
    window.dispatchEvent(new Event('pwa-install-available'));
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    localStorage.setItem('pwa-installed', '1');
    window.dispatchEvent(new Event('pwa-installed'));
  });
}

export function isPwaInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  if (localStorage.getItem('pwa-installed') === '1') return true;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );
}

export function canPromptInstall(): boolean {
  return getDeferredFromWindow() !== null;
}

export async function promptInstall(): Promise<PromptResult> {
  const evt = getDeferredFromWindow();
  if (!evt) return 'unavailable';
  try {
    await evt.prompt();
    const { outcome } = await evt.userChoice;
    if (outcome === 'accepted') {
      localStorage.setItem('pwa-installed', '1');
      if (typeof window !== 'undefined') (window as any).__deferredPrompt = null;
      return 'accepted';
    }
    return 'dismissed';
  } catch {
    return 'unavailable';
  }
}

export function getInstallInstructions(): { name: string; steps: string[] } {
  if (typeof window === 'undefined') {
    return { name: 'votre navigateur', steps: [] };
  }
  const ua = window.navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isAndroid = /android/.test(ua);

  if (isIOS) {
    return {
      name: 'iPhone / iPad (Safari)',
      steps: [
        'Ouvrez ce site dans Safari',
        'Appuyez sur le bouton Partager (carré avec flèche vers le haut)',
        'Faites défiler et choisissez « Sur l\'écran d\'accueil »',
        'Appuyez sur « Ajouter » en haut à droite',
      ],
    };
  }
  if (isAndroid) {
    return {
      name: 'Android (Chrome)',
      steps: [
        'Ouvrez ce site dans Chrome',
        'Appuyez sur le menu (3 points) en haut à droite',
        'Choisissez « Installer l\'application » ou « Ajouter à l\'écran d\'accueil »',
        'Confirmez l\'installation',
      ],
    };
  }
  return {
    name: 'votre navigateur',
    steps: [
      'Cherchez l\'icône d\'installation (⊕) dans la barre d\'adresse',
      'Ou utilisez le menu du navigateur → « Installer »',
    ],
  };
}
