'use client';

// Module global qui stocke le beforeinstallprompt event (qui ne peut etre capte qu'une fois)
// et notifie les composants abonnes.

type Listener = () => void;

let deferredPrompt: any = null;
let installedFlag = false;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((l) => {
    try {
      l();
    } catch {
      // ignore
    }
  });
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.startsWith('android-app://')
  );
}

export function isInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  if (installedFlag) return true;
  if (isStandalone()) return true;
  if (localStorage.getItem('pwa-installed') === '1') return true;
  return false;
}

export function getDeferredPrompt() {
  return deferredPrompt;
}

export function canPrompt(): boolean {
  return deferredPrompt !== null;
}

export function initPwaInstall() {
  if (typeof window === 'undefined') return;

  // Si deja installe, marquer
  if (isStandalone()) {
    installedFlag = true;
    localStorage.setItem('pwa-installed', '1');
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    console.log('[PWA] beforeinstallprompt capture !');
    notify();
  });

  window.addEventListener('appinstalled', () => {
    console.log('[PWA] Application installee');
    installedFlag = true;
    deferredPrompt = null;
    localStorage.setItem('pwa-installed', '1');
    notify();
  });

  // Detecter le changement de mode standalone
  const mq = window.matchMedia('(display-mode: standalone)');
  const onChange = () => {
    if (mq.matches) {
      installedFlag = true;
      localStorage.setItem('pwa-installed', '1');
      notify();
    }
  };
  if (mq.addEventListener) {
    mq.addEventListener('change', onChange);
  }

  // Verifier periodiquement si le prompt est disponible (cas ou l'event a ete manque)
  const checkInterval = setInterval(() => {
    if (deferredPrompt) {
      clearInterval(checkInterval);
    }
  }, 2000);

  // Auto-stop apres 5 min
  setTimeout(() => clearInterval(checkInterval), 5 * 60 * 1000);
}

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) {
    return 'unavailable';
  }

  try {
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;

    if (outcome === 'accepted') {
      installedFlag = true;
      localStorage.setItem('pwa-installed', '1');
    }
    notify();
    return outcome;
  } catch {
    return 'unavailable';
  }
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

// Detecter le navigateur pour les instructions manuelles
export function getBrowserInstructions(): { name: string; steps: string[] } {
  if (typeof window === 'undefined') {
    return { name: 'Navigateur', steps: [] };
  }

  const ua = window.navigator.userAgent.toLowerCase();

  if (/iphone|ipad|ipod/.test(ua)) {
    return {
      name: 'Safari iOS',
      steps: [
        'Appuyez sur l\'icone Partager en bas de l\'ecran',
        'Faites defiler et choisissez "Sur l\'ecran d\'accueil"',
        'Appuyez sur "Ajouter" en haut a droite',
      ],
    };
  }

  if (/android/.test(ua)) {
    return {
      name: 'Chrome Android',
      steps: [
        'Ouvrez le menu (3 points en haut a droite)',
        'Choisissez "Installer l\'application" ou "Ajouter a l\'ecran d\'accueil"',
        'Confirmez l\'installation',
      ],
    };
  }

  if (/edg/.test(ua)) {
    return {
      name: 'Microsoft Edge',
      steps: [
        'Cliquez sur l\'icone "Installer" dans la barre d\'adresse',
        'Ou menu (3 points) > Applications > Installer ce site',
        'Confirmez l\'installation',
      ],
    };
  }

  if (/chrome/.test(ua)) {
    return {
      name: 'Google Chrome',
      steps: [
        'Cliquez sur l\'icone "Installer" dans la barre d\'adresse (a droite de l\'URL)',
        'Ou menu (3 points) > "Installer Burkina Ferme"',
        'Confirmez l\'installation',
      ],
    };
  }

  if (/firefox/.test(ua)) {
    return {
      name: 'Firefox',
      steps: [
        'Note : Firefox ne permet pas toujours l\'installation PWA',
        'Ouvrez le menu (3 barres)',
        'Cherchez "Installer" ou "Ajouter a l\'ecran d\'accueil"',
      ],
    };
  }

  return {
    name: 'Navigateur',
    steps: [
      'Ouvrez le menu de votre navigateur',
      'Cherchez "Installer" ou "Ajouter a l\'ecran d\'accueil"',
    ],
  };
}